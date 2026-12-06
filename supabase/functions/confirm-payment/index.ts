// 프롬마켓 결제 승인 함수 (Supabase Edge Function)
// 결제창에서 돌아온 paymentKey·orderId·amount를 받아
//   1) 로그인한 사용자의 주문인지
//   2) 금액이 서버 가격표(products)와 같은지
// 확인한 뒤 토스페이먼츠 결제 승인 API를 호출하고 구매 기록을 남겨요.
//
// 필요한 Secrets: TOSS_SECRET_KEY (토스페이먼츠 결제위젯 연동 키 > 시크릿 키)
// 선택 Secrets:   ALLOWED_ORIGIN (예: https://easy-prompt-star.github.io)
// SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY는 Supabase가 자동으로 넣어 줘요.

import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") ?? "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// assets/shared.js의 TIERS·tierPrice와 같은 규칙이어야 해요.
const MULT = [1, 2, 4];
const tierPrice = (base: number, tier: number) =>
  tier === 0 ? base : Math.round((base * MULT[tier]) / 1000) * 1000 - 100;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const tossSecret = Deno.env.get("TOSS_SECRET_KEY");
  if (!tossSecret) return json({ ok: false, error: "SERVER_NOT_CONFIGURED" }, 500);

  // 요청한 사용자 확인
  const userClient = createClient(url, anonKey, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ ok: false, error: "UNAUTHORIZED" }, 401);

  let body: { paymentKey?: unknown; orderId?: unknown; amount?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "BAD_REQUEST" }, 400);
  }
  const paymentKey = body.paymentKey;
  const orderId = body.orderId;
  const amount = Number(body.amount);
  if (typeof paymentKey !== "string" || typeof orderId !== "string" || !Number.isInteger(amount)) {
    return json({ ok: false, error: "BAD_REQUEST" }, 400);
  }

  const admin = createClient(url, serviceKey);

  const { data: order } = await admin
    .from("orders")
    .select("order_id, user_id, product_id, tier, amount, status")
    .eq("order_id", orderId)
    .maybeSingle();
  if (!order || order.user_id !== user.id) return json({ ok: false, error: "ORDER_NOT_FOUND" }, 404);
  if (order.status === "DONE") return json({ ok: true, productId: order.product_id, tier: order.tier, already: true });

  // 금액 검증: 브라우저가 보낸 값이 아니라 서버 가격표로 계산한 금액과 비교해요.
  const { data: product } = await admin.from("products").select("price, has_tiers").eq("id", order.product_id).maybeSingle();
  if (!product) return json({ ok: false, error: "ORDER_NOT_FOUND" }, 404);
  // 무료 상품은 결제 대상이 아니고, 패키지처럼 등급이 없는 상품은 tier 0만 허용해요.
  if (product.price <= 0 || (!product.has_tiers && order.tier !== 0)) {
    await admin.from("orders").update({ status: "AMOUNT_MISMATCH" }).eq("order_id", orderId);
    return json({ ok: false, error: "AMOUNT_MISMATCH" }, 400);
  }
  const expected = tierPrice(product.price, order.tier);
  if (amount !== expected || order.amount !== expected) {
    await admin.from("orders").update({ status: "AMOUNT_MISMATCH" }).eq("order_id", orderId);
    return json({ ok: false, error: "AMOUNT_MISMATCH" }, 400);
  }

  // 토스페이먼츠 결제 승인
  const res = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
    method: "POST",
    headers: {
      Authorization: "Basic " + btoa(tossSecret + ":"),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ paymentKey, orderId, amount }),
  });
  const payment = await res.json().catch(() => ({}));
  if (!res.ok) {
    await admin.from("orders").update({ status: "FAILED" }).eq("order_id", orderId);
    return json({ ok: false, error: payment.code ?? "CONFIRM_FAILED", message: payment.message }, res.status);
  }

  await admin
    .from("orders")
    .update({ status: "DONE", payment_key: paymentKey, method: payment.method ?? null, approved_at: payment.approvedAt ?? new Date().toISOString() })
    .eq("order_id", orderId);
  await admin
    .from("purchases")
    .upsert({ user_id: user.id, product_id: order.product_id, tier: order.tier, order_id: orderId }, { onConflict: "user_id,product_id" });

  return json({ ok: true, productId: order.product_id, tier: order.tier });
});
