# AGENTS.md - WANTORI Shopify 独立站开发与效果图还原规范

## 1. 启动前必读文件
每次开始开发、审查或修改代码前，必须完整阅读 `_project_brain/` 目录下的以下文件：
1. `00_BRIEF.md`（业务定位、核心功能与 6 张页面效果图映射表）
2. `01_ARCHITECTURE.md`（设计令牌、导航结构、6 页模块拆解与 Metafields 定义）
3. `01B_PDP_CART_MOBILE_SPEC.md`（4 类目商品详情页、抽屉购物车与移动端 390px 适配规范）
4. `02_COPYWRITING.md`（全站首版真实文案，如已生成）
5. `STATUS.md`（当前进度与上一棒交接记录）
6. `mockups/` 文件夹内的全部 6 张页面效果图

## 2. 视觉效果图还原铁律
- **1:1 结构与风格还原**：严格对照 `_project_brain/mockups/` 中的布局层次、配色、字号比例、间距与圆角进行开发。
- **严禁写死静态页面**：所有效果图页面必须拆解为标准的 Shopify JSON 模板（`templates/*.json`）+ 可在后台可视化编辑的自定义区块（`sections/custom-*.liquid`），所有文案、图片、链接、按钮均须写入 `{% schema %}`。
- **严禁引用效果图本身**：绝对不要在代码中把 `_project_brain/mockups/` 里的整页截图当成网页图片 `<img>` 渲染；缺失的局部素材使用干净占位图，并在 `STATUS.md` 中列出待替换素材清单。
- **手绘装饰与图标代码化**：粉色手绘爱心、五角星、皇冠、细线信任图标与倾斜彩色胶带标签优先使用矢量 SVG 和原生 CSS 实现，确保全屏清晰且后台可改。
- **移动端自适应补全**：严格按 `01B_PDP_CART_MOBILE_SPEC.md` 实现移动端（390px）单列/双列与横滑排版，绝不允许出现横向滚动条或文字溢出。
- **视觉自检闭环**：Antigravity 完成开发后，必须使用 `/browser` 截取桌面端（1440px）与移动端（390px）实际渲染图，与 `mockups/` 逐页比对差异并自行修正。

## 3. Shopify 代码、性能与 SEO/GEO 红线
- 基于当前 Dawn 主题扩展，严禁破坏核心结账逻辑。
- 样式统一使用原生 CSS Variables（Design Tokens 写入 `assets/wantori-tokens.css`），禁止引入 jQuery、Bootstrap 或 >20KB 的重型第三方 JS 库。
- 商品页动态参数（甲型、美瞳直径/度数、睫毛规格、香调三调等）优先绑定 Shopify Metafields，严禁将单个商品参数硬编码进模板。
- 首屏主图（LCP）使用 `fetchpriority="high"`，其余图片全部使用 `image_url` + `image_tag` 并开启 `loading="lazy"`。
- 核心页面必须输出合规的 JSON-LD（`Organization`、`BreadcrumbList`、`Product`、`Offer`、`FAQPage`），确保 SEO 与 GEO 正常抓取。
- 所有 Liquid Section 的 schema name（含 presets/blocks）严禁超过 25 个字符。

## 4. 交付与交接规则
- 开发按 Phase A（全局头尾与设计令牌）→ Phase B（前 3 页还原）→ Phase C（后 3 页还原）→ Phase D（4 类目 PDP、抽屉购物车、移动端与 Schema）分批推进。
- 提交前必须通过 `shopify theme check`，确保 0 Error。
- 每完成一个阶段，必须主动更新 `_project_brain/STATUS.md`，写明已完成页面、待替换图片清单与下一棒需重点审查的文件。
