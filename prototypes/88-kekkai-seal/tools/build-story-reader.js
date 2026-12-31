// 產生劇情通讀頁 story-reader.html：十卷一百話依序排好，不用過關就能從頭讀到尾。
// 用法：node tools/build-story-reader.js（改過 levels.js 或翻譯後重跑）
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'levels.js'), 'utf8');
const data = new Function(src + ';return {STORY_DATA, KEKKAI_LEVELS, YOKAI_CATALOG, YOKAI_VOLUMES};')();
const dict = {
  en: JSON.parse(fs.readFileSync(path.join(root, 'i18n/src/en.json'), 'utf8')),
  ja: JSON.parse(fs.readFileSync(path.join(root, 'i18n/src/ja.json'), 'utf8')),
};
const cat = {};
(Array.isArray(data.YOKAI_CATALOG) ? data.YOKAI_CATALOG : Object.values(data.YOKAI_CATALOG)).forEach(y => { cat[y.id] = y; });
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tr = (s, lang) => {
  if (lang === 'zh' || !s) return s || '';
  if (dict[lang][s] != null) return dict[lang][s];
  const parts = s.split('・');
  if (parts.length > 1) return parts.map(p => (dict[lang][p] != null ? dict[lang][p] : p)).join(lang === 'en' ? ' · ' : '・');
  return s;
};
const UI = {
  zh: { title: '百鬼注連・劇情通讀', ep: n => `第 ${n} 話`, puzzle: '— 解謎 —', sumi: '式神・墨丸', toc: '目錄' },
  en: { title: 'Shimenawa · Story Read-Through', ep: n => `Ep. ${n}`, puzzle: '— puzzle —', sumi: 'Shikigami · Sumimaru', toc: 'Contents' },
  ja: { title: '百鬼注連・物語通読', ep: n => `第 ${n} 話`, puzzle: '— 謎解き —', sumi: '式神・墨丸', toc: '目次' },
};
function render(lang) {
  const u = UI[lang];
  const line = (who, text, cls) => text ? `<p class="ln ${cls || ''}"><b>${esc(tr(who, lang))}</b>${esc(tr(text, lang))}</p>` : '';
  const scene = (key, label) => {
    const arr = data.STORY_DATA[key];
    if (!arr || !arr.length) return '';
    return `<section class="scene"><h3>${esc(tr(label, lang))}</h3>${arr.map(x => line(x.speaker, x.text, /墨丸/.test(x.speaker) ? 'sumi' : 'nar')).join('')}</section>`;
  };
  let out = '', toc = '';
  data.YOKAI_VOLUMES.forEach(v => {
    const n = v.vol;
    const zhNum = v.title.split('・')[0];
    toc += `<a href="#${lang}-v${n}">${esc(tr(v.title, lang))}</a>`;
    out += `<h2 id="${lang}-v${n}">${esc(tr(v.title, lang))}</h2>`;
    out += scene(n === 1 ? 'prologue' : `ch${n}Prologue`, `${zhNum}・序幕`);
    data.KEKKAI_LEVELS.filter(l => l.chapter === n).forEach(l => {
      const y = cat[l.yokai && l.yokai.id] || {};
      out += `<article><div class="ep-hd">${y.id ? `<img class="yk-img" src="assets/${esc(y.id)}.png" alt="${esc(tr(y.name, lang))}" loading="lazy">` : ''}<div><h4>${esc(u.ep(l.id))}　${esc(tr(l.title, lang))}<small>${esc(tr(y.name, lang))}・${esc(tr(l.subtitle, lang))}</small></h4></div></div>`;
      (l.intro || []).forEach(x => { out += line(x.speaker, x.text, 'nar'); });
      out += line('式神・墨丸', l.catLine, 'sumi');
      out += line(y.name, y.taunt, 'yokai');
      out += `<p class="pz">${u.puzzle}</p>`;
      out += line(y.name, y.sealLine, 'yokai');
      out += line('式神・墨丸', l.catWinLine, 'sumi');
      if (l.aftermath) out += `<p class="ln after">${esc(tr(l.aftermath, lang))}</p>`;
      out += '</article>';
      if (l.id % 10 === 5) out += scene(`ch${n}Mid`, `${zhNum}・中段`);
    });
    out += n === 10 ? scene('finale', '卷十・終章') : scene(`ch${n}Epilogue`, `${zhNum}・尾聲`);
  });
  return `<div class="lang" data-lang="${lang}"><h1>${esc(u.title)}</h1><nav>${toc}</nav>${out}</div>`;
}
const html = `<!DOCTYPE html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>百鬼注連・劇情通讀</title>
<style>
body{margin:0;background:#17120f;color:#e9dfcf;font:17px/1.8 "Noto Serif TC","Noto Serif JP",serif}
.wrap{max-width:720px;margin:0 auto;padding:16px 18px 80px}
.bar{position:sticky;top:0;background:#17120fee;padding:8px 0;display:flex;gap:8px;z-index:2}
.bar button{min-height:44px;padding:0 16px;border:1px solid #6b4a3a;background:#231a15;color:#e9dfcf;border-radius:8px;font:inherit}
.bar button.on{background:#a8322a;border-color:#a8322a}
.lang{display:none}.lang.on{display:block}
h1{font-size:26px;margin:12px 0}
nav{display:flex;flex-wrap:wrap;gap:6px 12px;margin-bottom:8px}nav a{color:#e0a060;font-size:15px}
h2{margin:48px 0 8px;padding-top:12px;border-top:2px solid #a8322a;color:#f0c890;font-size:23px}
h3{font-size:16px;color:#c9a27a;margin:0 0 4px}
h4{margin:0 0 6px;font-size:18px;color:#f0c890}h4 small{display:block;font-size:13px;color:#9a8a78;font-weight:normal}
.ep-hd{display:flex;align-items:center;gap:14px;margin-bottom:8px}
.yk-img{width:76px;height:76px;object-fit:contain;flex:0 0 76px;background:#241c17;border:1px solid #4a352a;border-radius:10px;padding:4px}
.scene{background:#211813;border-radius:10px;padding:12px 14px;margin:14px 0}
article{border-left:3px solid #4a352a;padding:4px 0 4px 14px;margin:22px 0}
.ln{margin:6px 0}.ln b{display:block;font-size:13px;color:#9a8a78;font-weight:normal}
.sumi b{color:#e0a060}.yokai b{color:#c86a6a}.yokai{font-style:italic}
.after{font-size:15px;color:#b9c7a8}
.pz{text-align:center;color:#6b5a4c;font-size:13px;margin:6px 0}
</style></head><body><div class="wrap">
<div class="bar"><button data-l="zh" class="on">繁中</button><button data-l="en">English</button><button data-l="ja">日本語</button></div>
${['zh', 'en', 'ja'].map(render).join('\n')}
</div><script>
(function(){var bs=document.querySelectorAll('.bar button');function set(l){bs.forEach(function(b){b.classList.toggle('on',b.dataset.l===l)});document.querySelectorAll('.lang').forEach(function(d){d.classList.toggle('on',d.dataset.lang===l)});}
bs.forEach(function(b){b.onclick=function(){set(b.dataset.l)}});set('zh');})();
</script></body></html>
`;
fs.writeFileSync(path.join(root, 'story-reader.html'), html);
console.log('story-reader.html', (html.length / 1024).toFixed(0) + ' KB');
