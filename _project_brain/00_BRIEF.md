# 新站点立项说明书（00_BRIEF.md）

## 1. 独立站类型与产品定位
- 品牌名称：WANTORI®
- 品牌标语（Slogan）：A Little Play, Every Day. / The Beauty Playground
- 独立站类型：多品类时尚美妆 DTC 品牌独立站（杂志视觉驱动型）
- 核心售卖品类（4 大类）：
  1. Nails（穿戴甲 / Press-On Nails，$15.90–$18.00）
  2. Lenses（美瞳 / Colored Contacts，$21.90–$26.00）
  3. Lashes（假睫毛与套装 / False Eyelashes & Kits，$12.90–$36.90）
  4. Fragrance（香氛与礼盒 / Eau de Parfum & Sets，$16.00–$56.00）
- 内容频道：Editorial（美妆杂志编辑部，承接 SEO/GEO 与品牌种草）
- 目标市场、语言与币种：欧美及国际英文市场，English (EN)，USD ($)
- 核心促销与服务政策：满 $49 包邮（Free Shipping Over $49）、首单 9 折（10% OFF Your First Order）、30 天退换（Easy Returns Within 30 Days）、会员权益（Member Perks）

## 2. 目标人群与品牌风格
- 目标人群：追求自我表达、喜欢高颜值妆容切换的年轻时尚女性群体（Z 世代与千禧一代）
- 风格关键词：时尚杂志拼贴风（Editorial Collage）、俏皮高质感（Playful Luxury）、黑白高对比度、柔粉点缀
- 视觉规范：严格以 `_project_brain/mockups/` 6 张效果图及 `01_ARCHITECTURE.md` 提取的设计令牌为准

## 3. 核心功能需求
- [x] 全站抽屉式购物车（Cart Drawer）+ 动态满 $49 免邮进度条 + 配件凑单推荐
- [x] 美瞳频道与详情页：真人眼部 Before / After 左右拖拽对比滑块 + 左右眼独立度数选择
- [x] 穿戴甲频道与详情页：6 大甲型胶囊筛选 + 尺码指南弹窗
- [x] 假睫毛频道与详情页：4 步佩戴教程视频弹窗 + 套装组合加购 + 折扣码提示（LASH10）
- [x] 香氛频道与详情页：6 大香调入口 + 前中后调金字塔展示 + 叠香指南
- [x] 移动端（390px）完整响应式适配与吸底快捷加购栏
- [x] 全站 SEO/GEO 结构化数据（JSON-LD）

## 4. 已有展示效果图映射表（文件存于 _project_brain/mockups/）
| 编号 | 效果图文件名 | 对应 Shopify 模板 | 核心页面定位 |
| :--- | :--- | :--- | :--- |
| 页面 1 | `01_Homepage_首页.jpg` | `templates/index.json` | 品牌总首页：4 象限拼贴首屏、品类入口、4 组热销商品、双杂志横幅、品牌故事与编辑部 |
| 页面 2 | `02_Nails_穿戴甲.jpg` | `templates/page.nails.json` | 穿戴甲频道：6 款甲型胶囊、双栏风格专题、热销商品、滚动条、灵感图墙与 FAQ |
| 页面 3 | `03_Lenses_美瞳.jpg` | `templates/page.lenses.json` | 美瞳频道：Before/After 拖拽对比、8 色花纹圆片、带微距徽章的热销商品、新手指南与选款矩阵 |
| 页面 4 | `04_Lashes_假睫毛.jpg` | `templates/page.lashes.json` | 假睫毛频道：6 类睫毛入口、全宽加购商品卡、4 步教程视频、套装区与指南 FAQ |
| 页面 5 | `05_Fragrance_香氛.jpg` | `templates/page.fragrance.json` | 香氛频道：6 大香调、热销香水、前中后调三栏、叠香指南横幅、礼盒试香与品牌香氛故事 |
| 页面 6 | `06_Editorial_编辑部.jpg` | `templates/blog.editorial.json` | 杂志编辑部：黑白暗调封面、精选文章、6 图标分类筛选、秀场街拍暗色条带与长文推荐 |

## 5. 统一化决议
- 全站页脚统一采用 `02–06` 的**黑底白字 + 粉色手写标语**版本（替代首页原浅色页脚）。
- 所有缺失的交易底层页（4 类目商品详情页 PDP、标准集合筛选页、抽屉购物车、移动端布局）严格遵循 `_project_brain/01B_PDP_CART_MOBILE_SPEC.md`。
- 全站所有商品卡片（首页、4大品类页、集合页、推荐区）统一采用假睫毛页样式的**全宽黑色 `Add to Bag` 按钮**（Ajax 静默加购并呼出抽屉购物车），保留右上角心愿单心形图标。
- 4 大品类（Nails / Lenses / Lashes / Fragrance）一次性同步搭建上线；开发期所有商品图与细节氛围图先使用干净占位图并通过 Shopify `image_picker` / 动态商品数据绑定，模板验收完成后由商家在后台统一上传实拍图替换。