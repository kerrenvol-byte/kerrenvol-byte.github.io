// בדיקת תמונות: node scripts/check-images.mjs
// מוודא שכל תמונה שמצוינת ב-content/recipes.js קיימת, שיש לה גיבוי ב-images/original, ושהמשקל סביר.
import fs from 'node:fs'; import vm from 'node:vm';
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('content/recipes.js', 'utf8'), ctx);
const paths = new Set(['images/keren.webp']);
for (const r of ctx.window.RECIPES) {
  if (r.image) paths.add(r.image);
  (r.gallery || []).forEach(g => paths.add(g));
  (r.blocks || []).forEach(b => b.img && paths.add(b.img));
}
let bad = 0;
for (const f of [...paths].sort()) {
  if (!fs.existsSync(f)) { console.log(`חסר   ${f}`); bad++; continue; }
  const kb = Math.round(fs.statSync(f).size / 1024);
  const noBackup = !fs.existsSync(f.replace('images/', 'images/original/'));
  const heavy = kb > 400;
  if (heavy) bad++;
  if (heavy || noBackup) console.log(`${heavy ? 'כבד  ' : 'אזהרה'} ${f} ${kb}KB${heavy ? ' (יעד עד 400KB)' : ''}${noBackup ? ' (אין גיבוי ב-images/original)' : ''}`);
}
// תמונות מוקטנות לכרטיסים (images/thumb). אם המקור השתנה מאז שנוצרו, צריך ליצור אותן מחדש
{
  const { createHash } = await import('node:crypto');
  const mf = 'images/thumb/manifest.json';
  const manifest = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, 'utf8')) : {};
  const stale = [...new Set(ctx.window.RECIPES.map(r => r.image).filter(f => f && fs.existsSync(f)))]
    .filter(f => { const n = f.split('/').pop(); return manifest[n] !== createHash('sha1').update(fs.readFileSync(f)).digest('hex') || !fs.existsSync('images/thumb/' + n); });
  if (stale.length) { console.log(`אזהרה ${stale.length} תמונות מוקטנות לא מעודכנות (${stale.slice(0, 5).join(', ')}). להריץ: python scripts/make-thumbs.py`); }
}
console.log(`${paths.size} תמונות נבדקו, ${bad} בעיות`);
process.exit(bad ? 1 : 0);
