# 绳桥送药人 · 平台跳跃 · Visual Coding 网页游戏 · 困难

赤、青两只药箱要送进雾岭山站。双箱起跳够不着第一段断桥，玩家要在 B 暂存、返程取箱，再瞄准移动的 C 桥板。Enter 出发，方向键移动，空格起跳，E 装箱，Q 卸箱，Esc 暂停或继续，R 重开。点示范可观看完整路线。

![主画面](rubric/evidence/wide-start.png)

## 启动与验证

制作者先在 macOS arm64 用锁定版本对网页做双尺寸浏览器测试。归档后在全新目录用 `node verify.mjs --records-only` 检查依赖重装、构建、文件、[归档截图与状态](rubric/evidence/records.log) 及反例。该选项跳过浏览器安装和操作。下方完整命令供重新执行浏览器复验。

解压后，在根目录用 `node reference/scripts/serve.mjs` 打开本机预览，访问打印的 HTTP 地址，按 Ctrl+C 停止。也可把整个 [静态目录](reference/dist/) 放在任意 HTTP 子路径。网页只取同源素材，请勿用文件协议双击打开。

发题时只发 [brief](brief/commission.md) 与 [inputs](inputs/README.md) 两个目录。参考实现、判分程序及其他材料留给评测方。所有内容为本题模拟项目，训练、评测与改写加工许可见 [SOURCES.md](SOURCES.md)。

完整复验从根目录执行 `node verify.mjs`。首次安装需要下载依赖和匹配的 Chromium，需要可写目录、回环端口和可运行 Chromium 的系统库。可在断网时先执行 `node offline.mjs` 核对发布文件与逻辑。完整脚本中，三项预期反例均应退出 1，整套成功退出 0。实测 macOS arm64、Node.js 22.22.3、npm 10.9.8、Playwright 1.66.0、Chromium 160.0.8195.19。

```sh
cd reference
npm ci
npx playwright install chromium
npm run build
npm test
npm run replay
npm run records
npm run audit:files
npm run preview
```

|平台验收原文|结论和证据|
|---|---|
|1. 一道完整的「平台跳跃·Visual Coding 网页游戏·困难」题：原始需求、输入素材、参考成品、rubric 四部分齐全，放一个目录/仓库。|是。[原始委托](brief/commission.md)、[输入素材](inputs/README.md)、[源码与构建](reference/README.md)、[判分表](rubric/README.md) 四部分同根。|
|2. 参考成品能在干净环境启动运行，与原始需求逐条对应，达可交付水准。|是。根目录运行 `node verify.mjs`。64 项双屏记录见 [连续复验](rubric/evidence/session.log) 和 [离线边界](rubric/evidence/offline.log)。|
|3. rubric 对视觉、功能、定量结果各有可判定（是/否）的达标条件。|是。[证据索引](rubric/index.md) 逐条记录。6 次独立重建全部通过。[故障注入](rubric/evidence/fault.log) 按预期返回 1。|
|4. 附素材来源与授权说明（覆盖训练并允许改写）。|是。[来源许可](SOURCES.md) 涵盖 AI 模型训练、评测、改写加工和必要再分发。[逐文件登记](rubric/registry.json) 与 [上游许可文本](licenses/) 随包可查。|
|5. 属指定场景与题型，不与其他单重复。|是。[选题比较](rubric/uniqueness.md) 对照输入、操作时机、渲染规则与输出。|

## 需求、操作与证据

|需求|操作和输入|结论与证据|
|---|---|---|
|R1 分层画面、操作说明和目标|按 [输入字典](inputs/README.md) 对照 [山谷原图](inputs/ridge.svg) 与两种布局标注|通过 · [宽屏](rubric/evidence/wide-start.png)、[紧凑屏](rubric/evidence/compact-start.png)、[双箱背包](rubric/evidence/wide-both.png)。|
|R1 配置校验|从 [原始输入](inputs/case.json) 逐项删字段、换类型和试边界|通过 · [离线核对](rubric/evidence/offline.log)，45 组非法字段和 1536 个接触边界。|
|R2 完整通关与失败|按 [操作表](rubric/README.md) 寄箱、返程、合箱、乘桥、签收，再走失败路线|通过 · [寄存](rubric/evidence/compact-leave.png)、[返程](rubric/evidence/wide-back.png)、[胜利](rubric/evidence/wide-win.png)、[失败原因](rubric/evidence/compact-loss.png)。|
|R2 摇桥时机|同一单箱连跳，第二跳前多等 18 步|通过 · [第 18 步踩住](rubric/evidence/wide-early.png)、[第 36 步落空](rubric/evidence/wide-late.png)，落点同为 90。|
|R3 负重与落点|[输入文件](inputs/case.json) x 设为 1、2、1，重建并单跳，读状态、核截图|通过 · [独立重建](rubric/evidence/replay.json)，距离为 45、36、45 px。[空中装卸无效](rubric/evidence/wide-locked.png)。|
|R4 暂停、恢复与重开|第 5 步暂停，发送 60 步按键，恢复后检查新键，胜败各重启|通过 · [暂停](rubric/evidence/compact-pause.png)、[恢复](rubric/evidence/compact-resume.png)、[失败重开](rubric/evidence/wide-restart.png)。两轮各 57 步逐步对照在 [实测 JSON](rubric/evidence/session.json) 的 win 与 repeat。|
|追加试跳与重放|选择负重并试跳，再点示范|通过 · [双箱试跳](rubric/evidence/compact-probe2.png)、[示范终态](rubric/evidence/compact-demo.png)、[时间戳](reference/src/replay.mjs)。|

逐步检查的输入和预期另见 [判定表](rubric/README.md) 与 [完整实测索引](rubric/index.md)。
