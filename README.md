<p align="center">
<picture>
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px) and (prefers-color-scheme:dark)" srcset="pictures/hero-phone-dark-still.webp">
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="pictures/hero-phone-light-still.webp">
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme:dark)" srcset="pictures/hero-dark-still.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="pictures/hero-light-still.webp">
  <source media="(max-width: 600px) and (prefers-color-scheme:dark)" srcset="pictures/hero-phone-dark.webp">
  <source media="(max-width: 600px)" srcset="pictures/hero-phone-light.webp">
  <source media="(prefers-color-scheme: dark)" srcset="pictures/hero-dark.webp">
  <img alt="rondo-frontend：一眼就是你自己的。五条根本写成一个“正”字，一笔一笔写上去，同一张页面从平常的 AI 样子变成有自己的样子。" src="pictures/hero-light.webp" width="100%">
</picture>
</p>

<p align="center"><b>一份给 AI 编程助手用的前端做法（skill）。</b><br>装上以后照常说话，它做出来的页面像你的产品，不像 AI 的默认样子。</p>

<p align="center">
<a href="#怎么装"><picture><source media="(prefers-color-scheme: dark)" srcset="pictures/button-install-dark.svg"><img alt="怎么装" src="pictures/button-install-light.svg" height="40"></picture></a>
<a href="rondo-frontend.zip?raw=true"><picture><source media="(prefers-color-scheme: dark)" srcset="pictures/button-zip-dark.svg"><img alt="下载压缩包" src="pictures/button-zip-light.svg" height="40"></picture></a>
<a href="#in-english"><picture><source media="(prefers-color-scheme: dark)" srcset="pictures/button-english-dark.svg"><img alt="In English" src="pictures/button-english-light.svg" height="40"></picture></a>
</p>

<p align="center"><sub>给 Claude Code、Codex 这类助手用。图里的“有伞”只是示意，数字是编的。</sub></p>

## 五条根本

<table>
<tr><td width="90" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="pictures/rule-1-dark.svg"><img alt="第一笔" src="pictures/rule-1-light.svg" width="44"></picture></td><td width="756"><b>样子有出处</b><br>颜色、形状、大字、动效、主图，每一样都说得出“因为产品的标志、名字或内容是……”。</td></tr>
<tr><td width="90" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="pictures/rule-2-dark.svg"><img alt="第二笔" src="pictures/rule-2-light.svg" width="44"></picture></td><td width="756"><b>反差只放在几处</b><br>一句大字、一行大数字、最多一块深色面板，其余安静。</td></tr>
<tr><td width="90" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="pictures/rule-3-dark.svg"><img alt="第三笔" src="pictures/rule-3-light.svg" width="44"></picture></td><td width="756"><b>主图从内容里长出来</b><br>一页一两样，换个产品就不成立的那种。</td></tr>
<tr><td width="90" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="pictures/rule-4-dark.svg"><img alt="第四笔" src="pictures/rule-4-light.svg" width="44"></picture></td><td width="756"><b>不该动的不动</b><br>刷新时旧数据先留着，新的到了再换；动画放到一半，再点一下就退回去。</td></tr>
<tr><td width="90" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="pictures/rule-5-dark.svg"><img alt="第五笔" src="pictures/rule-5-light.svg" width="44"></picture></td><td width="756"><b>说真话，说人话</b><br>第一句就是今天的结论；每个空状态、每次报错都写明下一步。</td></tr>
</table>

上面这个字能自己一笔一笔写着玩：把仓库下载下来，双击 `index.html`。

## 做出来的样子

三张都是用它试做的，内容是编的。

**养蜂人的看板**：蜂箱一层十公斤，摞得越高就越重。深色的两箱，今天要去。

<p>
<picture>
  <source media="(max-width: 600px)" srcset="pictures/made-hive-phone.webp">
  <img alt="养蜂人的看板：十二只蜂箱按重量叠起来，今天要去的两箱涂成深色" src="pictures/made-hive.webp" width="100%">
</picture>
</p>

**流动图书车的公开页**：书按类坐在车窗里，借走的留一个空位。

<p>
<picture>
  <source media="(max-width: 600px)" srcset="pictures/made-site-phone.webp">
  <img alt="流动图书车的公开页：车窗里摆着今晚能借的书" src="pictures/made-site.webp" width="100%">
</picture>
</p>

**医院灭菌放行台**：最大的字就是结论，哪一项没过，差多少。

