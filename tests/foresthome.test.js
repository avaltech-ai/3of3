// 遊戲化第一階段「森林首頁」（2026-12-25 使用者選定 A 桃子森林地圖）：
// 首頁最上面：可愛臉桃子打招呼（今天有幾則新消息）、森林公告板（今天／下一個上課日活動＋焦點活動，沒看過的標「新」）、
// 森林小路地圖（日曆、菜單、相簿、歌曲、學期任務五個站點）；「簡潔模式」可整塊收起，回到原本首頁。
// 「看過了」與「簡潔模式」只存在這台裝置（localStorage），不上傳。
// 執行：node tests/foresthome.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); if (i < 0) throw new Error('找不到 ' + name); return html.slice(i, html.indexOf('\n    }\n', i) + 6); }
function load(names, pre) { return new Function((pre || '') + names.map(fn).join('\n') + '\nreturn {' + names.join(',') + '};')(); }
const memStore = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, _m: m }; };

console.log('A. 版面位置與結構');
{
  const home = html.indexOf('<section id="tabContent-home"');
  const fh = html.indexOf('<div id="forestHome"');
  const tc = html.indexOf('<div id="todayCard"');
  ok(home > 0 && fh > home && fh < tc, '森林首頁在首頁最上面（今天小卡之前）');
  const seg = html.slice(fh, html.indexOf('<!-- /forestHome -->', fh));
  ok(seg.length > 0 && seg.length < 12000, '森林首頁區塊有結尾標記');
  ok(/id="forestGreeting"[^>]*aria-live="polite"/.test(seg), '桃子的話：報讀軟體會唸更新（aria-live）');
  ok(/stickerSvg\('peachFace'|class="sticker[^"]*"[^>]*data-sticker="peachFace"|<svg[^>]*class="sticker[^"]*forest-peach/.test(seg) || /forest-peach/.test(seg), '用可愛臉桃子當主角');
  ok(/<h2[^>]*id="forestBoardTitle"[^>]*data-i18n="forest\.boardTitle"[^>]*>森林公告板<\/h2>/.test(seg), '公告板標題（h2，中英）');
  ok(/<ul id="forestBoardList"[^>]*aria-labelledby="forestBoardTitle"/.test(seg), '公告板是清單，名稱來自標題');
  ok(/<nav id="forestMap"[^>]*aria-label="森林小路地圖"[^>]*data-i18n-aria="forest\.mapLabel"/.test(seg), '地圖是導覽區（nav）且有名稱');
  const stops = (seg.match(/<button type="button" class="forest-stop[^"]*"[^>]*data-forest-go="(calendar|menu|albums|songs|tasks)"/g) || []).map(s => s.match(/data-forest-go="(\w+)"/)[1]);
  ok(stops.join(',') === 'calendar,menu,albums,songs,tasks', '五個站點依序：日曆、菜單、相簿、歌曲、學期任務（實際 ' + stops.join(',') + '）');
  ok((seg.match(/onclick="forestGo\(this\.dataset\.forestGo\)"/g) || []).length === 5, '五個站點都是按鈕，點了呼叫 forestGo');
  ok(/<svg[^>]*class="forest-path[^"]*"[^>]*aria-hidden="true"/.test(seg) && /vector-effect="non-scaling-stroke"/.test(seg), '小路是裝飾（aria-hidden），寬度變化時線條粗細不變形');
  ok(/<button type="button" id="forestSimpleBtn"[^>]*onclick="forestToggleSimple\(\)"[^>]*aria-pressed="false"/.test(seg), '「簡潔模式」開關按鈕（aria-pressed）');
  ok(/<div id="forestRestore"/.test(html) && /onclick="forestToggleSimple\(\)"[^>]*data-i18n="forest\.restore"/.test(html.slice(html.indexOf('<div id="forestRestore"'), html.indexOf('<div id="forestRestore"') + 800)), '簡潔模式時有「回到森林首頁」按鈕');
  ok(/<div id="calendarSection" class="skel-data bg-white rounded-3xl/.test(html), '行事曆區塊有 id（地圖「日曆」站點捲到這裡）');
}

console.log('B. 樣式：簡潔模式、電腦版、減少動態');
{
  ok(/html\.forest-simple #forestHome\s*\{\s*display:\s*none !important;?\s*\}/.test(html), '簡潔模式：整塊森林首頁收起');
  ok(/#forestRestore\s*\{\s*display:\s*none;?\s*\}/.test(html) && /html\.forest-simple #forestRestore\s*\{\s*display:\s*flex;?\s*\}/.test(html), '簡潔模式才顯示「回到森林首頁」');
  ok(/\.forest-stop\s*\{[^}]*position:\s*absolute/.test(html) && /\.forest-stop\s*\{[^}]*min-width:\s*44px/.test(html), '站點絕對定位、點擊範圍夠大');
  const pos = html.match(/\.forest-stop\[data-forest-go="tasks"\]\s*\{[^}]*left:\s*(\d+)%/);
  ok(!!pos, '站點位置用百分比（跟著寬度伸縮）');
  ok(/@media \(min-width: 768px\)\s*\{[^@]*\.forest-stop\[data-forest-go="calendar"\]/.test(html), '電腦版另有站點位置（橫向小路）');
  ok(/#spotlightContainer, #todayCard, #todayCard \.today-panel, #calendarSection \{ scroll-margin-top: 7\.5rem; \}/.test(html), '捲到的目標留出固定標頭的高度，不被蓋住');
  ok(/@keyframes forest-float/.test(html) && /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.forest-peach\s*\{\s*animation:\s*none/.test(html), '桃子輕輕浮動；減少動態效果時不動');
}

console.log('C. 公告板內容 forestBoardItems');
{
  const { forestBoardItems } = load(['forestBoardItems']);
  const today = [{ id: 'e1', title: '聖誕交換禮物' }, { id: 'e2', title: '' }];
  const next = [{ id: 'e3', title: '期末成果展' }, { id: 'e1', title: '聖誕交換禮物' }];
  const spots = [{ id: 's1', title: '戶外踏訪' }, { id: 's2', title: '期末成果展' }, { id: 's3', title: '親子共讀' }, { id: 's4', title: '冬至湯圓' }];
  const items = forestBoardItems(spots, '2026-12-25', today, '2026-12-28', next);
  ok(items.length === 4, '最多 4 則（實際 ' + items.length + '）');
  ok(items[0].kind === 'today' && items[0].title === '聖誕交換禮物' && items[0].date === '2026-12-25' && items[0].key === 'ev:e1@2026-12-25', '先放今天的活動；鍵值＝活動編號＋日期');
  ok(items[1].kind === 'next' && items[1].title === '期末成果展' && items[1].key === 'ev:e3@2026-12-28', '再放下一個上課日的活動');
  ok(items.filter(i => i.title === '聖誕交換禮物').length === 1, '跨天活動同名只放一次');
  ok(items.filter(i => i.title === '期末成果展').length === 1, '活動和焦點同名只放一次（活動優先）');
  ok(items[2].kind === 'spot' && items[2].title === '戶外踏訪' && items[2].idx === 0 && items[2].key === 'sp:s1', '接著放焦點活動，記下在輪播中的位置');
  ok(items[3].kind === 'spot' && items[3].idx === 2, '焦點位置以輪播清單為準（跳過重複的那則仍算原位置）');
  ok(!items.some(i => !i.title), '沒有標題的活動不放');
  const noId = forestBoardItems([{ title: '無編號焦點' }], '2026-12-25', [{ title: '無編號活動' }], '2026-12-26', []);
  ok(noId[0].key === 'ev:無編號活動@2026-12-25' && noId[1].key === 'sp:無編號焦點', '沒有編號時用標題當鍵值');
  ok(forestBoardItems(null, '2026-12-25', null, '2026-12-26', null).length === 0, '沒有資料：空清單、不報錯');
  ok(forestBoardItems(spots, '2026-12-25', [], '2026-12-26', [], 2).length === 2, '可指定上限');
}

console.log('D. 看過了／新消息');
{
  const pre = "const FOREST_SEEN_KEY = 'nobel_a_forest_seen'; const FOREST_SEEN_MAX = 300;\n";
  const { forestSeenRead, forestSeenAdd, forestNewCount } = load(['forestSeenRead', 'forestSeenAdd', 'forestNewCount'], pre);
  ok(/const FOREST_SEEN_KEY = 'nobel_a_forest_seen';/.test(html) && /const FOREST_SEEN_MAX = 300;/.test(html), '存放鍵值與上限');
  const st = memStore();
  ok(Array.isArray(forestSeenRead(st)) && forestSeenRead(st).length === 0, '一開始：沒有看過的');
  forestSeenAdd(st, 'sp:s1'); forestSeenAdd(st, 'sp:s1'); forestSeenAdd(st, 'ev:e1@2026-12-25');
  ok(JSON.stringify(forestSeenRead(st)) === '["sp:s1","ev:e1@2026-12-25"]', '加入看過的（不重複）');
  st.setItem('nobel_a_forest_seen', '{壞掉'); ok(forestSeenRead(st).length === 0, '存放的資料壞掉：當作沒看過，不報錯');
  st.setItem('nobel_a_forest_seen', '"字串"'); ok(forestSeenRead(st).length === 0, '不是陣列：當作沒看過');
  const big = memStore(); for (let i = 0; i < 305; i++) forestSeenAdd(big, 'k' + i);
  const arr = forestSeenRead(big); ok(arr.length === 300 && arr[0] === 'k5' && arr[299] === 'k304', '最多記 300 筆，丟掉最舊的');
  const bad = { getItem() { throw new Error('私密模式'); }, setItem() { throw new Error('私密模式'); } };
  ok(forestSeenRead(bad).length === 0 && (forestSeenAdd(bad, 'x'), true), '瀏覽器不給存（私密模式）：不報錯');
  const items = [{ key: 'a' }, { key: 'b' }, { key: 'c' }];
  ok(forestNewCount(items, ['b']) === 2 && forestNewCount(items, []) === 3 && forestNewCount([], ['a']) === 0, '新消息數＝還沒看過的則數');
}

console.log('E. 桃子的招呼');
{
  const { forestGreetingKey } = load(['forestGreetingKey']);
  ok(forestGreetingKey(6) === 'morning' && forestGreetingKey(10) === 'morning', '11 點前：早安');
  ok(forestGreetingKey(11) === 'afternoon' && forestGreetingKey(17) === 'afternoon', '11～17 點：午安');
  ok(forestGreetingKey(18) === 'evening' && forestGreetingKey(23) === 'evening' && forestGreetingKey(3) === 'evening', '18 點後與半夜：晚安');
  ['morning', 'afternoon', 'evening'].forEach(k => ok(new RegExp(k + ": '[^']+'").test(html.slice(html.indexOf('forest: {'), html.indexOf('forest: {') + 1500)), '中文招呼語 ' + k));
  const zhF = html.slice(html.indexOf('forest: {'), html.indexOf('forest: {') + 1500);
  const enF = html.slice(html.indexOf('forest: {', html.indexOf('forest: {') + 10), html.indexOf('forest: {', html.indexOf('forest: {') + 10) + 1500);
  ['boardTitle', 'boardEmpty', 'newN', 'noNew', 'simple', 'restore', 'mapLabel', 'stopCalendar', 'stopMenu', 'stopAlbums', 'stopSongs', 'stopTasks', 'spot', 'newBadge'].forEach(k => ok(new RegExp('\\b' + k + ": '").test(zhF) && new RegExp('\\b' + k + ": '").test(enF), '中英文字：' + k));
  { const re = /<script>([\s\S]*?)<\/script>/g; let m, bad = 0; while ((m = re.exec(html))) { try { new Function(m[1]); } catch (e) { bad++; } } ok(bad === 0, '頁面內的程式都能正確解析（英文撇號有跳脫）'); }
  ok(/newN: '[^']*\{n\}[^']*'/.test(zhF) && /newN: '[^']*\{n\}[^']*'/.test(enF), '新消息則數用 {n} 帶入');
}

console.log('F. 站點去哪裡 forestGoTarget');
{
  const { forestGoTarget } = load(['forestGoTarget']);
  ok(JSON.stringify(forestGoTarget('calendar')) === '{"scroll":"calendarSection"}', '日曆：捲到首頁的行事曆');
  ok(JSON.stringify(forestGoTarget('menu')) === '{"scroll":"todayCard"}', '菜單：捲到今天小卡（有午餐點心）');
  ok(JSON.stringify(forestGoTarget('albums')) === '{"tab":"albums"}' && JSON.stringify(forestGoTarget('songs')) === '{"tab":"songs"}' && JSON.stringify(forestGoTarget('tasks')) === '{"tab":"tasks"}', '相簿、歌曲、學期任務：切換分頁');
  ok(forestGoTarget('evil') === null && forestGoTarget('') === null, '其他值：不動作');
}

console.log('G. 簡潔模式');
{
  const pre = "const FOREST_SIMPLE_KEY = 'nobel_a_simple_mode';\n";
  const { forestIsSimple, forestSetSimple } = load(['forestIsSimple', 'forestSetSimple'], pre);
  const st = memStore();
  const cls = new Set(); const root = { classList: { toggle: (c, on) => { on ? cls.add(c) : cls.delete(c); } } };
  ok(forestIsSimple(st) === false, '預設：森林首頁');
  forestSetSimple(st, true, root); ok(forestIsSimple(st) === true && cls.has('forest-simple') && st._m.nobel_a_simple_mode === '1', '開啟：記住並加上 forest-simple');
  forestSetSimple(st, false, root); ok(forestIsSimple(st) === false && !cls.has('forest-simple'), '關閉：回到森林首頁');
  const bad = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  ok(forestIsSimple(bad) === false && (forestSetSimple(bad, true, root), cls.has('forest-simple')), '瀏覽器不給存：這次仍切換，不報錯');
  const head = html.slice(0, html.indexOf('</head>'));
  ok(/nobel_a_simple_mode[^<]*classList\.add\('forest-simple'\)/.test(head), '頁面一開始（<head>）就套用，避免森林首頁先閃一下');
}

console.log('H. 啟動與更新時機');
{
  ok(/try \{ renderTodayCard\(\); \} catch \(e\) \{\}\n\s*try \{ renderForestHome\(\); \} catch \(e\) \{\}/.test(html), '資料載入、切換語言時跟著今天小卡一起更新');
  ok((html.match(/try \{ renderForestHome\(\); \} catch \(e\) \{\}/g) || []).length >= 2, '兩處都有（載入、切換語言）');
  const r = fn('renderForestHome');
  ok(/forestBoardItems\(filterActiveSpotlights\(state\.spotlights\)/.test(r) && /getEventsForDate\(plan\.today\)/.test(r) && /getEventsForDate\(plan\.next\)/.test(r), '用現有資料：焦點活動、今天與下一個上課日的活動');
  ok(/textContent = /.test(r) && !/innerHTML = [^;]*item\.title/.test(r), '活動標題用 textContent 放（不會被當成 HTML）');
  ok(/forestSyncSimpleBtn\(\)/.test(r), '同步簡潔模式按鈕狀態');
  const o = fn('forestOpenItem');
  ok(/forestSeenAdd\(localStorage, it\.key\)/.test(o) && /renderForestHome\(\)/.test(o), '點公告：記為看過、重畫（紅點消失）');
  ok(/goToSpotlightSlide\(it\.idx\)/.test(o) && /spotlightContainer/.test(o), '焦點：切到那一張並捲過去');
  ok(/#todayCard \[data-date="/.test(o), '活動：捲到那一天的小卡');
  ok(/smoothBehavior\(\)/.test(o) && /smoothBehavior\(\)/.test(fn('forestGo')), '捲動尊重「減少動態效果」');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
