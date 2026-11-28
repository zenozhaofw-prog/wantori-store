# 项目进度与 AI 交接单（STATUS.md）

- 项目名称：WANTORI® Shopify 独立站
- 本地路径：`E:\wanroti-spy\wantori-store`
- 当前所处阶段：[x] 立项与传图  [x] Gemini 架构  [x] ChatGPT 文案  [x] Antigravity 编码（M3-A/B/C、M4-A、M4-B、M5-A、M5-B、M5-C 全站开发、辅助页建档、原生政策双主题视觉升级、全站死链清零与质检修复已全部推送至线上发布主题 `#190540775491`）  [ ] Codex 审查  [ ] 已上线

## 页面级还原进度追踪表
| 页面 | 对应效果图 | 架构拆解 | 文案就绪 | 代码开发 | 视觉对比 QA | Codex 审查 |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| 01 首页（含 Phase A 全局底座） | `01_Homepage_首页.png` | [x] | [x] | [x] | [x] | [ ] |
| 02 穿戴甲频道 | `02_Nails_穿戴甲.png` | [x] | [x] | [x] | [x] | [ ] |
| 03 美瞳频道 | `03_Lenses_美瞳.png` | [x] | [x] | [x] | [x] | [ ] |
| 04 假睫毛频道 | `04_Lashes_假睫毛.png` | [x] | [x] | [x] | [x] | [ ] |
| 05 香氛频道 | `05_Fragrance_香氛.png` | [x] | [x] | [x] | [x] | [ ] |
| 06 编辑部杂志 | `06_Editorial_编辑部.png` | [x] | [x] | [x] | [x] | [ ] |
| 07 产品系列筛选页 + 09 抽屉购物车（M4-A） | `m4_references/07,09` | [x] | [x] | [x] | [x] | [ ] |
| 08 商品详情页 PDP（M4-B，已上线） | `m4_references/08_pdp.png` | [x] | [x] | [x] | [x] | [ ] |
| 10 编辑部文章详情页（M4-B，已上线） | `m4_references/10_article.png` | [x] | [x] | [x] | [x] | [ ] |
| 11 辅助页与兜底页（M5-A，已上线：About/FAQ/Contact/通用信息页/Search/404） | 品牌令牌与 06 编辑部复用 | [x] | [x] | [x] | [x] | [ ] |

---

## 接力交接日志

### [棒次 1 - Gemini 架构与视觉拆解]
- 状态：已完成
- 产出文件：
  - `_project_brain/00_BRIEF.md`
  - `_project_brain/01_ARCHITECTURE.md`
  - `_project_brain/01B_PDP_CART_MOBILE_SPEC.md`
- 提取出的核心设计令牌：主白 `#FFFFFF` / 柔雾粉灰 `#FAF6F8` / 炭黑 `#111111` / 玫粉 `#E84A8A` / 展示斜体 `Playfair Display` + 正文 `DM Sans` + 手写 `Caveat`
- 提醒下一棒（ChatGPT）的重点：
  1. 请严格按照 `01_ARCHITECTURE.md` 拆解出的 6 页模块与 4 类目 PDP，输出完整可上线的英文真实文案（保存为 `02_COPYWRITING.md`）。
  2. 保留效果图已定稿的核心标语（如 `A Little Play, Every Day.`、`The Beauty Playground`、`The Nail Playground`、`See the Difference` 等），同时补全每个品类的代表商品详情页文案、FAQ 完整回答及 SEO Meta 标签。

### [棒次 2 - ChatGPT 全站真实文案]
- 状态：已完成（经 Gemini 审核通过，已统一美式拼写与章节引用）
- 产出文件：`_project_brain/02_COPYWRITING.md`
- 提醒下一棒（Antigravity）的重点：
  1. 严格按 `02_COPYWRITING.md` 填充 6 页模块、4 类目 PDP、抽屉购物车、搜索/筛选与 GEO FAQ 文案；严禁将文档中的 `[VERIFY ...]` 标签或合规备注直接渲染到前台可见页面。
  2. 全站商品卡统一使用假睫毛页样式的全宽黑色 `Add to Bag` 按钮，页脚统一采用黑底白字版本；所有星级与评论数仅绑定动态评价数据，严禁硬编码虚假评分。

### [棒次 3 - Antigravity 主题开发与视觉自检（M3-A：Phase A + 01 首页）]
- 状态：M3-A 已完成并通过 `shopify-dev-mcp` `validate_theme` 校验（0 Error）与桌面端 1440px / 移动端 390px 浏览器渲染自检（零横向溢出，已暂停等待商家验收；未提前开发第 2–6 页）
- 已新建/修改的文件列表：
  - **Phase A 全局底座**：
    - `assets/wantori-tokens.css`（新建：全站颜色/字体/圆角设计令牌、公告栏、吸顶导航、黑底手风琴页脚、统一商品卡、占位图与交互后表单校验样式）
    - `assets/wantori-global.js`（新建：<6KB 原生 JS：桌面端导航悬停/点击下拉、移动端抽屉菜单、公告轮播、心愿单 localStorage 与角标同步、商品卡 Ajax `Add to Bag`、表单 `:user-invalid` ARIA 同步）
    - `snippets/wantori-icons.liquid`（新建：全站矢量 SVG——`WANTORI®` 字标、粉色手绘爱心/五角星/皇冠、细线信任与品牌价值图标、导航/社媒图标）
    - `snippets/wantori-product-card.liquid`（新建：统一商品卡片组件，含左上角动态徽章、右上角心愿单心形图标、仅动态评价 Metafield 渲染、底部全宽炭黑 `Add to Bag` 按钮）
    - `snippets/card-product.liquid`（改造：对接统一商品卡组件，确保全站集合/搜索卡片样式一致）
    - `layout/theme.liquid`（修改：加载 Playfair Display / DM Sans / Caveat 字体、`wantori-tokens.css` 与 `wantori-global.js`）
    - `sections/announcement-bar.liquid`（改造：黑底三栏公告栏 + 移动端单行轮播）
    - `sections/header.liquid`（改造：白底吸顶主导航 + 4 大品类二级下拉 + 右侧搜索/账号/心愿单/带玫粉角标购物袋 + 移动端 56px 抽屉菜单 + `Organization` / `WebSite` JSON-LD）
    - `sections/footer.liquid`（改造：全站统一黑底白字 + 粉色手写标语 `A Little Play, Every Day. ♡` + 移动端 `Shop`/`About`/`Help` 原生 `<details>` 折叠手风琴）
    - `config/settings_data.json`（修改：更新公告栏、导航与黑底页脚默认配置）
    - `AGENTS.md`（修改：第 3 节补充 schema `name` 严禁超过 25 字符红线）
  - **01 首页全部 11 个可后台编辑模块（`templates/index.json`）**：
    - `sections/custom-hero-collage.liquid`（新建：4 象限斜切拼贴 + 4 色倾斜胶带标签 + 居中撕纸白卡 + 右下角暗色角标；LCP 首屏主图启用 `fetchpriority="high"`）
    - `sections/custom-trust-bar.liquid`（新建：4 列柔雾粉灰信任栏，移动端 2×2 网格）
    - `sections/custom-category-row.liquid`（新建：Shop by Category 左文右 4 列图文卡）
    - `sections/custom-promo-ribbon.liquid`（新建：炭黑促销横条 + 粉色五角星 + 玫粉 `10% OFF` 贴纸块）
    - `sections/custom-product-row.liquid`（新建：通用热销商品行，首页按序实例化 4 次：Nails / Lenses / Lashes / Fragrance，支持动态绑定 Shopify Collection）
    - `sections/custom-editorial-banner.liquid`（新建：双模式杂志横幅，首页实例化浅底款配粉色手绘皇冠 SVG & 暗黑反转款配粉色手写品类列表）
    - `sections/custom-about-strip.liquid`（新建：About WANTORI 左图右文 + Playful/Confident/Everyday 3 图标卖点）
    - `sections/custom-editorial-preview.liquid`（新建：The WANTORI Edit 左标题右 3 篇动态读取 `blogs.editorial` 卡片）
    - `sections/custom-pre-footer-bar.liquid`（新建：FAQ / Contact Us / 邮箱订阅框 3 列功能条）
    - `templates/index.json`（重构：严格按 `01_ARCHITECTURE.md` 页面 1 顺序组装全部 11 项模块，默认英文文案全量取自 `02_COPYWRITING.md`，0 处 `[VERIFY ...]` 或合规备注泄漏）
