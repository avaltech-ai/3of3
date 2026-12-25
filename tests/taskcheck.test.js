// 遊戲化第三階段「學期任務打卡」（2026-12-25 使用者：開始第三階段；獎勵之後再加）：
// 學期任務每張卡片有「我們完成了」按鈕；按下＝這台裝置記為完成，並在圖章冊蓋一枚任務章（綠色旗子＋任務名稱）；
// 再按一次＝取消完成，任務章一起拿掉（按錯可以改）。頁面上方顯示「這學期完成 N / M 個任務」。
// 紀錄只存在這台裝置（localStorage nobel_a_task_done），不上傳，沒有孩子個資外流的問題。
// 執行：node tests/taskcheck.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); if (i < 0) throw new Error('找不到 ' + name); return html.slice(i, html.indexOf('\n    }\n', i) + 6); }
function constLine(name) { const m = html.match(new RegExp('    const ' + name + ' = [^\\n]*\\n')); if (!m) throw new Error('找不到 const ' + name); return m[0]; }
const memStore = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, _m: m }; };

console.log('A. 任務的鍵值與完成紀錄');
{
  ok(/const TASK_DONE_KEY = 'nobel_a_task_done';/.test(html), '存放鍵值');
  const api = new Function(constLine('TASK_DONE_KEY') + ['taskKey', 'taskDoneRead', 'taskDoneSet'].map(fn).join('\n') + '\nreturn { taskKey, taskDoneRead, taskDoneSet };')();
  ok(api.taskKey({ id: 'T-1', semester: '115上', title: 'x' }) === 'T-1', '有編號：用編號');
  ok(api.taskKey({ semester: '115上', title: '共讀' }) === '115上|共讀', '沒編號：學期＋標題');
  const st = memStore();
  ok(JSON.stringify(api.taskDoneRead(st)) === '{}', '一開始：都沒完成');
  api.taskDoneSet(st, 'T-1', true, '2026-12-25');
  ok(api.taskDoneRead(st)['T-1'] === '2026-12-25', '完成：記下日期');
  api.taskDoneSet(st, 'T-2', true, '2026-12-26'); api.taskDoneSet(st, 'T-1', false, '2026-12-27');
  ok(JSON.stringify(api.taskDoneRead(st)) === '{"T-2":"2026-12-26"}', '取消完成：拿掉這一筆，其他不動');
  st.setItem('nobel_a_task_done', '[1,2]'); ok(JSON.stringify(api.taskDoneRead(st)) === '{}', '資料不是物件：當作都沒完成');
  st.setItem('nobel_a_task_done', '{壞掉'); ok(JSON.stringify(api.taskDoneRead(st)) === '{}', '資料壞掉：不報錯');
  st.setItem('nobel_a_task_done', '{"a":"2026-12-01","b":5}'); ok(JSON.stringify(api.taskDoneRead(st)) === '{"a":"2026-12-01"}', '格式不對的項目略過');
  const bad = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  ok(JSON.stringify(api.taskDoneRead(bad)) === '{}' && (api.taskDoneSet(bad, 'x', true, '2026-12-25'), true), '瀏覽器不給存：不報錯');
}

console.log('B. 任務章 stampTaskSet');
{
  const set = new Function(fn('stampTaskSet') + '\nreturn stampTaskSet;')();
  const d0 = { items: [{ id: 'd:2026-12-25', kind: 'daily', date: '2026-12-25', icon: 'star' }] };
  const d1 = set(d0, 'T-1', '每天共讀一本繪本', '2026-12-25', true);
  ok(d1.items.length === 2 && d0.items.length === 1, '完成：多一枚任務章；不改動原本的資料');
  const it = d1.items[1];
  ok(it.id === 't:T-1' && it.kind === 'task' && it.icon === 'flag' && it.title === '每天共讀一本繪本' && it.date === '2026-12-25', '任務章：編號 t:任務、綠色旗子、任務名稱、日期');
  ok(set(d1, 'T-1', '每天共讀一本繪本', '2026-12-26', true).items.length === 2, '已經有了：不重複蓋');
  const d2 = set(d1, 'T-1', '', '2026-12-26', false);
  ok(d2.items.length === 1 && d2.items[0].kind === 'daily', '取消完成：任務章拿掉，其他圖章不動');
}