<p>
<picture>
  <source media="(max-width: 600px)" srcset="pictures/made-batch-phone.webp">
  <img alt="医院灭菌放行台，深色：正在核对的那一批温度低了 1.4 度" src="pictures/made-batch.webp" width="100%">
</picture>
</p>

## 它怎么干活

<p>
<picture>
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px) and (prefers-color-scheme:dark)" srcset="pictures/steps-phone-dark-still.webp">
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="pictures/steps-phone-light-still.webp">
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme:dark)" srcset="pictures/steps-dark-still.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="pictures/steps-light-still.webp">
  <source media="(max-width: 600px) and (prefers-color-scheme:dark)" srcset="pictures/steps-phone-dark.webp">
  <source media="(max-width: 600px)" srcset="pictures/steps-phone-light.webp">
  <source media="(prefers-color-scheme: dark)" srcset="pictures/steps-dark.webp">
  <img alt="做到第三步，它停下来等你。看清楚、定方向、出样张，你点头，再动手做、看图量修、给你看、记下来。" src="pictures/steps-light.webp" width="100%">
</picture>
</p>

每一步都写明做到什么样才算完。做好以后，它自己给页面截图，量对比度，查溢出、文字截断和报错，修完再给你看。

## 它怎么记住你

<p>
<picture>
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px) and (prefers-color-scheme:dark)" srcset="pictures/notes-phone-dark-still.webp">
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="pictures/notes-phone-light-still.webp">
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme:dark)" srcset="pictures/notes-dark-still.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="pictures/notes-light-still.webp">
  <source media="(max-width: 600px) and (prefers-color-scheme:dark)" srcset="pictures/notes-phone-dark.webp">
  <source media="(max-width: 600px)" srcset="pictures/notes-phone-light.webp">
  <source media="(prefers-color-scheme: dark)" srcset="pictures/notes-dark.webp">
  <img alt="你说一句，它记一笔。说“这个好丑”，它先改，再把学到的做法记成一条，五条写满一个“正”字，每条都能撤掉。" src="pictures/notes-light.webp" width="100%">
</picture>
</p>

- **先改，再记。** 它把你的原话和学到的做法记成一条，告诉你记了什么，下次不用再说。
- **记错了能撤。** 说一声，就撤掉那一条。
- **不会越写越长。** 换个产品又说到同一件事，就并进它的正文，正文有篇幅上限。
- **你的眼光是你的。** 喜欢什么、不要什么，写在单独一份文件里，存在你的电脑上，只有你的 AI 助手会读。刚装好时是空的。

## 怎么装

把这句话发给你的 AI 助手：

```text
把 https://github.com/baogutang/rondo-frontend
里的 skills/rondo-frontend 装到你读 skill 的文件夹里，
装好告诉我一声。
```

装好后照常说话，比如“把这个后台重做一下”“这个按钮好丑”。平常不用点名，如果它没自动用上，补一句“用 rondo-frontend”。

装之前知道两件事：

- 自动截图检查要 Node 22 以上和 Chrome，自动记录要 Python 3 和 git。没有也能用，只是少了这两样。
- 做界面时它会排在别的设计类 skill 前面，说法打架时听它的。哪次不想用，说一声就行。

<details>
<summary><b>自己动手装</b></summary>

<br>

```bash
git clone https://github.com/baogutang/rondo-frontend.git
mkdir -p ~/.claude/skills
cp -R rondo-frontend/skills/rondo-frontend ~/.claude/skills/
```

下载压缩包的，解压后把 `rondo-frontend` 文件夹放到同样的地方。别的助手放在它自己的文件夹里：

| 助手 | 放在 | 试到哪一步 |
|---|---|---|
| Claude Code | `~/.claude/skills/` | 做过上面三张页面 |
| Codex | `~/.codex/skills/` | 能认出它，会先用它，没做过页面 |
| Antigravity | `~/.gemini/config/skills/` | 能认出它，会先用它，没做过页面 |
| pi | `~/.pi/agent/skills/` | 还没试 |

几个助手都用的话，只放一份，其余用软链接（`ln -s`）指过去，这样在一处记下的反馈处处生效。

</details>

<details>
<summary><b>想让它每次都先用</b></summary>

<br>

在全局说明（`CLAUDE.md`、`AGENTS.md`）里加一句：

```text
做任何前端界面先用 rondo-frontend。
我对画面说了喜欢、不喜欢，先照着改，再按它的办法记一条。
```