- 首页待商家后续在后台上传替换的真实素材清单（全部已配置 `image_picker` / `collection` / `blog`）：
  1. **Logo（可选）**：Header / Footer 默认内置高清矢量 `WANTORI®` SVG，如需自定义图片可在后台 `WANTORI Header` / `WANTORI Dark Footer` 上传。
  2. **首屏 4 象限主图（4 张）**：`Hero Collage (4-Quad)` 中的 `quadrant_1_image`（Nails 模特手部特写）、`quadrant_2_image`（Lenses 眼部特写）、`quadrant_3_image`（Lashes 眨眼人像）、`quadrant_4_image`（Fragrance 香水瓶与花瓣）。建议宽 ≥ 1200px。
  3. **Shop by Category 品类图（4 张）**：`Shop by Category Row` 的 4 个 Category blocks（Nails / Lenses / Lashes / Fragrance，建议 16:11 横图）。
  4. **4 组 Best Sellers 商品数据绑定**：在后台分别给 `Best Sellers: Nails / Lenses / Lashes / Fragrance` 绑定对应 Shopify Collection（商品上传实拍主图、悬停副图及 `custom.badge_text` / 美瞳 `custom.lens_macro_image` Metafields 后自动替换占位卡）。
  5. **浅底杂志横幅黑白拼贴（3 张）**：`Editorial Banner`（Light）的 `image_1`、`image_2`、`image_3`（系统已自动叠加高反差黑白滤镜，可直接上传彩色或黑白人像）。
  6. **暗黑杂志横幅黑白拼贴（3 张）**：`Editorial Banner`（Dark）的 `image_1`（眼妆）、`image_2`（香水）、`image_3`（美甲特写）。
  7. **About WANTORI 品牌图（1 张）**：`About WANTORI Strip` 的 `image`（建议 16:10 柔和时尚生活照）。
  8. **Editorial 杂志文章绑定 / 封面图（3 张）**：在 `Editorial Preview Strip` 中绑定 Shopify `editorial` 博客（含至少 3 篇带封面图文章），或在未发布博客前先为 3 个 fallback story blocks 上传 `image`。
- 需要 Codex 重点审查的文件与逻辑：
  - `assets/wantori-global.js` 中 Ajax `Add to Bag` 与 Dawn `cart-drawer` Section Rendering 的联动逻辑、心愿单 `localStorage` 持久化及表单 `:user-invalid` ARIA 同步。
  - `sections/header.liquid` 中内置 4 大品类菜单与后台 Shopify `main-menu` 切换开关（`prefer_shopify_menu`）及搜索模态框兼容性。

### [棒次 3B - Antigravity 主题开发与视觉自检（M3-B：02 穿戴甲频道 + 03 美瞳频道）]
- 状态：M3-B 已完成，全部 23 个新建/修改文件均通过 `shopify-dev-mcp` `validate_theme` 校验（0 Error），所有 schema `name`（含 blocks/presets）≤ 25 字符，0 处 `[VERIFY ...]` / `[CONCEPT ...]` 泄漏，并通过桌面端 1440px 与移动端 390px 浏览器渲染、交互（Before/After 滑块、跑马灯暂停、FAQ 展开）及零横向溢出复验（已暂停等待商家验收，未提前开发第 4–6 页）。
- 本次新建/修改的文件列表：
  - **共享组件与交互底座升级**：
    - `snippets/wantori-icons.liquid`（修改：新增 `trust-nails`、`values-layers`、`chevron-left`、`chevron-right`、`pause`、`play`、`info-circle` 矢量 SVG 图标）
    - `snippets/wantori-product-card.liquid`（修改：美瞳占位卡片支持右下角圆形镜片花纹微距占位徽章 `placeholder_macro_color`）
    - `sections/custom-trust-bar.liquid`（修改：图标选项新增 `trust-nails`）
    - `sections/custom-product-row.liquid`（修改：支持 `cta_style` 切换黑底按钮/下划线链接，并向占位卡透传 `show_lens_macro` 与 `fallback_macro_color`）
    - `assets/wantori-tokens.css`（修改：新增 `.wt-product-card__macro--placeholder` 圆形镜片微距占位样式）
    - `assets/wantori-global.js`（修改：新增原生 `<input type="range">` Before/After 滑块同步与跑马灯 WCAG 2.2.2 暂停/播放及左右轻推控制，总大小 15.7 KB < 20 KB 红线）
  - **共享频道首屏**：
    - `sections/custom-channel-hero.liquid`（新建：支持 `nails` 左文右拼贴与 `lenses` 三段式编辑部首屏布局；LCP 首屏主图启用 `fetchpriority="high"`；输出 `BreadcrumbList` JSON-LD）
  - **02 穿戴甲频道（`templates/page.nails.json`，严格按架构 9 模块顺序组装）**：
    - `sections/custom-shape-pills.liquid`（新建：左 `Shop by Shape` + 右 6 种高圆角淡粉甲型胶囊 `Square / Squoval / Round / Oval / Almond / Coffin`，未传图时内置 6 款专属 SVG 甲型轮廓；移动端 390px 原生横滑 `scroll-snap-type: x mandatory`）
    - `sections/custom-dual-feature.liquid`（新建：双拼特色卡 `THE Chrome Edit` / `SOFT GIRL Energy`，带高对比渐层遮罩与全宽移动堆叠）
    - `sections/custom-product-grid-full.liquid`（新建：`Nails Best Sellers ☆` 顶部左右对齐标题 + `View All Nails →`，下方 4 列桌面 / 2 列移动统一商品卡，全宽黑色 `Add to Bag`）
    - `sections/custom-marquee-strip.liquid`（新建：浅粉灰横向跑马灯促销条，含 `10% OFF` 粉底标签、左右控制箭头与 WCAG 2.2.2 暂停/播放按钮，遵循 `prefers-reduced-motion: no-preference`）
    - `sections/custom-inspiration-strip.liquid`（新建：`Nail Inspiration` 左文右 6 图横排灵感画廊，移动端横滑）
    - `sections/custom-brand-values-strip.liquid`（新建：左黑白人像配粉爱心与 `WANTORI®` 倾斜胶带 + 中间宣言 + 右 `Express / Switch It Up / Make It Yours` 3 图标卖点）
    - `sections/custom-faq-newsletter-split.liquid`（新建：左 `Nails FAQ` 原生 `<details>`/`<summary>` 折叠手风琴并输出 `FAQPage` JSON-LD + 右 `Join Our Newsletter` 订阅卡）
    - `templates/page.nails.json`（新建：全量填充 `02_COPYWRITING.md` 第 3 节与 10.2 节文案，及 9.1–9.4 节 4 款穿戴甲代表 SKU 占位）
  - **03 美瞳频道（`templates/page.lenses.json`，严格按架构 9/10 模块顺序与合规要求组装）**：
    - `sections/custom-before-after.liquid`（新建：`See the Difference` 交互对比组件，采用原生 `<input type="range">` 叠加 + `44×44px` 圆形手柄 + `touch-action: pan-y` 防误触 + `BEFORE` / `AFTER` 角标与效果免责声明）
    - `sections/custom-lens-colors.liquid`（新建：`Explore Lens Colors ☆` 左文右 8 色圆形美瞳花纹色卡 `Brown / Gray / Olive / Green / Blue / Hazel / Violet / Pink`，未传图时渲染对应色系仿真虹膜圆片；移动端横滑）
    - `sections/custom-guide-banner.liquid`（新建：`Lens Guide: First Time Wearing Colored Contacts?` 浅薰衣草粉横幅，醒目呈现美区装饰性/彩色隐形眼镜均须处方的合规安全提示）
    - `sections/custom-choose-matrix.liquid`（新建：`How to Choose Your Lenses` 3 卡选型矩阵 `By Effect / By Eye Shape / By Occasion`，含点击筛选标签与验配引导）
    - `sections/custom-lookbook-4col.liquid`（新建：`Lens Looks & Inspiration ☆` 4 列 3:4 竖版滤镜人像卡，移动端 2×2 网格）
    - `sections/custom-faq-horizontal.liquid`（新建：`Lens Questions, Answered` 横排双列展开式 `<details>`/`<summary>` FAQ 条，覆盖处方/验配/参数/沾水睡眠/眼部不适 5 条合规问答并同步输出 `FAQPage` JSON-LD）
    - `sections/custom-newsletter-bar.liquid`（新建：`Your Next Look Starts Here` 全宽底部订阅条）
    - `templates/page.lenses.json`（新建：全量填充 `02_COPYWRITING.md` 第 4 节、10.3 节文案与 9.5–9.8 节 4 款美瞳代表 SKU 占位，且复用 `custom-product-row` 开启 `show_lens_macro` 圆形微距角标）
