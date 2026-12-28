# 绳桥送药人 · 实现说明

进入本目录执行 `node scripts/serve.mjs` 即可预览随包的 dist，无须安装测试依赖。开发时 `npm run dev` 重建后启动本机服务器，默认随机端口，也支持环境变量 PORT。保存修改后手动重启。完整要求与初次安装命令见 [根说明](../README.md)。

[引擎](src/engine.mjs) 读取固定关卡，先移动台面与乘员，再处理按键和下穿接触。用两只不同编号的药箱维护平台库存、背包和掉落记录。默认单箱开局，选择起点负重会重置本局，点试跳直接推进 9 步，成功可继续操作。

[控制器](src/main.mjs) 用 100 ms 固定时钟执行逻辑。箭头允许按住，跳跃和装卸为一次性事件。暂停、终局和重开清除缓存键与计时器。按相对模拟时间重放 [示范事件](src/replay.mjs)。[画面](src/draw.mjs) 在 1200×448 Canvas 中分层绘图，屏幕自适应缩放。非减弱动效模式下，额外的绘制帧只在两个模拟步间插值。

检查元素 #game 的 data-snapshot 可读当前 frame、x、y、deck、lastX、pack、stock、distance 与 log。#distance 的 data-raw 为原始位移，#load 是背负数，#delivered 是签收数。#x 为起点负重选择，#probe 试跳，#replay 示范，#pause 暂停，#reset 重开。

- [构建脚本](scripts/build.mjs) 在写入发布目录前读取并检查输入。修改 x 的实验请在副本完成，确认后运行 `npm run build` 并刷新。`npm run replay` 自动复制原输入，三次独立重建，每个尺寸均使用全新上下文，不覆盖原件。
- `npm test` 运行 [离线边界](../offline.mjs) 和 [真实浏览器操作](../rubric/cases.mjs)。`npm run fault` 在第二次归档记录中故意注入旧值。`npm run fault:paint` 替换为旧截图。`node ../rubric/audit.mjs --missing` 模拟缺图，三者均预期退出码为 1。
- [文件审计](../rubric/audit.mjs) 只针对原件。修改源码、原始参数或证据后摘要会不同。验收用固定视口、DPR 1、100% 缩放。系统字体或抗锯齿随机器而异。测试使用注入时钟，真实播放可能受到浏览器调度影响。
