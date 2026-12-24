# Progress Log

## Phase 01 — Khởi tạo bằng pnpm

- **Trạng thái**: Hoàn thành.
- **Môi trường đã kiểm tra**:
  - `node`: `v26.13.1`
  - `pnpm`: `10.33.4` (`packageManager` pinned `pnpm@10.33.4`)
  - `next`: `16.5.3` (Turbopack), `react`: `19.3.1`, `typescript`: `5.9.3`, `tailwindcss`: `4.3.3`, `eslint`: `10.17.0`
- **File đã tạo / cập nhật**:
  - `package.json` — đặt tên `trunghai-portfolio`, pin `packageManager`, thêm `engines`, script `dev`, `build`, `start`, `lint`, `typecheck`
  - `pnpm-lock.yaml`, `pnpm-workspace.yaml` — giữ nguyên lockfile duy nhất từ `create-next-app`
  - `next.config.ts`, `tsconfig.json` (`strict: true`, `@/*` → `./src/*`), `eslint.config.mjs` (ignore thêm `tools/**`, `assets/**`, `phases/**`, `prompts/**`)
  - `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx` — shell HTML server tối giản cho `TrungHai.` / `Lê Hồng Trung Hải`, đã dọn logo và demo mặc định của Next.js
  - `.gitignore` — ignore `node_modules`, `.next`, `.env*` (trừ `.env.example`), và các file/thư mục `portfolio-kit` cục bộ
  - `.env.example` — khai báo `SITE_URL=http://localhost:3000` và `ALLOW_INDEXING=false` (không cần secret để chạy local)
  - `README.md` — hướng dẫn cài đặt và chạy local bằng `pnpm`
  - `docs/evidence/01/verification.log` — lưu log kiểm chứng Phase 01
- **Lệnh đã chạy & kết quả**:
  - `node tools/check-kit.mjs` → PASS
  - `pnpm install --frozen-lockfile` → PASS (exit code 0, +344 packages)
  - `pnpm lint` → PASS (exit code 0)
  - `pnpm typecheck` → PASS (exit code 0)
  - `pnpm build` → PASS (exit code 0, static prerender `/` và `/_not-found`)
  - `pnpm dev --port 3099` → PASS (`Ready in 463ms`, `GET / 200`, không có lỗi server/console)
- **Vấn đề & giả định**:
  - Workspace chưa khởi tạo `.git` (`git status` báo `not a git repository`); giữ nguyên trạng thái không tự chạy `git init` hay `git commit` theo `AGENTS.md`.
  - Cổng `3000` đang được tiến trình khác sử dụng trên máy nên đã kiểm tra `pnpm dev` trên cổng `3099`.
  - `next dev` tự động bổ sung khối `next-env` / `nextjs-agent-rules` vào `AGENTS.md` theo cơ chế mặc định của Next.js 16.
- **Bước tiếp theo**:
  - Đã chuyển tiếp sang Phase 02 theo yêu cầu người dùng.

## Phase 02 — Biên kiến trúc và tooling

- **Trạng thái**: Hoàn thành, chờ review trước khi chuyển Phase 03.
- **Dependency đã thêm**:
  - `server-only@^0.0.1` (production, 0 byte client bundle): khóa cứng ranh giới server cho các module đọc `process.env` và filesystem.
  - `vitest@^5.1.2`, `@vitejs/plugin-react@^6.4.0`, `jsdom@^31.3.0`, `@testing-library/react@^16.3.3`, `@testing-library/jest-dom@^8.0.0` (devDependencies, 0 byte production bundle): chạy unit/component tests.
- **File đã tạo / cập nhật**:
  - `package.json`, `pnpm-lock.yaml` — gỡ khóa `packageManager` bị trùng, thêm script `"test": "vitest run"`.
  - `.editorconfig` — chuẩn hóa format (2 spaces, LF, UTF-8).
  - `eslint.config.mjs` — áp `no-restricted-imports` theo luồng `app → features → shared → core`, chặn `three` / `@react-three/*` ngoài `src/features/hero/scene/**`.
  - `src/core/i18n/locales.ts`, `src/core/i18n/paths.ts` — kiểu `Locale`, `LocalizedText`, `HomeSection`, validation slug/URL/locale, `switchLocalePath` bảo toàn `?query` và `#hash`, chặn path traversal và `javascript:`/`data:`/`vbscript:`/`file:`.
  - `src/core/config/site.ts`, `src/core/content/fs.ts` — module `server-only` cho `SITE_URL`, `ALLOW_INDEXING` và đọc file an toàn chống path traversal.
  - `src/shared/lib/cn.ts` và cập nhật `src/app/page.tsx` tiêu thụ `cn`.
  - `vitest.config.ts`, `tests/unit/setup.ts`, `tests/unit/mocks/server-only.ts`, `tests/unit/paths.test.ts`, `tests/unit/server-fs.test.ts`, `tests/unit/home-shell.test.tsx`.
  - `README.md` — bổ sung quy ước kiến trúc, cách tạo feature mới và quy ước test.
  - `docs/evidence/02/verification.log` — log kiểm chứng Phase 02 (bao gồm test negative fixture ESLint).