- **02 穿戴甲频道（`templates/page.nails.json`）待替换真实素材清单**：
  1. **首屏主图与副图（2 张）**：`Channel Hero (Nails)` 中的 `primary_image`（模特手部美甲特写，宽 ≥ 1200px）与 `secondary_image`（黑白秀场氛围侧图，系统自动套用黑白滤镜）。
  2. **6 款甲型透明底单甲图（6 张）**：`Nail Shape Pills` 的 6 个 `Nail shape` blocks（Square / Squoval / Round / Oval / Almond / Coffin，建议透明 PNG 竖图）。
  3. **双拼专题卡背景图（2 张）**：`Dual Feature Cards` 中的 `THE Chrome Edit`（镜面金属美甲横图）与 `SOFT GIRL Energy`（柔粉花卉美甲横图）。
  4. **穿戴甲热销商品集合绑定**：在 `Full Product Grid (Nails Best Sellers)` 中绑定 Shopify `nails` 集合（或在 4 个 `Pinned product` block 中指定真实商品），商品图与 `custom.badge_text` Metafield 自动替换占位卡。
  5. **灵感画廊图（6 张）**：`Inspiration Gallery (Nail Inspiration)` 的 6 个 `Look item` blocks（建议 4:5 竖图）。
  6. **品牌价值黑白人像（1 张）**：`Brand Values Strip` 的 `image`（系统自动转高反差黑白）。
- **03 美瞳频道（`templates/page.lenses.json`）待替换真实素材清单**：
  1. **首屏左右大图（2 张）**：`Channel Hero (Lenses)` 中的 `primary_image`（左侧眼妆模特特写，宽 ≥ 1100px）与 `secondary_image`（右侧 WANTORI 美瞳包装盒与泡罩实拍图）。
  2. **Before / After 真人眼部对比图（2 张）**：`Before & After Slider` 中的 `before_image`（素眼特写）与 `after_image`（佩戴后同机位特写，建议 21:9 或 16:9 横图且瞳孔位置对齐）。
  3. **8 色圆形镜片花纹图（8 张）**：`Explore Lens Colors` 的 8 个 `Lens color` blocks（Brown / Gray / Olive / Green / Blue / Hazel / Violet / Pink 透明底或纯白底正圆镜片微距图）。
  4. **美瞳热销商品集合与微距 Metafield 绑定**：在 `Best Sellers Product Row (Lenses Best Sellers)` 中绑定已通过市场合规审核与处方核验机制的 Shopify `lenses` 集合，并为每款美瞳商品配置 `custom.lens_macro_image` 与 `custom.badge_text` Metafields。
  5. **新手指南横幅配图（1 张）**：`Lens Guide Banner` 的 `left_image`（美瞳盒与护理展示横图）。
  6. **选型矩阵 3 张眼部特写图（3 张）**：`Lens Choose Matrix` 中 `By Effect`、`By Eye Shape`、`By Occasion` 3 个 `Matrix card` blocks 的 `image`。
  7. **4 列灵感图集竖图（4 张）**：`Lookbook 4-Col Grid` 的 4 个 `Lookbook card` blocks（3:4 竖版模特人像图）。
- 需要 Codex 重点审查的文件与逻辑：
  - `sections/custom-before-after.liquid` 与 `assets/wantori-global.js` 中原生 `<input type="range">` 滑块在桌面端鼠标拖拽、触屏竖滑防误触（`touch-action: pan-y`）及键盘无障碍焦点表现。
  - `sections/custom-faq-newsletter-split.liquid`、`sections/custom-faq-horizontal.liquid` 的 `FAQPage` JSON-LD 与可见答案 1:1 一致性及 Shopify `customer` 表单提交流程。
  - 03 美瞳频道所有合规提示文案（美区处方要求、非均码提示、严禁直接渲染任何未经供应商核验的度数/材质/含水量数值）。
  - 后续 M3-C / M3-D 将依次开发 04–06 页及 4 类目 PDP + 抽屉购物车升级。

