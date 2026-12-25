// 2026-12-25：後台小項（檢查清單第 6～9 項）與小手機班名換行。
// ⑥ 焦點表單的媒體狀態文字不再被切掉；⑦ 320px＋大字不再撐出橫向捲動；⑧ 後台小字至少 0.6875rem（約 13px）、點擊範圍至少 24px；
// ⑨ 子頁籤與英文對照切換鈕有狀態（aria-pressed）、欄位都有名稱、標題層級不跳級。
// 執行：node tests/adminpolish.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); return i < 0 ? '' : html.slice(i, html.indexOf('\n    }\n', i) + 6); }
const admin = html.slice(html.indexOf('id="adminLoginCard"'), html.indexOf('id="activityPickerModal"'));
const tag = re => (admin.match(re) || [''])[0];

console.log('⑥ 焦點表單');
ok(!/truncate/.test(tag(/<div id="spImageUploadStatus"[^>]*>/)) && /break-words/.test(tag(/<div id="spImageUploadStatus"[^>]*>/)), '媒體狀態文字會換行，不會被切掉');
ok(/flex-wrap/.test(tag(/<div id="spImagePreviewContainer"[^>]*>/)), '預覽卡片放不下時，按鈕換到下一行');
ok(/shrink-0 whitespace-nowrap/.test(tag(/<button[^>]*onclick="cancelSpotlightEdit\(\)"[^>]*>\s*✕/)), '「取消關閉」不會被擠成多行');

console.log('⑦ 320px＋大字');
ok(/min-w-0/.test(tag(/<select id="mapAdminFilter"[^>]*>/)) && /max-w-full/.test(tag(/<select id="mapAdminFilter"[^>]*>/)), '英文對照的篩選選單不會比畫面寬');
ok(/min-w-\[2\.5rem\]/.test(fn('adminListRenderPager')) && !/min-w-\[3\.5rem\]/.test(fn('adminListRenderPager')), '分頁列縮短');
ok(/@media \(max-width: 359px\) \{[^@]*html\.big-text header:has\(#globalAdminStatus\.flex\) h1/.test(html), '管理員登入＋大字＋小手機：班名縮小維持一行');

console.log('⑧ 小字與點擊範圍');
const small = s => (s.match(/text-\[(0\.[0-5]\d*rem|0\.6[0-7]?\d?rem|0\.65rem|0\.625rem|10px|11px)\]/g) || []).filter(x => x !== 'text-[0.6875rem]');
ok(small(admin).length === 0, '後台靜態文字沒有小於 0.6875rem 的（剩 ' + small(admin).length + '）');
['renderAdminEventsTable', 'renderAdminAlbumsTable', 'renderAdminSongsTable', 'renderAdminSpotlightsList', 'mapAdminRenderRows'].forEach(f => ok(fn(f) && small(fn(f)).length === 0, f + '：沒有太小的字'));
ok(/renderTargetBadges\(ev\.target, 'admin'\)/.test(fn('renderAdminEventsTable')) && /size === 'admin' \? 'text-\[0\.6875rem\]/.test(fn('renderTargetBadges')), '對象標籤在後台用較大的字，前台不變');
[/<button[^>]*onclick="clearEventFormGuarded\(\)"[^>]*>/, /<button[^>]*onclick="loadMenuForSelectedDate\(true\)"[^>]*>/, /<a [^>]*>開啟資料夾/].forEach(r => ok(/tap-min/.test(tag(r)), '點擊範圍至少 24px：' + String(r).slice(1, 60)));
ok(/w-6 h-6/.test(tag(/<input type="checkbox" id="songBatchPageAll"[^>]*>/)) && /song-batch-cb accent-fuchsia-600 w-6 h-6/.test(fn('renderAdminSongsTable')) && /cb\.className = 'w-6 h-6/.test(fn('mapAdminRenderRows')), '列表勾選框至少 24px');

console.log('⑨ 狀態、名稱、標題');
ok(/setAttribute\('aria-pressed', btn === targetBtn \? 'true' : 'false'\)/.test(fn('switchAdminSubtab')), '子頁籤切換時更新 aria-pressed');
ok((admin.match(/<button[^>]*id="adminSubtabBtn-[^>]*>/g) || []).every(b => /aria-pressed="(true|false)"/.test(b)) && (admin.match(/<button[^>]*id="adminSubtabBtn-[^>]*>/g) || []).filter(b => /aria-pressed="true"/.test(b)).length === 1, '初始狀態只有一個子頁籤是選取');
ok(/aria-pressed/.test(html.slice(html.indexOf("const b = document.getElementById('mapAdminKind-' + kk);"), html.indexOf("const b = document.getElementById('mapAdminKind-' + kk);") + 400)), '內容／名稱切換鈕有 aria-pressed');
ok(/id="adminGroupBar" role="group" aria-label="[^"]+"/.test(admin) && /id="adminSubtabBar" role="group" aria-label="[^"]+"/.test(admin), '兩層頁籤列各有名稱');
ok(/<label for="eventForm-calendarPrompt"/.test(admin), '「行事曆提示」標籤連到欄位');
ok(/id="eventForm-target" role="group" aria-labelledby="eventForm-targetLabel"/.test(admin) && /id="eventForm-targetLabel"/.test(admin), '「適用對象」是有名稱的群組');
ok(/id="docModal-filesBox" role="group" aria-labelledby="docModal-filesLabel"/.test(admin) && /id="docModal-filesLabel"/.test(admin), '文件「檔案」是有名稱的群組');
ok(/inp\.setAttribute\('aria-label', '「' \+ r\.zh/.test(fn('mapAdminRenderRows')) && /cb\.setAttribute\('aria-label'/.test(fn('mapAdminRenderRows')), '英文對照每一列的輸入框與勾選框，名稱都說明是哪一筆');
ok(/#eventForm-target label[^{]*\{ min-height: 24px/.test(html), '對象選項至少 24px 高');
const orphan = (admin.match(/<label(?![^>]*\bfor=)[^>]*>[\s\S]*?<\/label>/g) || []).filter(l => !/<(input|select|textarea)/.test(l));
ok(orphan.length === 0, '沒有連不到欄位的標籤（剩 ' + orphan.length + '）');
const lv = (admin.match(/<h[1-6]/g) || []).map(h => +h[2]);
ok(lv[0] === 2 && lv.every((x, i) => i === 0 || x - lv[i - 1] <= 1) && /<h2 data-i18n="admin\.title"/.test(admin), '標題從 h2 開始、不跳級（' + [...new Set(lv)].join('、') + '）');
ok((admin.match(/<th(?=[ >])/g) || []).length === (admin.match(/<th [^>]*scope="col"/g) || []).length && !/<th class/.test(fn('renderAdminEventsTable')), '表頭都有 scope="col"');

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
