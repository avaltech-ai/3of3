// 故事屋播放列表（2026-12-25 使用者：可以多選加入播放列表，一次播放）：
// 華語、英文短故事、伊索寓言可混選；依加入的順序播，一則播完自動接下一則；播不出來的自動跳過；列表存在這台裝置（localStorage），重新整理後仍在。
// 執行：node tests/storyqueue.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); return i < 0 ? '' : html.slice(i, html.indexOf('\n    }\n', i) + 6); }
function constBlock(name) { const i = html.indexOf('    const ' + name + ' = '); return html.slice(i, html.indexOf('];\n', i) + 3); }
const names = ['storySrc', 'storyFind', 'storyName', 'storyToggle', 'storyAddAll', 'storyPlayAt', 'storyStart', 'storyStep', 'storyClear', 'storyEnded', 'storyFailed', 'storySave', 'storyLoad'];
if (names.some(n => !fn(n))) { console.log('  ✗ FAIL: 找不到 ' + names.filter(n => !fn(n)).join('、')); process.exit(1); }
const mem = (o = {}) => ({ o, getItem: k => k in o ? o[k] : null, setItem: (k, v) => { o[k] = String(v); }, removeItem: k => { delete o[k]; } });
const make = (store = mem()) => { const log = [], toasts = [];
  const api = new Function('state', 'playStory', 'storySync', 'showToast', 't', 'gameAward', 'localStorage', 'STORY_QUEUE_KEY', 'STORY_ZH', 'STORY_AESOP', 'STORY_READ',
    'const storyQ = { list: [], pos: -1, cur: "", on: false };\n' + names.map(fn).join('\n') + '\nreturn { storyQ, ' + names.join(',') + ' };')(
    { lang: 'zh-TW' }, (k, i, q) => log.push(k + i + (q ? 'q' : '')), () => {}, m => toasts.push(m), k => k, () => null, store, 'q',
    new Function(constBlock('STORY_ZH') + 'return STORY_ZH;')(), new Function(constBlock('STORY_AESOP') + 'return STORY_AESOP;')(), [{ id: 'pigs', zh: '三隻小豬', en: 'P' }, { id: 'race', zh: '龜兔賽跑', en: 'R' }]);
  return Object.assign(api, { log, toasts }); };

console.log('A. 多選');
{
  const a = make();
  a.storyToggle('zh:0156'); a.storyToggle('es:0008'); a.storyToggle('en:32');
  ok(a.storyQ.list.join() === 'zh:0156,es:0008,en:32', '三類可混選，順序＝加入的順序');
  a.storyToggle('es:0008'); ok(a.storyQ.list.join() === 'zh:0156,en:32', '再按一次：移除');
  a.storyToggle('zh:9999'); a.storyToggle('壞的'); ok(a.storyQ.list.length === 2, '不存在的故事不會加入');
  a.storyAddAll('zh'); ok(a.storyQ.list.length === 14 && a.storyQ.list.filter(k => k === 'zh:0156').length === 1, '全部加入：補上其餘的，不重複');
  a.storyClear(); ok(a.storyQ.list.length === 0 && !a.storyQ.on, '清空');
}

console.log('B. 依序播放');
{
  const a = make(); ['zh:0156', 'es:0008', 'en:32'].forEach(k => a.storyToggle(k));
  a.storyStart(); ok(a.log.join() === 'zh2q' && a.storyQ.on && a.storyQ.pos === 0, '從第一則開始');
  a.storyEnded(); a.storyEnded(); ok(a.log.join() === 'zh2q,es0q,en1q', '播完自動接下一則');
  a.storyEnded(); ok(!a.storyQ.on && a.log.length === 3 && a.toasts.indexOf('story.queueDone') >= 0 && a.storyQ.list.length === 3, '最後一則播完：停止並提示，列表保留');
  a.storyStart(); a.storyStep(1); a.storyStep(-1); a.storyStep(-1); ok(a.storyQ.pos === 0, '上一則、下一則；到頭不繞回');
}

{
  const a = make(); a.storyToggle('read:pigs'); a.storyToggle('zh:0008'); a.storyStart(); a.storyFailed(); a.storyEnded();
  ok(a.log.join() === 'read0q,zh0q', '朗讀童話可和音檔混選；朗讀時音檔出錯不會跳過');
}

