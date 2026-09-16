# Xiaochi Liu 个人主页

React + TypeScript + Vite 的双语研究主页。延续纸张、胶带、磁带和 CRT 的视觉语言，使用 Tailwind 3 构建期样式。

## 开发

```sh
npm ci
npm run dev
npm run check
```

`check` 执行严格 TypeScript 检查及生产构建，现有 GitHub Pages 工作流保持不变。

## 页面与资源

- 四栏目支持 `#overview`、`#research`、`#projects`、`#contact`，可直接分享并使用浏览器前进、后退。
- 语言保存在 `localStorage["portfolio.language"]`，首次为中文；存储被禁用时仍可正常浏览。
- 开机画面每个会话最多显示一次、最长 800ms，可直接跳过。系统开启“减少动态效果”时直接显示正文并停用装饰动画。
- `styles.css` 与 `tailwind.config.cjs` 集中管理排版和色彩；`retro.ink` 用于可读的橙色文字，`retro.accent` 用于装饰。
- 原始图片保留在 `components/src/assets/`；页面头像使用由原图等比缩小的 336px `profile.webp`，演示视频按需加载。字体保留原有家族，并提供系统字体回退。
- `components/ui/Dialog.tsx` 是共享原生弹窗，负责焦点、Escape、遮罩关闭及背景滚动锁；各栏目只管理选中内容。
- 概览、论文与项目卡片支持整块点击或触摸打开，卡片内外链和文字选择独立工作；弹窗以 300ms 淡入、缩放及上移打开，关闭时反向退出，系统设置“减少动态效果”时立即切换。整块交互由 `components/ui/ExpandableCard.tsx` 统一处理。

## 内容维护

`data/` 保存论文、项目、导航、技术栈及日志事实；`content/` 保存中英文界面文案；`types.ts` 保存共享类型。新增内容时保持两种语言齐全，论文和项目外链仅在存在真实 URL 时显示。

## 体验与视觉检查

先构建，再运行：

```sh
npm run check
npx playwright install chromium
npm run test:experience
```

Windows 已安装 Edge 时可省略浏览器安装：

```powershell
$env:BROWSER_CHANNEL = 'msedge'
npm run test:experience
```

体验检查覆盖 320、390、768、1024、1440px 双语四栏目、导航与语言持久化、键盘弹窗、矮屏滚动、复制成功与失败、开机与减少动态效果。报告及截图写入 `node_modules/.cache/experience-review/`，不提交到 Git。字体等外部服务的加载失败与应用错误分开记录，网站样式不依赖 Tailwind CDN。

截图首先作为待审阅结果。本轮已通过 26 组体验检查，并人工复核桌面与手机关键页面；42 张截图及确认后的生产构建保存在本机 `node_modules/.cache/refinement-baseline/`。后续改动应在复核后主动更新基线。升级前构建保存在 `node_modules/.cache/refinement-before/`，用于人工对照，不要求升级后逐像素相同。

## 严格外观对比工具

保留 `test:visual`、`test:markup` 供保持外观不变的重构使用。它们要求相同 DOM 或标记、相同资源与极小像素差；本次视觉升级不以旧版本逐像素相同为验收条件。

```sh
npm run build -- --outDir node_modules/.cache/architecture-baseline
# 在后续重构完成后：
npm run check
npm run test:visual -- node_modules/.cache/architecture-baseline dist
npm run test:markup -- <修改前的提交引用>
```

`npm run test:markup -- --self-check` 可验证当前标记比较工具的完整场景。字体服务不可用时，可在 PowerShell 设置 `$env:VISUAL_BLOCK_FONTS = '1'` 后运行 `test:visual`，使两边统一使用系统字体；此选项不跳过必需样式，也不放宽 DOM、尺寸与像素比较。外观比较产物位于 `node_modules/.cache/visual-comparison/`。