### [棒次 3C - Antigravity 主题开发与视觉自检（M3-C：04 假睫毛 + 05 香氛 + 06 编辑部杂志）]
- 状态：M3-C 已完成验收并推送同步至线上发布主题 `WANTORI Store`（`#190540775491`），全部 23 个新建/修改主题文件均通过 `shopify-dev-mcp` `validate_theme` 校验（0 Error），所有 schema `name`（含 blocks/presets）≤ 25 字符，0 处 `[VERIFY ...]` / `[CONCEPT ...]` / 硬编码星级泄漏；通过 1440px / 1200px / 390px 三视口视觉与交互自检（含深色区块纯白标题、订阅条纯白 `→` 箭头、`Runway & Street Style` 三列居中防裁切布局、按钮防折行、`LASH10` 复制、原生 `<dialog>` 教程弹窗、互斥 FAQ 手风琴、Editorial 分类筛选及移动端 Top-Layer 抽屉开关）。
- 本次新建/修改的文件列表：
  - **共享组件与脚本升级**：
    - `snippets/wantori-icons.liquid`（修改：新增 `lash-feather`、`lash-diamond`、`lash-clock`、`editorial-beauty`、`editorial-trends`、`editorial-runway`、`editorial-eye`、`editorial-lash`、`editorial-scent`、`copy` 矢量 SVG 图标）
    - `sections/custom-channel-hero.liquid`（修改：新增 100% 全宽通栏 `lashes` 与 `fragrance` 三段式首屏变体，强制 `word-break: normal; overflow-wrap: normal; hyphens: none;`）
    - `sections/custom-trust-bar.liquid`（修改：新增 `boxed_style` 柔粉圆角卡片样式及假睫毛图标选项）
    - `sections/custom-promo-ribbon.liquid`（修改：支持右侧可点击一键复制的 `LASH10` 优惠码框 `data-wt-copy-code`）
    - `sections/custom-brand-values-strip.liquid`（修改：新增 `image_bw` 黑白/彩色切换、`show_heart` 开关及可选黑色 `cta_label`/`cta_url` 按钮）
    - `sections/custom-newsletter-bar.liquid`（修改：新增 Editorial 杂志变体——左侧斜切黑白时尚缩略图 + 斜体主标配粉色手绘五角星）
    - `assets/wantori-global.js`（修改：新增优惠码复制、原生 `<dialog closedby="any">` 教程视频弹窗、Editorial 分类筛选与开关重置、移动端抽屉快速开关竞态保护 `openToken`）
    - `scripts/seed-store.mjs`（修改：新增 Step 5 幂等创建/更新 `editorial` 博客并绑定 `templateSuffix: "editorial"` + 写入 7 篇英文测试文章，含封面故事 `the-beauty-of-play` 及 `02_COPYWRITING.md` 第 14 节 6 篇上线文章）
  - **跨页复用新区块（2 个）**：
    - `sections/custom-visual-taxonomy.liquid`（新建，schema `Visual Taxonomy 6-Col`：左标题+粉下划线 + 右 6 列方图分类卡，复用于 04 假睫毛 6 款睫毛类型与 05 香氛 6 大香调家族，390px 横向 `scroll-snap`）
    - `sections/custom-compact-cards-3col.liquid`（新建，schema `Compact Cards 3-Col`：左标题+可选单行黑底按钮 + 右 3 张扁平紧凑横卡，在 05 香氛页复用两次：`Find Your Scent Mood` 与 `Gift Sets & Discovery`）
  - **04 假睫毛频道（`templates/page.lashes.json`，9 模块完整组装，热销区直连 `lashes` 集合）**：
    - `sections/custom-tutorial-steps.liquid`（新建，schema `Lash Tutorial Steps`：4 张 16:10 教程步骤卡 + 原生 `<dialog closedby="any">` 视频弹窗，关闭自动暂停 `<video>`）
    - `sections/custom-bundle-showcase.liquid`（新建，schema `Lash Bundles Showcase`：左文 + 中宽幅礼盒展示图 + 右 2 张紧凑套组卡配全宽黑色 `Add to Bag` 按钮，仅真实商品含 `compare_at_price` 时才展示划线价）
    - `sections/custom-blog-faq-split.liquid`（新建，schema `Guide & FAQ Split`：左 70% `The Lash Guide ☆` 3 篇文章卡 + 右 30% 无框细线 4 条 FAQ 手风琴与 `FAQPage` JSON-LD）
    - `templates/page.lashes.json`（新建：全量填充 `02_COPYWRITING.md` 第 5 节与 10.4 节文案）
  - **05 香氛频道（`templates/page.fragrance.json`，9 模块完整组装，热销区直连 `fragrance` 集合）**：
    - `sections/custom-layering-banner.liquid`（新建，schema `Scent Layering Banner`：100% 全宽深紫粉暗调叠香横幅，含斜体标题 + 粉爱心 + 右侧白底按钮）
    - `sections/custom-faq-accordion.liquid`（新建，schema `Minimal FAQ Accordion`：左 `FAQ` 粉下划线 + 右极简细线互斥 `<details name="...">` 手风琴与 `FAQPage` JSON-LD）
    - `templates/page.fragrance.json`（新建：全量填充 `02_COPYWRITING.md` 第 6 节、9.13–9.16 节与 10.5 节文案）
  - **06 编辑部杂志（`templates/blog.editorial.json`，7 模块完整组装）**：
    - `sections/custom-editorial-cover.liquid`（新建，schema `Editorial Cover Hero`：100% 全宽暗黑黑白拼贴封面 + 倾斜粉色 `COVER STORY` 胶带 + 3 行 `THE / BEAUTY / OF PLAY ♡` + 右侧 35mm 胶片齿孔秀场框与粉五角星 + `BreadcrumbList` JSON-LD）
    - `sections/custom-featured-articles.liquid`（新建，schema `Featured Stories 3-Col`：左标题 + 右 3 列黑白杂志精选卡与底部压图粉底标签）
    - `sections/custom-article-filter-bar.liquid`（新建，schema `Editorial Filter Bar`：淡粉圆角 6 图标分类筛选条，支持点击筛选与再次点击恢复全部）
    - `sections/custom-runway-strip.liquid`（新建，schema `Runway Style Strip`：全宽黑底带粉色取景框角标 + 中间 5 张斜切黑白秀场街拍图 + 右侧 `FASHION WEEK REPORT →`）
    - `sections/custom-editorial-feature.liquid`（新建，schema `Editorial Feature`：左黑白眼部特写配倾斜白胶带 `WANTORI®` + 右淡粉编辑宣言 `PLAYFUL BEAUTY, REAL EXPRESSION ♡` 与黑底按钮）
    - `sections/custom-article-grid-4col.liquid`（新建，schema `Editorial Reads 4-Col`：左标题 + 右 4 列彩色杂志卡，支持 Shopify `blog.articles` 动态分页读取及 0 篇文章时的优雅 Fallback，并联动筛选条）
    - `templates/blog.editorial.json`（新建：全量填充 `02_COPYWRITING.md` 第 7 节与 14 节文案）
- **04 假睫毛频道（`templates/page.lashes.json`）待替换真实素材清单**：
  1. **首屏左右大图（2 张）**：`Channel Hero (Lashes)` 中 `primary_image`（左侧睫毛妆容人像，宽 ≥ 1100px）与 `secondary_image`（右侧睫毛盒与镊子静物图）。
  2. **6 款睫毛类型方图（6 张）**：`Visual Taxonomy 6-Col (Shop by Lash Type)` 的 6 个 `Category tile` blocks（Natural / Wispy / Volume / Cat-Eye / Clusters / Kits）。
  3. **假睫毛热销集合商品图**：已直连 `lashes` 集合，为 4 款商品上传实拍图及 `custom.badge_text`。
  4. **4 步佩戴教程封面图与视频（4 图 + 1 视频）**：`Lash Tutorial Steps` 的 4 张步骤缩略图（16:10）与教程视频（Shopify Hosted `video` 字段）。
  5. **套组礼盒中图与 2 款真实套组商品**：`Lash Bundles Showcase` 的 `showcase_image` 与 2 个 `Bundle card` 绑定的真实套组商品。
  6. **3 篇假睫毛指南封面图（3 张）**：`Guide & FAQ Split` 的 3 个 `Guide article` blocks。
- **05 香氛频道（`templates/page.fragrance.json`）待替换真实素材清单**：
  1. **首屏左右大图（2 张）**：`Channel Hero (Fragrance)` 中 `primary_image`（左侧花瓣人像）与 `secondary_image`（右侧粉晶香水瓶静物）。
  2. **6 大香调家族方图（6 张）**：`Visual Taxonomy 6-Col (Discover by Scent Family)` 的 6 个 `Category tile` blocks（FLORAL / MUSKY / WOODY / CITRUS / SWEET / FRESH）。
  3. **香氛热销集合商品图**：已直连 `fragrance` 集合，为 4 款香水/礼盒上传实拍图。
  4. **三调卡与礼盒探索卡配图（6 张）**：`Find Your Scent Mood`（Top / Heart / Base Notes）3 张 + `Gift Sets & Discovery`（Discovery / Gift / Layering Set）3 张横图。
  5. **叠香暗调横幅背景图（1 张）**：`Scent Layering Banner` 的全宽背景图（宽 ≥ 1600px）。
  6. **香氛品牌故事彩图（1 张）**：`Brand Values Strip (The WANTORI Scent Story)` 的 `image`（已关闭黑白滤镜）。
