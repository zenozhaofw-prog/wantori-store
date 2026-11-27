# 项目进度与 AI 交接单（STATUS.md）

- 项目名称：WANTORI® Shopify 独立站
- 本地路径：`E:\wanroti-spy\wantori-store`
- 当前所处阶段：[x] 立项与传图  [x] Gemini 架构  [x] ChatGPT 文案  [ ] Antigravity 编码（M3-A、M3-B 已完成，待验收后进入 M3-C）  [ ] Codex 审查  [ ] 已上线

## 页面级还原进度追踪表
| 页面 | 对应效果图 | 架构拆解 | 文案就绪 | 代码开发 | 视觉对比 QA | Codex 审查 |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| 01 首页（含 Phase A 全局底座） | `01_Homepage_首页.png` | [x] | [x] | [x] | [x] | [ ] |
| 02 穿戴甲频道 | `02_Nails_穿戴甲.png` | [x] | [x] | [x] | [x] | [ ] |
| 03 美瞳频道 | `03_Lenses_美瞳.png` | [x] | [x] | [x] | [x] | [ ] |
| 04 假睫毛频道 | `04_Lashes_假睫毛.png` | [x] | [x] | [ ] | [ ] | [ ] |
| 05 香氛频道 | `05_Fragrance_香氛.png` | [x] | [x] | [ ] | [ ] | [ ] |
| 06 编辑部杂志 | `06_Editorial_编辑部.png` | [x] | [x] | [ ] | [ ] | [ ] |
| 扩展交易层 | 4 类目 PDP + 抽屉购物车 + 移动端 | [x] | [x] | [ ] | [ ] | [ ] |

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

### [棒次 4 - Codex 代码审查与脚本搭建]
- 状态：待开始
- Theme Check 与 Code Review 修复项：
- 运营自动化脚本路径（`/scripts`）：
- 待商家人工核验的上线项：
