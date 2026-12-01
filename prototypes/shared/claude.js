(() => {
// 原型共用（一般 script，不用 ES 模組，直接雙擊 HTML 檔也能玩）：在瀏覽器裡呼叫 Claude（給 AI 主持人、AI 當事人用）。
// 金鑰只存在玩家自己的瀏覽器（localStorage），不會寫進任何檔案。
// 注意：這是本機試玩用的做法；正式上架時要改成經過自己的伺服器轉送，不能把金鑰放在網頁裡。

const STORE_KEY = 'proto.claude.settings';
const SDK_URL = 'https://esm.sh/@anthropic-ai/sdk';

const MODELS = [
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5（預設，最聰明）' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5（較快）' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5（最快最便宜）' }
];

function getSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return { apiKey: s.apiKey || '', model: s.model || MODELS[0].id };
  } catch (_) {
    return { apiKey: '', model: MODELS[0].id };
  }
}

function saveSettings(s) {
  localStorage.setItem(STORE_KEY, JSON.stringify({ apiKey: s.apiKey || '', model: s.model || MODELS[0].id }));
  client = null;
}

function aiEnabled() {
  return getSettings().apiKey.trim().length > 0;
}

let sdk = null;
let client = null;
let clientKey = '';

async function getClient() {
  const { apiKey } = getSettings();
  if (!apiKey) throw new AiError('nokey', '尚未設定 API 金鑰');
  if (!sdk) {
    try {
      sdk = (await import(SDK_URL)).default;
    } catch (_) {
      throw new AiError('network', '無法載入 Claude SDK（需要網路）');
    }
  }
  if (!client || clientKey !== apiKey) {
    client = new sdk({ apiKey, dangerouslyAllowBrowser: true });
    clientKey = apiKey;
  }
  return client;
}

class AiError extends Error {
  constructor(kind, message) {
    super(message);
    this.kind = kind;
  }
}

/**
 * 問 Claude 一次（串流）。
 * @param {object} o
 * @param {string} o.system   系統提示
 * @param {Array}  o.messages 對話紀錄 [{role, content}]
 * @param {(t:string)=>void} [o.onText] 每收到一段文字就呼叫（打字機效果）
 * @param {number} [o.maxTokens]
 * @returns {Promise<string>} 完整回答
 */
async function askClaude({ system, messages, onText, maxTokens = 2000 }) {
  const c = await getClient();
  const { model } = getSettings();
  try {
    const stream = c.beta.messages.stream({
      model,
      max_tokens: maxTokens,
      system,
      messages,
      output_config: { effort: 'low' },
      // 遇到安全分類器拒答時，伺服器端自動改用備援模型重答。
      betas: ['server-side-fallback-2026-07-01'],
      ...(model === 'claude-haiku-5-5' ? {} : { fallbacks: 'default' })
    });
    if (onText) stream.on('text', onText);
    const msg = await stream.finalMessage();
    if (msg.stop_reason === 'refusal') throw new AiError('refusal', 'AI 拒絕回答這一題');
    return msg.content.filter(b => b.type === 'text').map(b => b.text).join('').trim();
  } catch (err) {
    if (err instanceof AiError) throw err;
    if (sdk && err instanceof sdk.AuthenticationError) throw new AiError('auth', 'API 金鑰無效');
    if (sdk && err instanceof sdk.RateLimitError) throw new AiError('rate', '呼叫太頻繁，稍後再試');
    if (sdk && err instanceof sdk.BadRequestError) throw new AiError('bad', `請求被拒：${err.message}`);
    if (sdk && err instanceof sdk.APIError) throw new AiError('api', `API 錯誤 ${err.status ?? ''}`);
    throw new AiError('network', '連線失敗');
  }
}

