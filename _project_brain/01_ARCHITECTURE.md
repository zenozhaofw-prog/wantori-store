# WANTORI 独立站架构与开发蓝图（01_ARCHITECTURE.md）

## 1. 设计令牌（Design Tokens）
请在基础 CSS（`assets/wantori-tokens.css`）中定义以下全局变量，全站复用：
- `--color-bg-primary`: `#FFFFFF`（主背景）
- `--color-bg-soft`: `#FAF6F8`（柔雾浅粉灰：信任栏、订阅栏、甲型胶囊底）
- `--color-bg-dark`: `#111111`（顶部公告栏、主按钮、暗色横幅、统一黑底页脚）
- `--color-text-primary`: `#111111`
- `--color-text-secondary`: `#555555`
- `--color-accent-pink`: `#E84A8A`（玫粉：BEST/NEW/10% OFF 徽章、手绘爱心/星形 SVG、斜体粉字）
- `--color-accent-pink-soft`: `#FCE4EE`（浅樱花粉：选中态与活动标签底色）
- `--color-tape-lavender`: `#BFA8E8` / `--color-tape-yellow`: `#F4E49C` / `--color-tape-mint`: `#C2F0D5`（首页首屏胶带标签色）
- `--color-border`: `#EAE5E7`
- `--font-display`: `'Playfair Display', Georgia, serif`（斜体用于所有板块大标题，如 *Shop by Category*、*The Nail Playground*）
- `--font-body`: `'DM Sans', 'Plus Jakarta Sans', sans-serif`（正文、导航、价格、按钮）
- `--font-script`: `'Caveat', 'Dancing Script', cursive`（手写粉色标语 *A Little Play, Every Day.*）
- `--radius-card`: `12px` / `--radius-btn`: `4px` / `--radius-pill`: `999px`

## 2. 全局头尾与站点地图（Sitemap）
- **顶部黑底公告栏（Announcement Bar）**：左侧语言切换 `EN ∨`；中间 `Free Shipping Over $49 | 10% Off Your First Order | Easy Returns`；右侧 `Help | Contact | Track Order`。
- **白底吸顶主导航（Header）**：左 `WANTORI®` SVG Logo；中 `Home`、`Nails ∨`、`Lenses ∨`、`Lashes ∨`、`Fragrance ∨`、`Editorial`（带下拉二级分类）；右搜索、账号、心愿单、购物车（带玫粉数量角标）。
- **统一黑底页脚（Footer）**：左 `WANTORI®` + 粉色手写标语 `A Little Play, Every Day. ♡` + 版权；中 3 列（`Shop`、`About`、`Help`）；右 `Follow Us`（IG / TikTok / YouTube / Pinterest）；最底行 `Terms of Service | Privacy Policy`。
- **核心 URL 结构**：
  - `/`（首页）
  - `/pages/nails`、`/pages/lenses`、`/pages/lashes`、`/pages/fragrance`（4 大杂志风品类频道页）
  - `/collections/nails`、`/collections/lenses`、`/collections/lashes`、`/collections/fragrance`（标准筛选列表页）
  - `/products/<handle>`（按品类分别绑定 `product.nails` / `product.lenses` / `product.lashes` / `product.fragrance`）
  - `/blogs/editorial`（编辑部杂志首页及文章页）

## 3. 逐页 Shopify Section 模块拆解（全部须支持后台 Schema 可视化编辑）

### 页面 1：首页（`templates/index.json`，对应 `01_Homepage_首页.jpg`）
1. `custom-hero-collage.liquid`：4 象限斜切拼贴底图（含 4 色倾斜胶带标签 NAILS/LENSES/LASHES/FRAGRANCE）+ 居中不规则白底卡片（WANTORI® + 粉字标语 + 手绘爱心 SVG + 黑色 `SHOP NOW →` 按钮）+ 右下角深色角标 `THE BEAUTY PLAYGROUND`。
2. `custom-trust-bar.liquid`：4 列浅粉灰信任栏（10% OFF / Free Shipping Over $49 / Easy Returns 30 Days / Member Perks）。
3. `custom-category-row.liquid`：左文（`Shop by Category`）+ 右 4 列品类图文卡片（底部暗色渐变 + 分类名与箭头）。
4. `custom-promo-ribbon.liquid`：黑底横条（星形图标 + 玫粉 `10% OFF` 块 + `Explore More Deals →`）。
5. `custom-product-row.liquid`（实例化 2 次）：`Best Sellers: Nails ♡` 与 `Best Sellers: Lenses ♡`（左栏标题+简介+`Shop All →`，右栏 4 列动态商品卡，绑定对应 Shopify Collection）。
6. `custom-editorial-banner.liquid`（浅底杂志款）：左侧 `WANTORI® THE BEAUTY PLAYGROUND`（玫粉大字），右侧黑白模特拼贴 + 粉色手绘皇冠 SVG。
7. `custom-product-row.liquid`（再实例化 2 次）：`Best Sellers: Lashes ♡` 与 `Best Sellers: Fragrance ♡`。
8. `custom-editorial-banner.liquid`（暗黑反转款）：深炭黑底 + 左白字标语 + 中间粉红手写品类列表 + 右侧黑白眼妆与香水图。
9. `custom-about-strip.liquid`：左横图 + 右 `ABOUT WANTORI` 介绍与 3 个小图标卖点（Playful / Confident / Everyday）。
10. `custom-editorial-preview.liquid`：左标题 + 右 3 篇动态读取自 `blogs.editorial` 的图文卡片。
11. `custom-pre-footer-bar.liquid`：3 列功能条（FAQ 入口 / Contact Us 入口 / 邮箱订阅框配玫粉箭头按钮）。

