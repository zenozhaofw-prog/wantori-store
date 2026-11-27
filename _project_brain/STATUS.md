# 项目进度与 AI 交接单（STATUS.md）

- 项目名称：WANTORI® Shopify 独立站
- 本地路径：`E:\wanroti-spy\wantori-store`
- 当前所处阶段：[x] 立项与传图  [x] Gemini 架构  [x] ChatGPT 文案  [ ] Antigravity 编码（M3-A 已完成，待验收后进入 M3-B）  [ ] Codex 审查  [ ] 已上线

## 页面级还原进度追踪表
| 页面 | 对应效果图 | 架构拆解 | 文案就绪 | 代码开发 | 视觉对比 QA | Codex 审查 |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| 01 首页（含 Phase A 全局底座） | `01_Homepage_首页.png` | [x] | [x] | [x] | [x] | [ ] |
| 02 穿戴甲频道 | `02_Nails_穿戴甲.png` | [x] | [x] | [ ] | [ ] | [ ] |
| 03 美瞳频道 | `03_Lenses_美瞳.png` | [x] | [x] | [ ] | [ ] | [ ] |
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
  - 后续 M3-B / M3-C / M3-D 将依次开发 02–06 页及 4 类目 PDP + 抽屉购物车升级。

### [棒次 4 - Codex 代码审查与脚本搭建]
- 状态：待开始
- Theme Check 与 Code Review 修复项：
- 运营自动化脚本路径（`/scripts`）：
- 待商家人工核验的上线项：
