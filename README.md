# Material Tonal（莫兰迪色韵）

**[在线体验此主题](https://2fa-themes.pages.dev/#material-for-2fa)**

为触控设计的柔和色块、大号取码按钮和底部操作栏。支持四种配色，手机、平板和桌面分别使用一、二、三列。

![浅色桌面预览](preview.webp)

[查看手机深色预览](screenshots/mobile-dark.webp) · 截图使用模拟数据。

## 使用

点底部右侧的信息按钮打开四个项目入口。服务可以横向筛选，点卡片中间的色块即可复制当前码。

- 电脑上，点卡片上的数字或复制符号即可取码。横向滑动服务标签筛选账号。
- 平板上，661 至 980 像素时用两列，单账号分组横排。更宽时展示三列。
- 手机上，660 像素及以下为一列。底栏提供显示选项、扫码和项目入口，手动添加位于顶栏的管理菜单中。

在 [2FA](https://github.com/wuzf/2fa) 2.0.0 及以上版本中，打开「外观与主题 → 导入主题」，选择 `dist/2fa-theme.zip`。导入后可先预览，再应用。

## 主题设置

| 设置键    | 类型     | 默认值          | 可选项                                                                         |
| --------- | -------- | --------------- | ------------------------------------------------------------------------------ |
| `palette` | `select` | `"sage"`        | `sage`（鼠尾草绿）、`ocean`（雾霾海蓝）、`clay`（山茶陶粉）、`oat`（燕麦暖沙） |
| `density` | `select` | `"comfortable"` | `comfortable`（舒适 / Comfortable）、`compact`（紧凑 / Compact）               |

## 本地开发与构建

需要 Node.js 20 或更高版本：

```powershell
# 启动合成数据开发壳
npm run dev

# 代码格式化与检查
npm run format
npm run format:check

# 构建主题包（输出至 dist/2fa-theme.zip）
npm run build

# 结合 2FA 主仓库运行完整校验与集成测试
$env:HOST_ROOT = "../2fa"
npm run test:host
npm test
```

## 安装方法

1. 执行 `npm run build` 生成 `dist/2fa-theme.zip`。
2. 在 2FA 实例中打开 **外观与主题 → 导入主题**，选择 `dist/2fa-theme.zip`。
3. 先通过 5 分钟预览确认效果，随后点击 **应用外观** 并在 **主题设置** 中切换莫兰迪色韵与信息密度。

## 开源许可

本项目以 [MIT License](LICENSE) 发布，致谢与上游模板声明见 [NOTICE.md](NOTICE.md)，视觉与架构设计说明见 [DESIGN.md](DESIGN.md)。

操作图标来自 Lucide，服务标志来自 Simple Icons。参见 [图标许可](licenses/Icons.txt)。
