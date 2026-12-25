// 遊戲化第二階段「圖章冊」（2026-12-25 使用者：每日登入可以隨機蒐集到圖章，每月會有不定期的節日或特殊活動章；先單純收集，之後再加獎勵）：
// ① 每天第一次打開網站，「今日圖章」點一下拆開，從 24 款圖章隨機拿一個（不跟上一次一樣）；
// ② 節日章：在既有節慶期間（節日前 3 天～當天，見 tests/festival.test.js）打開就能拿，每個節日每年一次；
// ③ 特殊活動章：後台活動勾「發特殊章」，活動期間打開就能拿，每個活動一次；
// ④ 圖章冊視窗：今天拿到的、本月進度（目標 20 枚）、特別圖章、以前各月數量。
// 收集紀錄只存在這台裝置（localStorage nobel_a_stamps），不上傳。後端：Events 工作表新增 stamp 欄（Y＝發特殊章）。
// 執行：node tests/stampbook.test.js（已納入 tests/ci.sh）
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'Code.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); if (i < 0) throw new Error('找不到 ' + name); return html.slice(i, html.indexOf('\n    }\n', i) + 6); }
function constLine(name) { const m = html.match(new RegExp('    const ' + name + ' = [^\\n]*\\n')); if (!m) throw new Error('找不到 const ' + name); return m[0]; }
function poolSrc() { const i = html.indexOf('    const STAMP_POOL = ['); return html.slice(i, html.indexOf('];', i) + 3) + '\n'; }
const PRE = () => constLine('STAMP_KEY') + constLine('STAMP_MAX') + constLine('STAMP_MONTH_GOAL') + poolSrc();
function load(names) { return new Function(PRE() + names.map(fn).join('\n') + '\nreturn {' + names.join(',') + '};')(); }
const memStore = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, _m: m }; };

