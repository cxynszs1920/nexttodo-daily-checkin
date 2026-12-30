# 开发说明

基于 [NextTodo 插件模板](https://github.com/JunieXD/nexttodo-plugin-template)，TypeScript + Vite。

- `plugin.json`：页面 `index.html`、"接下来"面板 `panel.html`、设置页 `settings.html`、后台 `background.html`；权限 `notify`、`network`；`screenshots/` 为社区列表预览图。
- `src/habits.ts`：数据与日期、设置读写；`src/holidays.ts`：与本体同源的放假补班表与工作日判断；`src/holidayRemote.ts`：内置表外年份的联网获取与缓存；`src/notify.ts`：滚动通知排程（内存缓存避免重复写入，遵守 20 条 / 30 天 / 60 次每分钟限制）；`src/background.ts`：后台定时。
- `nt.storage` 一个键存一件事；`data` 事件只用于重画，不在其中写数据。后台收不到 `data` 事件，故用每分钟定时兜底 + 可见页面打卡后主动同步。
- 界面只用 `<nt-*>` 组件和 `--nt-` 主题变量，跟着主题、深浅色和字号变；中英双语。

本地开发：

```bash
npm install
npm run build      # 打出 dist/plugin.zip
npm run dev        # 开发者模式热更新
npm run check -- --strict
```

在 NextTodo "设置 → 插件 → 添加插件 → 从文件安装"里选 `dist/plugin.zip` 安装。
