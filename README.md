# LeiBox 复刻（学习用）

对 [LeiBox](https://leibox.pantoria.cn)（[GitHub](https://github.com/leishifu666/LeiBox)）的**学习性前端复刻**，不是官方站。重点是视频里那个“超级酷的切换语言”——**地标语言切换菜单 CountryMenu**，以及菜单与导航 21 种中的 5 种、组件库视图（网格 / 列表）、六框架源码、LeiBox Skill / 「122 + 1」。

## 在线访问

- Cloudflare Worker：**https://leibox.xiaoyiy626.dpdns.org/**（主入口；worker：`leibox-replica`，脚本内嵌整站资源，一个 worker 兜住全部静态文件。备用 workers.dev：https://leibox-replica.mr-jijiayi.workers.dev/）
- GitHub Pages（备用）：**https://jijiayi0626.github.io/leibox-replica/**；源码：https://github.com/jijiayi0626/leibox-replica

## 本地跑起来

```bash
cd leibox-replica
python3 -m http.server 8123 --bind 127.0.0.1
# 打开 http://127.0.0.1:8123/index.html
```

纯静态，无构建、无依赖。双击 `index.html`（`file://`）也能用：三份数据同时以 `<script>` 全局变量形式提供（`assets/*-data.js`），不再依赖 `fetch`。

## 目录

| 路径 | 说明 |
| --- | --- |
| `index.html` / `site.css` / `site.js` | **总览页**：Hero、122+1、组件库（122 个真实目录项 + 封面缩略图，网格⇄列表、11 类筛选、搜索 ⌘K/`/`）、CountryMenu 实机（iframe，深色/轮播/重置 + 「复制给 AI」提示词 与 ZIP 下载）、五种导航内嵌演示、六框架源码标签页、LeiBox Skill、FAQ |
| `country-menu.html` / `country-menu.css` / `country-menu.js` | **地标语言切换菜单** 独立演示页（也可当纯组件挂载：`CountryMenu.mount(el, opts)`）。URL 参数：`?lang=de`、`?dark=1`、`?loop=1`、`?preview=0`（地标停留 2.25s 后退场，默认常驻） |
| `assets/country-lands.json` | 七语言（en/de/es/pt/tr/ja/zh）分层地标素材（data URL，~770 KB） |
| `assets/*-data.js` | 上面三份 JSON 的 `window.*` 全局变量版本，供 `file://` 或内嵌 Worker 使用 |
| `assets/catalog.json` | 来自 `https://leibox.pantoria.cn/ai/catalog.json` 的精简目录（122 项，含分类、双语名/描述、六框架标记、缩略图路径） |
| `assets/thumbs/*.webp` | 122 张组件封面缩略图（来自原站 `/assets/components/*`） |
| `assets/fw-snippets.json` | country-menu 六框架入口源码 / 安装命令 / 用法 / 文件清单（来自原站 `/ai/packages/country-menu/<fw>.json`） |
| `assets/nav/nav-*.html` | **五种导航**独立页：`morphing-menu`（双栏变形）、`side-push`（侧推）、`expanding-pill`（胶囊展开）、`bottom-bar`（底部伸展）、`push-down-drawer`（下推式抽屉）；复用原站 `motion-core/navigation` 的 CSS 与场景结构，内联 `fit()` 缩放（660×350 / 窄屏 375×553）与开合交互，暴露 `window.__navSetOpen(bool)` |
| `assets/nav/*.webp`, `assets/posters/`, `assets/lands/` | 导航场景图、组件海报、七语言地标横幅 |

## CountryMenu 交互对照（复刻要点）

- **逐字翻转**：切换语言时每个字词先向上翻走（240ms，旋转+模糊），新词逐字错峰落下（460ms，17ms/字），容器宽度 `transition: width .42s`；
- **地标升起**：`.cm-land` 必须是 `.cm-menu` 卡片内的**最前子节点**，`z-index:-1` + 卡片 `isolation: isolate` 才能落在内容之下、背景之上；带三层 `mask-image` 渐隐；动作类型 `rise / spin / float / fall / cross / lay / birds / petals / sea`；`STAY=2.25s`、`AWAY=0.56s`；
- **联动**：卡片 `scale(.982)→1.005→1`（720ms）、各 `[data-row]` 上移 `-3px` 错峰回落、背景图标（bar/rays/moon/x/bubble/dot/star/ring/line）小幅位移（Web Animations，`cubic-bezier(.45,0,.2,1)`）、地球图标旋转 360°；
- **列表悬停预演**：鼠标悬停语言名，地标先“预演”那一座；
- **LangReel**：`role=combobox`，收起 = 当前语言文字宽 + 40（高 28），展开 148×232；`↑/↓` 浏览、`Enter` 选择、`Esc` 关闭；展开与选中走 `pointerdown`（不靠 `click`：展开动画把列表移到光标下，迟到的 `click` 会命中列表项把刚展开的列表立刻收回去）；
- **地标常驻**：演示页 `country-menu.html` 默认就是 `stay` 模式（地标不自动退场，切语言时走「旧地标退场 → 新地标从分隔线升起」）；`?preview=0` 恢复原版「升起 → 停留 2.25s → 退场」节奏；
- **设置项**：主题（浅/深）切换整卡深浅与页面舞台背景；列数在 2/3 间切换；
- **尊重 `prefers-reduced-motion`**：静态地标直接呈现。

## 数据来源

- 目录与组件封面、六框架包：`https://leibox.pantoria.cn/ai/*`、`/assets/components/*`（公开接口）
- 导航 CSS / 场景结构：`github.com/leishifu666/LeiBox` → `src/lib/motion-core/navigation/`
- 仅作学习、研究用途；原站声明代码包再分发许可未核实。
