# cliboard

基于 Electron + React + TypeScript 的桌面剪贴板管理器。

## 功能

- 后台静默监听系统剪贴板（文本 + 图片），自动入池
- 全局快捷键 `Cmd/Ctrl + Shift + V` 唤起悬浮选择器
- 键盘导航：`↑↓` 选择、`Enter` 粘贴、`Esc` 关闭、空搜索时数字键 `1-9` 直选
- 频率排序（使用次数 + 最近使用半衰期），常用条目自动靠前
- 置顶 / 删除 / 清空 / 搜索
- 系统托盘菜单
- electron-store 本地持久化（图片以 PNG 文件落盘到 userData/images）

## 开发

```bash
pnpm install
pnpm rebuild electron esbuild   # 首次安装后下载 electron 二进制
pnpm dev                        # 启动开发模式
pnpm typecheck                  # 类型检查
pnpm build                      # 生产构建
```

## macOS 注意事项

模拟粘贴使用 AppleScript（`osascript`），首次会请求 **辅助功能** 权限：
系统设置 → 隐私与安全性 → 辅助功能 → 勾选 `Electron`（开发期）或 `cliboard`（打包后）。

未授权时选中条目仍能写入剪贴板，只是不会自动按 `Cmd+V`，需要手动粘贴。

## 项目结构

```
src/
├── main/                # Electron 主进程
│   ├── index.ts         # 入口
│   ├── window.ts        # 悬浮选择器窗口
│   ├── tray.ts          # 系统托盘
│   ├── clipboard-watcher.ts
│   ├── store.ts         # electron-store 封装
│   ├── image-storage.ts
│   ├── shortcuts.ts     # 全局快捷键
│   ├── paster.ts        # 写回剪贴板 + 模拟粘贴
│   └── ipc.ts           # IPC handlers + 排序算法
├── preload/index.ts     # contextBridge API
├── renderer/            # React UI
│   ├── App.tsx
│   ├── components/ItemRow.tsx
│   ├── styles.css
│   ├── main.tsx
│   └── index.html
└── shared/types.ts      # 主进程/渲染进程共享类型
```
