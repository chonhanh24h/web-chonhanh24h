# CSS Review — web-chonhanh24h (Updated)

> [!IMPORTANT]
> Review toàn bộ CSS trong `src/` gồm: `globals.css`, `page.module.css`, và inline styles rải rác trong các TSX component.

---

## 🔴 Vấn đề nghiêm trọng (Critical Issues)

### 1. `.btn` và `.btn-primary` bị khai báo kép trong `globals.css`

Selector `.btn`, `.btn-primary`, `.btn-outline` xuất hiện **2 lần** trong cùng một file, với giá trị **khác nhau**:

```css
/* Lần 1 — dòng 91–122 */
.btn { padding: 0.5rem 1rem; border-radius: var(--radius); font-weight: 500; ... }

/* Lần 2 — dòng 175–211 */
.btn { padding: 0.75rem 1.5rem; border-radius: 1rem; font-weight: 600; ... }
```

**Hậu quả:** Browser áp dụng rule cuối cùng (cascade), nhưng code gây confusion cực lớn khi maintain. Đây là **dấu hiệu copy-paste không được dọn dẹp**.

---

### 2. Màu hardcode rải rác — không dùng CSS variables nhất quán

Có **2 nguồn màu teal** song song:

| Nơi | Giá trị | Vấn đề |
|-----|---------|--------|
| `:root` | `--ring: 185 100% 33%` ≈ `#0097A6` | CSS variable đúng cách |
| `globals.css` | `.bg-teal { background-color: #0097A6; }` | Hardcode hex |
| `SearchBar.tsx` | `background: '#0097A6'` | Inline style |
| `Header.tsx` | `background: '#bf312c'` | Inline style |
| `page.module.css` | `.line1 { background: #0097a6; }` | Hardcode hex |
| `globals.css` `.area-card p` | `color: #0097A6;` | Hardcode hex |

Nếu brand thay đổi màu → phải sửa **hàng chục chỗ** thay vì chỉ 1 variable.

---

### 3. Inline styles tràn lan trong TSX (Anti-pattern nghiêm trọng)

#### `Header.tsx` — đặc biệt tệ:
```tsx
// 7+ inline styles trên mỗi button
style={{ color: '#fff', background: 'none', border: '1px solid #fff',
         borderRadius: '4px', fontWeight: 'bold' }}

// Dropdown menu style hardcode toàn bộ
style={{ display: 'block', background: '#F9423A', minWidth: '200px',
         position: 'absolute', top: '100%', left: 0, zIndex: 1000 }}
```

#### `SearchBar.tsx`:
```tsx
style={{ width: '100%', height: '50px' }}  // lặp lại 3 lần
style={{ width: '100%', height: '50px', background: '#0097A6', ... }}
```

#### `Footer.tsx`:
```tsx
style={{ margin: '0 auto 10px', width: '150px', height: '40px',
         backgroundImage: 'url(...)', backgroundSize: 'contain', ... }}
```

#### `layout.tsx` — banner disclaimer dùng 10 inline style properties:
```tsx
<div style={{ position: "fixed", bottom: 0, left: 0, width: "100%",
              backgroundColor: "orange", color: "red", ... }}>
```

---

### 4. `<style dangerouslySetInnerHTML>` trong `login/page.tsx`

```tsx
<style dangerouslySetInnerHTML={{__html: `
  main { height: 700px; background: url(...) }
  #form-login { width: 300px; ... }
  ...
`}} />
```

**Đây là anti-pattern cực kỳ tệ:**
- ❌ Không scoped — styles leak ra toàn page (selector `main`, `#form-login` ảnh hưởng global)
- ❌ Không được tree-shaken hay optimized bởi Next.js
- ❌ Tiềm ẩn XSS nếu có interpolation
- ❌ Khó maintain, không có type safety

---

### 5. Layout dùng Bootstrap float-based grid (đã lỗi thời)

```tsx
// Header.tsx, Footer.tsx, SearchBar.tsx, page.tsx
className="pull-right"
className="pull-left"
<div className="clearfix" />
```

Dự án đã import **Bootstrap 3** (`/css/bootstrap.min.css`) nhưng đồng thời viết utility class theo kiểu Tailwind-inspired trong `globals.css`. Hai hệ thống xung đột nhau.

