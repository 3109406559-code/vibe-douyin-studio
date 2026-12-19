# AI Lab 前沿解读

基于 Remotion 的中文竖屏视频母版。每条视频由一份分镜 JSON 和一份口播稿驱动，输出 1080 × 1920、30 fps 的 MP4、带时间码的 5 × 4 审片图和逐帧文字边界报告。

**自动化 Agent 请先读 [执行合约](DOT_EXECUTION_CONTRACT.md)，再读 [V1 → V2 审片记录](AESTHETIC_REVIEW.md)。** 每期新建独立任务，保留两条样片和共享组件原样。

| 样片 | 时长 | 分镜 | 成片 | 审片图 |
| --- | ---: | --- | --- | --- |
| A · Rattle 的解析器为什么会误拒代码 | 35.87 秒 | [纸张版](jobs/demo_trackA_paper/01_story.json) | [MP4](jobs/demo_trackA_paper/04_draft.mp4) | [20 帧](jobs/demo_trackA_paper/05_qa_sheet.png) |
| B · 记住出生年份要几个神经元 | 34.40 秒 | [暗黑版](jobs/demo_trackB_dark/01_story.json) | [MP4](jobs/demo_trackB_dark/04_draft.mp4) | [20 帧](jobs/demo_trackB_dark/05_qa_sheet.png) |

## 安装

准备 Node.js 22+、Python 3.10+ 和 Chrome 或 Chromium。建议在 Python 虚拟环境下安装依赖。Linux 可将下面的 `python` 换成 `python3`。本地字体、授权文本和六种合成音效已随仓库提供。

```sh
git clone --depth 1 https://github.com/3109406559-code/vibe-douyin-studio.git
cd vibe-douyin-studio
npm ci
python -m pip install -r requirements.txt
```

安装后可直接用 `npm run qa -- demo_trackA_paper` 读取随附样片和边界数据。需要重新渲染时可执行 `npm run render -- demo_trackA_paper`，会覆盖本地该任务的渲染产物。重新生成旁白需要联网访问 Edge TTS。

## 制作新一期

1. 执行 `npm run new-job -- lab_001 editorialPaper`，深度解读可选 `linearDark`。
2. 编辑 `jobs/lab_001/01_story.json`，填入核实过的来源和分镜。编辑 `02_script.md`，每个非空口播行对应一个镜头。
3. 按顺序执行以下命令。渲染已包含质检，最后一条用于单独复核。

```sh
npm run tts -- lab_001
npm run render -- lab_001
npm run qa -- lab_001
```

在任务目录查看 `04_draft.mp4`、`05_qa_sheet.png` 和 `05_qa.json`。字幕以语音服务返回的词边界为准，多字词内部的字级时间通过等分估算。自动检测覆盖文字边界和音画规格，发布前仍需核对内容与视觉遮挡。

仓库提供制作工具和样片。定时运行、账号授权和平台发布由部署方管理。请勿将密钥或未公开稿件提交到公开仓库。
