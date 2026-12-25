// 親子聊天卡「今天聊什麼」（2026-12-25 使用者選 A 內建題庫；提醒：對象是幼兒園的小朋友）：
// 依當天活動（只算諾貝爾 A 或全園）→ 本週主題 → 一般題；放假日只問在家的事。每天固定一題、隔天換；「換一題」只影響這次開啟。
// 執行：node tests/talkcard.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); return i < 0 ? '' : html.slice(i, html.indexOf('\n    }\n', i) + 6); }
const one = name => { const i = html.indexOf('    function ' + name + '('); return i < 0 ? '' : html.slice(i, html.indexOf('\n', i)); };   // 單行函式
const bi = html.indexOf('    const TALK_BANK = {'), bank = bi < 0 ? '' : html.slice(bi, html.indexOf('\n    };\n', bi) + 7);
if (!bank) { console.log('  ✗ FAIL: 找不到題庫 TALK_BANK'); process.exit(1); }
const src = [one('ymdWeekday'), fn('eventsOnDay'), fn('isNonSchoolDay'), fn('talkForOurClass'), fn('talkKind'), fn('talkPick')].join('\n');
const api = new Function('ymdKey', bank + src + '\nreturn { TALK_BANK, talkForOurClass, talkKind, talkPick };')(v => String(v || '').slice(0, 10));
const B = api.TALK_BANK, all = Object.keys(B).reduce((a, k) => a.concat(B[k].map(q => ({ k, q }))), []);

console.log('A. 題庫適合幼兒園的孩子');
ok(all.length >= 60, '至少 60 題（實際 ' + all.length + '）');
ok(['kitchen', 'birthday', 'outing', 'fun', 'teeth', 'book', 'daily', 'holiday'].every(k => B[k] && B[k].length >= 5), '每一類至少 5 題');
ok(all.every(x => x.q.length === 4 && x.q.every(s => typeof s === 'string' && s.trim())), '每題都有問題、一起做，中英文齊全');
const long = all.filter(x => x.q[0].length > 16 || x.q[1].length > 20);
ok(long.length === 0, '句子短：問題 16 字、一起做 20 字以內' + (long.length ? '（' + long.map(x => x.q[0] + x.q[1]).join('；') + '）' : ''));
ok(all.every(x => !/為什麼|為何|學到|心得|感想|意義/.test(x.q[0] + x.q[1])), '不問「為什麼」「學到什麼」這類太難的問題');
ok(all.every(x => /？$/.test(x.q[0]) && /\?$/.test(x.q[2])), '問題都是問句');
ok(new Set(all.map(x => x.q[0])).size === all.length, '沒有重複的問題');
ok(B.holiday.every(q => !/學校|老師|同學|今天和誰一起玩/.test(q[0] + q[1]) && !/school|teacher/i.test(q[2] + q[3])), '放假日的題目不提學校');
ok(all.every(x => !/\p{Extended_Pictographic}/u.test(x.q.join(''))), '題目裡沒有 Emoji');

