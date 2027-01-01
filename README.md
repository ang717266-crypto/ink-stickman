# 墨影火柴人

手机触屏可玩的横版火柴人动作游戏。剪影画风，5 名英雄、12 关、4 个 Boss 和无尽试炼。角色、美术和音效均为原创，由代码实时绘制与合成。人物动作由专业 3D 骨骼动作数据驱动。

## 运行

没有构建步骤，也没有依赖。直接用浏览器打开 `index.html`，或启动本地服务器：

```
python3 -m http.server 8000
```

## 操作

游戏会自动识别设备：碰屏幕就显示触屏按钮，动鼠标或按键盘就切到电脑布局。

- 手机：左侧箭头移动，右侧攻击、跳、闪避和技能，点头像换人。横屏竖屏都支持。
- 电脑：A D 移动，J 或鼠标左键攻击，K 或空格跳，L 或鼠标右键闪避，U I O 技能，P 大招，1 2 3 换人，T 自动，Esc 暂停。

## 代码结构

| 文件 | 内容 |
| --- | --- |
| `js/core.js` | 工具函数、音效合成、大厅音乐、存档 |
| `audio/lobby.mp3` | 大厅音乐，不在仓库里；缺少时自动改用合成配乐。歌单在 `js/core.js` 的 `SONGS` |
| `js/rig.js` | 骨骼、剪影模型、武器、围巾物理 |
| `js/actions.js` | 动作关键帧、英雄、敌人、关卡数据 |
| `js/mocap.js` | 3D 动作数据（由 `tools/bake.js` 生成） |
| `js/motion.js` | 动作合成：剪接、对准命中点、烘焙成每个动作 180 帧 |
| `js/skills.js` | 20 个技能：动作关键姿势、判定时间、特效时间点 |
| `js/icons.js` | 毛笔笔触、造型和技能图标，全部用代码画 |
| `js/fx.js` | 技能特效和命中特效 |
| `js/world.js` | 战斗模拟、判定、AI、波次 |
| `js/render.js` | 场景与特效绘制 |
| `js/lobby.js` | 大厅的月夜浮岛场景、发光建筑和布局 |
| `js/ui.js` | 触屏与键盘输入、界面、主循环 |

进度保存在浏览器的 localStorage 里。主页的“存档”按钮可以把进度导出成一段存档码，在另一台设备上粘贴导入。

“训练场”可以用任意英雄（包括还没解锁的）对木桩、小兵或 Boss 练招，能看总伤害和每秒伤害，能取消冷却、慢放到 ¼ 速、切换骨骼显示。

第一关是教学关，依次教移动、连招、闪避、技能、大招和 Boss 战，暂停菜单里可以跳过。

## 动作数据

来自 Quaternius 的 [Universal Animation Library](https://quaternius.itch.io/universal-animation-library) 和 [Universal Animation Library 2](https://quaternius.itch.io/universal-animation-library-2) 免费版，许可为 CC0 1.0，可免费商用。

`tools/bake.js` 把 3D 骨骼投影到侧面机位，保留转身时的透视长度；`js/motion.js` 在启动时把每个动作烘焙成 180 帧连续姿势，播放时长仍按战斗节奏。拉弓、踢腿、膝撞等库里没有的部分，由手写关键帧叠加在动作数据上。

重新生成：`node tools/bake.js UAL1_Standard.glb UAL2_Standard.glb`

## 训练场的数据隔离

- 试穿的皮肤在 `TRY`（`js/actions.js`），临时属性在 `W.tr.mod`（`js/world.js`），两者只在内存里，离开训练场就清空，不写存档。
- 正式属性每次都由 `heroStat()` 从存档重新算，训练场不会改它。
- 训练场没有金币、经验、掉落和结算。
- 以后接联机时，正式战斗的属性必须由服务器计算和校验，不能接收客户端提交的训练数值。