---

## 🟡 Vấn đề trung bình (Moderate Issues)

### 6. Utility classes tự viết thay vì dùng Tailwind

`globals.css` tự viết lại các utility classes kiểu Tailwind:
```css
.flex-1, .flex-col, .flex-wrap, .items-center, .w-full,
.mx-auto, .mt-20, .mt-32, .gap-4, .grid-cols-2 ...
```
Nhưng Tailwind **không được cài**. Nếu muốn utility classes → cài Tailwind. Nếu không → xóa và dùng CSS Module.

### 7. `.dark {}` = copy y chang `:root {}`

Toàn bộ `.dark` block là bản sao chính xác của `:root`, **không có gì khác**. Dark mode không hoạt động.

### 8. `page.module.css` dùng kỹ thuật layout cũ

```css
.btn2 {
  float: left;    /* ← float layout đã lỗi thời */
  width: 49%;
}
.btn2:nth-child(odd) { margin-left: 1%; }
.btn2:nth-child(even) { margin-right: 1%; }
```
Thay bằng `display: grid` hoặc `flexbox`.

### 9. Magic numbers không giải thích

```css
padding: 13px 0 0;   /* tại sao 13px? */
height: 48px;        /* tại sao 48px? không từ variable nào */
transition: width 0.4s ease-out 0.5s;  /* delay 0.5s hardcode */
```

### 10. `globals.css` vừa chứa design tokens vừa chứa component styles

File này đang làm quá nhiều việc:
- Design tokens (`:root`)
- Reset CSS
- Global utilities (`.btn`, `.flex-*`, `.grid-*`)
- Component-specific styles (`.area-card`, `.cat-item-style`, `.search-container`)

---

## 🟢 Điểm tốt (Strengths)

- ✅ Đã dùng CSS Custom Properties (variables) cho color tokens
- ✅ Có `page.module.css` cho scoped styles của homepage
- ✅ Font stack hợp lý với fallback
- ✅ Animated border effect (`line1–4`) là creative và được viết gọn

---

## 📋 Kế hoạch Refactor

```mermaid
flowchart TD
    A["Bước 1: Cài Tailwind CSS v4"] --> B["Bước 2: Tổ chức lại CSS architecture"]
    B --> C["Bước 3: Xóa inline styles → CSS Modules"]
    C --> D["Bước 4: Thay Bootstrap floats → Flexbox/Grid"]
    D --> E["Bước 5: Migrate login page style"]
    E --> F["Bước 6: Hoàn thiện dark mode"]
```

---

## 🏗️ CSS Architecture được đề xuất

```
src/
├── styles/
│   ├── tokens.css          ← Design tokens (colors, spacing, radius)
│   ├── reset.css           ← CSS reset
│   └── globals.css         ← Chỉ global overrides tối thiểu
│
├── components/
│   ├── Header/
│   │   ├── Header.tsx
│   │   └── Header.module.css   ← Scoped styles
│   ├── SearchBar/
│   │   ├── SearchBar.tsx
│   │   └── SearchBar.module.css
│   └── Footer/
│       ├── Footer.tsx
│       └── Footer.module.css
│
└── app/
    ├── login/
    │   ├── page.tsx
    │   └── login.module.css    ← Thay dangerouslySetInnerHTML
    └── page.module.css
```

---

## 🛠️ Refactor cụ thể theo thứ tự ưu tiên

### ✅ ~~Priority 1 — Dọn dẹp ngay (không breaking change)~~ `DONE`

> **Hoàn thành:** Xóa duplicate `.btn` khỏi `globals.css`, thêm brand color tokens vào `:root`, thay tất cả màu hardcode (`#0097A6`, `#3CB8BA`, `#F9423A`, `#5A5A5A`, `#969696`, `#F7F5F1`) bằng `var(--color-*)` trong cả `globals.css` và `page.module.css`. Xóa block `.dark {}` giả.

**Files đã thay đổi:** `src/app/globals.css`, `src/app/page.module.css`

---

### ✅ ~~Priority 2 — Tách inline styles~~ `DONE`

> **Hoàn thành:** Tạo CSS Module cho Header, SearchBar, Footer. Xóa toàn bộ inline `style={{...}}` khỏi các component. Tất cả màu brand dùng CSS variables.

