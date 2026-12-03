# imcult · 修行四卷

imcult.life 的导航首页：把四个可以亲手走一遍的修行入口，收在一张纸面上。

- **卷壹 · 静坐修道指南** — https://nhj-jzxd-csbl.imcult.life/
- **卷贰 · 格物实验室** — https://xsz-zxsl.imcult.life/
- **卷叁 · 易 · 观象** — https://yi.imcult.life/
- **卷肆 · 修行卡片** — https://cards.imcult.life/（已部署；原 www.imcult.life 的卡片页面已迁至此处）

设计取向与四个已上线子站一致：纸色底、墨绿与朱砂、宋体标题、细线分区、极浅纸纹，再用「四卷合一」的圆轨图记把四个项目串起来——静、格、易、修分居四方，中心朱印「道」。单页静态实现，无框架、无第三方脚本。

## 预览

桌面首屏：

![桌面预览](docs/preview-desktop.webp)

四卷目录：

![四卷目录](docs/preview-volumes.webp)

移动首屏（390px）：

![移动预览](docs/preview-mobile.webp)

## 文件结构

```
index.html               # 整个首页（内联 CSS / JS）
assets/
  cards-preview.webp     # 卷肆 · 修行卡片 Matrix 场景静帧（来自 project1 的 cover-matrix.png）
  og-cover.jpg           # 社交分享图 1200×630
  fonts/
    noto-serif-sc-400.woff2
    noto-serif-sc-600.woff2
    OFL.txt
docs/
  preview-desktop.webp   # 桌面首屏预览（README 引用）
  preview-volumes.webp   # 四卷目录预览
  preview-mobile.webp    # 移动首屏预览
tools/
  build-fonts.mjs        # 按页面实际用字重新生成字体子集（改文案后运行）
```

## 本地预览

```bash
# 任意静态服务器即可
python -m http.server 5173
# 打开 http://127.0.0.1:5173/
```

不要直接双击 `index.html`：字体与图片使用相对路径，`file://` 下部分浏览器会拦截字体加载。

## 部署与迁移

纯静态，目录原样上传即可：

- **Vercel**：导入本仓库，Framework Preset 选 `Other`，Output Directory 留空。
- **GitHub Pages**：仓库 Settings → Pages → Deploy from a branch，根目录发布（已含 `.nojekyll`）。

页面里的 canonical / `og:url` 写的是 **`https://imcult.life/`**（apex），所以建议：

1. 把本页部署到 **apex `imcult.life`**；
2. `www.imcult.life` 用 301 重定向到 apex（避免两个域名重复内容）；
3. 四个子站均已上线：静坐、格物、易与修行卡片（修行卡片已迁至 `cards.imcult.life`）。

上线检查：

1. 四个子站均可从 https 访问；
2. `cards.imcult.life`、`yi.imcult.life` 与另外两个域名的证书均已生效；
3. 若最终部署域名不是 `imcult.life`（例如只用 www），请同步修改 `index.html` 中 canonical、`og:url`、`og:image` 与 JSON-LD 的 `url`。

## 字体

标题与正文使用 **Noto Serif SC**（SIL Open Font License 1.1，见 `assets/fonts/OFL.txt`）。
为避免运行时请求 Google Fonts，页面只内嵌了「本文实际用到的字」的子集，两个字重合计约 122 KB（当前约 356 个字）。

修改页面文案后，新增的字不在子集里会回退到系统宋体。重新生成子集：

```bash
node tools/build-fonts.mjs
```

脚本会重新扫描 `index.html` 的可见文字，向 Google Fonts 请求对应子集并覆盖 `assets/fonts/`。
（构建时需要能访问 `fonts.googleapis.com` / `fonts.gstatic.com`；构建产物本身不需要外网。）

修改 `og-cover.jpg` 中的文案或卷目时，也要同步重做这张 1200×630 分享图。

## 设计要点

- **纸 · 墨 · 朱 · 金**：`#f0eee4` 纸色、`#1c2823` 墨色、`#24523d` 墨绿、`#9d3c2b` 朱砂，取自各子站的配色并统一到一套色板。
- **四卷合一图记**：Hero 右侧的 SVG 圆轨图，静 / 格 / 易 / 修四点分居四方（四象位），中心朱印「道」；四段弧以四卷各自的颜色相连，外圈十六枚太极小幅环行（160 秒一周，静中有动），中心呼吸圈以「一息八秒」的节奏起伏。
- **卷目卡片**：每卷配一幅小图记——静坐用冷绿息圈，格物用暖砂六格（忤苛 / 赡抚 / 孝慈，楷体），易用「乾 → 姤」的一爻变卦图（朱砂线与红点标出动爻），修行卡片用 project1 的 Matrix 场景静帧；悬停时轻微抬升、朱印轻转。
- **动效克制**：滚动渐显、进度线、悬停位移；全部尊重 `prefers-reduced-motion`。
- **外链入口**：页眉常驻 GitHub / X 图标，移动端菜单与页脚给出同样的两个链接；全部带新窗口提示与 `rel="noopener noreferrer"`。
- **无外部依赖**：无字体 CDN、无统计、无第三方脚本；页面本身不收集任何数据。

## 内容来源

- 南怀瑾《静坐修道与长生不老》，一九七三年讲稿（静坐修道指南子站）。
- 徐公子胜治《子学三论及批判》，二〇二五年六月十四日讲稿（格物实验室子站）。
- 《周易》卦辞、大象传（通行本）；现代释义与玩法为项目原创（易 · 观象子站）。易卷以「观象、玩爻、知变」为玩法，不作预测、医疗、投资或其他决策依据。
- 修行卡片图鉴：修行入门 · 儒学-格物致知（project1）。