console.log('C. 圖章冊認得任務章');
{
  const b = fn('stampBadgeHtml');
  ok(/item\.kind === 'task'/.test(b) && /stickerSvg\('flag'/.test(b) && /stamp-task/.test(b), '任務章：綠色外圈＋旗子');
  ok(/\.stamp-task \{[^}]*border-color:\s*#4E7F3E/.test(html), '任務章樣式');
  ok(/item\.kind === 'task'/.test(fn('stampName')) && /t\('stamp\.task'\)/.test(fn('stampName')), '名稱＝任務名稱（沒有就叫「任務章」）');
}

console.log('D. 任務卡片上的按鈕與進度');
{
  const r = fn('renderSemesterTasks');
  ok(/const done = taskDoneRead\(localStorage\);/.test(r), '畫卡片時讀完成紀錄');
  ok(/class="task-done-btn /.test(r) && /aria-pressed="' \+ \(isDone \? 'true' : 'false'\) \+ '"/.test(r), '每張卡片有按鈕，aria-pressed 表示是否完成');
  ok(/data-task-key="' \+ esc\(key\) \+ '"/.test(r) && /onclick="toggleTaskDone\(this\.dataset\.taskKey\)"/.test(r), '按鈕帶任務鍵值（跳脫）、點了呼叫 toggleTaskDone（不把文字塞進程式碼）');
  ok(/t\('tasks\.doneOn'\)/.test(r) && /t\('tasks\.doneBtn'\)/.test(r), '按鈕文字：沒完成「我們完成了」、完成「完成了！已蓋任務章」');
  ok(/task-card-done/.test(r) && /\.task-card-done \{/.test(html), '完成的卡片換底色');
  ok(/role="progressbar"[^']*aria-valuenow="' \+ doneN \+ '"[^']*aria-valuemax="' \+ totalN \+ '"/.test(r) || /role="progressbar"/.test(r) && /aria-valuenow="' \+ doneN/.test(r) && /aria-valuemax="' \+ totalN/.test(r), '頁面上方有進度條（progressbar，完成數／總數）');
  ok(/t\('tasks\.progress', \{ n: doneN, m: totalN \}\)/.test(r), '進度文字「這學期完成 N / M 個任務」');
}

console.log('E. 按下按鈕 toggleTaskDone');
{
  const tg = fn('toggleTaskDone');
  ok(/const tk = \(state\.semesterTasks \|\| \[\]\)\.filter\(function\(x\) \{ return taskKey\(x\) === key; \}\)\[0\];/.test(tg) && /if \(!tk\) return;/.test(tg), '只處理真的存在的任務');
  ok(/taskDoneSet\(localStorage, key, on, today\)/.test(tg) && /stampsWrite\(localStorage, stampTaskSet\(stampsRead\(localStorage\), key, tk\.title, today, on\)\)/.test(tg), '記完成並同步任務章');
  ok(/renderSemesterTasks\(\)/.test(tg) && /renderStampRow\(\)/.test(tg), '重畫任務頁與首頁圖章列');
  ok(/CSS\.escape/.test(tg) && /\.focus\(\)/.test(tg), '重畫後焦點回到同一顆按鈕（鍵盤使用者不會跑掉）');
  ok(/if \(on\) showToast\(t\('tasks\.doneToast'\), '🎉'\);/.test(tg), '完成時提示「蓋好任務章了」');
}

console.log('F. 中英文字');
{
  const zi = html.indexOf("        tasks: {\n          title: '學期任務',"), ei = html.indexOf("        tasks: {\n          title: 'Semester Goals',") > 0 ? html.indexOf("        tasks: {\n          title: 'Semester Goals',") : html.indexOf('        tasks: {', zi + 10);
  const zh = html.slice(zi, zi + 1200), en = html.slice(ei, ei + 1200);
  ['doneBtn', 'doneOn', 'doneToast', 'progress'].forEach(k => ok(new RegExp('\\b' + k + ": '").test(zh) && new RegExp('\\b' + k + ": '").test(en), '中英：tasks.' + k));
  ok(/progress: '[^']*\{n\}[^']*\{m\}[^']*'/.test(zh) && /progress: '[^']*\{n\}[^']*\{m\}[^']*'/.test(en), '進度文字帶入 {n}、{m}');
  const si = html.indexOf('        stamp: {'), se = html.indexOf('        stamp: {', si + 10);
  ok(/\btask: '/.test(html.slice(si, si + 1500)) && /\btask: '/.test(html.slice(se, se + 1500)), '中英：stamp.task');
  const re = /<script>([\s\S]*?)<\/script>/g; let mm, bad = 0; while ((mm = re.exec(html))) { try { new Function(mm[1]); } catch (e) { bad++; } }
  ok(bad === 0, '頁面內的程式都能正確解析');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
