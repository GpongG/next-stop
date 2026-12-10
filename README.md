# 庐山 · 元旦 2 天｜Next Stop

2026.12.31 – 2027.1.2 深圳往返庐山的多页式移动攻略。**1 个总览 + 2 天 + 4 个工具页 + 8 个景点页**，一页回答一个问题，离线也能查。

- 去程：12/31 19:58 深圳东 → 1/1 07:24 九江
- 返程：1/2 17:19 庐山 → 22:03 光明城
- 山上 1 晚，1/2 上午三选一：五老峰 / 三叠泉 / 两个都去

![首页](screenshots/home.jpg)

![1/2 三档路线](screenshots/day-2.jpg)

## 页面结构

```
index.html              总览：顶部四入口、车次、两天卡片
day-1.html              12/31 晚上车 + 1/1 抵达 · 西线
day-2.html              1/2 日出 · 返程（三档切换）
backup.html             紧急处置：电话、索道三种状态、两条行动线
budget.html             预算：人数、住宿、往返车票可拖，实时合计
checklist.html          四组行前清单（现在要办/证件随身/冬季装备/出发前确认）
spots.html              8 个景点索引
spot-*.html             单个景点：为什么去、拍照取景点、怎么到、冬季状态、关闭替代
assets/photos/          景点封面 8 张 + 拍照点 11 张（本地 JPG，随 SW 预缓存）
404.html                GitHub Pages 兜底
```

底部导航已去掉：应急 / 预算 / 清单 / 景点 收进首页深色顶部卡片的四个入口，子页靠顶栏「←」回总览。交通时刻并入各自的时间轴（12/31 上车卡在 day-1，返程兜底在 day-2），交通速查信息收在应急页。

## 五个交互

- **1/2 路线切换**：五老峰 / 三叠泉 / 都去，点一下换时间轴，地址带 `#wulao`、`#sandie`、`#both`；关掉 JS 三档全部展开
- **地图弹层**：iOS（微信内除外）点地点名直接跳 Apple 地图；其他设备弹出高德 / 百度 / Apple 选择，微信里打不开时有提示；没 JS 直接走高德
- **换封面 / 换图**：首页封面、8 个景点详情封面、每个拍照取景点缩略图都能点开相册选图，本机压缩后存 localStorage——首页 `lushan.trip.cover.v1`、景点封面 `lushan.trip.spotcover.v1.<slug>`、拍照点 `lushan.trip.shot.v1.<slug>-<序号>`，只存在访问者自己的手机里；景点与拍照点默认是实景照片，首页默认 SVG 山景，角标按钮「换封面 / 恢复默认」「换图 / 恢复」
- **预算**：人数步进；住宿、大交通去程/返程用滑块拖动（大交通按人乘）；山上交通、三叠泉缆车点选，实时出合计和人均；住宿按间 1 晚、餐费 2 天；选择保存在本机（localStorage）
- **时间轴手风琴**：每次只展开离当前时间最近的一个节点，其余折叠成单行（地名链接仍可点）；点开别的节点会切过去，再点当前节点全部收起；「现在」分隔线始终显示（非行程日带日期），标示当前时刻在行程中的位置；没 JS 全部展开

## 本地运行

```bash
npm run build          # 生成 16 个 HTML + sw.js（零依赖，Node 18+）
npm run serve          # http://localhost:8000
```

也可以直接 `node build.mjs` 后 `python3 -m http.server 8000`。`file://` 打开时 Service Worker 不会注册，其余功能正常。

**改完内容记得把 `build.mjs` 里的 `CACHE = 'lushan-v46'` 版本号 +1**，否则离线缓存还是旧页面。

## 改内容

| 改什么 | 去哪 |
| --- | --- |
| 车次、日期、电话 | `src/data.mjs` 的 `TRIP` |
| 每天的行程 / 1/2 三条路线 | `src/data.mjs` 的 `DAYS`（`routes`） |
| 景点文案、用时、拍照点、替代点 | `src/data.mjs` 的 `SPOTS` |
| 地图搜索词与城市 | `src/data.mjs` 的 `MAP` |
| 页面标题、导航、页脚 | `src/render.mjs` |
| 单页正文（交通/应急/预算/清单/首页） | `build.mjs` |
| 正文里的地名链接 | 数据文案里写 `[[地名]]`（地名需在 `MAP` 中）；`build.mjs` 手写页直接用 `mlink()` |
| 配色、字号、间距 | `assets/app.css` |
| 路线切换、地图弹层、预算 | `assets/app.js` |
| 封面与拍照点换图 | `assets/app.js`（`lushan.trip.cover.v1` / `lushan.trip.spotcover.v1.<slug>` / `lushan.trip.shot.v1.<slug>-<序号>`） |
| 景点默认照片 | `assets/photos/`（`cover-<slug>.jpg` / `shot-<slug>-<序号>.jpg`，换图保持文件名；构建时缺图会报错） |

## 性能

| 指标 | 数值 |
| --- | --- |
| 首屏请求 | 3（HTML + 共享 CSS + 共享 JS） |
| 首页传输 | ≈ 11.5 KB gzip（HTML 3.3 + CSS 5.6 + JS 2.7） |
| 后续翻页 | HTML ≈ 3–4 KB，CSS/JS 复用缓存；景点页首次另加载封面与拍照点图 ≈ 200–450 KB |
| 第三方脚本 / 字体 / 图片 | 0 / 0 / 19 张本地 JPG |
| 离线 | 16 页 + 19 张照片 + 静态资源全量预缓存 |

## 部署到 GitHub Pages

```bash
git remote add origin https://github.com/<用户名>/<仓库名>.git
git push -u origin main
```

仓库 **Settings → Pages → Deploy from a branch → `main` / `(root)`**。所有路径都是相对的，项目页子路径也能用。

## 内容说明

票价、索道、封山与天气会变，页面里的时间与价格以景区当天公告为准（咨询 400-900-6162）。返程 17:19 为已定班次，到站 22:03。

来源：庐山市人民政府《庐山 A 级旅游景区简介》、庐山风景区线上实名预约通告、九江市文旅局《庐山追雪行动指南》、庐山交通索道检修公告、12306。