### 页面 2：穿戴甲频道（`templates/page.nails.json`，对应 `02_Nails_穿戴甲.jpg`）
1. `custom-channel-hero.liquid`（穿戴甲变体）：左文右拼贴，`WANTORI NAILS` / `The Nail Playground` / `Shop Nails →`。
2. `custom-trust-bar.liquid`（首项文案改为 `Salon-Ready Look In Minutes`）。
3. `custom-shape-pills.liquid`：左标题 `Shop by Shape` + 右 6 个高圆角淡粉胶囊卡（Square / Squoval / Round / Oval / Almond / Coffin，透明底甲片图 + 圆形右箭头，链接至对应筛选集合）。
4. `custom-dual-feature.liquid`：双栏风格专题卡（`THE Chrome Edit` | `SOFT GIRL Energy`），背景大图 + 左文 + 黑色按钮。
5. `custom-product-grid-full.liquid`：`Nails Best Sellers ☆`（顶部左右对齐标题与 `View All Nails →`，下方 4 列商品卡）。
6. `custom-marquee-strip.liquid`：浅粉灰横向跑马灯条（带箭头控制与 `10% OFF` 徽章）。
7. `custom-inspiration-strip.liquid`：左 `Nail Inspiration` + `Explore Looks →` + 右 6 图横排灵感画廊。
8. `custom-brand-values-strip.liquid`：左黑白人像配 `WANTORI®` 胶带 + 中间宣言 + 右 3 图标。
9. `custom-faq-newsletter-split.liquid`：左 `Nails FAQ` 折叠手风琴（输出 `FAQPage` JSON-LD）+ 右 `Join Our Newsletter` 订阅框。

### 页面 3：美瞳频道（`templates/page.lenses.json`，对应 `03_Lenses_美瞳.jpg`）
1. `custom-channel-hero.liquid`（美瞳变体）：居中排版配左右模特与包装盒，`WANTORI® LENSES ♡` + `SHOP LENSES →`。
2. `custom-trust-bar.liquid`（标准 4 项）。
3. `custom-before-after.liquid`：**定制交互组件**——左文 `See the Difference` + 右宽幅真人眼部对比区，内置原生 JS/Pointer Events 拖拽滑块（支持鼠标与手机触控，含 BEFORE / AFTER 标签）。
4. `custom-lens-colors.liquid`：左 `Explore Lens Colors ☆` + `Shop All Lenses →`，右 8 个圆形美瞳花纹色卡（Brown / Gray / Olive / Green / Blue / Hazel / Violet / Pink）。
5. `custom-product-row.liquid`（美瞳增强版）：商品图右下角自动读取商品 Metafield `custom.lens_macro_image` 渲染圆形镜片微距徽章。
6. `custom-guide-banner.liquid`：浅薰衣草粉宽横幅（`Lens Guide: First Time Wearing Colored Contacts?` + `Read the Guide →`）。
7. `custom-choose-matrix.liquid`：左 `How to Choose Your Lenses` + 右 3 组图文选款卡（By Effect / By Eye Shape / By Occasion，点击标签可跳转对应筛选集合）。
8. `custom-lookbook-4col.liquid`：左 `Lens Looks & Inspiration ☆` + 右 4 张竖版滤镜人像卡（左下角标签 + 跳转箭头）。
9. `custom-faq-horizontal.liquid` + `custom-newsletter-bar.liquid`：横排下拉 FAQ 条 + 底部订阅条。