- **Lệnh đã chạy & kết quả**:
  - Negative ESLint boundary fixture (`src/core/i18n/__lint-boundary-fixture.ts` import `@/shared/lib/cn`) → `pnpm lint` chặn lỗi `no-restricted-imports` (exit code 1), sau đó đã xóa fixture.
  - `pnpm install --frozen-lockfile` → PASS (exit code 0)
  - `pnpm lint` → PASS (exit code 0)
  - `pnpm typecheck` → PASS (exit code 0)
  - `pnpm test` → PASS (3 files, 15 tests passed)
  - `pnpm build` → PASS (exit code 0, không có `three` trong `.next/static/**/*.js`, chỉ có duy nhất `pnpm-lock.yaml`)
- **Vấn đề & giả định**:
  - Workspace vẫn chưa khởi tạo `.git`.
  - Vitest hiện báo cảnh báo nhẹ về ESM syntax trong `vitest.config.ts` do `package.json` chưa đặt `"type": "module"` (không ảnh hưởng kết quả chạy test).
- **Bước tiếp theo**:
  - Đã chuyển tiếp sang Phase 03 theo yêu cầu người dùng.

## Phase 03 — Design system và theme

- **Trạng thái**: Hoàn thành, chờ review trước khi chuyển Phase 04.
- **Dependency đã thêm**:
  - `clsx@^2.1.1`, `tailwind-merge@^3.7.3`, `class-variance-authority@^0.7.1`, `@radix-ui/react-slot@^1.5.4`: nền tảng class merging, CVA variants và Slot cho primitives `shadcn/ui`.
  - `next-themes@^0.4.6`: quản lý theme `dark` mặc định (`enableSystem={false}`), lưu lựa chọn `light` không flash/hydration mismatch.
  - `lucide-react@^1.96.0`: icon `Sun`/`Moon` tree-shaken cho `ThemeToggle`.
  - `geist@^1.10.0`: tự host font `GeistSans` và `GeistMono` cục bộ qua `next/font/local`, build offline và hỗ trợ đầy đủ dấu tiếng Việt.
- **File đã tạo / cập nhật**:
  - `components.json` — cấu hình `shadcn/ui` trỏ `@/shared/ui` và `@/shared/lib/cn`.
  - `src/shared/lib/cn.ts` — nâng cấp dùng `clsx` + `tailwind-merge`.
  - `src/app/globals.css` — ánh xạ đầy đủ token `dark` và `.light` từ `assets/tokens.json` vào CSS variables + `@theme inline`, line-height riêng cho `:lang(vi)`, `:focus-visible`, và `prefers-reduced-motion`.
  - `src/shared/theme/theme-provider.tsx`, `src/app/layout.tsx` — cấu hình `GeistSans`, `GeistMono`, `class="dark"` mặc định, `ThemeProvider`.
  - `src/shared/layout/container.tsx` — `Container` tối đa 1280px với gutter `clamp(20px, 5vw, 72px)`.
  - `src/shared/ui/button.tsx`, `src/shared/ui/action-link.tsx`, `src/shared/ui/section-heading.tsx`, `src/shared/ui/theme-toggle.tsx`, `src/shared/ui/design-system-fixture.tsx`.
  - `src/app/page.tsx` — shell Phase 03 dùng `Container`, `SectionHeading`, `Button`, `ActionLink`, `ThemeToggle` với 100% semantic token.
  - `tests/unit/setup.ts`, `tests/unit/home-shell.test.tsx`, `tests/unit/design-system.test.tsx`.
  - `docs/evidence/03/verification.log` — lưu log kiểm chứng Phase 03.