/** 在頁面右下角放一個「⚙ AI 設定」按鈕與設定視窗。onChange 在儲存後呼叫。 */
function mountAiSettings(onChange) {
  const style = document.createElement('style');
  style.textContent = `
  .ai-fab{position:fixed;right:16px;bottom:16px;z-index:50;font:700 13px system-ui,"Microsoft JhengHei",sans-serif;
    padding:8px 12px;border-radius:999px;border:1px solid #6b5a80;background:#2b2236;color:#f5eefc;cursor:pointer}
  .ai-fab.on{border-color:#4ade80;color:#bbf7d0}
  .ai-modal{position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:60}
  .ai-modal.hidden{display:none}
  .ai-card{width:min(440px,92vw);background:#1f1a27;color:#f5eefc;border:1px solid #4a3d5c;border-radius:14px;padding:18px;
    font:14px/1.6 system-ui,"Microsoft JhengHei",sans-serif}
  .ai-card h3{margin:0 0 8px;font-size:17px}
  .ai-card label{display:block;margin:10px 0 4px;font-weight:700;font-size:13px}
  .ai-card input,.ai-card select{width:100%;padding:8px;border-radius:8px;border:1px solid #4a3d5c;background:#120e17;color:#fff;font:inherit}
  .ai-card p{margin:6px 0;color:#c9bcd8;font-size:12.5px}
  .ai-row{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}
  .ai-row button{font:700 13px inherit;padding:7px 14px;border-radius:8px;border:1px solid #4a3d5c;background:#2b2236;color:#fff;cursor:pointer}
  .ai-row .pri{background:#7c3aed;border-color:#7c3aed}`;
  document.head.appendChild(style);

  const fab = document.createElement('button');
  fab.className = 'ai-fab';
  const modal = document.createElement('div');
  modal.className = 'ai-modal hidden';
  modal.innerHTML = `
    <div class="ai-card">
      <h3>🤖 AI 設定</h3>
      <p>填入自己的 Anthropic API 金鑰，就能用 Claude 扮演遊戲角色。沒填也能玩，會改用內建的離線版回答。</p>
      <label>API 金鑰</label>
      <input type="password" id="aiKeyInput" placeholder="sk-ant-..." autocomplete="off" />
      <label>模型</label>
      <select id="aiModelSelect">${MODELS.map(m => `<option value="${m.id}">${m.label}</option>`).join('')}</select>
      <p>金鑰只存在這個瀏覽器，不會上傳到別的地方；但請只在自己的電腦上試玩，不要把含金鑰的頁面分享出去。</p>
      <div class="ai-row">
        <button id="aiClearBtn">清除金鑰</button>
        <button id="aiCancelBtn">取消</button>
        <button id="aiSaveBtn" class="pri">儲存</button>
      </div>
    </div>`;
  document.body.append(fab, modal);

  const keyInput = modal.querySelector('#aiKeyInput');
  const modelSel = modal.querySelector('#aiModelSelect');
  const refresh = () => {
    const on = aiEnabled();
    fab.textContent = on ? '🤖 AI：已連線' : '🤖 AI：離線版';
    fab.classList.toggle('on', on);
  };
  fab.addEventListener('click', () => {
    const s = getSettings();
    keyInput.value = s.apiKey;
    modelSel.value = s.model;
    modal.classList.remove('hidden');
  });
  modal.querySelector('#aiCancelBtn').addEventListener('click', () => modal.classList.add('hidden'));
  modal.querySelector('#aiClearBtn').addEventListener('click', () => { keyInput.value = ''; });
  modal.querySelector('#aiSaveBtn').addEventListener('click', () => {
    saveSettings({ apiKey: keyInput.value.trim(), model: modelSel.value });
    modal.classList.add('hidden');
    refresh();
    if (onChange) onChange();
  });
  refresh();
}

/** 帶種子的亂數（mulberry32），讓同一個種子產生同一局。 */
function makeRng(seed) {
  let a = typeof seed === 'number' ? seed >>> 0 : hashString(String(seed));
  const next = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: arr => arr[Math.floor(next() * arr.length)],
    shuffle: arr => {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    }
  };
}

function hashString(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function todaySeed() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

window.ProtoAI = {
  MODELS, getSettings, saveSettings, aiEnabled, askClaude, AiError,
  mountAiSettings, makeRng, hashString, todaySeed, escapeHtml
};
})();
