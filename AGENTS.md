# AGENTS.md - Shopify 独立站开发与效果图还原规范

## 1. 启动前必读文件
每次开始开发或修改代码前，必须完整阅读 `_project_brain/` 目录下的以下文件：
1. `00_BRIEF.md`（业务定位、需求与页面效果图映射表）
2. `01_ARCHITECTURE.md`（站点架构、设计令牌、模块拆解与 Metafields 定义）
3. `02_COPYWRITING.md`（全站真实文案）
4. `STATUS.md`（当前进度与上一棒交接记录）
5. `mockups/` 文件夹内的所有页面效果图（如存在）

## 2. 视觉效果图还原铁律（有 Mockups 时必须遵守）
- **1:1 结构与风格还原**：严格对照 `_project_brain/mockups/` 中的布局层次、配色、字号比例、间距与圆角进行开发。
- **严禁写死静态页面**：所有效果图页面必须拆解为标准的 Shopify JSON 模板（`templates/*.json`）+ 可在后台可视化编辑的自定义区块（`sections/custom-*.liquid`），所有文案、图片、链接、按钮均须写入 `{% schema %}`。
- **严禁引用效果图本身**：绝对不要在代码中把 `_project_brain/mockups/` 里的整页截图当成网页图片 `<img>` 渲染，缺失的局部素材使用干净的占位图并在 `STATUS.md` 中列出素材替换清单。
- **移动端自适应补全**：若 `mockups/` 中仅提供桌面端效果图，必须按 Mobile-First 原则自动设计合理的移动端单列排版、折叠菜单与触控间距，绝不允许出现横向滚动条或文字溢出。
- **视觉自检闭环**：Antigravity 完成开发后，必须使用 `/browser` 截取桌面端（1440px）与移动端（390px）实际渲染图，与 `mockups/` 逐页比对差异并自行修正。

## 3. Shopify 代码与性能红线
- 基于当前主题（Dawn/Horizon）扩展，严禁破坏核心结账逻辑。
- 样式统一使用原生 CSS Variables（Design Tokens 写入基础样式表），禁止无故引入 jQuery、Bootstrap 或 >20KB 的第三方重型 JS 库。
- 商品页动态参数（材质、尺寸、对比表等）优先绑定 Shopify Metafields，严禁将单个商品参数硬编码进模板。
- 首屏主图（LCP）使用 `fetchpriority="high"`，其余图片全部使用 `image_url` + `image_tag` 并开启 `loading="lazy"`。
- 核心页面必须输出合规的 JSON-LD（`Organization`、`BreadcrumbList`、`Product`、`Offer`、`FAQPage`），便于 SEO 与 GEO 抓取。

## 4. 交付与交接规则
- 开发按 Phase A（全局头尾与设计令牌）→ Phase B（核心页面逐页还原）→ Phase C（交互与购物车逻辑）→ Phase D（SEO/GEO Schema 与性能优化）分批推进。
- 提交前必须通过 `shopify theme check`，确保 0 Error。
- 每完成一个阶段，必须主动更新 `_project_brain/STATUS.md`，写明已完成页面、待替换图片清单与下一棒需重点审查的文件。