- **Lệnh đã chạy & kết quả**:
  - `pnpm install --frozen-lockfile` → PASS (exit code 0)
  - `pnpm lint` → PASS (exit code 0)
  - `pnpm typecheck` → PASS (exit code 0)
  - `pnpm test` → PASS (4 files, 21 tests passed)
  - `pnpm build` → PASS (exit code 0)
  - `pnpm start --port 3099` → PASS (`HTTP 200`, HTML SSR có `class="dark"`, có `Lê Hồng Trung Hải`, không có Three.js trong `.next/static/**/*.js`)
- **Vấn đề & giả định**:
  - Trong `tests/unit/setup.ts` đã bổ sung `afterEach(cleanup)` để tránh trùng DOM giữa các test case React Testing Library trên Vitest.
  - Kiểm tra visual screenshot thực tế trên trình duyệt ở các mốc 320–1920px sẽ được thực hiện sau khi dựng layout hoàn chỉnh ở Phase 05/11.
- **Bước tiếp theo**:
  - Đã chuyển tiếp sang Phase 04 theo yêu cầu người dùng.

## Phase 04 — Nội dung, MDX và hai ngôn ngữ

- **Trạng thái**: Hoàn thành, chờ review trước khi chuyển Phase 05.
- **Dependency đã thêm**:
  - `zod@^4.6.7`, `next-mdx-remote@^6.0.0` (chỉ dùng trên server / build, 0 byte client bundle).
  - `tsx@^4.23.16` (devDependency chạy `scripts/validate-content.ts`).
- **File đã tạo / cập nhật**:
  - `content/{profile,experience,projects,metrics,ui}.json` và `content/cases/*.mdx` (8 file EN/VI cho 4 dự án) — seed một lần từ `assets/`.
  - `public/resumes/LeHongTrungHai-{FrontendDeveloper,Full-StackDeveloper}.pdf` — bản cục bộ để kiểm thử; đã thêm `/public/resumes/*.pdf` vào `.gitignore` để không commit công khai trước khi duyệt.
  - `src/core/content/schemas.ts` — Zod schemas cho 5 JSON content, kiểm tra slug duy nhất, format `YYYY-MM`, `end >= start`, đủ `en`/`vi`, URL an toàn (từ chối `""` và `javascript:`).
  - `src/core/content/validator.ts` & `scripts/validate-content.ts` — phát hiện tham chiếu mồ côi, thiếu MDX/PDF hoặc chữ ký `%PDF` sai, gắn script `pnpm validate:content` trong `package.json`.
  - `src/core/content/loaders.ts` & `src/core/content/projects.ts` (`import "server-only"`) — `getProfile`, `getExperience`, `getMetrics`, `getUiDictionary`, `getProjects` (chỉ trả published, sort theo `order`, không mang body MDX), `getPublishedProjectSlugs`, `getCase` (biên dịch MDX trên server qua `compileMDX`, trả `null` cho draft/slug sai).
  - `next.config.ts` — thêm `redirects()` `/` → `/en`, thêm `transpilePackages: ["next-mdx-remote"]` để tránh lỗi tạo junction point của Turbopack trong Windows sandbox, và tắt `cacheComponents`/`partialPrefetching` để prerender tĩnh 100% qua `generateStaticParams`.
  - `src/app/[locale]/{layout,page,not-found}.tsx` — di chuyển từ `src/app/{layout,page}.tsx` để xuất đúng `<html lang="en|vi">`, `generateStaticParams` và `notFound()` cho locale lạ.
  - `tests/unit/content-validation.test.ts`, `tests/unit/home-shell.test.tsx`, `docs/content-guide.md`.
  - `docs/evidence/04/verification.log` — lưu log kiểm chứng Phase 04.
- **Lệnh đã chạy & kết quả**:
  - `pnpm install --frozen-lockfile` → PASS (exit code 0)
  - `pnpm validate:content` → PASS (4 published / 4 total projects, 8 MDX files, 3 metrics, PDFs verified)
  - `pnpm lint` → PASS (exit code 0)
  - `pnpm exec next typegen` + `pnpm typecheck` → PASS (exit code 0)
  - `pnpm test` → PASS (5 files, 30 tests passed — gồm negative tests thiếu `vi`, trùng slug, draft, link `""`/`javascript:`, thiếu MDX/PDF, metric mồ côi)
  - `pnpm build` → PASS (static SSG `/en`, `/vi`, `/_not-found`)
  - `pnpm start --port 3099` → PASS (`/` → `307 /en`, `/en` → `200` `lang="en"`, `/vi` → `200` `lang="vi"`, `/fr` → `404`, `THREE_IN_STATIC=NONE`)
