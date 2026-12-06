-- 프롬마켓 Supabase 스키마
-- Supabase 대시보드 → SQL Editor에 통째로 붙여넣고 Run 하세요. 여러 번 실행해도 안전해요.

-- 1) 상품 가격표: 결제 승인 함수가 금액을 검증할 때 쓰는 기준이에요.
create table if not exists public.products (
  id text primary key,
  title text not null,
  price integer not null check (price > 0)
);
alter table public.products enable row level security;
drop policy if exists "products are public" on public.products;
create policy "products are public" on public.products for select using (true);

-- 2) 주문: 결제창을 열기 직전에 로그인한 사용자가 만들어요. 승인 결과는 서버(함수)만 바꿀 수 있어요.
create table if not exists public.orders (
  order_id text primary key check (char_length(order_id) between 6 and 64),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  product_id text not null references public.products(id),
  tier smallint not null check (tier between 0 and 2),
  amount integer not null check (amount > 0),
  status text not null default 'READY',
  payment_key text,
  method text,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.orders enable row level security;
drop policy if exists "read own orders" on public.orders;
create policy "read own orders" on public.orders for select using (auth.uid() = user_id);
drop policy if exists "create own ready orders" on public.orders;
create policy "create own ready orders" on public.orders for insert
  with check (auth.uid() = user_id and status = 'READY' and payment_key is null and approved_at is null);

-- 3) 구매 기록: 결제 승인 함수(service role)만 쓸 수 있고, 본인 것만 읽을 수 있어요.
create table if not exists public.purchases (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id),
  tier smallint not null,
  order_id text not null references public.orders(order_id),
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
alter table public.purchases enable row level security;
drop policy if exists "read own purchases" on public.purchases;
create policy "read own purchases" on public.purchases for select using (auth.uid() = user_id);

-- 4) 유료 프롬프트 본문 (정식 판매 전에 사용): 산 사람만 읽을 수 있어요.
--    지금은 본문이 assets/shared.js에 공개돼 있어요. SETUP.md의 '정식 판매 전 체크리스트'를 보세요.
create table if not exists public.prompt_contents (
  product_id text primary key references public.products(id) on delete cascade,
  body text not null
);
alter table public.prompt_contents enable row level security;
drop policy if exists "buyers read purchased prompts" on public.prompt_contents;
create policy "buyers read purchased prompts" on public.prompt_contents for select
  using (exists (select 1 from public.purchases p where p.user_id = auth.uid() and p.product_id = prompt_contents.product_id));

-- 상품 가격 (assets/shared.js의 price와 같아야 해요)
insert into public.products (id, title, price) values
  ('jeonse-check', '등기부등본 붙여넣는 전세 계약 안전진단', 9900),
  ('special-terms', '전세사기 막는 계약서 특약 문구 생성기', 6900),
  ('house-tour', '집 보러 갈 때 쓰는 임장 체크리스트 메이커', 4900),
  ('rent-vs-buy', '전세·월세·매매 월 비용 비교 계산 프롬프트', 5900),
  ('card-leak', '카드 내역으로 새는 돈 찾는 가계부 분석', 5900),
  ('salary-split', '사회초년생 첫 월급 통장 쪼개기 설계', 4900),
  ('yearend-check', '연말정산 공제 누락 체크 프롬프트', 6900),
  ('freelancer-tax', '프리랜서 종합소득세 경비 정리 프롬프트', 9900),
  ('deposit-letter', '보증금 반환 내용증명 작성 도우미', 7900),
  ('labor-contract', '근로계약서 사인 전 독소조항 체크', 4900),
  ('salary-nego', '연봉 협상 전화·메일 스크립트 생성기', 5900),
  ('resume-bullets', '경력기술서 성과 문장 변환기', 4900),
  ('newlywed-budget', '신혼부부 공동 생활비 합치기 플래너', 6900),
  ('parent-benefits', '우리 집이 받을 수 있는 육아 지원금 찾기', 3900),
  ('coupang-review', '쿠팡파트너스 리뷰글 초안 (대가성 문구 포함)', 9900),
  ('comment-dm', '"댓글 달면 DM" 인스타 이벤트 문구 세트', 3900)
on conflict (id) do update set title = excluded.title, price = excluded.price;
