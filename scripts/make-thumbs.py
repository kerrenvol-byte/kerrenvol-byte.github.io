# תמונות קטנות לכרטיסים: python scripts/make-thumbs.py
#
# כרטיס מתכון, עיגולי הקטגוריות והרקע המטושטש מוצגים קטנים, ולכן אין סיבה שיטענו את התמונה המלאה (1200 פיקסלים).
# הסקריפט יוצר לכל תמונה ראשית של מתכון גרסה של 600 פיקסלים ב-images/thumb/ באותו שם קובץ,
# ורושם ב-images/thumb/manifest.json את טביעת האצבע (sha1) של המקור.
# אחרי החלפת תמונה ב-images/ מריצים אותו שוב. אם שוכחים, בניית האתר מזהה שהמקור השתנה
# ומשתמשת בתמונה המלאה במקום המוקטנת, כך שבאתר לא תופיע תמונה ישנה.
# צריך Pillow (pip install pillow). רק בשביל הסקריפט הזה, לא באתר עצמו.
import hashlib, json, re, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'images' / 'thumb'
SIZE, QUALITY = 600, 76

src = (ROOT / 'content' / 'recipes.js').read_text(encoding='utf-8')
paths = sorted(set(re.findall(r'"image":\s*"(images/[^"/]+\.webp)"', src)))
if not paths:
    sys.exit('לא נמצאו תמונות ב-content/recipes.js')

OUT.mkdir(exist_ok=True)
manifest_file = OUT / 'manifest.json'
manifest = json.loads(manifest_file.read_text(encoding='utf-8')) if manifest_file.exists() else {}
made = kept = 0
for p in paths:
    f = ROOT / p
    if not f.exists():
        print('חסר', p); continue
    digest = hashlib.sha1(f.read_bytes()).hexdigest()
    dst = OUT / f.name
    if manifest.get(f.name) == digest and dst.exists():
        kept += 1; continue
    with Image.open(f) as im:
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        if max(im.size) > SIZE:
            im.thumbnail((SIZE, SIZE), Image.LANCZOS)
        im.save(dst, 'WEBP', quality=QUALITY, method=6)
    manifest[f.name] = digest
    made += 1

# רק תמונות שעדיין בשימוש
names = {Path(p).name for p in paths}
for old in OUT.glob('*.webp'):
    if old.name not in names:
        old.unlink(); manifest.pop(old.name, None)
manifest = {k: manifest[k] for k in sorted(manifest) if k in names}
manifest_file.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
total = sum(f.stat().st_size for f in OUT.glob('*.webp'))
print(f'נוצרו {made}, נשארו כמו שהן {kept}. {len(names)} תמונות, {total / 1048576:.1f}MB בסך הכול')