- **Vấn đề & giả định**:
  - `next.config.ts` đã bỏ `cacheComponents: true` (mặc định của `create-next-app`) vì xung đột với đọc file tĩnh bằng `fs.readFile` khi prerender `/en`, `/vi`, và thêm `transpilePackages: ["next-mdx-remote"]` để tránh lỗi `Access is denied` khi Turbopack tạo junction trong `.next/node_modules/`.
- **Bước tiếp theo**:
  - Đã chuyển tiếp sang Phase 05 theo yêu cầu người dùng.

## Phase 05 — Điều hướng và responsive shell

- **Trạng thái**: Hoàn thành, chờ review trước khi chuyển Phase 06.
- **Dependency đã thêm**:
  - `@radix-ui/react-dialog@^1.3.6`: nền tảng cho `Sheet` mobile có focus trap, đóng bằng `Escape` và trả focus về trigger.
- **File đã tạo / cập nhật**:
  - `content/ui.json` — bổ sung khóa EN/VI cho skip link, điều hướng desktop/mobile, đổi theme, đổi ngôn ngữ, footer note.
  - `src/app/globals.css` — thêm `--header-height: 68px`, `scroll-padding-top` trên `html` và `scroll-margin-top` trên `section[id]` để không bị sticky header che.
  - `src/shared/ui/sheet.tsx` — primitive `Sheet` trên `@radix-ui/react-dialog`.
  - `src/shared/layout/{nav-items.ts,desktop-nav.tsx,locale-switch.tsx,mobile-nav.tsx,header.tsx,footer.tsx}` — header sticky 68px, active section qua `IntersectionObserver` nhẹ, `LocaleSwitch` giữ path/query/hash và `aria-current="page"`, `MobileNav` tự đóng khi chọn link / Escape / resize `>=1024px`, footer với link đã sanitize.
  - `src/app/[locale]/layout.tsx` & `src/app/[locale]/page.tsx` — render skip link `#main-content`, `<Header />`, `<main id="main-content">`, `<Footer />`, cùng 6 section `#about`, `#experience`, `#projects`, `#skills`, `#education`, `#contact` có nội dung thật từ `content/`.
  - `tests/unit/navigation.test.tsx`, `tests/unit/home-shell.test.tsx`.
  - `docs/evidence/05/verification.log` — lưu log kiểm chứng Phase 05.
- **Lệnh đã chạy & kết quả**:
  - `pnpm install --frozen-lockfile` → PASS (exit code 0)
  - `pnpm validate:content` → PASS (4 published, 8 MDX, 3 metrics, PDFs verified)
  - `pnpm lint` → PASS (exit code 0)
  - `pnpm typecheck` → PASS (exit code 0)
  - `pnpm test` → PASS (6 files, 34 tests passed)
  - `pnpm build` → PASS (SSG `/en`, `/vi`, `/_not-found`)
  - `pnpm start --port 3099` → PASS (`/en` và `/vi` trả `200` với skip link, header, main, footer và 6 section ID; `/fr` trả `404`; `THREE_IN_STATIC=NONE`)
- **Vấn đề & giả định**:
  - Chưa chạy kiểm tra trình duyệt headless (Playwright) ở 320–1440px và zoom 200% trong phase này; sẽ thực hiện đầy đủ tại Phase 11 (`TESTING.md`) khi giao diện các section hoàn chỉnh.
- **Bước tiếp theo**:
  - Đã chuyển tiếp sang Phase 06 theo yêu cầu người dùng.

## Phase 06 — Hero và Architecture Cube

- **Trạng thái**: Hoàn thành, chờ review trước khi chuyển Phase 07.
- **Dependency đã thêm**:
  - `three@^0.188.0`, `@react-three/fiber@^9.8.2` (chỉ import động bên trong `src/features/hero/scene/**`, 0 byte trong initial/layout chunks).
  - `@types/three@^0.188.0` (devDependency).
