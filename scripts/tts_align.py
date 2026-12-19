"""One nonblank narration line per beat. Never guess alignment across mismatched text."""
import asyncio, hashlib, json, re, sys, os, unicodedata, tempfile
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parents[1]
FPS, VOICE, RATE = 30, "zh-CN-YunxiNeural", "+15%"

def clean(s):
    return "".join(x for x in unicodedata.normalize("NFKC", s) if x.isalnum())

def frame(ms):
    return round(ms * FPS / 1000)

def interval(start, end):
    return dict(startMs=round(start), endMs=round(end), startFrame=frame(start), endFrame=max(frame(start)+1,frame(end)))

def align(lines, marks):
    script = "".join(clean(l) for l in lines)
    heard = "".join(clean(w["text"]) for w in marks)
    if not heard or script.casefold() != heard.casefold():
        raise ValueError(f"WordBoundary mismatch. Spell numbers and symbols as spoken.\n{script}\n{heard}")
    chars, words, beats, captions = [], [], [], []
    for w in marks:
        n = len(clean(w['text']))
        if not n:
            continue
        start, length = w["offset"]/10000, w["duration"]/10000
        idx = len(words)
        words.append(dict(text=script[len(chars):len(chars)+n], **interval(start, start+length)))
        for i in range(n):
            chars.append(dict(text=script[len(chars)],word=idx,estimated=n>1,
                              **interval(start+length*i/n, start+length*(i+1)/n)))
    offset = 0
    for j,line in enumerate(lines):
        if not clean(line):
            raise ValueError("Empty narration")
        first = chars[offset]
        beats.append(0 if not j else first["startFrame"]-3)
        # Punctuation is a preferred break. Long clauses break at a nearby word boundary.
        for part in re.findall(r"[^，。？！、；：,;!?.\n]+[，。？！、；：,;!?.]*",line):
            remain = len(clean(part))
            while remain:
                n = remain
                if remain > 13:
                    n = next((k for k in range(min(12,remain-4),4,-1)
                              if chars[offset+k-1]['word'] != chars[offset+k]['word']),11)
                segment = chars[offset:offset+n]
                captions.append(dict(start=offset,count=n,beat=j,
                    suffix=part[-1] if remain==n and part[-1] in '？！' else '',
                    startFrame=segment[0]["startFrame"],endFrame=segment[-1]["endFrame"]))
                remain -= n
                offset += n
    assert offset == len(chars)
    return dict(fps=FPS, voice=VOICE, rate=RATE, alignment="Edge WordBoundary; intra-word linear estimate",
                beats=beats, words=words, chars=chars, captions=captions)

async def main(job):
    if not re.fullmatch("[A-Za-z0-9_-]{1,60}",job):
        raise ValueError("Invalid job id")
    root = ROOT / "jobs" / job
    raw = (root/"02_script.md").read_bytes()
    lines = [s.strip() for s in raw.decode("utf-8-sig").splitlines() if s.strip() and not s.lstrip().startswith("#")]
    if not lines:
        raise ValueError("Narration is empty")
    if (root/"01_story.json").exists():
        story = json.loads((root/"01_story.json").read_text(encoding="utf8"))
        if len(story["beats"]) != len(lines):
            raise ValueError("Need exactly one line of speech per beat")
    for attempt in range(3):
        buf, marks = bytearray(), []
        try:
            speech = edge_tts.Communicate("\n".join(lines),VOICE,rate=RATE,boundary="WordBoundary")
            async for chunk in speech.stream():
                if chunk["type"] == "audio":
                    buf.extend(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    marks.append(chunk)
            if not buf or not marks:
                raise RuntimeError("No audio or word events from Edge")
            break
        except Exception:
            if attempt == 2: raise
            await asyncio.sleep(2**attempt)
    data = align(lines, marks)
    data.update(scriptSha256=hashlib.sha256(raw).hexdigest(),audioSha256=hashlib.sha256(buf).hexdigest())
    with tempfile.TemporaryDirectory(dir=root) as temp:
        for name,content in [("02_audio.mp3",buf),("02_timestamps.json",json.dumps(data,ensure_ascii=False,indent=2).encode())]:
            tmp = Path(temp)/name
            tmp.write_bytes(content)
            os.replace(tmp, root/name)
    print(job,"frames",data["beats"],"end",data["chars"][-1]["endMs"],"ms")
if __name__ == "__main__":
    asyncio.run(main(sys.argv[1]))
