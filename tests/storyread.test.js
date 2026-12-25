// 經典童話 10 則（2026-12-25 使用者：再寫 8 則，做 10 則）：本站改寫的文字，由裝置內建中文語音逐句朗讀，可加入播放列表。
// 執行：node tests/storyread.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); return i < 0 ? '' : html.slice(i, html.indexOf('\n    }\n', i) + 6); }
const ci = html.indexOf('    const STORY_READ = ');
if (ci < 0 || !fn('storyReadSay')) { console.log('  ✗ FAIL: 找不到 STORY_READ 或 storyReadSay'); process.exit(1); }
const R = new Function(html.slice(ci, html.indexOf('\n    ];\n', ci) + 7) + 'return STORY_READ;')();

console.log('A. 故事文字適合幼兒');
ok(R.length === 10 && new Set(R.map(x => x.id)).size === 10, '10 則，編號不重複');
ok(R.every(x => x.zh && x.en && x.src && x.icon && Array.isArray(x.lines) && x.lines.length >= 12), '都有中英文名稱、出處、圖示與內文');
ok(R.every(x => x.lines.every(l => l.length <= 45)), '每句 45 字以內（逐句朗讀，標亮目前這句）');
ok(R.every(x => { const n = x.lines.join('').length; return n >= 280 && n <= 450; }), '每則 280～450 字（約 1 分半到 2 分鐘）');
const all = R.map(x => x.lines.join('')).join('');
ok(!/死|殺|血|吃掉了|咬死|燙死|笨|醜八怪/.test(all), '沒有嚇人或罵人的字眼');
ok(!/\p{Extended_Pictographic}/u.test(all) && !/[们这个来说为么还猪龟过]/.test(all.replace(/個|來|說|為|麼|還|豬|龜|過/g, '')), '繁體字、沒有 Emoji');
ok(R.every(x => x.lines.every(l => (l.match(/「/g) || []).length === (l.match(/」/g) || []).length)), '引號成對');

console.log('B. 逐句朗讀');
const make = (over = {}) => { const spoken = [], log = [];
  const synth = { speaking: false, speak(u) { spoken.push(u); this.speaking = true; }, cancel() { log.push('cancel'); this.speaking = false; const u = spoken[spoken.length - 1]; if (u && u.onerror) u.onerror({ error: 'canceled' }); }, getVoices: () => [] };
  const window = { speechSynthesis: synth, SpeechSynthesisUtterance: function (t) { this.text = t; } };
  const names = ['storyReadLines', 'storyReadGo', 'storyReadSay', 'storyReadStop', 'storyReadToggle', 'storyReadOpen'];
  const api = new Function('window', 'speechSupported', 'speechClean', 'speechPickVoice', 'storyReadSync', 'storyEnded',
    'const storyRead = { item: null, line: 0, on: false, run: 0, u: null };\n' + names.map(fn).join('\n') + '\nreturn { storyRead, ' + names.join(',') + ' };')(
    window, () => over.supported !== false, x => x, () => null, () => {}, () => log.push('ended'));
  return Object.assign(api, { spoken, log, end: () => { const u = spoken[spoken.length - 1]; synth.speaking = false; u.onend(); } }); };
const it = { zh: '題目', lines: ['一。', '二。', '三。'] };
{
  const a = make(); a.storyReadOpen(it);
  ok(a.spoken[0].text === '題目' && a.spoken[0].lang === 'zh-TW' && a.spoken[0].rate <= 0.9, '先唸題目；台灣中文、放慢');
  a.end(); a.end(); ok(a.spoken[2].text === '二。' && a.storyRead.line === 2, '一句唸完接下一句');
  a.storyReadToggle(); ok(!a.storyRead.on && a.spoken.length === 3, '暫停：停在這句，不會跳到下一句');
  a.storyReadToggle(); ok(a.storyRead.on && a.spoken[3].text === '二。', '繼續：從同一句開始');
  a.end(); a.end(); ok(!a.storyRead.on && a.log.filter(x => x === 'ended').length === 1, '全部唸完：通知一次（發故事章、接播放列表）');
  a.storyReadToggle(); ok(a.spoken[a.spoken.length - 1].text === '題目', '唸完再按：從頭開始');
}
{
  const a = make(); a.storyReadOpen(it); const old = a.spoken[0]; a.storyReadOpen({ zh: '另一則', lines: ['甲。'] }); const n = a.spoken.length; old.onend();
  ok(a.spoken.length === n && a.storyRead.item.zh === '另一則', '換故事後，前一則的結束事件不會干擾');
  const b = make({ supported: false }); b.storyReadOpen(it); ok(!b.storyRead.on && b.spoken.length === 0 && b.storyRead.item === it, '不支援朗讀的瀏覽器：只顯示文字，不出錯');
}

console.log('C. 選聲音');
{
  const pick = new Function(fn('speechPickVoice') + '\nreturn speechPickVoice;')(), v = (lang, name) => ({ lang, name });
  ok(pick([v('zh-TW', 'Eddy (中文（台灣）)'), v('zh_TW', '美佳')], 'zh-TW').name === '美佳' && pick([v('zh-TW', 'Eddy'), v('zh-TW', 'Meijia')], 'zh-TW').name === 'Meijia' && pick([v('zh-TW', 'Google 國語（臺灣）'), v('zh-TW', '美佳')], 'zh-TW').name === '美佳', '優先用「美佳」');
  ok(pick([v('zh-TW', 'Grandma (中文（台灣）)'), v('zh-TW', 'Google 國語（臺灣）')], 'zh-TW').name === 'Google 國語（臺灣）', '沒有美佳：避開機械感重的聲音');
  ok(pick([v('zh-TW', 'Rocko')], 'zh-TW').name === 'Rocko', '只有那種聲音時仍可用');
}

console.log('D. 接上故事屋');
{
  const p = fn('playStory');
  ok(/if \(kind === 'read'\)/.test(p) && /storyReadOpen\(item\)/.test(p) && /storyReadStop\(\)/.test(p) && /audio\.pause\(\)/.test(p), '朗讀與音檔不會同時出聲');
  ok(/storyReadStop\(\)/.test(fn('closeStoryHouse')) && /storyReadStop\(\)/.test(fn('speakText')), '關閉故事屋、按其他「唸給我聽」時停止');
  ok(/storyQ\.cur\.indexOf\('read:'\) === 0\) return;/.test(fn('storyFailed')), '朗讀中，音檔的錯誤事件不會讓列表跳過');
  ok(/visibilitychange/.test(html) && /storyRead\.on && !window\.speechSynthesis\.speaking/.test(html), '從背景回來時，若被系統停掉就接著唸');
  ok(/'read'/.test(fn('storySrc')) && /t\('story\.readTitle'\)/.test(fn('renderStoryHouse')), '列在「童話」類別，可加入播放列表');
  const s = fn('storyReadSync'); ok(/textContent/.test(s) && !/innerHTML/.test(s) && /aria-current/.test(s), '文字以純文字顯示，標示目前這句');
  ok(/id="storyReadText"[^>]* lang="zh-TW"/.test(html), '故事文字標成中文');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
