// 「桃子唸給你聽」（2026-12-25 使用者：接著做）：用瀏覽器內建的朗讀（Web Speech API），
// 按一下就把森林公告板、今天／下一個上課日小卡（活動、午餐、點心）唸出來，給還不識字的小朋友或長輩用。
// 不用錄音、沒有版權問題；瀏覽器不支援時按鈕不出現；再按一次停止；換頁時自動停止。中文用台灣華語（zh-TW）聲音。
// 執行：node tests/speak.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); if (i < 0) throw new Error('找不到 ' + name); return html.slice(i, html.indexOf('\n    }\n', i) + 6); }

console.log('A. 唸之前整理文字 speechClean');
{
  const clean = new Function(fn('speechClean') + '\nreturn speechClean;')();
  ok(clean('🎄 聖誕節慶祝會 🎉') === '聖誕節慶祝會', '去掉表情符號');
  ok(clean('南瓜炒米粉・紅燒雞') === '南瓜炒米粉，紅燒雞' && clean('早點／水果') === '早點，水果', '「・」「／」改成停頓（逗號）');
  ok(clean('  多   空白  ') === '多 空白', '多餘空白收掉');
  ok(clean(null) === '' && clean(undefined) === '', '沒有內容：空字串');
  ok(clean('❤️ 愛心') === '愛心', '變體選擇符也去掉');
  ok(clean('一起去看看吧！。今天，學期週') === '一起去看看吧！今天，學期週' && clean('好。，再見') === '好。再見', '連續標點收成一個（不會唸出怪停頓）');
}

console.log('B. 日期唸法 speechDateLabel');
{
  const d = new Function(fn('speechDateLabel') + '\nreturn speechDateLabel;')();
  ok(d('2026-12-25', 'zh') === '12月25日，星期五', '中文：12月25日，星期五（不唸「12 斜線 25」）');
  ok(d('2026-12-27', 'zh') === '12月27日，星期日', '星期日');
  ok(d('2026-12-25', 'en') === 'Friday, December 25', '英文：Friday, December 25');
}

console.log('C. 小卡要唸的內容 speechDayText');
{
  const T = { 'today.lunch': '午餐', 'today.snack': '點心', 'today.noEvent': '常態在園作息', 'today.holiday': '放假在家，好好休息', 'speak.events': '今天的活動', 'speak.noMenu': '菜單還沒公布' };
  const t = k => T[k] || k;
  const f = new Function('t', fn('speechDayText') + '\nreturn speechDayText;')(t);
  const s = f({ label: '今天', date: '12月25日，星期五', events: ['聖誕節慶祝會', '交換禮物'], offDay: false, lunch: ['南瓜炒米粉', '紅燒雞'], snacks: ['早點 饅頭', '水果 香蕉'], hasMenu: true });
  ok(s === '今天，12月25日，星期五。今天的活動：聖誕節慶祝會、交換禮物。午餐：南瓜炒米粉、紅燒雞。點心：早點 饅頭、水果 香蕉。', '活動、午餐、點心依序唸（實際：' + s + '）');
  ok(f({ label: '明天', date: '12月26日，星期六', events: [], offDay: true, lunch: [], snacks: [], hasMenu: false }) === '明天，12月26日，星期六。放假在家，好好休息。', '放假日：唸「放假在家」，不唸菜單');
  ok(f({ label: '今天', date: 'D', events: [], offDay: false, lunch: [], snacks: [], hasMenu: false }) === '今天，D。常態在園作息。菜單還沒公布。', '上課日沒有活動、沒有菜單');
}

console.log('D. 選聲音 speechPickVoice');
{
  const pick = new Function(fn('speechPickVoice') + '\nreturn speechPickVoice;')();
  const v = (lang, name) => ({ lang, name });
  ok(pick([v('en-US', 'a'), v('zh-CN', 'b'), v('zh-TW', 'c')], 'zh-TW').name === 'c', '有台灣華語就用台灣華語');
  ok(pick([v('en-US', 'a'), v('zh_TW', 'c')], 'zh-TW').name === 'c', '「zh_TW」寫法也認得');
  ok(pick([v('en-US', 'a'), v('zh-HK', 'h'), v('zh-CN', 'b')], 'zh-TW').name === 'h', '沒有台灣：先用香港（繁體），再用其他中文');
  ok(pick([v('en-US', 'a'), v('zh-CN', 'b')], 'zh-TW').name === 'b', '只有中國大陸的中文也可以');
  ok(pick([v('en-GB', 'g'), v('en-US', 'u')], 'en-US').name === 'u', '英文介面用英文聲音');
  ok(pick([v('ja-JP', 'j')], 'zh-TW') === null && pick([], 'zh-TW') === null && pick(null, 'zh-TW') === null, '找不到合適的：交給瀏覽器預設');
}