- **06 编辑部杂志（`templates/blog.editorial.json`）待替换真实素材清单**：
  1. **封面主图与胶片秀场图（2 张）**：`Editorial Cover Hero` 的 `cover_image`（高反差黑白封面人像，宽 ≥ 1600px）与 `film_image`（竖版秀场全身图）。
  2. **3 篇精选黑白故事封面（3 张）**：`Featured Stories 3-Col` 的 3 个 `Featured story` blocks。
  3. **秀场街拍 5 联黑白图（5 张）**：`Runway Style Strip` 的 5 个 `Runway photo` blocks。
  4. **编辑部宣言眼部黑白特写（1 张）**：`Editorial Feature` 的 `image`。
  5. **更多杂志文章封面（4–7 张）**：运行 `node scripts/seed-store.mjs` 创建 `editorial` 博客与 7 篇文章后，在 Shopify Admin 为文章上传彩色封面图（未传图前自动使用彩色占位样式）。
  6. **订阅条左侧黑白时尚图（1 张）**：`Newsletter Bar (Editorial)` 的 `editorial_image`。
- 需要 Codex 重点审查的文件与逻辑：
  - `sections/custom-tutorial-steps.liquid` 与 `assets/wantori-global.js` 的原生 `<dialog closedby="any">` 弹窗与跨浏览器外部点击关闭回退逻辑。
  - `sections/custom-article-filter-bar.liquid` + `sections/custom-article-grid-4col.liquid` 在真实 Shopify `blog.articles` 分页模式与 0 篇文章 Fallback 模式下的标签过滤一致性。
  - `scripts/seed-store.mjs` Step 5 的 `blogCreate`/`blogUpdate`/`articleCreate` 幂等逻辑与线上模板后缀绑定回退机制。
  - 后续 M3-D 将集中开发 4 类目专属商品详情页（PDP）、抽屉购物车（动态 \$49 包邮进度条 + 智能凑单加购区）及最终全站验收。

### [棒次 3D - Antigravity 主题开发与线上发布（M4-A：09 抽屉购物车 + 07 产品系列筛选页）]
- 状态：M4-A 已完成验收并推送同步至线上发布主题 `WANTORI Store`（`#190540775491`），全部 17 个修改文件均通过 `shopify-dev-mcp` `validate_theme` 校验（0 Error、0 Warning），所有 Section / Block schema `name` ≤ 25 字符；已完成 `/collections/all`（16 款商品）与 `/collections/nails`（4 款商品）的 `1440px` / `390px` 双视口渲染、底部分页精简（仅无 JS 降级保留数字页码）、桌面端 `Sort by` 统一描边胶囊及 Ajax 加购/步进改数量/凑单触发满额包邮/删除空态/Top-Layer 移动端导航抽屉兼容性全流程自检。
- 参考图整理：已更正 `_project_brain/m4_references/` 下 4 张 PNG 的错位文件名，现已与实际画面 1:1 对应（`07_collection.png` = 集合页、`08_pdp.png` = 穿戴甲 PDP、`09_cart_drawer.png` = 抽屉购物车、`10_article.png` = 编辑部文章页）。
- 本次修改的文件列表：
  - **09 抽屉购物车与全站 Ajax 联动**：
    - `config/settings_schema.json` & `config/settings_data.json`（启用 `cart_type: "drawer"`；新增 `cart_free_shipping_threshold`（`number` 类型，默认 `49`）、`cart_upsell_heading`、`cart_upsell_products`、`cart_drawer_collection`、`cart_empty_cta_label`、`cart_empty_cta_url`、`cart_shipping_note`）
    - `snippets/cart-drawer.liquid`（重构：Top-Layer `<dialog closedby="any">` 右侧滑出抽屉、`Your Bag (N)` 标题、动态满额包邮 `<progress>` 进度条、Ajax 商品行（自动隐藏 `Default Title` 变体副标、胶囊步进器、垃圾桶删除）、`Complete Your Play ☆` 双列紧凑横卡凑单区、空态 `Shop Best Sellers` 引导及吸底 `Subtotal` + `Checkout →` 结算栏）
    - `assets/component-cart-drawer.css`（重构：432px 桌面端 / 100vw 390px 移动端、`dialog:modal` 与 `dialog::backdrop` 原生 `overscroll-behavior: contain` 滚动锁、独立浏览器前缀的 `<progress>` 玫粉进度条样式）
    - `assets/cart-drawer.js`（重构：原生 `<dialog>` 开关与 Safari light-dismiss 回退、`#CartDrawerInner` 局部刷新防闪烁、Ajax 数量步进/删除/凑单加购并发锁与头部角标同步）
    - `sections/cart-icon-bubble.liquid`（统一为 WANTORI 购物袋 SVG 与玫粉角标，确保 Section Rendering 局部刷新不回退为 Dawn 默认图标）
    - `snippets/wantori-product-card.liquid` & `sections/custom-bundle-showcase.liquid`（全站可用商品统一通过 `data-wt-quick-add` 静默 Ajax 加购并呼出抽屉；移除商品卡星级评分渲染）
    - `assets/wantori-global.js`（防重复绑定保护及 Ajax 加购联动新版 `<cart-drawer>`）
    - `snippets/wantori-icons.liquid`（新增 `trash`、`filter`、`minus`、`plus` 细线 SVG 图标）
  - **07 产品系列筛选页（`templates/collection.json`）**：
    - `sections/main-collection-banner.liquid`（重构，schema `Collection Hero Banner`：紧凑全宽柔粉首屏、面包屑 + `BreadcrumbList` JSON-LD、斜体衬线标题配手绘粉爱心、单行简介、单行可横滑圆角快捷筛选胶囊（支持后台自定义 blocks 与按品类自动标签筛选）、右侧支持上传氛围图并柔和融合）
    - `snippets/facets.liquid`、`assets/component-facets.css`、`assets/facets.js`（重构：白底细下边框工具栏；桌面端原生 Shopify Collection Facets 极简描边下拉并自动隐藏空筛选项 + 商品总数 + `Sort by`；390px 移动端收拢为「筛选按钮（Top-Layer `<dialog>` 筛选抽屉）+ 排序」双列紧凑条；新增渐进式 Ajax `Load More` 加载）
    - `sections/main-collection-product-grid.liquid`（重构，schema `Collection Product Grid`：4 列桌面 / 2 列移动统一商品网格；第 2 行第 8 个商品下方自动插入全宽圆角暗黑促销横条 `☆ BUNDLE & SAVE | 15% OFF ... ☆`，支持后台开关、自定义文案及不足 8 个商品时置底显示；居中黑边描边 `Load More` 与无障碍分页）
    - `templates/collection.json`（重构：串联 `main-collection-banner` + `main-collection-product-grid`（每页 12 款）+ 复用 `custom-newsletter-bar`）
    - `assets/wantori-tokens.css`（优化 390px 双列商品卡左上角长角标 `max-width` 截断，避免贴近右上角心愿图标）
- **M4-A 待商家后续在后台配置/上传的素材清单**：
  1. **集合页首屏右侧氛围图**：在 `Collection Hero Banner` 的 `banner_image` 或各 Shopify Collection 封面图上传柔和美妆氛围横图（未传图时自动展示粉紫柔光星标装饰）。
  2. **抽屉购物车凑单商品（可选）**：在 Theme Settings → Cart 的 `Upsell products` 或 `Upsell fallback collection` 绑定高毛利凑单配件（如胶水、镊子、美瞳盒、2ml 试香；未手动绑定前自动推荐目录内未加购的在售商品）。
  3. **真实商品图**：为 16 款测试商品上传实拍主图/悬停副图（当前使用柔粉占位图）。
