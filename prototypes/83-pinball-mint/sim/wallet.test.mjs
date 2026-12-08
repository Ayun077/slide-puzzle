// 手機端記帳測試（假的 Supabase，不連網）：node sim/wallet.test.mjs
// 1. 第一次同步：把手機裡買過的外觀送去搬家，之後以伺服器清單為準
// 2. 改存檔（偷加外觀、御守、限定彈珠、通行證付費線）→ 下一次同步全部被蓋回
// 3. 買外觀走 sp_buy，價格與餘額看伺服器
// 4. 連勝頭銜伺服器沒有資料，保留手機判斷的
// 5. 沒有伺服器的版本維持本機金錠邏輯
// 6. 換金錠（裝置碼、回應掉了補發）、收禮、季節、入場費改付御用金
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const NET = { supabaseUrl: 'https://test.supabase.co', anonKey: 'sb_publishable_test' };
const season = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

function fakeServer() {
  const srv = { calls: [], gold: 0, piggy: 0, owned: ['crest:rai'], claims: [], imported: false, test: true, xch: {}, gifts: [], quarter: 3 };
  const state = (gained, dev) => Object.assign({ gold: srv.gold, piggy: srv.piggy, spend: 0, peak: 0, owned: srv.owned.slice(), season: season(), pass_claims: srv.claims.slice(), test: srv.test, import_ok: !srv.imported, code: 'K7MQ2X', quarter: srv.quarter, xch_today: Object.values(srv.xch).reduce((a, b) => a + b, 0), gifts_today: 0, gained: gained || null },
    dev ? { gem_out: srv.xch[dev] || 0 } : {});
  srv.fetch = async (url, init = {}) => {
    const u = new URL(url);
    const body = init.body ? JSON.parse(init.body) : {};
    srv.calls.push({ path: u.pathname, body });
    const ok = (j, status = 200) => ({ ok: status < 400, status, json: async () => j });
    if (u.pathname === '/auth/v1/signup') return ok({ access_token: 'at', refresh_token: 'rt', expires_in: 3600, user: { id: 'uid-1', is_anonymous: true, identities: [] } });
    const fn = u.pathname.replace('/rest/v1/rpc/', '');
    if (fn === 'sp_sync') { const gifts = srv.gifts.splice(0); gifts.forEach(g => srv.owned.push(g.item)); return ok(state({ gold: 0, piggy: 0, items: [], gifts }, body.p_dev)); }
    if (fn === 'sp_exchange') { if (srv.gold < body.p_n) return ok({ message: 'not enough gold' }, 400); srv.gold -= body.p_n; srv.xch[body.p_dev] = (srv.xch[body.p_dev] || 0) + body.p_n; if (srv.dropNext) { srv.dropNext = false; return ok({ message: 'network' }, 500); } return ok(state({ gems: body.p_n }, body.p_dev)); }
    if (fn === 'sp_pay_fee') { srv.gold -= 30; return ok(state({ fee: 30 })); }
    if (fn === 'sp_import') { if (!srv.imported) { srv.imported = true; (body.p_items || []).filter(k => k === 'trail:ink').forEach(k => srv.owned.push(k)); } return ok(state()); }
    if (fn === 'sp_buy') {
      const price = { 'crest:star': 1500 }[body.p_item];
      if (!price) return ok({ message: 'not for sale' }, 400);
      if (srv.gold < price) return ok({ message: 'not enough gold' }, 400);
      srv.gold -= price; srv.owned.push(body.p_item); return ok(state());
    }
    if (fn === 'sp_test_gold') { srv.gold += 1000; return ok(state()); }
    if (fn === 'sp_test_pass') { srv.owned.push(`pass:${season()}`); return ok(state()); }
    if (fn === 'sp_pass_claim') { srv.claims.push(`${body.p_season}:${body.p_track}:${body.p_tier}`); srv.gold += 200; return ok(state()); }
    return ok({ message: 'not found' }, 404);
  };
  return srv;
}

let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };

