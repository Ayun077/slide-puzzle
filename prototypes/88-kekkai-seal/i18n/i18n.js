/**
 * 多語言：遊戲本體一律寫繁中，這裡在畫面上把文字換成目前語言。
 * - 監看整個 body：文字節點與 title／aria-label／alt 一出現或改變就查表替換
 * - 表的 key 是繁中原文；含 {0} 的 key 當樣板比對，抓到的片段再遞迴翻譯
 * - 帶 data-i18n 的元素（夾 <strong> 的規則說明）整段 innerHTML 一起換
 * 語言存在 localStorage，預設依瀏覽器語言（中文→繁中，其他→英文）。
 */
(function (root) {
  'use strict';

  const LANG_KEY = 'kekkai_seal_lang_v1';
  const SUPPORTED = ['zh', 'en'];
  const HAN = /[぀-ヿ㐀-鿿]/;
  // 要送去查表的文字：有漢字／假名，或有全形標點（例如「2／3」）
  const NEEDS = /[぀-ヿ㐀-鿿！-～　-〿・]/;

  function pickLang() {
    try {
      const saved = root.localStorage.getItem(LANG_KEY);
      if (SUPPORTED.includes(saved)) return saved;
    } catch (e) {}
    const nav = (root.navigator && (root.navigator.language || '')).toLowerCase();
    return nav.startsWith('zh') ? 'zh' : 'en';
  }

  const lang = pickLang();
  const table = lang === 'zh' ? null : (root.KEKKAI_I18N && root.KEKKAI_I18N[lang]) || null;

  // 樣板：把 key 裡的 {n} 換成擷取群組，記下每個群組對應的編號
  const templates = [];
  if (table) {
    for (const key of Object.keys(table)) {
      if (!/\{\d+\}/.test(key)) continue;
      const order = [];
      const src = key.split(/(\{\d+\})/).map((part) => {
        const m = part.match(/^\{(\d+)\}$/);
        if (m) {
          order.push(m[1]);
          return '(.+?)';
        }
        return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      }).join('');
      templates.push({ re: new RegExp(`^${src}$`, 's'), order, out: table[key] });
    }
    // 固定字多的樣板先比，避免被「{0}・{1}」這種寬鬆的搶走
    templates.sort((a, b) => b.re.source.replace(/\(\.\+\?\)/g, '').length - a.re.source.replace(/\(\.\+\?\)/g, '').length);
  }

  const cache = new Map();
  function tr(text) {
    if (!table || !text || !NEEDS.test(text)) return text;
    if (cache.has(text)) return cache.get(text);
    const lead = text.match(/^\s*/)[0];
    const tail = text.match(/\s*$/)[0];
    const core = text.trim();
    let out = null;
    if (Object.prototype.hasOwnProperty.call(table, core)) {
      out = table[core];
    } else {
      for (const t of templates) {
        const m = core.match(t.re);
        if (!m) continue;
        let s = t.out;
        t.order.forEach((n, i) => {
          s = s.split(`{${n}}`).join(tr(m[i + 1]));
        });
        out = s;
        break;
      }
      // 「伸頸」這類加了引號的名稱：翻裡面再換成英文引號
      const q = out === null && core.match(/^「(.+)」$/);
      if (q && !HAN.test(tr(q[1]))) out = `"${tr(q[1])}" `;
      // 「雙妖同陣・紅繩結緣」這類用・串起來的標籤：逐段翻
      for (const [sep, join] of [['・', ' · '], ['＆', ' & ']]) {
        if (out !== null || !core.includes(sep)) continue;
        const parts = core.split(sep).map((p) => tr(p));
        if (parts.every((p) => !HAN.test(p))) out = parts.join(join);
      }
    }
    const res = out === null ? text : lead + out + tail;
    cache.set(text, res);
    return res;
  }

  const ATTRS = ['title', 'aria-label', 'alt', 'placeholder'];

  // SVG 文字帶 data-fit（最大寬度）時，譯文太長就壓縮到那個寬度
  function fitSvgText(el) {
    if (!el || !el.getAttribute || !el.getAttribute('data-fit') || typeof el.getComputedTextLength !== 'function') return;
    const max = Number(el.getAttribute('data-fit'));
    if (max > 0 && el.getComputedTextLength() > max) {
      el.setAttribute('textLength', String(max));
      el.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    }
  }

  function translateElementBlock(el) {
    if (el.dataset.i18nDone) return;
    const key = el.innerHTML.replace(/\s+/g, ' ').trim();
    if (Object.prototype.hasOwnProperty.call(table, key)) el.innerHTML = table[key];
    el.dataset.i18nDone = '1';
  }

  function walk(node) {
    if (node.nodeType === 3) {
      const v = node.nodeValue;
      if (NEEDS.test(v)) {
        const t = tr(v);
        if (t !== v) {
          node.nodeValue = t;
          fitSvgText(node.parentNode);
        }
      }
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE') return;
    if (node.hasAttribute('data-i18n')) {
      translateElementBlock(node);
      return;
    }
    for (const a of ATTRS) {
      const v = node.getAttribute(a);
      if (v && HAN.test(v)) node.setAttribute(a, tr(v));
    }
    for (let c = node.firstChild; c; c = c.nextSibling) walk(c);
  }

  function start() {
    const doc = root.document;
    doc.documentElement.lang = lang === 'zh' ? 'zh-Hant' : lang;
    doc.documentElement.dataset.lang = lang;
    setupToggle(doc);
    if (!table) return;
    doc.title = tr(doc.title);
    walk(doc.body);
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'characterData') walk(m.target);
        else if (m.type === 'attributes') walk(m.target.nodeType === 1 && !m.target.hasAttribute('data-i18n') ? shallow(m.target) : m.target);
        else m.addedNodes.forEach(walk);
      }
    }).observe(doc.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  // 屬性變動只需處理元素本身，不用再走一次子樹
  function shallow(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v && HAN.test(v)) el.setAttribute(a, tr(v));
    }
    return { nodeType: 0 };
  }

  function setupToggle(doc) {
    const btn = doc.getElementById('homeLangBtn');
    if (!btn) return;
    btn.textContent = lang === 'zh' ? 'EN' : '中文';
    btn.setAttribute('aria-label', lang === 'zh' ? 'English' : '切換成中文');
    btn.addEventListener('click', () => {
      try {
        root.localStorage.setItem(LANG_KEY, lang === 'zh' ? 'en' : 'zh');
      } catch (e) {}
      root.location.reload();
    });
  }

  root.KekkaiI18n = { lang, tr };
  if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', start);
  else start();
})(window);
