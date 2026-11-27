# WANTORI 详情页（PDP）、抽屉购物车与移动端适配规范（01B_PDP_CART_MOBILE_SPEC.md）

所有新增界面必须严格复用 `01_ARCHITECTURE.md` 的 Design Tokens（纯白 `#FFFFFF` / 柔雾粉灰 `#FAF6F8` / 炭黑 `#111111` / 玫粉 `#E84A8A`；展示衬线斜体 + 利落无衬线正文 + `1.25px` 细描边线性图标）。

---

## 1. 商品详情页（PDP）规范
桌面端采用 **左图右文 55% : 45% 双栏布局**，右侧 Buy Box 开启 `position: sticky`。在 Shopify 中拆分为 4 个独立模板 JSON：`product.nails.json`、`product.lenses.json`、`product.lashes.json`、`product.fragrance.json`。

### 1.1 全品类通用转化骨架
1. **面包屑导航**：`Home / [Category] / [Product Title]`，同步输出 `BreadcrumbList` JSON-LD。
2. **首屏左栏（媒体画廊）**：支持 4:3 / 1:1 切换，左上角动态读取 `custom.badge_text` 显示玫粉角标；缩略图列表支持嵌入实拍短视频与放大预览。
3. **首屏右栏（Buy Box）**：
   - 商品标题 + 星级评分锚点（点击平滑滚动至评价区）。
   - 价格行：现价 + 划线原价 + 浅粉省钱标签（如 `Save 15%`）。
   - 品类专属规格选择器（见 1.2 表）。
   - 购买操作行：左侧数量步进器（`- 1 +`）+ 全宽炭黑按钮 `Add to Bag · $XX.XX` + 心愿单心形按钮。
   - 信任保障微条（3 列图标）：`Free Shipping Over $49`、`Easy 30-Day Returns`、`10% OFF First Order`。
   - 细线 `+` 折叠手风琴：`Description & Highlights`、`How to Use`、`Ingredients / Specs`、`Shipping & Returns`。
4. **首屏下方种草流**：品类专属展示区 → `Complete Your Look` 4 列跨品类搭配推荐 → Judge.me 买家晒图评价区（支持按图/属性筛选）→ 商品专属 FAQ 手风琴（同步渲染 `FAQPage` JSON-LD）。

### 1.2 四大品类专属模块差异表
| 品类模板 | Buy Box 专属规格交互 | 中段专属模块 | 绑定 Metafields |
| :--- | :--- | :--- | :--- |
| **穿戴甲** (`product.nails`) | 甲型胶囊标签（Square/Squoval/Round/Oval/Almond/Coffin）+ 长度/尺码选择器 + `Size Guide` 测量弹窗 | What's Inside 包装清单横向图标卡 + 穿搭灵感图墙 | `custom.nail_shape`、`custom.kit_contents` |
| **美瞳** (`product.lenses`) | 度数下拉（`0.00` 至 `-8.00`）+ 勾选 `Different powers for each eye` 后拆分 Left/Right 双度数下拉 + 合规提示 | 参数九宫格（DIA/G.DIA/B.C./含水量/抛期）+ Before/After 拖拽滑块 + 镜片微距图 | `custom.specs_json`、`custom.before_after_images`、`custom.lens_macro_image` |
| **假睫毛** (`product.lashes`) | 单盒 vs 多盒套装切换卡 + 一键勾选加购（`+ Add Lash Glue & Applicator`） | 可复用 15+ 次信任条 + 4 步佩戴微视频教程弹窗 | `custom.specs_json`、`custom.kit_contents` |
| **香氛** (`product.fragrance`) | 容量规格卡（2ml 试香 / 30ml 正装 / 礼盒）+ 香调家族标签 | 前中后调三段金字塔图文卡 + 留香/扩香刻度条 + 叠香推荐 | `custom.scent_notes`、`custom.specs_json` |

---

## 2. 抽屉式购物车（Cart Drawer）规范
- **尺寸与容器**：桌面端宽 `420px`，移动端全宽 `100vw`；纯白底色 + 半透明暗色遮罩；顶部显示 `Your Bag (N)` 配粉色手绘爱心 SVG 与关闭按钮。
- **动态免邮进度条**：贴顶浅粉灰条 `#FAF6F8`，实时计算距 `$49` 差额（未满提示 `You're $XX.XX away from FREE Shipping!`，满额切换 `Congrats! You've unlocked FREE Shipping ✨`）。
- **商品清单区**：`72×72px` 圆角缩略图 + 标题 + 完整变体属性（需清晰展示美瞳左右眼度数 `L / R`）+ Ajax 数量步进与移除；空车状态展示 4 大类目快捷入口按钮。
- **智能凑单区（Complete Your Routine）**：横滑展示 3–4 款 `$6–$15` 高毛利配件（胶水、镊子、美瞳盒、2ml 试香），点击 `+ Add` 静默入车并立刻更新免邮进度条。
- **吸底结账栏（Sticky Footer）**：优惠码提示（首单 `10% OFF` / `LASH10`）+ 小计 Subtotal + 全宽炭黑 `CHECKOUT · $XX.XX →` 按钮 + 支付图标与 30 天退换承诺。

---

## 3. 移动端（390px 视口）全站适配规范

### 3.1 全局头尾
- **顶部公告栏**：单行高 `32px` 炭黑条轮播核心卖点，隐藏右侧 Help/Track（收进抽屉菜单底部）。
- **吸顶主导航（高 `56px`）**：左汉堡菜单、中 `WANTORI` Logo、右搜索 + 带角标购物袋；展开抽屉菜单含 4 类目缩略图及二级展开。
- **统一黑底页脚**：桌面 4 列链接转为可折叠手风琴（`Shop +` / `About +` / `Help +`），仅保留品牌标语与社媒图标常驻显示。

### 3.2 逐页重构规则
| 模块 / 页面 | 移动端（390px）重构规则 |
| :--- | :--- |
| **01 首页首屏** | 转为 2×2 紧凑拼贴（支持后台单独上传移动端竖版图），居中白底标题宽 `88%`，确保 `SHOP NOW →` 按钮首屏可见 |
| **信任图标栏** | 改为 2×2 规整网格，左右留白 `16px` |
| **多分类入口**（甲型 6 / 美瞳 8 / 睫毛 6 / 香调 6） | 全部改为原生横滑条（`scroll-snap-type: x mandatory`），每屏露出 `2.6–3.2` 个卡片提示可滑 |
| **热销商品网格** | 顶部单行「标题 + `View All →`」，下方统一 2 列商品网格（`gap: 12px`），标题最多 2 行截断 |
| **03 美瞳对比滑块** | 全宽 `16:10`，滑块手柄放大至 `44×44px`，添加 `touch-action: pan-y` 防上下滚屏误触 |
| **04 假睫毛 4 步教程** | 2×2 网格或横滑卡片流，点击全屏弹窗播竖版视频 |
| **05 香氛三调 & 套装** | 横滑宽卡露出 `1.3` 张，底部加渐变遮罩保文字可读 |
| **06 编辑部频道** | 封面改 `4:5` 竖版构图，6 图标筛选与秀场街拍均改为横滑条 |
| **商品详情页（PDP）** | 单列排布；向下滚过主加购按钮后，底部平滑浮出**吸顶快捷购买条**（缩略图+已选规格+价格+炭黑 `Add to Bag`） |