- **File đã tạo / cập nhật**:
  - `content/ui.json` — thêm khóa EN/VI `heroCubeAlt`, `enable3d`, `disable3d`.
  - `src/features/hero/poster.tsx` — SVG isometric 3/4 dựng từ lưới 3×3×3 (`viewBox="0 0 420 420"`) với lõi `TH`, thích ứng `dark`/`light` qua CSS tokens, render hoàn toàn trên server.
  - `src/features/hero/scene/{materials.ts,cube.tsx,canvas.tsx}` — vật liệu PBR theo theme, `CanvasTexture` cho monogram `TH` ở `z=0.96`, 3 `InstancedMesh` (`graphite`, `silver`, `accent`) + `RoundedBoxGeometry(0.88)`, intro 800ms, pointer damping tối đa ±7°, `frameloop="demand"`, DPR `1..1.5`, lắng nghe `webglcontextlost` và dispose đầy đủ khi unmount.
  - `src/features/hero/cube-gate.tsx` — client gate không import tĩnh Three.js; kiểm tra `prefers-reduced-motion`, `saveData`, WebGL capability, viewport `<768px` (kèm nút bật/tắt 3D), `IntersectionObserver`, `visibilitychange`, timeout 5s và `CubeErrorBoundary` trả về poster.
  - `src/features/hero/hero.tsx` & `src/app/[locale]/page.tsx` — bố cục Hero 7/5 desktop (CTAs trước poster trên mobile) và dải 3 metrics.
  - `tests/unit/hero-cube.test.tsx`.
  - `docs/evidence/06/verification.log` — log kiểm chứng Phase 06.
- **Lệnh đã chạy & kết quả**:
  - `pnpm install --frozen-lockfile` → PASS (exit code 0)
  - `pnpm validate:content` → PASS
  - `pnpm lint` → PASS (exit code 0)
  - `pnpm typecheck` → PASS (exit code 0)
  - `pnpm test` → PASS (7 files, 38 tests passed)
  - `pnpm build` → PASS (`0ztvcebbuocrx.js` 935,457 bytes là chunk duy nhất chứa Three.js, chỉ tải động qua `CubeGate`)
  - `pnpm start --port 3099` → PASS (`/en` và `/vi` trả `200`, H1 `Lê Hồng Trung Hải` và SVG poster `TH` có sẵn trong HTML SSR)
- **Vấn đề & giả định**:
  - Chưa chạy kiểm thử trình duyệt thật với GPU (FPS, `renderer.info`, heap qua 10 lần điều hướng, screenshot visual) trong phase này; sẽ thực hiện đầy đủ tại Phase 11 (`TESTING.md` / `PERFORMANCE.md`).
- **Bước tiếp theo**:
  - Đã chuyển tiếp sang Phase 07 theo yêu cầu người dùng.

## Phase 07 — Highlights, About và Work Experience

- **Trạng thái**: Hoàn thành, chờ review trước khi chuyển Phase 08.
- **Dependency đã thêm**:
  - `@radix-ui/react-accordion@^1.3.6`: nền tảng Accordion cho 3 dự án tại MEBISOFT.
- **File đã tạo / cập nhật**:
  - `src/core/i18n/dates.ts` — `formatYearMonth` và `formatDateRange` chuẩn UTC qua `Intl.DateTimeFormat` theo locale, không đổi `2026-12` thành `Present`.
  - `src/shared/ui/accordion.tsx` — primitive `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`.
  - `src/features/profile/highlights.tsx` — dải 3 metrics (`>90/100`, `4`, `16`) kèm tên dự án và `source` rõ ràng.
  - `src/features/profile/about.tsx` — bố cục chữ + thẻ thông tin monogram `TH` và học vấn (không dùng ảnh stock/avatar giả, không tự suy số năm).
  - `src/features/experience/{experience.tsx,experience-accordion.tsx}` — 2 cột desktop (cột trái sticky tên công ty `MEBISOFT Joint Stock Company`, vai trò `Frontend Developer`, thời gian), cột phải Accordion 3 việc theo đúng thứ tự (`Multi-Tenant B2B SaaS Portal` mở sẵn, `MebiFarm & Mebieco`, `MEBISOFT Corporate Website`), không gắn `Smart EV`.
  - `src/features/hero/hero.tsx` & `src/app/[locale]/page.tsx` — tách metrics sang `Highlights`, ghép `Highlights`, `About`, `Experience`.
  - `tests/unit/experience-profile.test.tsx`.
  - `docs/evidence/07/verification.log` — lưu log kiểm chứng Phase 07.