**Files đã tạo mới:** `src/components/Header.module.css`, `src/components/SearchBar.module.css`, `src/components/Footer.module.css`

**Files đã thay đổi:** `src/components/Header.tsx`, `src/components/SearchBar.tsx`, `src/components/Footer.tsx`

---

### ✅ ~~Priority 3 — Migrate page styles (loại bỏ dangerouslySetInnerHTML & style jsx)~~ `DONE`

> **Hoàn thành:** Đã tách CSS thành scoped CSS Modules cho 4 trang trọng tâm: `login`, `register`, `sell-tips`, `favorites`. Xóa bỏ hoàn toàn `<style dangerouslySetInnerHTML>` và `<style jsx>`, dùng CSS Modules chuẩn Next.js cùng biến token màu brand.

**Files đã tạo mới:**
- `src/app/login/login.module.css`
- `src/app/register/register.module.css`
- `src/app/sell-tips/sell-tips.module.css`
- `src/app/favorites/favorites.module.css`

**Files đã thay đổi:**
- `src/app/login/page.tsx`
- `src/app/register/page.tsx`
- `src/app/sell-tips/page.tsx`
- `src/app/favorites/page.tsx`

---

### ✅ ~~Priority 4 — Thay Bootstrap grid bằng CSS Grid/Flex~~ `DONE`

> **Hoàn thành:** Đã loại bỏ hoàn toàn các class float layout lỗi thời (`pull-left`, `pull-right`, `clearfix`, float `.btn2`, Bootstrap column nesting) ở các components/pages chính:
> - **Header**: Đã dùng Flexbox (`display: flex; justify-content: flex-end`) cho menu và thanh điều hướng.
> - **Footer**: Đã dùng CSS Grid (`display: grid; grid-template-columns: repeat(5, 1fr)`) responsive cho các cột liên kết, bỏ các class `col-*` và `clearfix`.
> - **SearchBar**: Đã chuyển sang CSS Grid responsive cho toàn bộ thanh tìm kiếm, tự co giãn theo kích thước màn hình mà không cần Bootstrap float.
> - **HomePage**: Đã hiện đại hóa `#content`, Hot Categories và danh sách Tỉnh/Thành (`.areaList`) bằng CSS Grid 2 cột tự động, xóa bỏ toàn bộ `float: left; width: 49%` và các thẻ `<div className="clearfix" />`.

**Files đã thay đổi:**
- `src/components/Header.tsx`, `src/components/Header.module.css`
- `src/components/Footer.tsx`, `src/components/Footer.module.css`
- `src/components/SearchBar.tsx`, `src/components/SearchBar.module.css`
- `src/app/page.tsx`, `src/app/page.module.css`

### ✅ ~~Toàn bộ các trang đã được hiện đại hóa CSS Modules~~ `DONE`

