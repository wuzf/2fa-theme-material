// Material Tonal theme manifest (themeApiVersion: 2, kind: "app", sdkApiVersion: 1).
export const theme = {
  themeApiVersion: 2,
  kind: "app",
  sdkApiVersion: 1,
  id: "material-for-2fa",
  name: "Material Tonal（莫兰迪色韵）",
  version: "1.0.0",
  minHostVersion: "2.0.0",
  author: "2FA Theme Contributors",
  description:
    "为触控设计的柔和色块、大号取码按钮和底部操作栏。支持四种配色，手机、平板和桌面分别使用一、二、三列。",
  preview: "preview.webp",
  entry: "src/theme.js",
  styles: ["src/styles/tokens.css", "src/styles/theme.css"],
  capabilities: ["accounts", "host-flows", "preferences"],
  settings: [
    {
      key: "palette",
      type: "select",
      label: "莫兰迪色韵 / Tonal palette",
      default: "sage",
      options: [
        { value: "sage", label: "鼠尾草绿 / Sage" },
        { value: "ocean", label: "雾霾海蓝 / Mist blue" },
        { value: "clay", label: "山茶陶粉 / Rose clay" },
        { value: "oat", label: "燕麦暖沙 / Warm oat" },
      ],
    },
    {
      key: "density",
      type: "select",
      label: "信息密度 / Density",
      default: "comfortable",
      options: [
        { value: "comfortable", label: "舒适 / Comfortable" },
        { value: "compact", label: "紧凑 / Compact" },
      ],
    },
  ],
};