// ---------- 後端 ----------
function mkSheet(rows) {
  const sh = { rows: rows.map(r => r.slice()) };
  const width = () => sh.rows.reduce((m, r) => Math.max(m, r.length), 0);
  const cell = (r, c) => ((sh.rows[r - 1] || [])[c - 1] === undefined ? '' : sh.rows[r - 1][c - 1]);
  sh.getLastRow = () => sh.rows.length;
  sh.getLastColumn = () => width();
  sh.getDataRange = () => ({ getValues: () => sh.rows.map(r => { const c = r.slice(); while (c.length < width()) c.push(''); return c; }) });
  sh.getRange = (r, c, nr, nc) => {
    const R = nr || 1, C = nc || 1;
    const self = {
      getValues: () => { const out = []; for (let i = 0; i < R; i++) { const row = []; for (let j = 0; j < C; j++) row.push(cell(r + i, c + j)); out.push(row); } return out; },
      setValue(v) { return self.setValues([[v]]); },
      setValues(vals) { for (let i = 0; i < vals.length; i++) { while (sh.rows.length < r + i) sh.rows.push([]); const row = sh.rows[r - 1 + i]; for (let j = 0; j < vals[i].length; j++) { while (row.length < c + j) row.push(''); row[c - 1 + j] = vals[i][j]; } } return self; },
      setNumberFormat() { return self; }, setFontWeight() { return self; }, setBackground() { return self; }
    };
    return self;
  };
  sh.appendRow = row => { sh.rows.push(row.slice()); };
  sh.deleteRow = r => { sh.rows.splice(r - 1, 1); };
  sh.insertColumnAfter = () => {};
  return sh;
}
const TOK = 'tok';
function env(sheets) {
  const book = {}; Object.keys(sheets || {}).forEach(k => { book[k] = mkSheet(sheets[k]); });
  const ctx = {
    console: { log() {}, warn() {}, error() {} },
    CacheService: { getScriptCache: () => ({ get: () => null, put() {}, remove() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => null, setProperty() {} }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    Utilities: { formatDate: () => '20261225120000' },
    DriveApp: {}, HtmlService: {}, UrlFetchApp: {}, Session: {}, ScriptApp: {},
    ContentService: { MimeType: { JSON: 'JSON' }, createTextOutput: t => ({ text: t }) },
    SpreadsheetApp: { getUi: () => { throw new Error('no UI'); } }
  };
  vm.createContext(ctx); vm.runInContext(src, ctx);
  const ss = { getSheetByName: n => book[n] || null, insertSheet: n => { book[n] = mkSheet([]); return book[n]; } };
  ctx.getSpreadsheet_ = () => ss; ctx.checkPassword = p => p === TOK; ctx.clearAppDataCache_ = () => {};
  return { ctx, book };
}
const EHDR = ['id', 'date', 'endDate', 'title', 'target', 'categoryMajor', 'categoryMinor', 'calendarPrompt', 'timeLocation', 'description', 'theme'];
const ev = (o) => Object.assign({ id: 'EV-1', date: '2026-12-24', endDate: '2026-12-25', title: '聖誕派對', target: '全園', categoryMajor: '全園活動', categoryMinor: '', calendarPrompt: '', timeLocation: '', description: '', theme: '' }, o);
const col = (sh, name) => sh.rows[0].indexOf(name);

console.log('A. 後端 eventStamp_：哪些值算「發特殊章」');
{
  const { ctx } = env({});
  const f = ctx.eventStamp_;
  ok(typeof f === 'function', '有 eventStamp_');
  ok(f(true) && f('Y') && f('y') && f('是') && f('TRUE') && f(1) && f('✓'), 'true／Y／是／TRUE／1／✓ 都算（老師在試算表手填也可以）');
  ok(!f('') && !f(null) && !f(undefined) && !f('N') && !f(false) && !f('否'), '空白、N、false、否 不算');
}

console.log('B. 後端 saveEvent 的 stamp 欄');
{
  const { ctx, book } = env({ Events: [EHDR.slice(), ['EV-1', '2026-12-24', '2026-12-25', '聖誕派對', '全園', '全園活動', '', '', '', '', '']] });
  let r = ctx.saveEvent(ev({ stamp: true }), TOK);
  const sh = book.Events;
  ok(r && r.success && col(sh, 'stamp') > -1, '前端送了 stamp：工作表沒有這欄就新增 stamp 欄');
  ok(sh.rows[1][col(sh, 'stamp')] === 'Y', '勾選 → 寫入 Y');
  r = ctx.saveEvent(ev({ title: '聖誕派對（改）' }), TOK);
  ok(sh.rows[1][col(sh, 'stamp')] === 'Y' && sh.rows[1][col(sh, 'title')] === '聖誕派對（改）', '舊版前端沒帶 stamp：保留原本的 Y（不會被清掉）');
  ctx.saveEvent(ev({ stamp: false }), TOK);
  ok(sh.rows[1][col(sh, 'stamp')] === '', '取消勾選 → 清空');
  ctx.saveEvent(ev({ id: 'EV-2', title: '新活動', stamp: true }), TOK);
  ok(sh.rows.length === 3 && sh.rows[2][col(sh, 'stamp')] === 'Y', '新增活動也寫入 Y');
  const { ctx: c2, book: b2 } = env({ Events: [EHDR.slice(), ['EV-1', '2026-12-24', '', 'x', '全園', '全園活動', '', '', '', '', '']] });
  c2.saveEvent(ev({ title: '沒帶章' }), TOK);
  ok(col(b2.Events, 'stamp') === -1, '前端沒送 stamp 時不新增欄位（舊版前端不影響試算表）');
}

console.log('C. 後端 getAppData：stamp 整理成 true，沒有就不放（資料不變大）');
ok(/events\.forEach\(function\(e\) \{ if \(eventStamp_\(e\.stamp\)\) e\.stamp = true; else delete e\.stamp; \}\);/.test(src), 'getAppData 對每個活動整理 stamp');

// ---------- 前端：規則 ----------
console.log('D. 圖章種類與存放');
{
  ok(/const STAMP_KEY = 'nobel_a_stamps';/.test(html) && /const STAMP_MONTH_GOAL = 20;/.test(html) && /const STAMP_MAX = 1000;/.test(html), '存放鍵值、每月目標 20 枚、最多記 1000 枚');
  const pool = new Function(poolSrc() + 'return STAMP_POOL;')();
  ok(pool.length === 24, '24 款每日圖章（實際 ' + pool.length + '）');
  ok(pool.every(p => p.length === 3 && p[1] && p[2]) && new Set(pool.map(p => p[0])).size === 24, '每款有圖示名稱、中文名、英文名，不重複');
  const svgMap = JSON.parse(html.match(/const STICKER_SVG = (\{.*?\});\n/)[1]);
  const missing = pool.filter(p => !Object.prototype.hasOwnProperty.call(svgMap, p[0])).map(p => p[0]);
  ok(missing.length === 0, '每款都是現有的手繪圖示（缺：' + missing.join(',') + '）');
  const { stampsRead, stampsWrite } = load(['stampsRead', 'stampsWrite']);
  const st = memStore();
  ok(JSON.stringify(stampsRead(st)) === '{"items":[]}', '一開始：空的圖章冊');
  st.setItem('nobel_a_stamps', '{壞掉'); ok(stampsRead(st).items.length === 0, '資料壞掉：當作空的，不報錯');
  st.setItem('nobel_a_stamps', '{"items":"x"}'); ok(stampsRead(st).items.length === 0, 'items 不是陣列：當作空的');
  st.setItem('nobel_a_stamps', '{"items":[{"id":"d:2026-12-01","kind":"daily","date":"2026-12-01","icon":"star"},{"bad":1},null]}');
  ok(stampsRead(st).items.length === 1, '格式不對的項目略過');
  stampsWrite(st, { items: [{ id: 'd:2026-12-02', kind: 'daily', date: '2026-12-02', icon: 'heart' }] });
  ok(JSON.parse(st._m.nobel_a_stamps).items[0].icon === 'heart', '寫入');
  const bad = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  ok(stampsRead(bad).items.length === 0 && (stampsWrite(bad, { items: [] }), true), '瀏覽器不給存：不報錯');
}

console.log('E. 今天可以拿哪些章 stampAvailable');
{
  const { stampAvailable, eventStampOn } = load(['eventStampOn', 'stampAvailable']);
  ok(eventStampOn({ stamp: true }) && eventStampOn({ stamp: 'Y' }) && !eventStampOn({}) && !eventStampOn(null) && !eventStampOn({ stamp: '' }), 'eventStampOn：true／Y 算');
  const evs = [{ id: 'EV-9', title: '聖誕派對', stamp: true }, { id: 'EV-8', title: '一般活動' }, { title: '沒編號的特殊活動', stamp: 'Y' }];
  let a = stampAvailable('2026-12-25', evs, { items: [] }, { key: 'xmas' });
  ok(a.map(x => x.id).join() === 'd:2026-12-25,f:xmas:2026,e:EV-9,e:沒編號的特殊活動', '每日＋節日＋有勾的活動（實際 ' + a.map(x => x.id).join() + '）');
  ok(a[1].kind === 'fest' && a[1].key === 'xmas' && a[2].kind === 'event' && a[2].title === '聖誕派對', '節日章記下節日、活動章記下活動名稱');
  a = stampAvailable('2026-12-25', evs, { items: [{ id: 'd:2026-12-25' }, { id: 'f:xmas:2026' }, { id: 'e:EV-9' }] }, { key: 'xmas' });
  ok(a.map(x => x.id).join() === 'e:沒編號的特殊活動', '拿過的不再出現（每天一次、每個節日每年一次、每個活動一次）');
  a = stampAvailable('2027-12-25', [], { items: [{ id: 'f:xmas:2026' }] }, { key: 'xmas' });
  ok(a.map(x => x.id).join() === 'd:2027-12-25,f:xmas:2027', '明年的聖誕節可以再拿');
  ok(stampAvailable('2026-12-26', null, { items: [] }, null).map(x => x.id).join() === 'd:2026-12-26', '沒有節日、沒有活動：只有每日圖章');
}

console.log('F. 拆開圖章 stampClaim、隨機挑選 stampPickDaily');
{
  const { stampClaim, stampPickDaily, stampAvailable, eventStampOn } = load(['eventStampOn', 'stampAvailable', 'stampPickDaily', 'stampClaim']);
  const pool = new Function(poolSrc() + 'return STAMP_POOL;')();
  ok(stampPickDaily({ items: [] }, () => 0) === pool[0][0] && stampPickDaily({ items: [] }, () => 0.999) === pool[23][0], '依亂數從 24 款中挑');
  const last = { items: [{ id: 'd:2026-12-24', kind: 'daily', date: '2026-12-24', icon: pool[0][0] }] };
  ok(stampPickDaily(last, () => 0) !== pool[0][0], '不會跟上一次拿到的每日圖章一樣');
  const data = { items: [] };
  const avail = stampAvailable('2026-12-25', [{ id: 'EV-9', title: '聖誕派對', stamp: true }], data, { key: 'xmas' });
  const r = stampClaim(data, avail, '2026-12-25', () => 0.5);
  ok(r.got.length === 3 && r.data.items.length === 3 && data.items.length === 0, '一次拆開今天全部的章；不改動原本的資料');
  ok(r.got[0].kind === 'daily' && r.got[0].icon === pool[12][0] && r.got[0].date === '2026-12-25', '每日圖章：記下圖示與日期');
  ok(r.got[1].kind === 'fest' && r.got[1].icon === 'xmas' && r.got[1].title === 'xmas', '節日章：圖示＝節日');
  ok(r.got[2].kind === 'event' && r.got[2].icon === 'star' && r.got[2].title === '聖誕派對', '活動章：金色星星＋活動名稱');
  const again = stampClaim(r.data, stampAvailable('2026-12-25', [{ id: 'EV-9', title: '聖誕派對', stamp: true }], r.data, { key: 'xmas' }), '2026-12-25', () => 0.5);
  ok(again.got.length === 0 && again.data.items.length === 3, '同一天再按：沒有新的章');
  const big = { items: [] }; for (let i = 0; i < 1000; i++) big.items.push({ id: 'd:x' + i, kind: 'daily', date: '2020-01-01', icon: 'star' });
  const r2 = stampClaim(big, [{ id: 'd:2026-12-25', kind: 'daily' }], '2026-12-25', () => 0);
  ok(r2.data.items.length === 1000 && r2.data.items[0].id === 'd:x1' && r2.data.items[999].id === 'd:2026-12-25', '最多 1000 枚，丟掉最舊的');
}

console.log('G. 本月進度與各月統計');
{
  const { stampMonthItems, stampMonthSummary } = load(['stampMonthItems', 'stampMonthSummary']);
  const d = { items: [
    { id: 'd:2026-11-03', kind: 'daily', date: '2026-11-03', icon: 'star' },
    { id: 'd:2026-12-01', kind: 'daily', date: '2026-12-01', icon: 'heart' },
    { id: 'f:xmas:2026', kind: 'fest', date: '2026-12-24', icon: 'xmas', title: 'xmas' },
    { id: 'd:2026-12-24', kind: 'daily', date: '2026-12-24', icon: 'apple' },
    { id: 'd:2026-10-05', kind: 'daily', date: '2026-10-05', icon: 'star' }
  ] };
  ok(stampMonthItems(d, '2026-12').length === 3, '本月：每日章與特別章都算（3 枚）');
  ok(JSON.stringify(stampMonthSummary(d, '2026-12')) === '[{"ym":"2026-11","n":1},{"ym":"2026-10","n":1}]', '以前各月：新到舊，不含本月');
}

// ---------- 前端：畫面 ----------
console.log('H. 森林首頁上的圖章列');
{
  const fh = html.indexOf('<div id="forestHome"'); const seg = html.slice(fh, html.indexOf('<!-- /forestHome -->', fh));
  ok(/<div id="stampRow"/.test(seg), '圖章列在森林首頁裡（簡潔模式會一起收起）');
  ok(/<button type="button" id="stampTodayBtn" onclick="stampClaimToday\(\)"/.test(seg), '「今日圖章」按鈕');
  ok(/<button type="button" id="stampBookBtn" onclick="openStampBook\(\)"/.test(seg) && /id="stampBookCount"/.test(seg) && /id="stampBookBar"/.test(seg), '「我的圖章冊」按鈕：數量與進度條');
  ok(/role="progressbar"[^>]*aria-valuemin="0"[^>]*aria-valuemax="20"/.test(seg), '進度條有 progressbar 語意（目標 20）');
  const r = fn('renderForestHome');
  ok(/renderStampRow\(\)/.test(r), '畫森林首頁時一起更新圖章列');
  const rs = fn('renderStampRow');
  ok(/stampAvailable\(today, getEventsForDate\(today\), data, festivalOn\(today\)\)/.test(rs), '用今天的活動與節慶判斷可以拿哪些章');
  ok(/stampBookBar/.test(rs) && /aria-valuenow/.test(rs), '更新進度條與 aria-valuenow');
}

console.log('I. 拆開與圖章冊視窗');
{
  const c = fn('stampClaimToday');
  ok(/stampClaim\(data, avail, today, Math\.random\)/.test(c) && /stampsWrite\(localStorage, r\.data\)/.test(c), '拆開：隨機挑、存回這台裝置');
  ok(/openStampBook\(r\.got[,)]/.test(c), '拆開後打開圖章冊，秀出今天拿到的');
  ok(/if \(!avail\.length\) \{ openStampBook\(\); return; \}/.test(c), '今天的章都拿過了：直接打開圖章冊');
  ok(/<div id="stampBookModal" role="dialog" aria-modal="true" aria-labelledby="stampBookTitle"/.test(html), '圖章冊是對話框（role=dialog、名稱來自標題）');
  const mi = html.indexOf('<div id="stampBookModal"'); const m = html.slice(mi, mi + 12000);
  ok(/<h2 id="stampBookTitle"[^>]*data-i18n="stamp\.bookTitle"/.test(m), '視窗標題（中英）');
  ok(/<button type="button" onclick="closeStampBook\(\)"[^>]*aria-label="關閉"/.test(m), '關閉鈕（Esc 也會按到它）');
  ok(/id="stampNewBox"/.test(m) && /id="stampMonthGrid"/.test(m) && /id="stampSpecialList"/.test(m) && /id="stampPastMonths"/.test(m), '今天拿到、本月格子、特別圖章、以前各月');
  const b = fn('stampBadgeHtml');
  ok(/role="img"/.test(b) && /aria-label=/.test(b) && /esc\(/.test(b), '每枚圖章有名稱給報讀軟體（並跳脫文字）');
  ok(/festival\/' \+ /.test(b), '節日章用既有的節慶插圖');
  const g = fn('renderStampBook');
  ok(/STAMP_MONTH_GOAL/.test(g) && /stamp-slot-empty/.test(g), '本月格子：至少 20 格，沒拿到的是空格');
  ok(/@keyframes stamp-pop/.test(html) && /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.stamp-pop\s*\{\s*animation:\s*none/.test(html), '拿到時彈一下；減少動態效果時不動');
}

console.log('J. 後台活動表單「發特殊章」');
{
  ok(/<input type="checkbox" id="eventForm-stamp"/.test(html), '表單有勾選框');
  const li = html.indexOf('id="eventForm-stamp"'); const lab = html.slice(li - 400, li + 600);
  ok(/<label[^>]*for="eventForm-stamp"|<label[^>]*>\s*<input type="checkbox" id="eventForm-stamp"/.test(lab) && /發特殊章/.test(lab), '有「發特殊章」文字標籤');
  ok(/stamp: !!document\.getElementById\('eventForm-stamp'\)\.checked/.test(fn('handleSaveEvent')), '儲存時送 stamp（true／false）');
  ok(/document\.getElementById\('eventForm-stamp'\)\.checked = false;/.test(fn('clearEventForm')), '清空表單時取消勾選');
  ok(/document\.getElementById\('eventForm-stamp'\)\.checked = eventStampOn\(ev\);/.test(fn('fillEventForm')), '編輯時帶入目前狀態');
  ok(/stamp: \(document\.getElementById\('eventForm-stamp'\) \|\| \{\}\)\.checked \? 'Y' : ''/.test(fn('eventFormSnapshot')), '比對變更有包含特殊章');
  ok(/\['stamp', '發特殊章'\]/.test(html), '更新前的「變更內容」確認會列出');
}

console.log('K. 中英文字');
{
  const zi = html.indexOf('        stamp: {'); const ei = html.indexOf('        stamp: {', zi + 10);
  const zh = html.slice(zi, zi + 1500), en = html.slice(ei, ei + 1500);
  ['todayTitle', 'todayOpen', 'todayMany', 'todayGot', 'bookTitle', 'bookBtn', 'newTitle', 'monthTitle', 'full', 'special', 'specialEmpty', 'past', 'event', 'unit'].forEach(k => ok(zi > 0 && ei > zi && new RegExp('\\b' + k + ": '").test(zh) && new RegExp('\\b' + k + ": '").test(en), '中英：' + k));
  const re = /<script>([\s\S]*?)<\/script>/g; let mm, bad = 0; while ((mm = re.exec(html))) { try { new Function(mm[1]); } catch (e) { bad++; } }
  ok(bad === 0, '頁面內的程式都能正確解析');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