console.log('C. 播放中更動列表');
{
  const a = make(); ['zh:0008', 'zh:0087', 'zh:0156', 'zh:0302'].forEach(k => a.storyToggle(k));
  a.storyStart(); a.storyStep(1); a.storyToggle('zh:0008'); a.storyEnded();
  ok(a.storyQ.list[a.storyQ.pos] === 'zh:0156', '移除前面的：下一則仍正確，不會跳過');
  a.storyToggle('zh:0156'); a.storyEnded(); ok(a.storyQ.list[a.storyQ.pos] === 'zh:0302', '移除正在播的：播完接它後面那則');
  a.storyToggle('es:0008'); a.storyEnded(); ok(a.storyQ.cur === 'es:0008', '播放中新加的會接著播');
}

console.log('D. 例外');
{
  const a = make(); a.storyStart(); ok(!a.storyQ.on && a.log.length === 0, '空的列表：不動作');
  a.storyToggle('zh:0008'); a.storyToggle('zh:0087'); a.storyStart(); a.storyFailed();
  ok(a.log.join() === 'zh0q,zh1q' && a.toasts.indexOf('story.skipped') >= 0, '播不出來：提示並跳到下一則');
  const b = make(); b.storyToggle('zh:0008'); b.storyEnded(); b.storyFailed(); ok(b.log.length === 0, '沒有在播列表時，單獨播完一則不會自動接列表');
  const p = fn('playStory');
  ok(/if \(!fromQueue\) \{ storyQ\.on = false; storyQ\.cur = ''; \}/.test(p), '按單則「播放」：離開列表播放');
  ok(/if \(!fromQueue\) \{ try \{ box\.scrollIntoView/.test(p), '自動接下一則時不捲動畫面');
}

console.log('F. 記住播放列表（只存在這台裝置）');
{
  const st = mem(), a = make(st);
  a.storyToggle('zh:0156'); a.storyToggle('en:32'); a.storyToggle('es:0008'); a.storyToggle('en:32');
  const b = make(st); b.storyLoad();
  ok(b.storyQ.list.join() === 'zh:0156,es:0008', '重新整理後：故事與順序都還在（含移除後的結果）');
  ok(!b.storyQ.on && b.storyQ.pos === -1 && b.log.length === 0, '只還原列表，不會自己開始播');
  b.storyAddAll('zh'); const c = make(st); c.storyLoad(); ok(c.storyQ.list.length === 14, '「全部加入」也會記住');
  c.storyClear(); const d = make(st); d.storyLoad(); ok(d.storyQ.list.length === 0 && !('q' in st.o), '「清空」後不留資料');
  const bad = v => { const x = make(mem({ q: v })); x.storyLoad(); return x.storyQ.list.join(); };
  ok(bad('壞掉{') === '' && bad('{"a":1}') === '' && bad('null') === '', '資料壞掉：當作空的列表，不出錯');
  ok(bad('["zh:0008","zh:9999","zh:0008",5,"en:32"]') === 'zh:0008,en:32', '已下架的故事、重複的項目會略過');
  const no = make({ getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); }, removeItem() { throw new Error('x'); } });
  no.storyLoad(); no.storyToggle('zh:0008'); ok(no.storyQ.list.length === 1, '瀏覽器不給存（例如私密瀏覽）：照常使用，只是不記住');
  ok(/try \{ storyLoad\(\); \} catch \(e\) \{\}/.test(html) && !/callBackend|fetch\(/.test(fn('storySave')), '開啟網站時還原；不上傳');
}

console.log('E. 畫面');
{
  ok(/storyAudio'\)\.addEventListener\('ended', storyEnded\)/.test(html) && /storyAudio'\)\.addEventListener\('error', storyFailed\)/.test(html), '接上播完與播放失敗事件');
  ok(/gameAward\('story', ''\)/.test(fn('storyEnded')), '聽完仍可拿故事章');
  const a = html.slice(html.indexOf('    function storyPlayBtn('), html.indexOf('\n', html.indexOf('    function storyPlayBtn(')));
  ok(/data-story-add="/.test(a) && /aria-pressed="false"/.test(a) && /storyToggle\(/.test(a), '每則旁邊有「加入」按鈕（aria-pressed）');
  const m = html.slice(html.indexOf('<div id="storyModal"'), html.indexOf('<div id="storyBody"'));
  ok(/<section id="storyQueue" class="hidden/.test(m) && /onclick="storyStart\(\)"/.test(m) && /onclick="storyClear\(\)"/.test(m) && /id="storyQueueList"/.test(m), '播放列表區：依序播放、清空、清單');
  ok(/onclick="storyStep\(-1\)"/.test(m) && /onclick="storyStep\(1\)"/.test(m), '上一則、下一則');
  const s = fn('storySync');
  ok(/textContent/.test(s) && !/innerHTML = [^'\n]*\+/.test(s) && !/renderStoryHouse/.test(s), '更新列表時不重畫故事卡片（鍵盤位置不會跑掉）');
  ok(/aria-current/.test(s), '正在播的那則有標示');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