- 需要 Codex 重点审查的文件与逻辑：
  - `assets/cart-drawer.js` 中 `<dialog>` 局部刷新 `#CartDrawerInner` 时的焦点稳定性与并发防连点逻辑。
  - `assets/facets.js` 中桌面/移动排序同步、Top-Layer `<dialog>` 筛选抽屉与 Ajax `Load More` 的边界状态处理。

### [棒次 3E - Antigravity 主题开发与线上发布（M4-B：08 商品详情页 PDP + 10 编辑部文章详情页）]
- 状态：M4-B 全部 11 个新建/修改文件已完成验收并推送同步至线上发布主题 `WANTORI Store`（`#190540775491`），全部通过 `shopify-dev-mcp` `validate_theme` 校验（0 Error、0 Warning），所有 Section / Block schema `name` ≤ 25 字符。已完成穿戴甲（`/products/soft-focus-french-press-on-nails`）、香氛（`/products/rose-static-eau-de-parfum`）及真实文章页（`/blogs/editorial/wantori2`）在 `1440px` / `1920px` / `1200px` / `390px` 视口的全流程验证，包括首字下沉 `display: flow-root` 闭合浮动与顶线齐平修复、公告栏 100% 满宽与内容严格水平居中复核、`Shop the Story` 唤起抽屉购物车与 `More Editorial Reads` 跨文章联动。
- 本次新建/修改的文件列表：
  - **08 商品详情页（PDP）**：
    - `sections/main-product.liquid`（重构，schema `Product Details`：面包屑 + `BreadcrumbList`/`Product`/`Offer` JSON-LD、55%/45% 双栏、桌面端圆角 2×2 杂志画廊（少于 4 图自动以品类柔粉占位补位）与 `390px` 移动端原生 scroll-snap 单图轮播 + 指示点、右侧吸顶购买区（热粉角标、斜体衬线大标题配粉刷下划线、动态价格且 0 星级评分、四品类通用 `options_with_values` 圆角胶囊变体选择器且单默认规格自动隐藏、`- 1 +` 步进器 + 全宽黑色 `Add to Bag — $XX.XX` 联动 M4-A 抽屉购物车 + 圆形心愿图标、品类自适应柔粉 3 项微信任条、3 条无外框细线原生 `<details>`/`<summary>` 折叠详情））
    - `assets/wantori-pdp.js`（新建，9.4 KB：四品类通用变体切换、按钮金额与 `?variant=` URL 实时联动、售罄禁用态、移动端画廊 scroll-snap 指示点与 `scrollend` 无障碍播报）
    - `sections/custom-pdp-steps.liquid`（新建，schema `PDP 3-Step Guide`：圆角柔粉 3 步指引条，热粉圆标严格按 `01` / `02` / `03` 递增，3 卡等宽等高对齐且支持按品类自动切换文案与后台自定义）
    - `sections/product-recommendations.liquid`（重构，schema `Complete the Look`：桌面 4 列 / 移动 2 列复用 `wantori-product-card.liquid`，Shopify Recommendations 不足 4 款时自动从同集合/全店在售商品补满 4 位，零空位）
    - `templates/product.json`（重构：串联 `main-product` + `custom-pdp-steps` + `product-recommendations` + 复用 `custom-newsletter-bar`）
    - `snippets/wantori-icons.liquid`（修改：新增 `gift`、`reusable` 细线图标） & `assets/wantori-global.js`（修改：支持恢复 PDP 动态金额按钮文案）
  - **10 编辑部文章详情页（Article）**：
    - `sections/main-article.liquid`（重构，schema `Editorial Article`：居中杂志头部（微倾热粉分类胶带胶囊 + 斜体衬线大标题配粉刷下划线 + `By 作者 · 自动阅读分钟数 Min Read · 分类`）、宽幅圆角封面图配右上角粉手绘星 SVG（无图时渲染高质感暗黑编辑部占位）、`740px` 居中窄栏杂志排版（可选粉色衬线首字下沉 Drop Cap 且自动避开非拉丁字符、斜体小节标题粉下划线、热粉左竖线斜体 `blockquote` 引语块）及 `Article` + `BreadcrumbList` JSON-LD）
    - `sections/custom-shop-the-story.liquid`（新建，schema `Shop the Story`：容器齐宽圆角柔粉卡片内嵌 3 列紧凑 WANTORI 商品卡，黑色 `Add to Bag` 直接唤起 M4-A 抽屉购物车，支持后台绑定商品列表/集合并自动回退 3 款在售热卖品）
    - `sections/custom-article-related.liquid`（新建，schema `More Editorial Reads`：左侧斜体标题 + 右侧 3 列同博客杂志文章卡，复用 `06 编辑部` 卡片样式，无其他文章时优雅隐藏）
    - `templates/article.json`（重构：串联 `main-article` + `custom-shop-the-story` + `custom-article-related` + 复用带左侧黑白缩略图的 `custom-newsletter-bar`）
- **M4-B 待商家后续在后台配置/上传的素材清单**：
  1. **商品实拍图（每款建议 4 张）**：上传后自动替换 PDP 2×2 画廊柔粉占位（第 1 张为 LCP 主图，已启用 `fetchpriority="high"`）。
  2. **PDP 3 步指引配图（3 张）**：在 `PDP 3-Step Guide` 的 3 个 `Step item` blocks 上传 16:9 步骤图。
  3. **编辑部文章与封面图**：在 Shopify Admin → Content → Blog posts（`editorial` 博客）创建并发布文章（或确认后运行 `node scripts/seed-store.mjs` 创建 7 篇英文测试文章）并上传封面图；如需指定 `Shop the Story ♡` 推荐商品，可在文章模板的 `Shop the Story` 区块绑定 `products` 或 `collection`。

