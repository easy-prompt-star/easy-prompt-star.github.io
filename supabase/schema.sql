-- 프롬마켓 Supabase 스키마
-- Supabase 대시보드 → SQL Editor에 통째로 붙여넣고 Run 하세요. 여러 번 실행해도 안전해요.

-- 1) 상품 가격표: 결제 승인 함수가 금액을 검증할 때 쓰는 기준이에요.
create table if not exists public.products (
  id text primary key,
  title text not null,
  price integer not null check (price >= 0),
  has_tiers boolean not null default true
);
alter table public.products add column if not exists has_tiers boolean not null default true;
alter table public.products drop constraint if exists products_price_check;
alter table public.products add constraint products_price_check check (price >= 0);
alter table public.products enable row level security;

-- 패키지 구성: 패키지(bundle_id)를 사면 안에 든 상품(product_id)도 보유한 것으로 봐요.
create table if not exists public.bundle_items (
  bundle_id text not null references public.products(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  primary key (bundle_id, product_id)
);
alter table public.bundle_items enable row level security;
drop policy if exists "bundle items are public" on public.bundle_items;
create policy "bundle items are public" on public.bundle_items for select using (true);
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
  using (
    exists (select 1 from public.purchases p where p.user_id = auth.uid() and p.product_id = prompt_contents.product_id)
    or exists (
      select 1 from public.purchases p
      join public.bundle_items b on b.bundle_id = p.product_id
      where p.user_id = auth.uid() and b.product_id = prompt_contents.product_id
    )
  );

-- 상품 가격 (assets/shared.js의 price와 같아야 해요. 무료 상품은 0, 패키지·무료는 has_tiers = false)
insert into public.products (id, title, price, has_tiers) values
  ('jeonse-check', '등기부등본 붙여넣는 전세 계약 안전진단', 9900, true),
  ('special-terms', '전세사기 막는 계약서 특약 문구 생성기', 6900, true),
  ('house-tour', '집 보러 갈 때 쓰는 임장 체크리스트 메이커', 4900, true),
  ('rent-vs-buy', '전세·월세·매매 월 비용 비교 계산 프롬프트', 5900, true),
  ('card-leak', '카드 내역으로 새는 돈 찾는 가계부 분석', 5900, true),
  ('salary-split', '사회초년생 첫 월급 통장 쪼개기 설계', 4900, true),
  ('yearend-check', '연말정산 공제 누락 체크 프롬프트', 6900, true),
  ('freelancer-tax', '프리랜서 종합소득세 경비 정리 프롬프트', 9900, true),
  ('yearend-before', '12월 31일 전에 꼭 할 절세 체크', 0, false),
  ('couple-deduction', '맞벌이 부부 공제 몰아주기 비교', 6900, true),
  ('yearend-situation', '이직·월세·첫 연말정산 상황별 서류 정리', 4900, true),
  ('yearend-result', '내 연말정산 결과 쉽게 풀이', 4900, true),
  ('refund-5y', '지난 5년 놓친 공제 찾기 (경정청구 체크)', 9900, true),
  ('yearend-pack', '13월의 월급 패키지 (연말정산 프롬프트 5종)', 19900, false),
  ('deposit-letter', '보증금 반환 내용증명 작성 도우미', 7900, true),
  ('labor-contract', '근로계약서 사인 전 독소조항 체크', 4900, true),
  ('salary-nego', '연봉 협상 전화·메일 스크립트 생성기', 5900, true),
  ('resume-bullets', '경력기술서 성과 문장 변환기', 4900, true),
  ('newlywed-budget', '신혼부부 공동 생활비 합치기 플래너', 6900, true),
  ('parent-benefits', '우리 집이 받을 수 있는 육아 지원금 찾기', 3900, true),
  ('coupang-review', '쿠팡파트너스 리뷰글 초안 (대가성 문구 포함)', 9900, true),
  ('comment-dm', '"댓글 달면 DM" 인스타 이벤트 문구 세트', 3900, true)
on conflict (id) do update set title = excluded.title, price = excluded.price, has_tiers = excluded.has_tiers;

-- 패키지 구성
insert into public.bundle_items (bundle_id, product_id) values
  ('yearend-pack', 'yearend-check'),
  ('yearend-pack', 'couple-deduction'),
  ('yearend-pack', 'yearend-situation'),
  ('yearend-pack', 'yearend-result'),
  ('yearend-pack', 'refund-5y')
on conflict do nothing;
