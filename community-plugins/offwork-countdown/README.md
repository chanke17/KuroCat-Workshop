# 下班倒计时小牌 (`offwork-countdown`)

独立于番茄钟的每日固定时间下班/放学倒计时小挂牌（源自 KuroCat #26），按本地系统时间实时倒计时，快下班前温柔提醒，准点放彩带庆祝。

## 功能特点

- **纯前端完整运行（`webPreview.supported: true`）**：实时读取本地系统时间计算剩余时长，无需额外系统权限。
- **三种挂牌风格**：支持磨砂胶囊（`capsule`）、工牌挂签（`badge`）与暖黄便签（`sticky`），并全面响应主题强调色 `accentColor`。
- **一键预览下班时刻**：点击卡片内的「预览下班时刻」按钮可随时体验准点彩带庆祝与小猫开心弹跳动画。
- **可选午休参考**：开启 `lunchTime` 后，午休前显示距午休提示，午休时段温柔显示「午休中」。

## 可调参数

- `targetTime`：每日目标时间（默认 `"18:00"`）
- `lunchTime`：可选午休时间（默认 `"12:00"`，可设为 `"off"` 关闭）
- `style`：挂牌样式（`capsule` / `badge` / `sticky`）
- `label`：挂牌标题（默认 `"距离下班"`）
- `celebrateConfetti`：准点是否播放彩带粒子
- `showSeconds`：是否显示秒数
- `accentColor`：主题强调色
- `position`：停靠角落位置
