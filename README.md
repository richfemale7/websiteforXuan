# Yuwei Tang · 个人作品集

纯静态网站（HTML / CSS / 原生 JS，无框架），用于 GitHub Pages 部署。
设计风格参考 design-extractor/（FORA Concept）：大量留白、衬线大标题 + 无衬线正文、棕 / 薰衣草紫 / 深青绿 / 米白配色。

## 页面

| 文件 | 内容 |
| --- | --- |
| `index.html` | 首页 · 2 行 3 列网格 |
| `why-me.html` | 子页面 A · Why Me |
| `meet-me.html` | 子页面 B · 文案的基本修养（摄影集 / 时间线 / 业务） |
| `topic-breakdown.html` | 子页面 C · 选题脑暴拆解（核心页） |
| `good-content.html` | 子页面 D · 我眼里好的视频内容 |
| `creators.html` | 子页面 E · 10 个我喜欢的博主 |

## 结构

```
html-cv/
├── *.html              页面
├── css/style.css       全部样式（配色/字体集中在 :root，方便统一调整）
├── js/
│   ├── manifest.js     图片清单（自动生成，勿手改）
│   └── main.js         打字机动效 + 页面渲染
├── images/             素材（已按用途分文件夹）
├── generate-manifest.sh  重新扫描 images/ 生成 manifest.js
└── .nojekyll           让 GitHub Pages 原样提供文件
```

## 新增图片后

把图片放进 `images/` 对应文件夹，然后在项目根目录运行：

```bash
bash generate-manifest.sh
```

会重新扫描并覆盖 `js/manifest.js`，无需手写文件名。

## 本地预览

```bash
python3 -m http.server 8080
# 浏览器打开 http://localhost:8080
```

## 部署到 GitHub Pages

1. 新建 GitHub 仓库，把本文件夹内容全部推上去（含 `.nojekyll`）。
2. 仓库 Settings → Pages → Source 选 `main` 分支、`/ (root)` 目录，保存。
3. 等一两分钟，访问 `https://<用户名>.github.io/<仓库名>/`。

## 待补充

- `images/likevideo/` 第二支教程封面（good-content.html 已留占位）
- 各「主页链接（待补充）」「一句话点评」
- meet-me 时间线的拼贴配图
- creators 页：`mylikes` 含 11 张图（0–10），如需正好 10 个，删掉一张并重跑 generate-manifest.sh
