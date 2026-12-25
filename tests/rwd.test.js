// RWD／AWD 檢查後的修正（2026-12-25 使用者：確認整個網站符合 RWD 與 AWD）：
// 瀏覽器實測 320／375／667×375（橫向手機）／768（iPad 直向）／1024／1920，加上大字模式。發現並修正：
// ① 行事曆工具列在 640～約 800px 寬撐出橫向捲動 → 寬度不夠時換行；
// ② 焦點輪播圓點在窄螢幕被擠到 5px 寬、點不到 → 每顆至少 24×24 的點擊範圍、放不下就換行；
// ③ 幾處文字只有 10px 左右（歌曲長度、主題學期標籤、本月列表的結束日）→ 至少 0.6875rem（約 13px）；
// ④ 橫向手機玩翻牌（困難 4×4）要捲動 → 牌面依畫面高度縮小，整盤放得進視窗；
// ⑤ 原本禁止手機雙指放大（user-scalable=no）→ 允許放大（長輩、視力不好的家長需要）；觸控裝置的輸入框字級至少 16px，避免 iPhone 一點輸入框就自動放大畫面。
// 執行：node tests/rwd.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); if (i < 0) throw new Error('找不到 ' + name); return html.slice(i, html.indexOf('\n    }\n', i) + 6); }

console.log('A. 行事曆工具列換行');
{
  const i = html.indexOf('id="viewModeBtn-month"'); const before = html.slice(Math.max(0, i - 6000), i);
  const row = before.lastIndexOf('<div class="flex flex-col sm:flex-row sm:flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">');
  ok(row > 0, '月份切換列加上 sm:flex-wrap（寬度不夠時檢視模式按鈕換到下一行）');
}