</details>

<details>
<summary><b>换新版</b></summary>

<br>

最省事是跟你的助手说：

```text
把 rondo-frontend 换成新版。taste.md、lessons.md、done.md 别动，
并进正文的那几条反馈，换完替我补回去。
```

自己动手的话，在当初下载的地方运行这两行：

```bash
git -C rondo-frontend pull
cp -R rondo-frontend/skills/rondo-frontend ~/.claude/skills/
```

`references` 里的 `taste.md`、`lessons.md`、`done.md` 是你自己的，仓库里只带空白底稿，所以盖不掉。已经并进正文的反馈会被盖掉，换之前先让助手存一个版本。

别在访达（Finder）里拖进去点“替换”，那样会把整个文件夹换掉。

</details>

<details>
<summary><b>里面有什么</b></summary>

<br>

| 文件 | 管什么 |
|---|---|
| `SKILL.md` | 五条根本、七个步骤，要紧的都写明做到什么样才算完 |
| `references/look.md` | 长相：怎么从产品自己身上推出来 |
| `references/say.md` | 内容：第一句话、选图、空状态和报错、按钮用词 |
| `references/motion.md` | 动效与手感：该不该动、多快、手势 |
| `references/parts.md` | 在浏览器里跑通的代码，可以直接拿来改 |
| `references/floor.md` | 交付前逐项过的底线 |
| `references/taste.md` | **你的眼光**：喜欢什么、不要什么，刚装好时是空的 |
| `references/lessons.md`、`done.md` | 还没并进正文的反馈；做过的页面长相，免得撞脸 |
| `start/` | 上面这三份个人文件的空白底稿，第一次用时拷进 `references` |
| `references/evolve.md` | 它怎么记、怎么并、怎么撤 |
| `scripts/look.mjs` | 给页面截图，量对比度，查溢出、文字截断和报错。需要 Node 22 以上和 Chrome |
| `scripts/learn.py` | 记下你的反馈，说一声就能撤掉。需要 Python 3 和 git |

两个小工具只在本机跑，不装别的东西，截的图只给你的 AI 助手看。没有它们也能用，只是少了自动检查和自动记录。

</details>

## 老实话

- 好不好看由你说了算，它不替你打分。
- 只拿三个题目试做过，就是上面那三张，用的都是 Claude。
- 特别照顾中文排版。不管视频、游戏、单独画标志。
- 按 MIT 许可开源，随便用，随便改。

<details>
<summary><b>致谢</b></summary>

<br>

读过并吸收了这些 skill 的想法，用自己的话重写：better-ui、better-motion、better-layout、better-colors、better-writing、better-accessibility、better-interface、build-design（[jakubkrehel/skills](https://github.com/jakubkrehel/skills)），frontend-design（[anthropics/skills](https://github.com/anthropics/skills)），[oil-ui](https://github.com/oil-oil/oil-ui)，[unbland](https://github.com/yadavpatle/unbland)，[hallmark](https://github.com/Nutlope/hallmark)，[impeccable](https://github.com/pbakaus/impeccable)，apple-design、review-animations、find-animation-opportunities（[emilkowalski/skills](https://github.com/emilkowalski/skills)），以及 gestures、animate、remove-animations、animation-vocabulary、choreograph、animation-performance、mobile-native、break-ui、motion-prompt。

动效和手感还读过这些开源项目的源码，只学想法，代码都是自己写的：[number-flow](https://github.com/barvian/number-flow)（数字滚动）、[dnd-kit](https://github.com/clauderic/dnd-kit)（拖着排序）、[motion](https://github.com/motiondivision/motion)、[bezier-easing](https://github.com/gre/bezier-easing)、[animate-ui](https://github.com/imskyleen/animate-ui)、[react-bits](https://github.com/DavidHDev/react-bits)、[magicui](https://github.com/magicuidesign/magicui)（换明暗）。

说明页的大字用霞鹜文楷和思源宋体，只截取了用到的字，按 SIL OFL 1.1 许可使用。

</details>

## In English

A front-end standard for AI coding assistants, written in Chinese and tuned for Chinese typography. It teaches an assistant to derive a look from the product itself, spend contrast in a few places, state the conclusion first, take pictures of its own work and measure them, and remember what you said about it. To install, copy `skills/rondo-frontend` into the folder your assistant reads skills from. MIT licensed.
