// 2026-12-25：首頁森林地圖填滿留白（方案 B）、過期焦點不再回到首頁、後台五項修正
// （手機卡片式列表、待辦提醒收合、按鈕對比、鍵盤選檔、換頁／編輯後的焦點位置）。
// 執行：node tests/adminmobile.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const colors = require('../tailwind.config.js').theme.extend.colors;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); if (i < 0) return ''; return html.slice(i, html.indexOf('\n    }\n', i) + 6); }
const lum = h => { h = h.replace('#', ''); const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(parseInt(h.slice(0, 2), 16)) + 0.7152 * f(parseInt(h.slice(2, 4), 16)) + 0.0722 * f(parseInt(h.slice(4, 6), 16)); };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

console.log('A. 森林地圖（電腦版）');
{
  const css = html.slice(html.indexOf('.forest-map { position'), html.indexOf('@keyframes forest-float'));
  const md = css.slice(css.indexOf('@media (min-width: 768px)'));
  const at = k => { const m = md.match(new RegExp('data-forest-go="' + k + '"\\] \\{ left: (\\d+)%; top: (\\d+)%')); return m ? [+m[1], +m[2]] : [NaN, NaN]; };
  const pts = ['calendar', 'menu', 'albums', 'songs', 'tasks'].map(at);
  ok(pts.every((p, i) => i === 0 || p[1] > pts[i - 1][1] + 8), '五站由上往下依序排列（' + pts.map(p => p.join('/')).join(' ') + '）');
  ok(pts[4][1] - pts[0][1] >= 60, '站點用到地圖六成以上的高度');
  const nav = html.slice(html.indexOf('<nav id="forestMap"'), html.indexOf('</nav>', html.indexOf('<nav id="forestMap"')));
  const p = nav.match(/hidden md:block[\s\S]*?<path d="M(\d+) (\d+)[^"]* (\d+) (\d+)"/) || [];
  ok(+p[1] === pts[0][0] && +p[2] === pts[0][1] && +p[3] === pts[4][0] && +p[4] === pts[4][1], '小路起點、終點與第一站、最後一站對齊');
  const deco = nav.match(/<svg class="forest-deco[^>]*>/g) || [];
  ok(deco.length >= 10 && deco.every(d => /aria-hidden="true"/.test(d)), '樹、蘑菇、池塘都是裝飾（aria-hidden）');
  ok(/\.forest-deco \{[^}]*display: none/.test(css) && /\.forest-deco \{[^}]*pointer-events: none/.test(css) && /\.forest-deco \{ display: block/.test(md), '裝飾只在電腦版顯示、不擋點擊');
}

console.log('B. 過期焦點');
{
  const f = new Function('getTodayDateStr', fn('filterActiveSpotlights') + 'return filterActiveSpotlights;')(() => '2026-12-25');
  const old = { id: 1, endDate: '2026-11-19', status: '啟用' }, on = { id: 2, endDate: '2026-12-25', status: '啟用' };
  ok(f([old]).length === 0, '全部過期：不顯示任何焦點');
  ok(f([old, on]).length === 1 && f([old, on])[0].id === 2, '只顯示播映中的（結束日當天仍算）');
  ok(f([{ status: '停用' }]).length === 0 && f([{ status: '啟用', startDate: '2027-01-01' }]).length === 0 && f(null).length === 0, '停用、未開始、無資料：不顯示');
  ok(f([{ status: '啟用' }]).length === 1, '沒有期限的照常顯示');
  ok(/id="spotlightEmptyRow"[\s\S]{0,700}openSpotlightHistory\(\)/.test(html), '沒有播映中時仍有「歷史焦點」入口');
  const r = fn('renderSpotlightSection');
  ok(/spotlightEmptyRow/.test(r) && /getHistorySpotlights/.test(r) && /clearInterval|clearTimeout|stopSpotlightTimer/.test(r.slice(0, 900)), '入口只在有歷史時出現，並停掉輪播計時');
}

console.log('C. 後台列表（手機卡片式）');
{
  const n = (html.match(/<table class="[^"]*admin-cards/g) || []).length;
  ok(n === 4, '活動、相簿、歌曲、主題四個表格都套用（' + n + '）');
  const i = html.indexOf('@media (max-width: 767px) {\n      .admin-cards'), css = i < 0 ? '' : html.slice(i, i + 1600);
  ok(/min-width: 0/.test(css) && /flex-wrap: wrap/.test(css), '手機：取消最小寬度、改為可換行的卡片');
  ok(/admin-cards-ops/.test(css), '操作鈕自成一列');
  ok(['renderAdminEventsTable', 'renderAdminAlbumsTable', 'renderAdminSongsTable', 'renderAdminThemesList'].every(k => /admin-cards-ops/.test(fn(k)) && /admin-cards-main/.test(fn(k))), '四個列表都標示標題格與操作格');
}

console.log('D. 待辦提醒收合');
{
  const r = fn('renderAdminReminders');
  ok(/aria-expanded/.test(r) && /adminReminderList/.test(r) && /aria-controls/.test(r), '標題是可展開的按鈕（aria-expanded／aria-controls）');
  ok(/min-width: 768px/.test(r), '手機預設收合、電腦預設展開');
}

console.log('E. 對比');
{
  ok(cr('#FFFFFF', colors.peach[600]) >= 4.5 && cr('#FFFFFF', colors.emerald[600]) >= 4.5 && cr('#FFFFFF', '#B45309') >= 4.5, '白字在 peach-600、emerald-600、amber-700 都 ≥ 4.5');
  const a = html.slice(html.indexOf('id="adminLoginCard"'), html.indexOf('id="activityPickerModal"'));
  const btn = (a.match(/<button[^>]*class="[^"]*"/g) || []).filter(b => /text-white/.test(b) && /[" ](bg|from)-(peach|emerald|amber)-500\b/.test(b));
  ok(btn.length === 0, '後台沒有淺底白字按鈕（剩 ' + btn.length + '）');
  ok(!/btn: 'bg-(emerald|amber)-500/.test(html), '表單模式切換後的按鈕也用深色');
  ok(!/[" ]text-slate-400\b/.test(a), '後台靜態文字不用 slate-400');
  ok(['renderAdminEventsTable', 'renderAdminAlbumsTable', 'renderAdminSongsTable', 'mapAdminRenderRows'].every(k => fn(k) && !/text-slate-400/.test(fn(k))), '動態列表文字不用 slate-400');
}

console.log('F. 鍵盤選檔');
{
  ['albumFileInput', 'songForm-fileInput'].forEach(id => {
    const z = (html.match(new RegExp('<div [^>]*onclick="document\\.getElementById\\(\'' + id + '\'\\)\\.click\\(\\)"[^>]*>')) || [''])[0];
    ok(/role="button"/.test(z) && /tabindex="0"/.test(z) && /aria-label="[^"]+"/.test(z) && z.includes("fileZoneKey(event, '" + id + "')"), id + '：可用 Tab 移到並以鍵盤開啟');
  });
  let clicked = 0, prevented = 0;
  const src = fn('fileZoneKey');
  const f = src ? new Function('document', src + 'return fileZoneKey;')({ getElementById: () => ({ click: () => clicked++ }) }) : () => {};
  const ev = k => ({ key: k, preventDefault: () => prevented++ });
  f(ev('Enter'), 'x'); f(ev(' '), 'x'); f(ev('a'), 'x'); f(ev('Tab'), 'x');
  ok(clicked === 2 && prevented === 2, 'Enter 與空白鍵會開啟，其他鍵不會');
}

console.log('G. 焦點位置');
{
  ok(/adminPagerRefocus\(key, where\)/.test(fn('adminListGo')), '換頁後焦點回到分頁按鈕');
  const mk = dis => { const log = []; const nav = { querySelector: s => { const w = s.match(/data-go="(\w+)"/)[1]; return { disabled: dis.includes(w), focus: () => log.push(w) }; } }; const src = fn('adminPagerRefocus'); if (src) new Function('document', src + 'return adminPagerRefocus;')({ getElementById: () => nav })('events', dis.want); return log.join(); };
  const t = (dis, want) => { dis.want = want; return mk(dis); };
  ok(t([], 'next') === 'next' && t(['next', 'last'], 'next') === 'prev' && t(['next', 'last'], 'last') === 'prev' && t(['first', 'prev'], 'prev') === 'next', '原按鈕停用時改放到反方向的按鈕');
  ok(['editEventInAdmin', 'copyEventInAdmin', 'editSongInAdmin', 'openSpotlightCreateForm', 'openSpotlightEditForm', 'openDocEditModal', 'showTaskForm', 'trShowForm'].every(k => /adminFocusCard\(/.test(fn(k))), '開啟任何後台表單：捲到表單並把焦點移過去');
  ok(!/scrollTo\(\{ top: 100/.test(html), '不再捲到固定的 100px');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
