// 名物帳：帝都那套要在主線打完前集得齊、兩件先給一半、換過關卡的補給舊玩家
// node sim/keepsake-set.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };
const load = (n, extra = {}) => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 't', gems: 100, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()], ...extra } });
const a = load(0);
for (const s of a.ARTIFACT_SETS) console.log(`   ${s.name}：第 ${s.pieces.map(p => p.stageId + 1).join('、')} 關`);
const all = a.ARTIFACT_SETS.flatMap(s => s.pieces);
check(Math.max(...all.map(p => p.stageId)) <= 24, '全部名物第 25 關前就能集齊');
check(new Set(all.map(p => p.stageId)).size === all.length, '一關最多一件');
check(!a.hasArtifactHalf('imperial') && !load(0, { artifacts: ['art_ezochi'] }).hasArtifactHalf('imperial'), '一件還沒有加成');
check(load(0, { artifacts: ['art_ezochi', 'art_shitamachi'] }).hasArtifactHalf('imperial'), '兩件先給第一項加成');
const b = load(26, { artifacts: ['art_ezochi'], bestScores: { 18: 99999, 21: 100, 24: 160000 } });
check(b.save.artifacts.includes('art_shitamachi') && b.save.artifacts.includes('art_ginza'), '早就打過又夠分的關，名物補給');
check(!b.save.artifacts.includes('art_asakusa'), '分數不夠的不補');
process.exit(fail ? 1 : 0);
