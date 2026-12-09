# 庐山旅行攻略 · Next Stop

![庐山攻略移动端预览](screenshots/hero.png)

一个只用移动端的庐山自由行攻略页：**单文件、零依赖、零外链请求**，直接放在 GitHub Pages 上就能用。

> 线上示例路径：`https://<你的用户名>.github.io/<仓库名>/`


## 特点

- **单文件交付**：`index.html` 内联全部 CSS / JS / SVG，整页只有 1 个 HTML 请求。
- **没有图片请求**：封面山景、图标全部是手写 SVG，不依赖图床、字体 CDN。
- **移动优先**：390px 宽度设计，`viewport-fit=cover` + 安全区适配，触控目标 ≥ 40px。
- **可离线**：Service Worker 先联网、1.8 秒没响应就回落到缓存，山上没信号也能打开。
- **原生交互**：行程切换、景点筛选、预算计算器、行前清单（localStorage 持久化）。
- **无障碍**：语义化标签、`aria-selected` 选项卡、键盘方向键切换、`prefers-reduced-motion` 降级。

## 本地预览

```bash
# 任选一种
python3 -m http.server 8000
npx serve .
```

然后打开 <http://localhost:8000>。Service Worker 只在 HTTPS / localhost 生效。

## 部署到 GitHub Pages

```bash
git init
git add .
git commit -m "庐山攻略"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

然后在仓库里：**Settings → Pages → Build and deployment**

- Source 选 `Deploy from a branch`
- Branch 选 `main`，目录选 `/ (root)`
- 保存，等 1 分钟左右即可访问 `https://<用户名>.github.io/<仓库名>/`

不需要构建、不需要 Actions、不需要改任何路径（全部是相对路径）。

## 改内容

| 想改什么 | 去哪里找 |
| --- | --- |
| 本次行程（12.31–1.3） | `index.html` 搜「00 / YOUR TRIP」 |
| 票价 / 时间 / 规则 | `index.html` 搜「01 / OVERVIEW」附近的 `.facts` |
| 行程路线 | 搜「03 / ITINERARY」，三个 `.tabp` 分别是一日、两日、三日 |
| 景点卡片 | 搜「04 / SPOTS」，每张 `<details class="spot">` 就是一处景点，`data-tags` 控制筛选 |
| 预算单价 | 搜 `var state=`，`transport` / `hotel` / `cable` 都是单价 |
| 日出日落 | 搜「07 / SUNRISE」，直接改 `.sun-cell` 里的时间 |
| 行前清单 | 搜「09 / CHECKLIST」里的 `data-ck` 项 |

改完页面后，记得把 `sw.js` 里的 `CACHE = 'lushan-v3'` 版本号 +1，否则老访客会继续看缓存。

## 目录结构

```
index.html            整站（内联 CSS / JS / SVG）
sw.js                 Service Worker：1.8 秒网络优先，失败回落缓存
apple-touch-icon.png  iOS 主屏图标
screenshots/          README 预览图，不参与页面加载
```

## 性能预算

| 指标 | 数值 |
| --- | --- |
| 首屏请求数 | 1（HTML） |
| 传输体积（gzip） | ≈ 28 KB |
| 第三方脚本 / 字体 / 图片 | 0 |
| 构建步骤 | 无 |

页面只用 `transform` / `opacity` 做动画，没有滚动监听，导航高亮走 `IntersectionObserver`。

## 内容来源

- 庐山市人民政府《庐山 A 级旅游景区简介》（2025-12-31）
- 庐山风景名胜区《关于全面推行线上实名预约购票的通告》（2026-01-17）
- 九江市文化广电旅游局《庐山追雪行动指南》（2026-01-20）
- 庐山交通索道年度检修公告、12306 参考车次

票价、开放时间与预约规则会调整，出行前以「一机游庐山」小程序和景区公告为准（咨询电话 400-900-6162）。

本页为旅行者整理的攻略，非景区官方站点。