### 页面 4：假睫毛频道（`templates/page.lashes.json`，对应 `04_Lashes_假睫毛.jpg`）
1. `custom-channel-hero.liquid`（睫毛变体）：左人像 + 中大字（粉斜体 `Lifts, Defines, Transforms.`）+ 右睫毛盒与镊子。
2. `custom-visual-taxonomy.liquid`：左 `Shop by Lash Type` + 右 6 类卡片（Natural / Wispy / Volume / Cat-Eye / Clusters / Kits）。
3. `custom-product-row.liquid`（全宽加购版）：`Best Sellers ☆` 4 列卡片，底部带 Ajax 全宽黑色 `Add to Bag` 按钮。
4. `custom-trust-bar.liquid`（睫毛专属 4 项：Lightweight / Reusable 15+ wears / Easy to Apply / Cruelty-Free）。
5. `custom-tutorial-steps.liquid`：左 `How to Apply Lashes` + `Watch Full Tutorial →`，右 4 列编号步骤卡（`01`–`04`），点击播放按钮弹出模态框播放本地/Shopify 视频。
6. `custom-promo-ribbon.liquid`：黑底横幅，含可点击一键复制的折扣码框 `Use Code: LASH10`。
7. `custom-bundle-showcase.liquid`：左 `Lash Bundles & Starter Kits` + 中套装氛围大图 + 右 2 款高毛利套装卡（显示划线原价、粉色 `BEST VALUE / BUNDLE` 徽章与 `Add to Bag`）。
8. `custom-blog-faq-split.liquid`：左 `The Lash Guide ☆` 3 篇博客卡 + 右 `FAQs` 4 条折叠问答。
9. `custom-newsletter-bar.liquid`。

### 页面 5：香氛频道（`templates/page.fragrance.json`，对应 `05_Fragrance_香氛.jpg`）
1. `custom-channel-hero.liquid`（香氛变体）：左人像花瓣 + 中 `FRAGRANCE / A Curated Scent Hall ♡` + 右香水瓶。
2. `custom-visual-taxonomy.liquid`：`Discover by Scent Family` 6 张香调原料卡（FLORAL / MUSKY / WOODY / CITRUS / SWEET / FRESH）。
3. `custom-product-row.liquid`：`Best-Selling Fragrances ☆` 4 列商品卡。
4. `custom-scent-notes.liquid`：左 `Find Your Scent Mood` + 右 3 张图文卡（Top Notes / Heart Notes / Base Notes）。
5. `custom-layering-banner.liquid`：暗调氛围横幅（`The Art of Scent Layering ♡` + 白色圆角按钮 `Explore Layering Guide →`）。
6. `custom-gift-sets.liquid`：左 `Gift Sets & Discovery` + 右 3 张套装卡片（Discovery Set / Gift Set / Layering Set）。
7. `custom-brand-values-strip.liquid`（香氛故事版）：左香水特写 + 中 `The WANTORI Scent Story` + 右 3 图标。
8. `custom-faq-accordion.liquid` + `custom-newsletter-bar.liquid`。

### 页面 6：编辑部杂志页（`templates/blog.editorial.json`，对应 `06_Editorial_编辑部.jpg`）
1. `custom-editorial-cover.liquid`：黑白高反差杂志封面首屏（粉色 `COVER STORY` 倾斜胶带 + 大字 `THE BEAUTY OF PLAY ♡` + 右侧胶片边框视觉 + `Read the Cover Story →`）。
2. `custom-featured-articles.liquid`：左 `Featured Stories` + 右 3 篇置顶图文（带粉色分类徽章：BEAUTY GUIDE / RUNWAY / FRAGRANCE STORIES）。
3. `custom-article-filter-bar.liquid`：浅粉灰 6 图标分类筛选条（按 Blog Tags 过滤文章）。
4. `custom-runway-strip.liquid`：暗黑底横带，左 `RUNWAY & STREET STYLE` + 中 5 张黑白秀场图 + 右 `FASHION WEEK REPORT →`。
5. `custom-editorial-feature.liquid`：左黑白眼妆配 `WANTORI®` 胶带 + 右 `PLAYFUL BEAUTY, REAL EXPRESSION ♡` 深度专题推荐。
6. `custom-article-grid-4col.liquid`：左 `More Editorial Reads` + 右 4 列文章网格（动态分页）。
7. `custom-editorial-newsletter.liquid`：左黑白时尚切角图 + 右 `Join Our Newsletter ☆` 订阅区。

## 4. Shopify Metafields 字段规划表（后台须提前建好）
| 归属对象 | 命名空间与键（Namespace & Key） | 类型 | 用途 |
| :--- | :--- | :--- | :--- |
| Product | `custom.badge_text` | Single line text | 控制商品卡左上角玫粉标签（如 `BEST`、`NEW`、`BEST VALUE`） |
| Product | `custom.lens_macro_image` | File (Image) | 美瞳卡片右下角叠加的圆形镜片花纹微距图 |
| Product | `custom.before_after_images` | List of Files | 美瞳详情页 Before/After 对比滑块两张配图 |
| Product | `custom.nail_shape` | Single line text | 穿戴甲甲型（Square/Almond 等），用于筛选与 PDP 展示 |
| Product | `custom.kit_contents` | Rich text | 穿戴甲/假睫毛套装内含清单 |
| Product | `custom.specs_json` | JSON | 通用参数九宫格（美瞳 DIA/G.DIA/含水量；睫毛长度/复用次数；香水留香度） |
| Product | `custom.scent_notes` | JSON | 香氛前调/中调/后调名称与配图（Top/Heart/Base Notes） |
| Product | `custom.faq_items` | JSON / Metaobject | 商品页专属 FAQ，同时渲染页面折叠区与 `FAQPage` JSON-LD |