// 1～4
{
  const srv = fakeServer();
  const api = loadShowaHeadless(GAME, HTML, {
    save: { gems: 5000, tutorialDone: true, playerName: '測試',
      vsCos: { owned: ['trail:ink', 'title:tamaun'], equip: [{ crest: 'none', trail: 'ink', seal: 'win', title: 'tamaun' }, {}] } },
    net: NET, fetch: srv.fetch
  });
  await api.walletSync();
  const imp = srv.calls.find(c => c.path.endsWith('/sp_import'));
  check(imp && imp.body.p_items.includes('trail:ink') && !imp.body.p_items.includes('title:tamaun'), '第一次同步送出手機裡的外觀搬家（不含連勝頭銜）');
  check(api.vsCosOwned('trail', 'ink') && api.vsCosOwned('crest', 'rai'), '搬家後的外觀與伺服器上的都算擁有');
  check(api.vsCosOwned('title', 'tamaun'), '連勝頭銜保留手機判斷');
  check(api.save.gems === 5000 && api.walletGold() === 0, '金錠留在手機、御用金看伺服器');

  // 2. 改存檔
  const sv = api.save;
  sv.vsCos.owned.push('crest:ryu', 'title:t_bancho');
  sv.vsCharms = { unlocked: ['chest', 'bell'], off: [] };
  sv.unlockedMarbles.push('goyo'); sv.equippedMarble = 'goyo';
  sv.giftParts = ['raiko'];
  sv.wallet.gold = 99999;
  api.passState().paid = true;
  sv.piggy = { n: 3000 };
  await api.walletSync();
  check(!api.vsCosOwned('crest', 'ryu') && !api.vsCosOwned('title', 't_bancho'), '偷加的外觀被蓋回');
  check(api.vsCharmState().unlocked.length === 0, '偷加的御守被蓋回');
  check(!sv.unlockedMarbles.includes('goyo') && sv.equippedMarble === 'brass' && sv.giftParts.length === 0, '偷加的限定彈珠與零件被蓋回，裝備退回基本珠');
  check(api.walletGold() === 0 && api.passState().paid === false && api.piggyState().n === 0, '御用金、通行證付費線、儲錢罐被蓋回');
  check(srv.calls.filter(c => c.path.endsWith('/sp_import')).length === 1, '搬家只送一次');

  // 3. 買東西
  let err = null;
  try { await api.walletRpc('sp_buy', { p_item: 'crest:star' }); } catch (e) { err = e; }
  check(err && !api.vsCosOwned('crest', 'star'), '御用金不夠買不了');
  await api.walletRpc('sp_test_gold');
  await api.walletRpc('sp_test_gold');
  await api.walletRpc('sp_buy', { p_item: 'crest:star' });
  check(api.vsCosOwned('crest', 'star') && api.walletGold() === 500, '買星紋：擁有、餘額 500');

  // 通行證：開通與領獎由伺服器記
  await api.walletRpc('sp_test_pass');
  await api.walletRpc('sp_pass_claim', { p_season: season(), p_track: 'p', p_tier: 0 });
  check(api.passState().paid === true && api.passState().p.includes(0), '通行證付費線開通與領獎紀錄來自伺服器');
}

// 6. 御用金新用途：換金錠、收禮、季節限定、入場費
{
  const srv = fakeServer();
  srv.gold = 2000; srv.imported = true;
  const api = loadShowaHeadless(GAME, HTML, { save: { gems: 100, tutorialDone: true, playerName: '測試', walletImported: true }, net: NET, fetch: srv.fetch });
  await api.walletSync();
  const dev = api.walletDev();
  check(/^[A-Za-z0-9]{8,40}$/.test(dev) && api.walletDev() === dev && srv.calls.some(c => c.path.endsWith('/sp_sync') && c.body.p_dev === dev), '同步帶裝置碼，碼固定不變');
  await api.walletRpc('sp_exchange', { p_n: 300, p_dev: dev });
  check(api.save.gems === 400 && api.walletGold() === 1700, '換 300：金錠 +300、御用金 -300');
  await api.walletSync();
  check(api.save.gems === 400, '再同步不重複加金錠');
  srv.dropNext = true;
  try { await api.walletRpc('sp_exchange', { p_n: 100, p_dev: dev }); } catch (_) {}
  check(api.save.gems === 400, '回應掉了：先不加');
  await api.walletSync();
  check(api.save.gems === 500, '回應掉了：下次同步補上 100');
  // 別的手機（新的存檔、新的裝置碼）不會領到這支手機換的
  const api2 = loadShowaHeadless(GAME, HTML, { save: { gems: 0, tutorialDone: true, walletImported: true }, net: NET, fetch: srv.fetch });
  await api2.walletSync();
  check(api2.save.gems === 0 && api2.walletDev() !== dev, '另一支手機不會重領');

  // 收禮
  srv.gifts.push({ item: 'seal:tenka', from: '阿明' });
  await api.walletSync();
  check(api.vsCosOwned('seal', 'tenka'), '朋友送的落款同步後到手');

  // 季節：伺服器說現在是冬（3）
  check(api.walletQuarter() === 3, '季別以伺服器為準');

  // 入場費：預設用金錠；切成御用金而且夠才用御用金
  api.save.ladder = { id: '00000000-0000-4000-8000-000000000001', rating: 1250, games: 5, wins: 3, auth: true };
  check(api.ladderFeeByKoban(30) === false, '預設入場費付金錠');
  api.save.feeKoban = true;
  check(api.ladderFeeByKoban(30) === true && api.ladderFeeByKoban(999999) === false, '切成御用金：夠才用御用金');
  api.save.gems = 0;
  check(api.ladderCanPayFee() === true, '金錠不夠但御用金夠，也能進排位');
  api.save.feeKoban = false;
  check(api.ladderCanPayFee() === false, '金錠不夠、沒切御用金，擋下');
}

