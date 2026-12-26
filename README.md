# DSH Typography

作者：刘俊彦（字镇朴）  
版权所有 (C) 2026 刘俊彦（字镇朴）  
许可：GNU Affero General Public License v3.0 或更高版本（AGPL-3.0-or-later），完整条款见 [LICENSE](LICENSE)。


仓库：<https://gitee.com/ljyzp/dsh-typography> · <https://github.com/aiyinduiwoxiao/dsh-typography>

[DSH CSS Inspector](https://gitee.com/ljyzp/dsh-css-inspector) 的轻量排版版：只改字号、行高和段落 / 标题 / 代码块间距，不做颜色、Token 扫描、取色器、主题面板等。
默认值复现当前 CSS Inspector 的配置（`配置 1` / `极密` 预设，12 条组件覆盖），并把这些覆盖整理成独立的 DSH 插件和用户脚本，不依赖 CSS Inspector。
整体效果是让对话文字更紧凑：**字号更统一**（代码块字号统一为正文字号，默认 14px，替代 DSH 默认的 11px）；**行距更小**（正文 / 列表行高由约 1.7 收紧到 1.35，标题行高由约 1.4–1.7 收紧到 1.15）；**整体更密**（标题、段落、列表、代码块的上下间距及代码块 banner / 内边距一并压缩，例如段落间距由 16px 变成 5px）。标题字号阶梯 h1–h3 不改，仍随 DSH 的字号设置缩放。

## 文件

- `index.js`、`client.js`、`cordis.patch.yml`、`locale/`、`icon.svg`：DSH Web 插件版，带 `Aa` 面板和插件设置页的按钮显隐开关。
- `dsh-typography.user.js`：独立 userscript，带一个很小的 `Aa` 面板，可调字号 / 行高 / 密度。
- `dsh-typography.css`：纯 CSS 版，内容就是当前「极密」配置，可粘贴进 Stylus。
- `test/fixture.html`：本地假页面，用来查看效果。
- `test/verify.html`：自动验证脚本，标题会变成 `PASS` 或 `FAIL`。

## 当前默认配置（与配置 1 一致）

| 位置 | 当前值 |
| --- | --- |
| 标题 h1 / h2 / h3 | `margin: 12px 0 6px` |
| 标题 h4 | `margin: 8px 0` |
| 标题行高 | `1.15 !important` |
| 正文 p | `margin: 5px 0` |
| 正文 p / li 行高 | `1.35` |
| 无序 / 有序列表 | `margin: 5px 0` |
| `pre` | `margin: 5px 0` |
| 代码块顶部 banner | `padding: 3px 10px !important`，`font: 10px/12px var(--dsw-font-family)` |
| 代码块内 `pre` | `padding: 6px 10px`，`font-size: var(--dsh-content-font-size, 14px) !important` |
| 代码块正文变量 | `--dsl-code-block-content-font: var(--dsh-content-font-size, 14px)/calc(24px + var(--dsh-content-font-delta)) var(--ds-font-family-code) !important` |

当前配置本身没有覆盖字号：正文 14px 来自 DSH 设置里的字体大小。脚本默认也跟随 DSH（`fontSize: 0` 表示不覆盖），在面板里填了正文字号后才会覆盖 `--dsh-content-font-size`；标题字号和代码块会跟着这个变量缩放。

## 使用

### 1. DSH 插件（推荐）

在 DSH Web 左侧栏打开「插件」，点「添加插件」，填入本仓库的 Git 地址（`https://gitee.com/ljyzp/dsh-typography`），或填入这份仓库在本机的目录，安装后启用。启用后刷新页面：

- 页面右下角（CSS Inspector 的 `☰` 上方）会出现圆形 `Aa` 按钮，点它展开排版面板；
- 面板里的排版设置与用户脚本版相同；
- 面板底部有「隐藏此按钮」；点下后按钮和面板都消失，但排版设置仍然生效；
- 之后可在「插件 → 排版 → 显示 Aa 按钮」里把它重新打开。

插件和用户脚本共用浏览器 `localStorage` 里的 `dsh-typography:settings:v1`，其中 `showButton` 记录 `Aa` 按钮是否显示。这个开关和排版设置一样按浏览器保存，不会跨浏览器同步。浏览器里如果还装着旧版 `dsh-typography` 用户脚本，插件加载后会移除脚本创建的按钮并接管；建议在脚本管理器里停用它。

### 2. 只想要当前配置：Stylus / 普通 CSS

把 `dsh-typography.css` 全部粘贴到 Stylus，新建样式，Applies to 填：

```text
http://127.0.0.1:3080/*
```

### 3. 想顺手调字号 / 行高：userscript

国内用户推荐路线：**Firefox 桌面版 + Violentmonkey 或 Tampermonkey**。Firefox 附加组件商店（AMO）在国内多数网络下可以访问（速度可能不稳定），Chrome 应用商店则经常打不开。

1. 在 Firefox 打开 Firefox 附加组件商店，搜索并安装 `Violentmonkey` 或 `Tampermonkey`。
2. 用装了扩展的浏览器打开 Gitee 主仓库的脚本链接：
   https://gitee.com/ljyzp/dsh-typography/raw/main/dsh-typography.user.js
   扩展会弹出脚本安装页，确认安装。
3. 刷新 DSH 页面。脚本头部的 `@updateURL` 和 `@downloadURL` 都指向这个 Gitee 地址，之后的更新会从主仓库读取。

如果 Gitee raw 链接打不开或要求登录：在仓库页面下载 `dsh-typography.user.js`，打开扩展管理面板，新建脚本后把文件内容粘贴进去保存即可。

Edge 用户可从 Edge 加载项商店安装扩展；Chrome 用户建议改用 Firefox 或 Edge，避免 Chrome 应用商店在国内打不开。完全不想装脚本管理器时，可以用上面的 DSH 插件（推荐），或 `dsh-typography.css` + Stylus（Firefox 也能从 AMO 安装 Stylus）。

安装后刷新 DSH 页面：

- 页面右下角（CSS Inspector 的 `☰` 上方）会出现 `Aa` 按钮；
- 面板默认收起，点 `Aa` 展开；
- `正文字号`：留空 = 跟随 DSH 设置；填 10–30 的整数 = 覆盖正文字号；
- `正文行高` / `标题行高`：0.8–3，留空 = 跟随官方；
- `密度`：`极密`（当前配置）/ `紧凑` / `默认（不压间距）`；
- `重置为当前配置`：回到上面的默认值；
- 设置保存在 `localStorage` 的 `dsh-typography:settings:v1`，独立于 CSS Inspector 的存储。

用户脚本版没有「隐藏此按钮」；需要这个开关时请使用 DSH 插件版。

也可以直接在控制台用 API：

```js
__DSH_TYPOGRAPHY__.settings;                 // 当前设置
__DSH_TYPOGRAPHY__.getCss();                 // 当前生成的 CSS
__DSH_TYPOGRAPHY__.update({ fontSize: 16 }); // 只改正文字号
__DSH_TYPOGRAPHY__.update({ preset: 'compact' });
__DSH_TYPOGRAPHY__.update({ bodyLineHeight: 1.5, headingLineHeight: 1.2 });
__DSH_TYPOGRAPHY__.reset();                  // 恢复当前配置
```

## 与 CSS Inspector 的关系

- [DSH CSS Inspector](https://gitee.com/ljyzp/dsh-css-inspector)（[GitHub](https://github.com/aiyinduiwoxiao/dsh-css-inspector)）：官方 CSS 的可视化编辑原型，负责颜色、Token 扫描、取色器、主题和组件覆盖等；本项目是它的轻量排版版，只保留字号、行高和间距，并提供 DSH 插件、用户脚本和纯 CSS 三种形式。
- 两者互不读取对方的配置；这里默认值是从当前 CSS Inspector 配置抄过来的。
- 同时启用且 CSS Inspector 也应用了「极密」时规则相同，会重叠但不冲突；改了这里的字号 / 行高后，不要再在 CSS Inspector 里改同一批规则。
- 不再需要 CSS Inspector 的 `极密` 预设时，可以在 CSS Inspector 里切回「默认」或删除它的配置，只留这个脚本。

## 测试

```bash
cd dsh-typography
npm run check
npm run fixture
```

然后打开 `http://127.0.0.1:8765/test/fixture.html` 看效果。验证页是 `http://127.0.0.1:8765/test/verify.html`，会输出全部 PASS / FAIL。

## 边界

- 选择器按当前 DSH 样式命名：`[class*="_markdown"]`（如 `G5Nw3G_markdown`）、`.md-code-block`、`[data-code-block-banner]`，同时保留对旧版 `_markdown_` / `_block_` / `_banner_` 的兼容。代码块规则对 `.md-code-block` 是全局匹配，不要求位于 markdown 根内。DSH 以后若再换类名，需要同步改选择器。
- 只处理文字排版，不碰颜色、背景、圆角、组件布局等其他样式。
- `dsh-typography.css` 是静态当前配置；需要可调面板请用 DSH 插件或 userscript。
- DSH 插件版只注入 DSH Web 客户端；排版设置和 `Aa` 按钮显隐都保存在当前浏览器的 `localStorage`。关闭插件会同时移除 `Aa` 面板。
## 更新记录

- `1.1.0`（2026-12-23）：新增 DSH Web 插件版：把 `Aa` 面板搬进插件，面板底部增加「隐藏此按钮」，插件详情页增加「显示 Aa 按钮」开关；排版设置沿用 `dsh-typography:settings:v1`。插件加载时会接管旧用户脚本并移除它创建的按钮。

- `1.0.7`（2026-12-23）：用户脚本检测到 DSH 插件接管后退出，避免同时出现两个 `Aa` 面板。

- `1.0.6`（2026-12-17）：找到「标题行高涨到 3 也没变化」的真正原因：`dsh-smooth-stream` 在支持 `text-box-trim` 的浏览器里给 Markdown 的 `p / h1–h6 / blockquote` 加了 `text-box-trim: trim-both; text-box-edge: text;`，单行标题 / 段落的上下行距被裁掉，所以计算 line-height 是 69px 但行盒只有 23px。现在只要调了标题行高或正文行高，脚本就会同时写 `text-box-trim: none !important; text-box-edge: auto !important;`（CSS 文件和标题内联样式都带），行高才会真正反映在布局上。诊断行新增「行盒」高度。

- `1.0.5`（2026-12-17）：标题行高除了样式表规则外，还会以内联 `line-height: X !important` 写到命中的 h1–h4 上（MutationObserver 跟新渲染的标题），确保不被其他插件 / 后加载样式覆盖；面板诊断行增加「标题实测行高」显示首个命中标题的计算行高与字号。

- `1.0.4`（2026-12-17）：面板增加 `当前页面命中：标题 N 个 · 代码块 M 个` 诊断行，用来确认标题 / 代码块是否在当前页面里被选择器匹配到；只在面板展开或修改设置时重新统计。

- `1.0.3`（2026-12-17）：「紧凑」预设补上代码块跟随正文字号的两条规则（之前只有「极密」有）；正文字号 / 正文行高 / 标题行高三项输入改为 `input` 事件实时生效，不用按回车或点别处。

- `1.0.2`（2026-12-17）：修复点选密度下拉框后焦点残留（蓝色边框）和滚轮被 dsh-jump 当成“按住左键 + 滚轮”切轮次的问题：下拉框修改后立即失焦，浮层 host 带上 `data-side` 让 dsh-jump 忽略浮层事件。代码块规则放宽到全局 `.md-code-block`，不再要求外层有 markdown 根；代码块字号继续跟随正文字号。

- `1.0.1`（2026-12-17）：DSH 当前的 CSS Module 类名是 `G5Nw3G_markdown`，不含 `_markdown_`；旧选择器导致除字号外的行高 / 间距 / 代码块规则都不命中。现在改用 `[class*="_markdown"]`、`.md-code-block`、`[data-code-block-banner]`，并兼容旧类名。
- `1.0.0`：初版，默认复现 CSS Inspector 的「配置 1 / 极密」。

## 许可证

Copyright (C) 2026 刘俊彦（字镇朴）

本项目以 GNU Affero General Public License v3.0 或更高版本（`AGPL-3.0-or-later`）发布，完整条款见 [LICENSE](LICENSE)。

本项目是面向 DeepSeek Harness（DSH）的独立插件和用户脚本，与 DeepSeek 官方无关；DSH 以 MIT 许可证发布，相关声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

<a href="https://github.com/deepseek-ai/deepseek-harness"><img src="assets/dsh-badge.png" alt="powered by dsh" width="121" height="20"></a>