### [棒次 3F - Antigravity 主题开发与线上发布（M5-A：全站辅助页 About/FAQ/Contact/通用信息页 + Search/404 兜底页）]
- 状态：M5-A 已完成验收并推送同步至线上发布主题 `WANTORI Store`（`#190540775491`）。全部 16 个新建/修改文件均通过 `shopify-dev-mcp` `validate_theme` 最终全量复检（**0 Error、0 Warning**），所有 Section / Block schema `name` ≤ 19 字符，所有 `range` 步数 ≤ 4 步，0 星级评分，大号衬线标题统一强制 `word-break: normal; overflow-wrap: normal; hyphens: none;`。已完成 `1440px` / `1200px` / `390px` 视口浏览器自检（含黑白粉杂志风 Our Story 与 Contact Us、热粉 `#E91E63` 手绘心/星显色、FAQs 柔粉隔离回归、搜索页 Ajax 加购唤起 M4-A 抽屉购物车及 390px Top-Layer 移动端抽屉菜单兼容）。
- 本次新建/修改的文件列表：
  - **共享基础与可复用区块**：
    - `snippets/wantori-icons.liquid`（修改：新增 `check-circle` 细线 SVG 图标）
    - `assets/wantori-tokens.css`（修改：补全 `summary`/`textarea`/`select` `:focus-visible` 焦点环与 `.wt-btn--outline` 描边按钮类）
    - `sections/custom-page-banner.liquid`（新建，schema `Page Header Banner`：支持 `blush` 默认柔粉（FAQs 复用，100% 隔离）与 `editorial_dark` 暗黑杂志封面变体（`#111111` 暗黑底、微倾热粉胶带胶囊、纯白斜体标题配热粉手绘心、可选右侧倾斜黑白 35mm 胶片框与粉色星标及紧凑模式）；含面包屑 + `BreadcrumbList` JSON-LD）
  - **品牌故事页（`templates/page.about.json`，06 编辑部黑白粉杂志风）**：
    - `sections/custom-about-story.liquid`（新建，schema `About Brand Story`：左高对比黑白编辑部摄影框配微倾白底黑字 `WANTORI®` 纸条贴标 + 右纯白带轻柔粉光晕排版区与粉色手写标语签名）
    - `sections/custom-values-grid.liquid`（新建，schema `Brand Values Grid`：全宽 `#111111` 暗黑秀场风 `The WANTORI Way ☆` 通栏，保留 `#wantori-way` 锚点与 `scroll-margin-top: 96px`，4 列 `#181818` 细框卡片配白线图标与热粉斜体序号 `01–04`）
    - `templates/page.about.json`（新建：串联 `custom-page-banner`（`editorial_dark` + 35mm 胶片框）+ `custom-about-story` + `custom-values-grid` + 06 编辑部同款 `custom-newsletter-bar`（左黑白缩略图 + `Join Our Newsletter ☆`））
  - **常见问题中心（`templates/page.faq.json`）**：
    - `sections/custom-faq-center.liquid`（新建，schema `FAQ Help Center`：按分类分组的无外框细线原生 `<details>`/`<summary>` 折叠问答，`<summary>` 内零标题标签，同步输出 `FAQPage` JSON-LD，底部内置 `Still Have Questions?` 柔粉引流条配黑色 `Contact Us →` 按钮）
    - `templates/page.faq.json`（新建：顶部 5 个快捷锚点胶囊 `Orders & Shipping` / `Press-On Nails` / `Color Lenses` / `Lashes & Fragrance` / `Returns` + 15 条源自 `02_COPYWRITING.md` 的真实 WANTORI 英文合规 FAQ）
  - **联系我们页（`templates/page.contact.json`，06 编辑部黑白粉高对比风）**：
    - `sections/custom-contact-split.liquid`（新建，schema `Contact Info & Form`：纯白画布桌面 40%/60% 双栏、移动单列；左栏哑光黑 `#111111` 礼宾卡配粉色四角取景线、微倾热粉 `CLIENT CONCIERGE` 眉标、热粉图标配高亮白字邮箱与深底细白边快捷按钮；右栏纯白 `1.5px` 黑框表单卡配热粉手绘下划线与原生 `{% form 'contact' %}`、`Send Message →` 实心黑按钮及交互后校验反馈）
    - `templates/page.contact.json`（重构：串联紧凑 `custom-page-banner`（`editorial_dark` + `compact_height: true` + `CLIENT CARE` 胶带）+ `custom-contact-split`）
  - **通用辅助信息页（`templates/page.json`）**：
    - `sections/main-page.liquid`（重构，schema `WANTORI Info Page`：紧凑柔粉页头 + `BreadcrumbList` JSON-LD + `760px` 居中杂志风排版容器，完整规范 `h2/h3/ul/ol/table/blockquote` 样式及 390px 表格防溢出）
    - `templates/page.json`（重构：串联 `main-page` + 复用 `custom-newsletter-bar`）
  - **站内搜索页与 404 兜底页（`templates/search.json`、`templates/404.json`）**：
    - `sections/main-search.liquid`（重构，schema `WANTORI Search`：语义 `<search>` 柔粉顶部搜索条 + 4 列桌面 / 2 列移动统一 WANTORI 商品网格，直接复用 `wantori-product-card.liquid` 支持 Ajax 加购唤起抽屉购物车；同时兼容 Editorial/Page 卡片展示；无结果/初始态展示引导卡、热门品类胶囊与推荐搜索词）
    - `templates/search.json`（重构：串联 `main-search` + 复用 `custom-newsletter-bar`）
    - `sections/main-404.liquid`（重构，schema `WANTORI 404 Page`：高对比大号斜体衬线 `404` 配粉色手绘星/心 SVG、俏皮英文副标、双按钮 `Shop Best Sellers` 实心黑 + `Back to Home` 描边及 5 大频道快捷入口）
    - `templates/404.json`（重构：串联 `main-404` + 复用 `custom-newsletter-bar`）
- **M5-A 线上后台建页与模板绑定结果（独立幂等脚本 `scripts/seed-m5-pages.mjs`，仅操作 Pages，零影响商品与博客）**：
  - `about`（`Our Story`）：**CREATED** | `gid://shopify/Page/173914652739` | `templateSuffix: "about"` → `page.about.json`（黑白粉杂志风）
  - `faq`（`FAQs`）：**CREATED** | `gid://shopify/Page/173914685507` | `templateSuffix: "faq"` → `page.faq.json`（原版柔粉问答中心）
  - `contact`（`Contact Us`）：**UPDATED** | `gid://shopify/Page/173788823619` | `templateSuffix: "contact"` → `page.contact.json`（黑白粉高对比风，未重复建页）
  - `track-order`（`Track Order`）：**CREATED** | `gid://shopify/Page/173914718275` | `templateSuffix: ""` → `page.json`（含 WANTORI 英文订单追踪指引及 `/pages/faq`、`/pages/contact` 内链）
  - `member-perks`（`Member Perks`）：**CREATED** | `gid://shopify/Page/173914751043` | `templateSuffix: ""` → `page.json`（含首单 10% OFF / 满 $49 包邮 / 新品预览及 `/collections/all` 内链）
- **M5-A 待商家后续配置 / M5-B 待补齐项**：
  1. **待上传配图（可选）**：`About Brand Story` 的 `image` 及 `Page Header Banner` 的 `film_image`（未传图前自动渲染高对比黑白杂志占位框与 35mm 胶片占位）。
  2. **4 项原生政策页**：已全部补齐并上线生效（`/policies/shipping-policy`、`/policies/refund-policy`、`/policies/terms-of-service`、`/policies/privacy-policy` 均实测 HTTP 200 且含完整政策正文）。

### [棒次 3G - Antigravity 全站收官质检与线上发布（M5-B：死链清零 + 全量 Theme Check + SEO/无障碍/性能修复）]
- 状态：M5-B 全部 6 处质检修复已完成验证并推送同步至线上发布主题 `WANTORI Store`（`#190540775491`），临时审计脚本已清理完毕。全站 24 个关键路由 0 意外 404，全库 220 文件 `shopify theme check` 达成 **0 Error**，4 个代表页面在 `1440px` / `390px` 均 **0 JS 控制台报错、0 横向溢出**。
- 本次 M5-B 检出并修复的 6 个文件：
  1. `templates/blog.editorial.json`（修复死链：清理 7 处指向已删除测试博客文章的 404 链接，Cover Hero 留空自动回退 `#editorial-featured`（发布真文章后自动切至首篇 `article.url`），Featured Stories / Runway / Editorial Feature / More Editorial Reads 回退链接全部指向有效 200 路由 `/collections/all`、`/pages/nails`、`/pages/lenses#lens-guide`、`/pages/lashes`、`/pages/fragrance`、`/pages/about`）
  2. `layout/theme.liquid`（修复 SEO 与性能：新增智能 `<meta name="description">` 兜底解决 `/` 与 `/collections/all` 缺失元描述问题；补全 `<meta name="theme-color" content="#111111">`；将 2 处 Dawn 原生字体 `<link rel="preload">` 升级为 `preload_tag` 过滤器，消除 2 条 `AssetPreload` 警告）
  3. `sections/main-collection-product-grid.liquid`（修复无障碍标题跳级：新增语义 `.wt-sr-only` `<h2>`（`All Products` / `{{ collection.title }} Products`）并通过 `aria-labelledby` 绑定目录区，修复 `/collections/all` 从 `<h1>` 直跳 `<h3>` 的层级断层）
  4. `sections/custom-channel-hero.liquid`（修复无障碍地标误标：将 `aria-label` 由默认回退 `"WANTORI NAILS"` 的 `eyebrow` 修正为 `{{ channel_name }} channel hero`，`/pages/lashes` 已复测生效）
  5. `sections/custom-guide-banner.liquid`（优化锚点体验：为 `.wt-guide-banner` 增加 `scroll-margin-top: 96px`，避免 `/pages/lenses#lens-guide` 跳转后被吸顶导航遮挡）
  6. `sections/email-signup-banner.liquid`（修复全库唯一 Error：将 Dawn 历史遗留 `"templates": ["password"]` 升级为 OS 2.0 规范 `"enabled_on": { "templates": ["password"] }`，全库 220 文件 `shopify theme check` 达成 **0 Error**）