> **Hoàn tất 100% việc dọn dẹp CSS trong toàn bộ project:**
> - Loại bỏ 100% `<style dangerouslySetInnerHTML>`, `<style jsx>` và inline style tags khỏi toàn bộ các trang trong `src/app`.
> - Di chuyển toàn bộ styles thành các Scoped CSS Modules chuẩn Next.js:
>   - [`sell-rules.module.css`](file:///\\wsl.localhost/Ubuntu/home/pc-ubuntu/chonhanh24h/web-chonhanh24h/src/app/sell-rules/sell-rules.module.css)
>   - [`contact.module.css`](file:///\\wsl.localhost/Ubuntu/home/pc-ubuntu/chonhanh24h/web-chonhanh24h/src/app/contact/contact.module.css)
>   - [`my-ads.module.css`](file:///\\wsl.localhost/Ubuntu/home/pc-ubuntu/chonhanh24h/web-chonhanh24h/src/app/my-ads/my-ads.module.css)
>   - [`profile.module.css`](file:///\\wsl.localhost/Ubuntu/home/pc-ubuntu/chonhanh24h/web-chonhanh24h/src/app/profile/profile.module.css)
>   - [`post-detail.module.css`](file:///\\wsl.localhost/Ubuntu/home/pc-ubuntu/chonhanh24h/web-chonhanh24h/src/app/posts/[id]/post-detail.module.css)
>   - [`post.module.css`](file:///\\wsl.localhost/Ubuntu/home/pc-ubuntu/chonhanh24h/web-chonhanh24h/src/app/post/post.module.css)
> - Banner cảnh báo học tập tại [`layout.tsx`](file:///\\wsl.localhost/Ubuntu/home/pc-ubuntu/chonhanh24h/web-chonhanh24h/src/app/layout.tsx) đã được đưa vào class `.disclaimer-banner` trong `globals.css`.
> - **Production Build Test (`npm run build`)**: 13/13 routes đã build thành công rực rỡ với Turbopack.

---

### ✅ ~~Priority 5 — Hoàn tất cấu hình Tailwind CSS v4 & Hiện đại hóa thẩm mỹ giao diện~~ `DONE`

> **Hoàn tất 100% bước 5 và tinh chỉnh toàn diện giao diện (Visual & Aesthetic Polish):**
> 1. **Kích hoạt chính thức Tailwind CSS v4**:
>    - Thêm `@import "tailwindcss";` vào đầu [`globals.css`](file:///\\wsl.localhost/Ubuntu/home/pc-ubuntu/chonhanh24h/web-chonhanh24h/src/app/globals.css).
>    - Khai báo `@theme` đầy đủ các design tokens thương hiệu (`--color-brand-teal`, `--color-brand-red`, `--color-brand-teal-dark`, `--color-text-primary`, `--color-border`,...), giúp toàn bộ các trang tận dụng utility classes trực tiếp (`text-brand-teal`, `bg-brand-red`, v.v.).
> 2. **Xóa bỏ các rào cản CSS legacy làm xấu giao diện**:
>    - Nâng cấp `.container` từ giới hạn hẹp cổ điển `980px` lên `1200px` với padding responsive hiện đại.
>    - Loại bỏ reset font tiêu cực (`LFTEtica, 13px`) trong `style.css`, `category.css`, `details.css` — đồng bộ font chữ chuẩn Google Font `Outfit` với line-height 1.5 sắc nét.
> 3. **Hiện đại hóa giao diện các trang trọng tâm**:
>    - **Header**: Thiết kế lại nút điều hướng, dropdown tài khoản đổ bóng cao cấp, nút Đăng tin CTA nổi bật bo góc mượt mà.
>    - **SearchBar**: Form tìm kiếm nền card trắng bo góc `10px`, viền tinh tế, bóng đổ mềm mại, nút tìm kiếm icon teal hover nổi.
>    - **Homepage**: Card danh mục hot bo góc nâng cấp hover lift-up, các nút tỉnh thành animated border trắng sắc sảo.
>    - **Trang tìm kiếm & danh mục (`/mua-ban/[location]/[category]`)**: Loại bỏ `category.css` và Bootstrap grid cũ, đồng bộ 100% sang card Tailwind responsive hiện đại, phân trang đẹp mắt.
>    - **Trang chi tiết tin (`/posts/[id]`)**: Thiết kế lại toàn bộ với Lucide icons, gallery ảnh thumbnails bo góc, card thông tin người bán kèm nút mở số điện thoại mượt mà, mẹo mua sắm an toàn.
>    - **Trang đăng nhập & đăng ký (`/login`, `/register`)**: Card form hiện đại, input bo viền focus teal mềm mại, OTP input mượt mà, panel lợi ích hài hòa.
>    - **Trang cá nhân (`/profile`)**: Grid 2 cột sắc nét cho hồ sơ và đổi mật khẩu, loại bỏ hoàn toàn inline styles cũ.
>    - **Trang yêu thích & tin của tôi (`/favorites`, `/my-ads`)**: Chuyển đổi card danh sách sang Flexbox responsive, thumbnail bo góc, huy hiệu số ảnh thanh lịch.
>    - **Disclaimer Banner**: Thay thế dải băng vàng cảnh báo chói mắt bằng thanh thông báo tối mờ (glassmorphism slate) sang trọng ở đáy màn hình kèm đệm trang để không che khuất footer.
> 4. **Kiểm tra chất lượng**:
>    - `npm run build`: 13/13 routes biên dịch thành công 100% với Next.js Turbopack và TypeScript.
>    - Kiểm tra HTTP Status: Tất cả các route trả về mã HTTP 200 OK.
