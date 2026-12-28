# 操作、期望与实值记录

期望与实得为本跳累计水平距离，单位 px。首跳前显示破折号，原始记录为 null。切换双尺寸按行复核，完整结构化记录附原始字段、输入、期望、实测、截图路径和判定。

## 连续操作

[原始 JSON](evidence/session.json) · [执行日志](evidence/session.log)

|截图|操作|期望|实得|达标|
|---|---|---|---|---|
|[wide-start](evidence/wide-start.png)|初始画面与按键|—|—|是|
|[wide-go](evidence/wide-go.png)|开始|—|—|是|
|[wide-air](evidence/wide-air.png)|背一箱腾空至第 5 步|25|25|是|
|[wide-relay](evidence/wide-relay.png)|落入 B 台面|45|45|是|
|[wide-leave](evidence/wide-leave.png)|Q 将赤箱寄存在 B|45|45|是|
|[wide-back](evidence/wide-back.png)|空手返程 A|54|54|是|
|[wide-collect](evidence/wide-collect.png)|E 背起青箱|54|54|是|
|[wide-second](evidence/wide-second.png)|带第二箱到 B|45|45|是|
|[wide-both](evidence/wide-both.png)|E 收回寄放药箱|45|45|是|
|[wide-swing](evidence/wide-swing.png)|双箱落在摇桥右端，恰含端点|36|36|是|
|[wide-ride](evidence/wide-ride.png)|跟随摇桥左移一像素|36|36|是|
|[wide-station](evidence/wide-station.png)|到山站，等待卸货|36|36|是|
|[wide-receipt](evidence/wide-receipt.png)|第一份签收|36|36|是|
|[wide-win](evidence/wide-win.png)|Q 交付两箱获得胜利|36|36|是|
|[wide-frozen](evidence/wide-frozen.png)|胜利后继续输入 60 步时长|36|36|是|
|[wide-respawn](evidence/wide-respawn.png)|完成后 R 还原初始箱位和速度|—|—|是|
|[wide-repeat](evidence/wide-repeat.png)|重开后再完成同一整局|36|36|是|
|[wide-locked](evidence/wide-locked.png)|空中尝试卸箱再装箱|25|25|是|
|[wide-pause](evidence/wide-pause.png)|Esc 暂停 60 步，每步输入一次|25|25|是|
|[wide-resume](evidence/wide-resume.png)|恢复首步，无积压按键|30|30|是|
|[wide-new](evidence/wide-new.png)|B 落地后响应新卸箱输入|45|45|是|
|[wide-loss](evidence/wide-loss.png)|A 取两箱，距离不足落空|36|36|是|
|[wide-over](evidence/wide-over.png)|失败后操作 60 步时长，状态仍冻结|36|36|是|
|[wide-restart](evidence/wide-restart.png)|失败后 R 重启，清除速度与输入|—|—|是|
|[wide-early](evidence/wide-early.png)|不等待二次起跳，第 18 步恰好踩到摇桥右端|45|45|是|
|[wide-late](evidence/wide-late.png)|在 B 等 18 步再跳，同一距离错过摇桥|45|45|是|
|[wide-bound](evidence/wide-bound.png)|长按左键钳制在药棚左柱|—|—|是|
|[wide-turn](evidence/wide-turn.png)|换向回到出发端|—|—|是|
|[wide-probe1](evidence/wide-probe1.png)|面板起点负重 1，点击试跳|45|45|是|
|[wide-probe2](evidence/wide-probe2.png)|面板起点负重 2，点击试跳|36|36|是|
|[wide-probe3](evidence/wide-probe3.png)|面板起点负重 1，点击试跳|45|45|是|
|[wide-demo](evidence/wide-demo.png)|按时间戳自动重放示范|36|36|是|
|[compact-start](evidence/compact-start.png)|初始画面与按键|—|—|是|
|[compact-go](evidence/compact-go.png)|开始|—|—|是|
|[compact-air](evidence/compact-air.png)|背一箱腾空至第 5 步|25|25|是|
|[compact-relay](evidence/compact-relay.png)|落入 B 台面|45|45|是|
|[compact-leave](evidence/compact-leave.png)|Q 将赤箱寄存在 B|45|45|是|
|[compact-back](evidence/compact-back.png)|空手返程 A|54|54|是|
|[compact-collect](evidence/compact-collect.png)|E 背起青箱|54|54|是|
|[compact-second](evidence/compact-second.png)|带第二箱到 B|45|45|是|
|[compact-both](evidence/compact-both.png)|E 收回寄放药箱|45|45|是|
|[compact-swing](evidence/compact-swing.png)|双箱落在摇桥右端，恰含端点|36|36|是|
|[compact-ride](evidence/compact-ride.png)|跟随摇桥左移一像素|36|36|是|
|[compact-station](evidence/compact-station.png)|到山站，等待卸货|36|36|是|
|[compact-receipt](evidence/compact-receipt.png)|第一份签收|36|36|是|
|[compact-win](evidence/compact-win.png)|Q 交付两箱获得胜利|36|36|是|
|[compact-frozen](evidence/compact-frozen.png)|胜利后继续输入 60 步时长|36|36|是|
|[compact-respawn](evidence/compact-respawn.png)|完成后 R 还原初始箱位和速度|—|—|是|
|[compact-repeat](evidence/compact-repeat.png)|重开后再完成同一整局|36|36|是|
|[compact-locked](evidence/compact-locked.png)|空中尝试卸箱再装箱|25|25|是|
|[compact-pause](evidence/compact-pause.png)|Esc 暂停 60 步，每步输入一次|25|25|是|
|[compact-resume](evidence/compact-resume.png)|恢复首步，无积压按键|30|30|是|
|[compact-new](evidence/compact-new.png)|B 落地后响应新卸箱输入|45|45|是|
|[compact-loss](evidence/compact-loss.png)|A 取两箱，距离不足落空|36|36|是|
|[compact-over](evidence/compact-over.png)|失败后操作 60 步时长，状态仍冻结|36|36|是|
|[compact-restart](evidence/compact-restart.png)|失败后 R 重启，清除速度与输入|—|—|是|
|[compact-early](evidence/compact-early.png)|不等待二次起跳，第 18 步恰好踩到摇桥右端|45|45|是|
|[compact-late](evidence/compact-late.png)|在 B 等 18 步再跳，同一距离错过摇桥|45|45|是|
|[compact-bound](evidence/compact-bound.png)|长按左键钳制在药棚左柱|—|—|是|
|[compact-turn](evidence/compact-turn.png)|换向回到出发端|—|—|是|
|[compact-probe1](evidence/compact-probe1.png)|面板起点负重 1，点击试跳|45|45|是|
|[compact-probe2](evidence/compact-probe2.png)|面板起点负重 2，点击试跳|36|36|是|
|[compact-probe3](evidence/compact-probe3.png)|面板起点负重 1，点击试跳|45|45|是|
|[compact-demo](evidence/compact-demo.png)|按时间戳自动重放示范|36|36|是|

## 独立重建

[原始 JSON](evidence/replay.json) · [执行日志](evidence/replay.log)

|截图|操作|期望|实得|达标|
|---|---|---|---|---|
|[wide-build1](evidence/wide-build1.png)|独立重建 x=1，Enter、空格后推进 900 ms|45|45|是|
|[wide-build2](evidence/wide-build2.png)|独立重建 x=2，Enter、空格后推进 900 ms|36|36|是|
|[wide-build3](evidence/wide-build3.png)|独立重建 x=1，Enter、空格后推进 900 ms|45|45|是|
|[compact-build1](evidence/compact-build1.png)|独立重建 x=1，Enter、空格后推进 900 ms|45|45|是|
|[compact-build2](evidence/compact-build2.png)|独立重建 x=2，Enter、空格后推进 900 ms|36|36|是|
|[compact-build3](evidence/compact-build3.png)|独立重建 x=1，Enter、空格后推进 900 ms|45|45|是|

[归档复算](evidence/records.log) · [离线边界日志](evidence/offline.log) · [反例日志](evidence/fault.log) · [独立判分](README.md)