console.log('B. 搭配當天');
const ev = (date, minor, title, target, major, endDate) => ({ date, endDate, title: title || minor, categoryMajor: major || '全園活動', categoryMinor: minor, target: target === undefined ? '全園活動' : target });
const K = (d, evs, th) => api.talkKind(d, evs || [], th || []);
ok(K('2026-12-02', [ev('2026-12-02', '幸福廚房', '', '諾貝爾 C, 諾貝爾 B, 諾貝爾 A')]) === 'kitchen', '自己班的幸福廚房 → 廚房題');
ok(K('2026-12-01', [ev('2026-12-01', '幸福廚房', '', '雨奧, 奧斯卡, 諾奧')]) === 'daily', '別班的幸福廚房 → 不算');
ok(api.talkForOurClass({ target: '諾貝爾 B, 諾貝爾 C' }) === false && api.talkForOurClass({ target: '諾貝爾A' }) && api.talkForOurClass({ target: '' }) && api.talkForOurClass({ target: '全園適用' }), '對象判斷：諾貝爾 A、全園、沒填才算');
ok(K('2027-01-08', [ev('2027-01-08', '慶生活動', '一月壽星慶生｜全園性歲末活動')]) === 'birthday', '慶生 → 生日題');
ok(K('2026-11-18', [ev('2026-11-18', '戶外踏訪', '', '諾貝爾 A')]) === 'outing', '戶外踏訪 → 踏訪題');
ok(K('2026-12-28', [ev('2026-12-21', '高峰活動', '學期高峰活動週', '全園活動', '全園活動', '2026-12-31')]) === 'fun', '跨多天的高峰活動，期間內都算');
ok(K('2026-10-29', [ev('2026-10-29', '健康檢查', '牙齒塗氟日 口腔保健檢查')]) === 'teeth' && K('2026-10-29', [ev('2026-10-29', '健康檢查', '身高體重測量')]) === 'daily', '健康檢查：只有名稱提到牙齒才問牙齒');
ok(K('2026-11-12', [ev('2026-11-12', '親職講座')]) === 'daily' && K('2026-08-27', [ev('2026-08-27', '親師座談')]) === 'daily', '給大人的活動不出題');
ok(K('2026-12-26') === 'holiday' && K('2026-12-25', [ev('2026-12-25', '節慶放假', '連假', '', '休園'), ev('2026-12-21', '高峰活動', '', '全園活動', '全園活動', '2026-12-31')]) === 'holiday', '週末與連假 → 在家題（優先於活動）');
const T = [{ startDate: '2026-10-26', endDate: '2026-10-30', themeName: '書的奇幻旅程' }];
ok(K('2026-10-27', [], T) === 'book' && K('2026-11-03', [], T) === 'daily', '沒有活動時看本週主題，過期的主題不算');
ok(K('2026-10-27', [ev('2026-10-27', '戶外踏訪')], T) === 'outing', '活動優先於主題');

console.log('C. 每天一題');
ok(api.talkPick('2026-12-28', 'daily', 0) === api.talkPick('2026-12-28', 'daily', 0), '同一天固定同一題');
ok(api.talkPick('2026-12-28', 'daily', 0) !== api.talkPick('2026-12-29', 'daily', 0) && api.talkPick('2026-12-31', 'daily', 0) !== api.talkPick('2027-01-01', 'daily', 0), '隔天換題（跨月跨年也是）');
const seen = new Set(); for (let i = 0; i < B.daily.length; i++) seen.add(api.talkPick('2026-12-28', 'daily', i)[0]);
ok(seen.size === B.daily.length && api.talkPick('2026-12-28', 'daily', B.daily.length) === api.talkPick('2026-12-28', 'daily', 0), '「換一題」把同類題目輪完才重複');

console.log('D. 畫面');
const ci = html.indexOf('<section id="talkCard"'), card = html.slice(ci, html.indexOf('</section>', ci));
ok(ci > html.indexOf('<div id="todayCard"') && ci < html.indexOf('<div id="spotlightContainer"'), '放在今天小卡之後、焦點活動之前');
ok(/aria-labelledby="talkTitle"/.test(card) && /<h2 id="talkTitle"/.test(card) && /id="talkBubble"[^>]*aria-live="polite"/.test(card), '有標題，換題時報讀軟體會唸');
ok(/onclick="talkNext\(\)"/.test(card) && /data-speak-key="talk"[^>]*onclick="speakTalk\(\)"/.test(card), '「換一題」與「唸給我聽」');
ok(/renderTalkCard\(\)/.test(fn('renderTodayCard')), '跟著今天小卡一起更新（跨日、切換語言）');
ok(/SPEAK\.key === 'talk'\) speechStop\(\)/.test(fn('talkNext')), '換題時停止朗讀舊題目');
ok(/html\.forest-simple #talkCard \{ display: none/.test(html), '簡潔模式一起收起');
ok(/textContent/.test(fn('renderTalkCard')) && !/innerHTML/.test(fn('renderTalkCard')) && !/localStorage|callBackend/.test(fn('renderTalkCard') + fn('talkNext')), '純文字顯示；不記錄、不上傳');

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