// 6. 御用金新用途：換金錠、收禮、季節限定、入場費
{
  const srv = fakeServer();
  srv.gold = 2000; srv.imported = true;
  const api = loadShowaHeadless(GAME, HTML, { save: { gems: 100, tutorialDone: true, playerName: '測試', walletImported: true }, net: NET, fetch: srv.fetch });
  await api.walletSync();
  const dev = api.walletDev();
  check(/^[A-Za-z0-9]{8,40}$/.test(dev) && api.walletDev() === dev && srv.calls.some(c => c.path.endsWith('/sp_sync') && c.body.p_dev === dev), '同步帶裝置碼，碼固定不變');
  await api.walletRpc('sp_exchange', { p_n: 300, p_dev: dev });
  check(api.save.gems === 400 && api.walletGold() === 1700, '換 300：金錠 +300、御用金 -300');
  await api.walletSync();
  check(api.save.gems === 400, '再同步不重複加金錠');
  srv.dropNext = true;
  try { await api.walletRpc('sp_exchange', { p_n: 100, p_dev: dev }); } catch (_) {}
  check(api.save.gems === 400, '回應掉了：先不加');
  await api.walletSync();
  check(api.save.gems === 500, '回應掉了：下次同步補上 100');
  // 別的手機（新的存檔、新的裝置碼）不會領到這支手機換的
  const api2 = loadShowaHeadless(GAME, HTML, { save: { gems: 0, tutorialDone: true, walletImported: true }, net: NET, fetch: srv.fetch });
  await api2.walletSync();
  check(api2.save.gems === 0 && api2.walletDev() !== dev, '另一支手機不會重領');

  // 收禮
  srv.gifts.push({ item: 'seal:tenka', from: '阿明' });
  await api.walletSync();
  check(api.vsCosOwned('seal', 'tenka'), '朋友送的落款同步後到手');

  // 季節：伺服器說現在是冬（3）
  check(api.walletQuarter() === 3, '季別以伺服器為準');

  // 入場費：預設用金錠；切成御用金而且夠才用御用金
  api.save.ladder = { id: '00000000-0000-4000-8000-000000000001', rating: 1250, games: 5, wins: 3, auth: true };
  check(api.ladderFeeByKoban(30) === false, '預設入場費付金錠');
  api.save.feeKoban = true;
  check(api.ladderFeeByKoban(30) === true && api.ladderFeeByKoban(999999) === false, '切成御用金：夠才用御用金');
  api.save.gems = 0;
  check(api.ladderCanPayFee() === true, '金錠不夠但御用金夠，也能進排位');
  api.save.feeKoban = false;
  check(api.ladderCanPayFee() === false, '金錠不夠、沒切御用金，擋下');
}

// 5. 沒有伺服器
{
  const api = loadShowaHeadless(GAME, HTML, { save: { gems: 3000, tutorialDone: true, vsCos: { owned: ['crest:ryu'], equip: [] } } });
  await api.walletSync();
  check(api.walletGold() === 3000 && api.vsCosOwned('crest', 'ryu'), '沒有伺服器：照舊用金錠與本機擁有清單');
}

console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
process.exit(fail ? 1 : 0);