- **Lệnh đã chạy & kết quả**:
  - `pnpm install --frozen-lockfile` → PASS (exit code 0)
  - `pnpm validate:content` → PASS
  - `pnpm lint` → PASS (exit code 0)
  - `pnpm typecheck` → PASS (exit code 0)
  - `pnpm test` → PASS (8 files, 43 tests passed)
  - `pnpm build` → PASS (SSG `/en`, `/vi`, `/_not-found`)
  - `pnpm start --port 3099` → PASS (`/en` và `/vi` trả `200`, đủ `>90/100`, `MEBISOFT Joint Stock Company` và 3 dự án trong HTML SSR)
- **Vấn đề & giả định**:
  - Link từ Highlights/Experience sang `/[locale]/projects/[slug]` sẽ được gắn ở Phase 08 khi các route chi tiết case study được tạo (tránh link chết).
- **Bước tiếp theo**:
  - Đã chuyển tiếp sang Phase 08 theo yêu cầu người dùng.

## Phase 08 — Danh sách và case study

- **Trạng thái**: Hoàn thành, chờ review trước khi chuyển Phase 09.
- **Dependency đã thêm**: Không (tái sử dụng `next-mdx-remote`, `zod`, `lucide-react`).
- **File đã tạo / cập nhật**:
  - `content/ui.json` — bổ sung khóa EN/VI cho danh sách và trang chi tiết case study.
  - `src/core/content/projects.ts` — hỗ trợ truyền `components` vào `compileMDX` mà không import `react` trong `core`.
  - `src/features/projects/mdx-components.tsx` — typography `max-w-[68ch]` cho MDX (không nhân đôi `h1`).
  - `src/features/projects/system-diagram.tsx` — sơ đồ SVG kiến trúc kèm nhãn `Illustration` / `Hình minh họa` và `<figcaption>` mô tả cho Smart EV (Mobile/CMS ⇄ REST API ⇄ MQTT ⇄ ESP32, API ⇄ PostgreSQL, API → SignalR → Clients), SaaS (`core → shared → domain → app`), MebiFarm (`Next.js SSR → Browser → TanStack Query Cache → REST API`), và MEBISOFT (`Bilingual HTML + SEO → Nginx Cache`).
  - `src/features/projects/{featured-projects.tsx,project-list.tsx,project-story.tsx}` — mục featured ưu tiên Smart EV, trang danh sách phân loại `work`/`project` kèm fallback khi rỗng, trang chi tiết 1 `<h1>`, ẩn demo/repo khi `null`, điều hướng `nextProject` quay vòng.
  - `src/app/[locale]/projects/page.tsx` & `src/app/[locale]/projects/[slug]/page.tsx` — `generateStaticParams` (2 danh sách + 8 case), `generateMetadata`, `notFound()` cho slug không hợp lệ/draft.
  - `src/features/profile/highlights.tsx`, `src/features/experience/{experience.tsx,experience-accordion.tsx}`, `src/app/[locale]/page.tsx` — gắn liên kết tới case study tương ứng.
  - `tests/unit/projects-routes.test.tsx`, `tests/unit/home-shell.test.tsx`, `tests/unit/experience-profile.test.tsx`.
  - `docs/evidence/08/verification.log` — lưu log kiểm chứng Phase 08.
- **Lệnh đã chạy & kết quả**:
  - `pnpm validate:content` → PASS
  - `pnpm lint` → PASS (exit code 0)
  - `pnpm typecheck` → PASS (exit code 0)
  - `pnpm test` → PASS (9 files, 50 tests passed)
  - `pnpm build` → PASS (SSG 15 trang tĩnh)
  - `pnpm start --port 3099` → PASS (2 URL danh sách + 8 URL case trả `200`, `/en/projects/invalid-slug` trả `404`)
- **Vấn đề & giả định**:
  - Kiểm thử trình duyệt E2E back/forward thực tế trên Chromium sẽ chạy ở Phase 11 (`TESTING.md`).
- **Bước tiếp theo**:
  - Đã chuyển tiếp sang Phase 09 theo yêu cầu người dùng.

## Phase 09 — Kỹ năng, học vấn, CV và liên hệ

