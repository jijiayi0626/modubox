# ModuBox 组件库

一套纯静态、零构建、零运行时依赖的网页组件与动效展示站。所有演示组件与交互均为本项目自行实现，开箱即用。

## 在线访问

- Cloudflare Worker（主入口）：**https://modubox.xiaoyiy626.dpdns.org/**
  - 备用域名：https://leibox.xiaoyiy626.dpdns.org/
  - workers.dev：https://modubox.mr-jijiayi.workers.dev/
- GitHub Pages：**https://jijiayi0626.github.io/modubox/**
- 源码仓库：https://github.com/jijiayi0626/modubox

## 本地打开

直接双击 `index.html` 即可（`file://` 协议下也能完整运行，数据通过 `assets/*-data.js` 全局变量注入，不依赖 `fetch`）。

也可以起个本地静态服务：

```bash
python3 -m http.server 8123
# 浏览器打开 http://127.0.0.1:8123/index.html
```

## 包含内容

| 模块 | 说明 |
| --- | --- |
| 总览页 `index.html` | 品牌 Hero、122+1 概念、122 项组件目录（网格/列表切换、11 类筛选、`⌘K` / `/` 搜索、详情弹窗与提示词复制）、实用组件、地标语言菜单实机、十种导航内嵌演示、六框架源码标签页、AI 提示词与 FAQ |
| 左侧滑出侧边栏 `sidebar.html` / `sidebar.css` / `sidebar.js` | 从左往右弹出的抽屉式侧边栏：遮罩点击关闭、焦点陷阱、`Esc` 关闭并归还焦点、实时搜索过滤、分组折叠、深/浅色主题切换、移动端左边缘右滑手势。主站左上「目录」按钮直接使用它 |
| 地标语言切换菜单 `country-menu.*` | 7 种语言（中/英/德/西/葡/土/日），逐字错峰翻转、对应地标从分隔线升起、卷轴展开/收起与键盘操作、深浅色主题、自动轮播。支持 `?lang=ja&dark=1&loop=1&preview=0` |
| 十种导航 `assets/nav/*.html` | 双栏变形、回弹导航条、叠色下拉、侧推导航、底部伸展、衬线侧抽屉、斜切导航、胶囊展开、整页下沉、下推式抽屉 |
| 实用组件 | `toast.html`（轻提示：4 种状态、自动消失、悬停暂停、堆叠）、`modal.html`（原生 `dialog`：焦点陷阱、确认与表单弹窗）、`tabs.html`（滑动指示块、方向键切换、完整 ARIA） |
| 六框架源码 | 地标语言菜单提供 Vanilla / React / Vue / Svelte / Solid / Preact 六个版本入口代码，一键复制 |

## 使用侧边栏到自己项目

1. 引入 `sidebar.css` 与 `sidebar.js`；
2. 放置 `<aside class="msb" data-msb="demo" role="dialog" aria-modal="true" tabindex="-1">…</aside>` 结构；
3. 在任意按钮上加 `data-msb-open="demo"` 即可打开。抽屉内放 `data-msb-close` 的元素作为关闭按钮、`data-msb-search` 作为搜索框、`data-msb-theme` 作为主题开关。

## 目录结构

```text
index.html / site.css / site.js       总览页
sidebar.html / sidebar.css / sidebar.js   左侧滑出侧边栏（独立演示 + 可复用组件）
country-menu.html / .css / .js        地标语言切换菜单
toast.html / modal.html / tabs.html   其它实用组件
assets/catalog*.json / *-data.js      122 项组件目录数据（JSON 与全局变量双格式）
assets/fw-snippets.*                  六框架源码与用法数据
assets/country-lands.*                七语言分层地标素材
assets/nav/                           十种导航独立演示页与场景素材
assets/thumbs/                        组件封面缩略图（本地资源）
```