console.log('E. 開始／停止 speakText');
{
  const st = fn('speakText');
  ok(/if \(!speechSupported\(\)\) return;/.test(st), '不支援的瀏覽器：不做事');
  ok(/const same = SPEAK\.key === key;/.test(st) && /synth\.cancel\(\);/.test(st) && /if \(same\) return;/.test(st), '再按同一顆：停止');
  ok(/u\.lang = lang;/.test(st) && /state\.lang === 'en' \? 'en-US' : 'zh-TW'/.test(st), '中文用 zh-TW、英文介面用 en-US');
  ok(/u\.rate = 0\.9;/.test(st), '唸慢一點，小朋友聽得清楚');
  ok(/u\.onend = u\.onerror = function\(\) \{ if \(SPEAK\.key === key\) speakSync\(null\); \}/.test(st), '唸完或出錯：按鈕恢復（只處理同一段，避免被前一段的結束蓋掉）');
  ok(/speechClean\(text\)/.test(st), '唸之前先整理文字');
  const sy = fn('speakSync');
  ok(/querySelectorAll\('\[data-speak-key\]'\)/.test(sy) && /setAttribute\('aria-pressed'/.test(sy) && /t\('speak\.stop'\)/.test(sy) && /t\('speak\.read'\)/.test(sy), '所有朗讀按鈕同步：唸中的那顆顯示「停止」、aria-pressed');
  ok(/try \{ speechStop\(\); \} catch \(e\) \{\}/.test(fn('switchTab')), '換頁時自動停止');
  ok(/classList\.toggle\('can-speak', speechSupported\(\)\)/.test(html), '支援才顯示按鈕（html.can-speak）');
  ok(/\.speak-btn \{ display: none; \}/.test(html) && /html\.can-speak \.speak-btn \{ display: inline-flex; \}/.test(html), '按鈕預設藏起來');
}

console.log('F. 按鈕位置');
{
  const fh = html.slice(html.indexOf('<div id="forestHome"'), html.indexOf('<!-- /forestHome -->'));
  ok(/<button type="button" class="speak-btn [^"]*" data-speak-key="board" onclick="speakBoard\(\)" aria-pressed="false"/.test(fh), '森林公告板有「唸給我聽」');
  const sb = fn('speakBoard');
  ok(/forestGreeting/.test(sb) && /forestItems/.test(sb) && /speakText\('board'/.test(sb), '公告板：桃子的招呼＋每則消息');
  const tp = fn('todayPanelEl');
  ok(/speak-btn/.test(tp) && /setAttribute\('data-speak-key', 'day:' \+ key\)/.test(tp) && /speakDay\(key, label\)/.test(tp), '今天／下一個上課日小卡各有一顆');
  const sd = fn('speakDay');
  ok(/speechDayText\(/.test(sd) && /getEventsForDate\(key\)/.test(sd) && /getMenuForDate\(key\)/.test(sd) && /speakText\('day:' \+ key/.test(sd), '小卡：用現有的活動與菜單資料');
}

console.log('G. 中英文字');
{
  const zi = html.indexOf('        speak: {'), ei = html.indexOf('        speak: {', zi + 10);
  ['read', 'stop', 'events', 'noMenu'].forEach(k => ok(zi > 0 && ei > zi && new RegExp('\\b' + k + ": '").test(html.slice(zi, zi + 400)) && new RegExp('\\b' + k + ": '").test(html.slice(ei, ei + 400)), '中英：speak.' + k));
  const re = /<script>([\s\S]*?)<\/script>/g; let mm, bad = 0; while ((mm = re.exec(html))) { try { new Function(mm[1]); } catch (e) { bad++; } }
  ok(bad === 0, '頁面內的程式都能正確解析');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