- **Trạng thái**: Hoàn thành, chờ review trước khi chuyển Phase 10.
- **Dependency đã thêm**: Không.
- **File đã tạo / cập nhật**:
  - `content/ui.json` — bổ sung nhãn EN/VI cho Skills, Education, Contact và Resume.
  - `src/core/content/resumes.ts` (`import "server-only"`) — đọc dung lượng file thật từ `public/resumes/` qua `resolveSafePath`.
  - `src/features/skills/skills.tsx` — gom nhóm công nghệ có thật từ `projects` thành 3 nhóm và liên kết tới case study tương ứng (không tự chấm sao/%).
  - `src/features/profile/education.tsx` — hiển thị HUTECH `2022–2026`, `GPA 3.48/4.00`, `Top 7 · 2024`, `B1 · 2025`.
  - `src/features/contact/{copy-email.tsx,contact.tsx}` — email `mailto:`, nút copy theo user gesture với `aria-live="polite"`, fallback input chọn thủ công khi clipboard bị chặn, và link GitHub/LinkedIn (không thêm số điện thoại lên homepage).
  - `src/features/resume/resume-cards.tsx` & `src/app/[locale]/resume/page.tsx` — 2 cột desktop cho `Frontend Developer` và `Full-Stack Developer`, dùng thẻ `<a>` thuần (`download` và `target="_blank" rel="noopener noreferrer"`) nên không prefetch PDF trên trang chủ.
  - `src/shared/layout/{header.tsx,mobile-nav.tsx}`, `src/features/hero/hero.tsx`, `src/app/[locale]/page.tsx` — gắn link `/[locale]/resume` lên Header/MobileNav/Hero CTA và ghép `Skills`, `Education`, `Contact`.
  - `tests/unit/skills-contact-resume.test.tsx`, `tests/unit/navigation.test.tsx`.
  - `docs/evidence/09/verification.log` — lưu log kiểm chứng Phase 09.
- **Lệnh đã chạy & kết quả**:
  - `pnpm validate:content` → PASS
  - `pnpm lint` → PASS (exit code 0)
  - `pnpm typecheck` → PASS (exit code 0)
  - `pnpm test` → PASS (10 files, 56 tests passed)
  - `pnpm build` → PASS (SSG 17 trang tĩnh, gồm `/en/resume` và `/vi/resume`)
  - `pnpm start --port 3099` → PASS (`HOME_CONTAINS_PDF_URL=False`, `/en/resume` & `/vi/resume` trả `200`, cả hai PDF trả `200 application/pdf` và magic bytes `%PDF`)
- **Vấn đề & giả định**:
  - Hai file PDF vẫn đang được ignore trong `.gitignore` (`/public/resumes/*.pdf`) để không công bố công khai trước khi bạn duyệt ở Phase 12.
- **Bước tiếp theo**:
  - Đã chuyển tiếp sang Phase 10 theo yêu cầu người dùng.

## Phase 10 — Chuyển động và hoàn thiện trải nghiệm

- **Trạng thái**: Hoàn thành, chờ review trước khi chuyển Phase 11.
- **Dependency đã thêm**:
  - `motion@^15.0.3`: dùng qua `LazyMotion` (`domAnimation`, `strict`) + `m.div` + `MotionConfig reducedMotion="user"`.
- **File đã tạo / cập nhật**:
  - `src/shared/motion/{motion-provider.tsx,reveal.tsx}` — `MotionProvider` hỗ trợ `reducedMotion="user"`, `Reveal` reveal-once (`once: true`, `y` tối đa `16px`, stagger `60ms` tối đa 4 item, easing `[0.22, 1, 0.36, 1]`, không đặt `opacity: 0` để HTML SSR đọc được ngay).
  - `src/app/globals.css` — thêm `.motion-card` và `.motion-arrow` chỉ kích hoạt trong `@media (hover: hover) and (pointer: fine)`.
  - `src/app/[locale]/{layout.tsx,page.tsx}`, `src/features/hero/hero.tsx`, `src/features/projects/{featured-projects.tsx,project-list.tsx}` — bọc `MotionProvider`, gắn `Reveal` cho cụm CTA Hero (`8px`) và các section dưới Hero (`12px`, giữ nguyên `<h1>` tĩnh).
  - `tests/unit/setup.ts`, `tests/unit/motion.test.tsx`, `tests/unit/home-shell.test.tsx`.
  - `docs/evidence/10/verification.log` — lưu log kiểm chứng và số đo chunk JS.