- 复检结果：`shopify theme check`（220 文件）**0 Error**（剩余 15 条非错误 Warning 均为 Dawn 历史孤立图标片段/密码页/Google Fonts CDN 提示）；5 个修改后的 Section/Template 文件 `validate_theme` 均为 **0 Error、0 Warning**；全部 24 路由与 `/blogs/editorial` 站内 10 处链接均为 **0 意外 404**；4 个代表页面在 `1440px` / `390px` 均 **0 JS 控制台报错、0 横向溢出**。

### [棒次 3H - Antigravity FAQ 与原生政策页视觉可读性升级（M5-C，已验收并同步线上）]
- 状态：M5-C 已通过商家本地验收，并将全部 4 个变更主题文件精准推送同步至线上发布主题 `WANTORI Store`（`#190540775491`，使用 `--nodelete --only` 安全推送）。严格零改动 About / Contact / Search / 404 / 首页 / 4 大品类页 / 集合页 / PDP / 抽屉购物车。全部 4 个变更文件通过 `shopify-dev-mcp` `validate_theme`（`sections/custom-faq-center.liquid`、`snippets/wantori-policy-shell.liquid`、`assets/wantori-policy.css` 均 **0 Error、0 Warning**；`layout/theme.liquid` 0 Error、0 新增 Warning，完整保留 M5-B 的 `meta description`、`theme-color` 与 `preload_tag`）及全库 221 文件 `shopify theme check` **0 Error**。
- 本次新建/修改的文件列表（仅 4 个主题文件）：
  1. `sections/custom-faq-center.liquid`（升级：主容器与底部 `Still Have Questions?` 引流条对齐 `var(--wt-container, 1320px)` 与 `custom-page-banner.liquid` 左右边缘严格 0px 齐平；外层采用 `#FAF3F7` 柔粉光晕底配 `overflow-x: clip` 保护左侧吸顶目录；`≥ 990px` 左窄右宽双栏布局——左栏 `292px`（1200px 以下 `280px`）`position: sticky; top: 96px;` 纯白 `Quick Topics`（`01–05` 热粉序号平滑跳转）+ 紧凑哑光黑 `#111111` 客服提示微卡（`hello@wantori.com` 与服务时间），右栏每个分类独立纯白 `#FFFFFF` 圆角阅读卡配热粉编号胶囊、斜体衬线标题与简洁副标；`<summary>` 内保持零标题标签，问题 `#111111` 粗体 + 答案 `#262626` `15.5px` / `line-height: 1.75`，`<details open>` 展开态切换 `#FFF5F9` 柔粉底配左侧 `3px solid #E91E63` 强调竖条；`< 990px` 移动端隐藏左侧目录栏复用顶部 Banner 快捷胶囊）
  2. `snippets/wantori-policy-shell.liquid`（新建：在 `request.page_type == 'policy'` 下包裹 `{{ content_for_layout }}`，实时同步 Shopify Admin → Policies 后台正文，将原生 `.shopify-policy__title` 隐藏并将捕获内容中 `<h1>` 降级为 `<h2>`，确保每页 `#MainContent` 内与全页可见 `<h1>` 严格仅 1 个；输出 `BreadcrumbList` JSON-LD；按 `request.path` 自动分流两套主题：
     - **欧美独立美妆风（Western Indie Beauty）**：`shipping-policy`（`SHIPPING GUIDE` + `Free Shipping $49+` / `1–2 Business Days Handling` / `Tracked Delivery`）与 `refund-policy`（`RETURNS & REFUNDS` + `30-Day Return Window` / `Unopened Hygiene Standard` / `Fast Support`），微倾热粉贴纸标 + 手绘粉色心/下划线 + 3 枚黑边圆角徽章 + `890px` 纯白 `1.5px solid #111111` 阅读卡 + 底部 `Need Help?` 直达 `/pages/faq` 与 `/pages/contact`。
     - **高端杂志风 × 韩娱画报风（Magazine × K-Editorial）**：`privacy-policy`（`LEGAL EDIT · 01 PRIVACY` + 粉星）与 `terms-of-service`（`LEGAL EDIT · 02 TERMS` + 粉心），全宽 `#111111` 暗黑封面页头 + 粉银光晕 + 右侧韩系星芒/35mm 取景角标 SVG + 细银灰刊号底栏 `WANTORI® ARCHIVE · OFFICIAL POLICY` + `#F6F3F6` 画布托起 `890px` 纯白杂志纸张阅读框（含 3px 黑粉细眉线与 `⌜ WANTORI® ⌝` 刊眉）+ 底部暗黑高对比快捷条直达 `/pages/contact` 与 `/pages/faq`）
  3. `assets/wantori-policy.css`（新建：仅在 `request.page_type == 'policy'` 时条件加载，零影响非政策页性能；重置 Shopify 默认窄栏 `.shopify-policy__container`，覆盖 Dawn `div:empty { display: none; }` 以确保 `.wt-policy-card__brow` 3px 黑粉细眉线稳定显示，规范 `h2/h3/p/ul/ol/table/blockquote/a` 高对比排版与 390px 表格横向滚动防溢出）
  4. `layout/theme.liquid`（微调：在 `<head>` 按 `request.page_type == 'policy'` 条件引入 `wantori-policy.css`，在 `<main>` 按 `request.page_type == 'policy'` 捕获并交由 `wantori-policy-shell` 渲染；100% 保留 M5-B 新增的 `meta description`、`theme-color` 与 `preload_tag`）
- 本地三视口复核结果（`http://127.0.0.1:9292`，`1440px` / `1200px` / `390px`）：
  - `/pages/faq`：Banner 内容左缘（`76.5px` @1440 / `24px` @1200）与双栏主体、底部 `Still Have Questions?` 引流条 **0px 严格对齐**；左侧目录卡吸顶正常、`<summary>` 内零标题标签、展开高亮与 `15.5px / 1.75 / #262626` 正文实测吻合；`390px` 隐藏左栏、单列纯白卡、0 横向溢出、0 JS 报错。
  - `/policies/shipping-policy`（2,189 字）、`/policies/refund-policy`（2,264 字）、`/policies/privacy-policy`（15,640 字）、`/policies/terms-of-service`（26,736 字）：后台正文 100% 实时同步完整呈现，阅读卡桌面宽 `890px`，每页 `#MainContent` 内与全页可见 `<h1>` 严格仅 1 个，`.shopify-policy__title` 隐藏，3px 黑粉眉线修复后视觉实测清晰可见，三视口均 0 横向溢出，主题代码 0 JS 报错（仅 `privacy-policy` 在 localhost 存在 Shopify `shop.app` iframe CSP 提示，属本地预览环境限制）。

### [棒次 4 - Codex 代码审查与脚本搭建]
- 状态：待开始
- Theme Check 与 Code Review 修复项：
- 运营自动化脚本路径（`/scripts`）：
- 待商家人工核验的上线项：
