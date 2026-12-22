# 音乐节拍音符与耳机律动 (`music-beat-pulse`)

戴耳机听歌时，在小猫身旁展示随节拍律动的耳机轮廓、扩散低音光环与漂浮音符粒子（源自 KuroCat #7 与 #100）。

## 网页预览与桌面端能力说明

- **网页预览（`webPreview.supported: true`）**：内置静音 BPM 节拍模拟引擎（60–180 BPM），无需任何系统权限、不会自动播音；点击画布或底部按钮即可切换播放/暂停演示。
- **桌面端真实音乐律动**：后续接入系统正在播放音乐的低频频谱驱动时，需桌面端宿主提供 `audio:system-loopback-fft` 原生能力。

## 可调参数

- `bpm`：模拟演示 BPM（60–180）
- `bassIntensity`：低音律动强度（0.2x–1.5x）
- `noteStyle`：音符粒子风格（`classic` / `pixel` / `spark`）
- `pulseRing`：是否开启低音脉冲光环
- `colorTheme`：配色主题（`warm` / `mint` / `neon`）
- `accentColor`：主题强调色
- `position`：停靠角落位置
