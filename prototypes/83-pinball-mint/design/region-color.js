// 關卡相關畫面跟地區換色：A 點綴（按鈕、重點數字、印章、標籤），B 滿版（再加整片背景和過關圖）
// 每區兩色：m 深的主色（配紙色字，也當紙上的字）、a 亮的配色（配墨色字）；從那一區的版畫風景挑，相鄰兩區不撞色
window.RG = {
  C: [['九州', '#3d55c2', '#ff7d6a'], ['四國', '#1c6375', '#ff9a5c'], ['瀨戶', '#3c6b35', '#f6c25e'], ['京阪', '#8a3a5c', '#f58fa0'], ['箱根', '#a13d1f', '#f6a04d'],
    ['北海道', '#2f4a78', '#a9b8ea'], ['下町', '#4b3a6b', '#f2803c'], ['淺草', '#a5332a', '#f6c453'], ['銀座', '#14524e', '#6fc3a0'], ['帝都', '#6b4a14', '#dd9a3c']],
  card: '',
  set(level, ch) {
    const h = document.documentElement, [, m, a] = this.C[ch];
    h.dataset.rg = level; h.style.setProperty('--m', m); h.style.setProperty('--a', a);
    this.card = level === 'B' ? m : '';
  }
};
{
  const ON = 'html:is([data-rg="A"], [data-rg="B"]):not(#_):not(#_)', B = 'html[data-rg="B"]:not(#_):not(#_)';
  const css = document.createElement('style');
  css.textContent = `
/* 新地區的車票 */
${ON} .fare-route b.to, ${ON} .fare-rule .ui-ico { color: var(--m); }
${ON} .fare-stamp { background: var(--m); }
${ON} #unlockGoBtn, ${ON} #modalNextBtn { background: var(--a); color: #29211f; }
${B} #unlockModal, ${B} #endModal { background: var(--m); }
${B} #endModal .show-tray { background: var(--m); }
/* 選關 */
${ON} .stages-layout .stage-tix .stage-no { background: var(--m); color: #eae3d0; }
${ON} .stage-tix .stage-go { border-left-color: var(--m); }
${ON} .stage-tix .stage-go b, ${ON} .stage-chips .boss { color: var(--m); }
${ON} .stage-tix .tix-pic em { background: var(--m); }
${ON} .stage-tix:not(.locked) .stage-go { background: var(--a); }
${ON} .stage-tix:not(.locked) .stage-go :is(b, small) { color: #29211f; }
${B} .hub-content.stages-layout { background: var(--m); }
/* 帳單 */
${ON} .region-arrival-stamp .arrival-badge { background: var(--m); color: #eae3d0; }
${ON} .region-arrival-stamp.bill::before { background: linear-gradient(var(--m) 0 5px, transparent 5px), #fffaf0; }
${ON} .region-arrival-stamp.bill strong { color: var(--m); }
${B} .region-arrival-stamp.bill::before { background: var(--m); }
${B} .region-arrival-stamp.bill .arrival-badge { background: var(--a); color: #29211f; }
${B} .region-arrival-stamp.bill :is(strong, small) { color: #eae3d0; }
/* 過關 */
${ON} #endModal:not(.lose) :is(.end-cash, .end-debt.paid em) { color: var(--m); }
${ON} #endModal:not(.lose) .end-stamp { background: var(--m); box-shadow: 0 0 0 3px var(--m), 0 5px 10px rgba(0, 0, 0, .35); }
`;
  document.head.append(css);
}