- **Lệnh đã chạy & kết quả**:
  - `pnpm install --frozen-lockfile` → PASS (exit code 0)
  - `pnpm lint` → PASS (exit code 0)
  - `pnpm typecheck` → PASS (exit code 0)
  - `pnpm test` → PASS (11 files, 57 tests passed)
  - `pnpm build` → PASS (17 trang tĩnh)
  - Đo `.next/static/chunks/*.js`: tổng các chunk non-3D trên toàn bộ app là `252.37 KiB` gzip; chunk 3D riêng là `240.27 KiB` gzip (`<= 1 MiB`).
  - `pnpm start --port 3099` → PASS (`EN_STATUS=200`, `VI_STATUS=200`, `HAS_H1=True`, `HAS_OPACITY_0=False`).
- **Vấn đề & giả định**:
  - Số đo `252.37 KiB` gzip là tổng tất cả file trong `.next/static/chunks/`, chưa tách riêng transfer của một lần cold load `/en`; số đo per-route và DevTools/Lighthouse sẽ thực hiện ở Phase 11.
- **Bước tiếp theo**:
  - Đã chuyển tiếp sang Phase 11 theo yêu cầu người dùng.

## Phase 11 — SEO, accessibility và performance

- **Trạng thái**: Hoàn thành, chờ review trước khi chuyển Phase 12.
- **Dependency đã thêm**:
  - `@playwright/test@^1.66.1`, `@axe-core/playwright@^4.14.1` (devDependencies, 0 byte production bundle).
- **File đã tạo / cập nhật**:
  - `package.json` — thêm script `"test:e2e": "playwright test"`.
  - `src/core/seo/metadata.ts` (`import "server-only"`) — `buildPageMetadata` (canonical duy nhất, `hreflang` `en`/`vi`/`x-default`, `og:locale`, `robots` noindex mặc định khi `ALLOW_INDEXING!=true`), `serializeJsonLd` (escape `<` thành `\u003c`), `buildPersonJsonLd`, `buildCreativeWorkJsonLd`.
  - `src/app/[locale]/opengraph-image.tsx` — ảnh OG `1200×630` cho `TrungHai.` / `Lê Hồng Trung Hải`.
  - `src/app/sitemap.ts` & `src/app/robots.ts` — xuất 14 URL nội dung khi `ALLOW_INDEXING=true` và rỗng/`Disallow: /` khi preview/noindex.
  - `src/app/[locale]/{layout.tsx,page.tsx,projects/page.tsx,projects/[slug]/page.tsx,resume/page.tsx}` — gắn `generateMetadata` và JSON-LD (`Person`, `CreativeWork`).
  - `src/features/profile/highlights.tsx` — sửa lỗi Axe `definition-list` (chuyển `<dl>` chứa `<p>` sang `<ul>`/`<li>`).
  - `playwright.config.ts`, `tests/unit/seo.test.ts`, `tests/e2e/portfolio.spec.ts`.
  - `docs/evidence/11/verification.log` — lưu log kiểm chứng Phase 11.
- **Lệnh đã chạy & kết quả**:
  - `pnpm validate:content` → PASS
  - `pnpm lint` → PASS (exit code 0)
  - `pnpm typecheck` → PASS (exit code 0)
  - `pnpm test` → PASS (12 files, 60 tests passed)
  - `pnpm build` → PASS (19 route SSG/static + `/robots.txt` + `/sitemap.xml` + `/[locale]/opengraph-image`)
  - `pnpm test:e2e` (Chrome trên `next start --port 3101`) → PASS (6/6 tests, 37.0s):
    - Flow EN → Smart EV → VI → Resume → PDF (`200 application/pdf`, `%PDF`), 0 console/page errors
    - Canonical duy nhất, `hreflang`, JSON-LD, 404 cho slug sai
    - Responsive 320–1440px không tràn ngang
    - Axe 0 lỗi `serious`/`critical` ở dark và light theme
    - Reduced motion giữ poster SVG, không tải chunk 3D
    - Lab CLS `0.0000` trên cả 4 route đo 3 lượt
- **Vấn đề & giả định**:
  - Chưa chạy `lighthouse` CLI riêng (chưa cài trong môi trường) và chưa đo FPS trên GPU rời; đã đo lab CLS (`0.0000`) và transfer JS cold-load trực tiếp bằng Playwright trên bản production.
- **Bước tiếp theo**:
  - Chờ người dùng review Phase 11; sau khi được duyệt sẽ triển khai Phase 12 (`phases/12-release.md`).
