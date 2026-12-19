"""Validate all user-visible glyphs against the actual bundled faces."""
from pathlib import Path
import json, sys
from fontTools.ttLib import TTFont
root = Path(__file__).resolve().parents[1]
dir_ = root / "jobs" / sys.argv[1]
story = json.loads((dir_ / "01_story.json").read_text(encoding="utf-8-sig"))
def strings(obj):
    if isinstance(obj,dict):
        return ' '.join(strings(v) for k,v in obj.items() if k != 'links')
    if isinstance(obj,list):
        return ' '.join(map(strings,obj))
    return obj if isinstance(obj,str) else ''
def cmap(font):
    return TTFont(root / "public" / "fonts" / (font + ".ttf"),lazy=True).getBestCmap()
def verify(text,mapping):
    missing = sorted({c for c in text if not c.isspace() and ord(c) not in mapping})
    if missing:
        raise ValueError(f"Missing glyphs: {missing}")
sans = cmap('NotoSansSC')
mono = cmap('JetBrainsMono')
serif = cmap('NotoSerifSC')
verify(strings(story)+(dir_/'02_script.md').read_text(encoding='utf-8-sig'),sans)
if story['theme']=='editorialPaper':
    verify(''.join(b.get('title','')+b.get('lead','') for b in story['beats']),serif)
verify('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',mono)