console.log('B. 焦點輪播圓點');
{
  ok(/<div id="spotlightDots" class="flex flex-wrap items-center justify-center gap-x-1 gap-y-0\.5 /.test(html), '圓點列可換行、間距縮小');
  const d = fn('renderSpotlightDots');
  ok(/min-w-\[24px\] h-6/.test(d), '每顆按鈕至少 24×24 的點擊範圍');
  ok(/<span class="block rounded-full/.test(d) && /aria-hidden="true"/.test(d), '看得到的圓點是裡面的小圓（不影響點擊範圍）');
  ok(/setAttribute\('aria-label', t\('ui\.spotlightDotTitle'/.test(d) && /setAttribute\('aria-current', 'true'\)/.test(d), '按鈕有名稱，目前那張標 aria-current');
}

console.log('C. 文字不小於約 13px');
{
  ok(!/text-\[10px\] sm:text-xs font-bold px-1\.5 py-0\.5 rounded-md/.test(html) && /text-\[0\.6875rem\] sm:text-xs font-bold px-1\.5 py-0\.5 rounded-md/.test(html), '歌曲長度標籤');
  ok(/<span class="text-\[0\.6875rem\] bg-slate-200\/70 px-1\.5 py-0\.5 rounded text-slate-600">\$\{songEsc\(tn\(theme\.semester\)\)\}/.test(html) || /<span class="text-\[0\.6875rem\] bg-slate-200\/70 px-1\.5 py-0\.5 rounded text-slate-600">'/.test(html) || /text-\[0\.6875rem\] bg-slate-200\/70 px-1\.5 py-0\.5 rounded text-slate-600/.test(html), '主題活動的學期標籤');
  ok(/<div class="text-\[0\.6875rem\] text-slate-500">\$\{isEn \? 'To ' : '至'\}/.test(html), '本月列表的結束日（字放大、對比加深）');
}

console.log('D. 橫向手機翻牌整盤放得進畫面');
{
  const r = fn('renderMemory');
  ok(/class="memory-grid grid gap-2"/.test(r) && /--memory-ratio:' \+ \(lv\.cols \/ Math\.ceil\(memoryGame\.cards\.length \/ lv\.cols\)\)/.test(r), '牌盤記下欄列比例');
  ok(/\.memory-grid \{ margin: 0 auto; max-width: min\(100%, calc\(\(100vh - 10rem\) \* var\(--memory-ratio, 1\)\)\); max-width: min\(100%, calc\(\(100dvh - 10rem\) \* var\(--memory-ratio, 1\)\)\); \}/.test(html), '牌盤寬度依畫面高度限制（扣掉標題與按鈕）');
  ok(/@media \(max-height: 480px\) \{ #gameModal > div \{ padding: 0\.75rem; gap: 0\.5rem; \} \}/.test(html), '矮螢幕（橫向手機）遊戲視窗內距縮小');
}

console.log('E. 允許雙指放大、觸控裝置輸入框 16px');
{
  const m = html.match(/<meta name="viewport" content="([^"]+)">/);
  ok(!!m && m[1] === 'width=device-width, initial-scale=1.0', 'viewport 不再禁止放大（拿掉 maximum-scale、user-scalable=no）');
  ok(/@media \(pointer: coarse\) \{\s*input:not\(\[type="checkbox"\]\):not\(\[type="radio"\]\):not\(\[type="file"\]\), select, textarea \{ font-size: max\(16px, 1em\) !important; \}\s*\}/.test(html), '觸控裝置輸入框至少 16px（iPhone 不會自動放大）');
}

console.log('F. 既有的 AWD 設計仍在');
{
  ok(/@media \(hover: none\) and \(min-width: 768px\)/.test(html), '觸控平板（沒有滑鼠）：側邊欄顯示展開鈕');
  ok(/id="mobileBottomNav" class="md:hidden/.test(html), '手機（768px 以下）：底部導覽列');
  ok(/env\(safe-area-inset-bottom\)/.test(html), 'iPhone 底部安全區');
  ok(/html\.big-text \{/.test(html) && /@media print \{/.test(html) && /prefers-reduced-motion: reduce/.test(html), '大字模式、列印版面、減少動態效果');
  ok(/<link rel="manifest" href="manifest\.webmanifest">/.test(html), '可加到手機主畫面（PWA）');
}

console.log('G. 320px 英文介面首頁不左右晃動');
{
  const seg = (a, n) => { const k = html.indexOf(a); return k < 0 ? '' : html.slice(k, k + n); };
  const g = seg('<div id="gameRow"', 6000), lab = g.match(/<span class="[^"]*" data-i18n="game\.(memory|timer)"/g) || [];
  ok(lab.length === 2 && lab.every(x => /min-w-0/.test(x) && /break-keep/.test(x) && !/whitespace-nowrap/.test(x)), '小遊戲按鈕：英文在空格處換行，中文不折行');
  ok(/<div id="gameRow" class="grid grid-cols-1 min-\[360px\]:grid-cols-2/.test(html), '最窄的手機上，兩個小遊戲按鈕上下排列（文字不會被擠成好幾行）');
  const w = seg('<div id="weekViewContainer"', 5000);
  ok(/<div class="flex items-center flex-wrap gap-x-3 gap-y-2">\s*<button type="button" onclick="printWeekMenu\(\)"/.test(w), '本週總覽的兩個按鈕放不下時換行');
  ok(/<div class="flex items-center gap-3 max-\[359px\]:gap-2 min-w-0">\s*<div class="w-14 text-center shrink-0">/.test(html) && /<span class="shrink-0 text-xs font-bold text-slate-500">\$\{isEn \? 'View/.test(html), '本月列表：文字區可縮、「View」不縮');
}

console.log('H. 橫向手機播放器、幼小銜接英文、相簿編輯視窗');
{
  const i = html.indexOf('@media (max-height: 480px) and (min-width: 540px)'), b = i < 0 ? '' : html.slice(i, i + 1100);
  ok(/#songPlayerPanel \{ display: grid; grid-template: "video head" auto "video ctl" 1fr/.test(b), '橫向手機：影片在左、標題與按鈕在右');
  ok(/100vw - 15rem/.test(b) && /\(100vh - 2\.5rem\) \* 16 \/ 9/.test(b), '影片大小同時受畫面高度與寬度限制，右側留 15rem 給按鈕');
  ok(/#songPlayerPanel button \{ white-space: nowrap; flex-shrink: 0; \}/.test(html), '播放器按鈕不會被擠成直排');
  const p = html.slice(html.indexOf('<div id="songPlayerPanel"'), html.indexOf('<div id="photoViewerModal"'));
  ok(!/sm:flex-nowrap/.test(p), '控制列放不下時換行');
  ok(/state\.lang === 'en' \? ' tr-en' : ''/.test(html) && /\.tr-item\.tr-en \{ flex-wrap: wrap; \}/.test(html) && /\.tr-item\.tr-en > \.tr-main \{ flex-basis: 100%; \}/.test(html), '幼小銜接：小手機英文介面，標籤換到下一行');
  ok((html.match(/className = 'tr-main flex items-start gap-2\.5 flex-1 min-w-0/g) || []).length === 2, '有勾選框與沒有勾選框的項目用同一種排法');
  ok(/id="editAlbumModal"[\s\S]{0,300}max-h-\[92vh\] overflow-y-auto/.test(html), '編輯相簿視窗不高過畫面、可捲動');
}

console.log('I. 前台小字約 13px（導覽列、頁首、月曆）');
{
  ok(/\.mnav-label \{ font-size: min\(0\.6875rem, 4\.1vw\); \}/.test(html) && /l\.className = 'mnav-label /.test(html), '手機底部導覽列：約 13px，開大字會跟著放大，最窄的手機有上限');
  ok(/#headerFoundation \{ font-size: min\(0\.6875rem, 4\.1vw\);/.test(html), '頁首基金會名稱：手機約 13px');
  const cal = html.slice(html.indexOf('    function renderCalendar()'), html.indexOf('\n    }\n', html.indexOf('    function renderCalendar()')));
  ok(/cal-prompt sm:text-\[0\.6875rem\] tracking-tight leading-tight px-0 sm:px-1\.5/.test(cal) && /\.cal-prompt \{ font-size: min\(0\.6875rem, 4\.1vw\); \}/.test(html) && !/text-\[0\.625rem\]/.test(cal), '月曆提示約 13px；手機收掉左右留白，一行放得下兩個字');
  ok(/event-minor shrink-0 text-\[0\.6875rem\]/.test(html), '活動類別標籤約 13px');
  const b = html.slice(html.indexOf('    function renderTargetBadges('), html.indexOf('    function renderTargetBadges(') + 900);
  ok(!/0\.625rem/.test(b), '班級標籤約 13px');
  ok(!/<span class="text-\[0\.625rem\][^>]*>\$\{daysArr\[i\]\}/.test(html) && /max-\[359px\]:whitespace-normal/.test(html), '本週列表的「週二」約 13px；最窄的手機上標籤可換行');
}

console.log('J. 手機月曆的圖示不被切掉');
ok(/menuIcons = `<span class="inline-flex flex-wrap items-center gap-x-1\.5 gap-y-0\.5 max-w-full">/.test(html), '同一天有兩個以上圖示：格子放不下時換到下一行');
ok(/@media \(max-width: 359px\) \{ #calendarGrid > div \{ padding-left: 2px;[^\n]*\.cal-dayhead \{ flex-wrap: wrap; \}/.test(html) && /html\.big-text \.cal-dayhead \{ flex-wrap: wrap; \}/.test(html) && /class="cal-dayhead flex/.test(html), '最窄的格子：日期旁的標記可換行');

console.log('K. 全站文字下限');
{
  const tiny = [...new Set((html.match(/text-\[\d*\.?\d+(rem|px)\]/g) || []).filter(x => { const v = parseFloat(x.slice(6)); return (/rem/.test(x) ? v * 19 : v) < 13; }))];
  ok(tiny.length === 0, '沒有小於 13px 的文字' + (tiny.length ? '（' + tiny.join('、') + '）' : ''));
}

console.log('L. 照片連結排序鈕、播放影音鈕');
{
  const k = html.indexOf('<div id="fullDriveLinksModal"'), m = html.slice(k, html.indexOf('id="fullDriveMonthlyLinksList"', k));
  const sort = (m.match(/<button[^>]*id="btnToggleFullDriveSort"[^>]*>/) || [''])[0];
  ok(/whitespace-nowrap/.test(sort) && /min-h-\[32px\]/.test(sort), '排序鈕不折行、至少 32px 高');
  ok(m.indexOf('closeFullDriveLinksModal()"') > 0 && m.indexOf('closeFullDriveLinksModal()"') < m.indexOf('btnToggleFullDriveSort'), '排序鈕獨立放在標題列下方，不和標題搶寬度');
  ok(/id="spotlightMediaHint" class="[^"]*min-h-\[32px\][^"]*"/.test(html), '「播放影音／放大查看」至少 32px 高');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
