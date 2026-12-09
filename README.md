# 庐山 · 元旦 3 天｜Next Stop

2026.12.31 – 2027.1.3 深圳往返庐山的多页式移动攻略。**1 个总览 + 3 天 + 4 个工具页 + 8 个景点页**，一页回答一个问题，离线也能查。

![首页](screenshots/home.jpg)

## 页面结构

```
index.html              总览：状态卡、车次、三天卡片、出门四件事
day-1.html              1/1 抵达 · 西线
day-2.html              1/2 日出 · 东线
day-3.html              1/3 下山 · 返程
transport.html          去程 / 返程 / 索道 / 观光车 / 57 路
backup.html             索道停运、景点封闭的应对
spots.html              8 个景点索引
spot-*.html             单个景点：怎么到、冬季状态、关闭替代
info.html               预算、清单、订票、装备
404.html                GitHub Pages 兜底
```

导航：底部固定 4 个标签（行程 / 交通 / 应急 / 实用），二级页顶部是「← 返回」，三级页加面包屑和上一页/下一页。

## 本地运行

```bash
npm run build          # 生成 17 个 HTML + sw.js（零依赖，Node 18+）
npm run serve          # http://localhost:8000
```

也可以直接 `node build.mjs` 后 `python3 -m http.server 8000`。`file://` 打开时 Service Worker 不会注册，其余功能正常。

## 改内容

| 改什么 | 去哪 |
| --- | --- |
| 车次、日期、电话 | `src/data.mjs` 顶部的 `TRIP` |
| 每天的行程时间轴 | `src/data.mjs` 的 `DAYS` |
| 景点文案、用时、替代点 | `src/data.mjs` 的 `SPOTS` |
| 页面标题、导航、页脚 | `src/render.mjs` |
| 单页正文（交通/应急/实用/首页） | `build.mjs` |
| 配色、字号、间距 | `assets/app.css` 的 `:root` 和组件区 |
| 行前清单 | `src/data.mjs` 的 `CHECKLIST` |

改完执行 `node build.mjs`，再把 `build.mjs` 里的 `CACHE = 'lushan-v6'` 版本号 +1，老访客才会换缓存。

## 性能

| 指标 | 数值 |
| --- | --- |
| 首屏请求 | 3（HTML + 共享 CSS + 共享 JS） |
| 首页传输 | ≈ 9.5 KB gzip（HTML 3.6 + CSS 5.1 + JS 0.8） |
| 后续翻页 | HTML ≈ 2.5 KB，CSS/JS 复用缓存 |
| 第三方脚本 / 字体 / 图片 | 0 / 0 / 0 |
| 离线 | 17 页 + 静态资源全量预缓存 |

没有框架、没有构建依赖；`build.mjs` 只做模板拼接，产物是纯静态 HTML。

## 部署到 GitHub Pages

```bash
git remote add origin https://github.com/<用户名>/<仓库名>.git
git push -u origin main
```

仓库 **Settings → Pages → Deploy from a branch → `main` / `(root)`**。所有路径都是相对的，项目页子路径也能用。

## 内容说明

票价、索道、封山与天气会变，页面里的时间与价格以景区当天公告为准（咨询 400-900-6162）。返程 G635 16:14 为参考班次，以 12306 出票为准。

来源：庐山市人民政府《庐山 A 级旅游景区简介》、庐山风景区线上实名预约通告、九江市文旅局《庐山追雪行动指南》、庐山交通索道检修公告、12306。
