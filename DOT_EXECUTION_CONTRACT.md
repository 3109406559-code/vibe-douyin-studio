# AI Lab 前沿解读 · 执行合约 v2

```json
{
  "edit_only": ["jobs/<id>/01_story.json", "jobs/<id>/02_script.md"],
  "do_not_modify": ["src/design-system/", "src/components/", "src/archetypes/", "public/fonts/"],
  "job_id": "^[A-Za-z0-9_-]{1,60}$",
  "format": {"width":1080,"height":1920,"fps":30},
  "stage_xywh": [64,240,856,1080],
  "subtitle_xywh": [64,1340,856,100],
  "min_frames_per_beat": 36,
  "accept": {"file":"05_qa.json","pass":true,"failedFrames":0,"audited_equals":"frames"}
}
```

**严禁修改** `src/design-system/`、`src/components/`、`src/archetypes/`、`public/fonts/`。不添加 CSS、线性入场、绝对定位或自定义 TSX。只改当前任务的分镜和口播。每条片使用独立 ID。

## 环境与入口

在工程根目录使用 Node.js 22+、Python 3.10+。在已激活的 Python 环境中执行 `npm ci` 和 `python -m pip install -r requirements.txt`。Linux 可用 `python3`。保留系统 Chrome 或 Chromium 及其动态库，也可让 Remotion 首次联网下载浏览器。可设置 `CHROME_PATH`、`PYTHON`、`FFMPEG`、`FFPROBE` 和 `LAB_WORKERS`。低内存容器从 2 个 worker 起步。已打包字体和音效，无需安装系统中文字体。Edge 配音需联网，既有样片可直接复用随附音轨。

|顺序|命令|产物，均在 jobs/lab_001/ 下|
|---|---|---|
|1| `npm run new-job -- lab_001 editorialPaper` |01_story.json、02_script.md、03_video.tsx。可换 linearDark。已有目录拒绝覆盖|
|2| `npm run tts -- lab_001` |02_audio.mp3、02_timestamps.json|
|3| `npm run render -- lab_001` |03_cues.json、04_draft.mp4、04_bounds.json，并自动执行第 4 步|
|4| `npm run qa -- lab_001` |复核素材和 MP4 哈希、渲染时的 DOM 记录、音画规格，重建 05_qa_sheet.png、05_qa.json|

在步骤 1 和 2 之间填稿。替换示例来源，逐条核实论断和图表单位。每个非空非标题行对应一个 Beat，顺序一致。数字和符号尽量按中文读法写。改口播须重跑 2、3，单改画面重跑 3。不要手改时间戳。用云希男声 +15%，按 Edge 词边界切镜，词内逐字为等分估算，详见 chars[].estimated。命令返回非零即停止发布，禁止拿上一版充数。

## 只填数据

实际校验以 `src/schema.ts` 为准。每个 Beat 必填 `type` 和 `label`（≤18 字）。默认使用物理入场与微推镜。可选 camera 含 pushIn 1–1.05、panTo 两轴各 ±12 px、impactShake 局部帧号。标题最多 14 字，建议 8–11 字。

|type|其余字段和限制|
|---|---|
|KineticHook|lead、keyword 各 ≤7，合计 ≤12，note ≤28|
|ClippingZoom|source、headline、quote ≤145、mark ≤55 且为 quote 原文子串、verdict ≤14。优先用短英文摘录|
|SplitVersus|title、old、next、oldLabel、newLabel。上栏拒绝，下栏通过，内容各 ≤20|
|MetricRace|title、unit、rows 含 1–4 组 {name,value}、max、threshold、note。整数值和阈值均在 0 到 max 之间|
|NodeFlow|title、nodes 含 3–5 个短名称、readout、note。mode 选 trace、ablate、restore、single、cloud。trace 配合 194_ 等读数显示年份槽|
|CodeDiffSurgery|title、file、lines 含 1–6 个 {op,code}，op 为加号、减号或一个空格。code ≤32，focus 从 0 开始，另填 note|

```json
{
  "theme":"linearDark","brand":"Anthropic","issue":"B / 002","series":"论文精读",
  "source":"Pearce & Batson / 2026.12",
  "links":["https://transformer-circuits.pub/2026/birthyears/"],
  "beats":[
    {"type":"KineticHook","label":"记忆实验","lead":"记住出生年","keyword":"几个神经元？","note":"Nemotron 3 Ultra"},
    {"type":"NodeFlow","label":"消融实验","title":"逐个恢复神经元","nodes":["关掉","加回","计数"],"mode":"ablate","readout":"L34 — 42","note":"保留共享专家"},
    {"type":"MetricRace","label":"计数条件","title":"恢复多少就停？","unit":"%","rows":[{"name":"对数几率损失恢复量","value":80}],"max":100,"threshold":80,"note":"统计此时加回的神经元"}
  ]
}
```

同一例子的 `02_script.md` 可直接写三行。

```text
记住一个人的出生年份，要几个神经元？
研究员关掉九层里的路由专家，再把神经元逐个加回。
当正确末位的对数几率损失恢复八成，就停下来数。
```

品牌可用 Anthropic、OpenAI、DeepMind。完整样片见 `jobs/demo_trackA_paper/` 和 `jobs/demo_trackB_dark/`。

## 放行清单

1. 读取 05_qa.json，要求 pass 为 true、audited 等于 frames、failedFrames 为 0。出现 Bounds 时查看 04_bounds.json 中的帧号、文本和坐标，优先缩句或拆镜。
2. 审片图按左到右、上到下看 20 格，底部时间码对应成片。红色主框内放正文，绿色槽只放字幕，顶部、底部、右侧红色禁区禁止正文。辅助线不会烧进 MP4。
3. 检查标题与正文、读数与图形、字幕与进度线是否互遮。交接帧允许模糊残影，不能同时出现两组清晰结论。连续三格语义和画面都不变时缩短旁白或换原型。
4. DOM 检查覆盖逐帧文字边界和标记容器，不判定任意图形互遮、事实正确性或审美。未能读图时保留待审状态。禁止通过关掉检查、删日志、压小全局字号来过关。
