// 學期任務「闖關地圖」（2026-12-25 使用者確認示意圖；預設先顯示地圖）：
// 每個任務是一關，不用照順序；點一關打開小卡，按「我們完成了」點亮。任務清單＝原本畫面，兩邊共用同一份完成紀錄。
// 執行：node tests/taskmap.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); return i < 0 ? '' : html.slice(i, html.indexOf('\n    }\n', i) + 6); }
const need = ['taskViewRead', 'setTaskView', 'taskMapCells', 'taskMapPath', 'taskLabelHtml', 'renderTaskMap', 'drawTaskMapRoad', 'openTaskStop', 'closeTaskStop', 'taskStopToggle'];
if (need.some(n => !fn(n))) { console.log('  ✗ FAIL: 找不到 ' + need.filter(n => !fn(n)).join('、')); process.exit(1); }

console.log('A. 兩種看法');
{
  const read = new Function("const TASK_VIEW_KEY = 'nobel_a_task_view';" + fn('taskViewRead') + 'return taskViewRead;')();
  const st = v => ({ getItem: () => v });
  ok(read(st(null)) === 'map' && read(st('x')) === 'map' && read(st('list')) === 'list' && read({ getItem() { throw 1; } }) === 'map', '預設地圖；記得清單；讀不到也不出錯');
  ok(/<section id="tabContent-tasks" class="tasks-map /.test(html), '載入時就是地圖（不會先閃清單）');
  ok(/\.tasks-map #tasksGroups \{ display: none; \}/.test(html) && /#tabContent-tasks:not\(\.tasks-map\) #tasksMap \{ display: none; \}/.test(html), '地圖與清單一次只顯示一種');
  ok(/localStorage\.setItem\(TASK_VIEW_KEY, v\)/.test(fn('setTaskView')) && /aria-pressed/.test(fn('setTaskView')), '切換並記在這台裝置');
}

console.log('B. 排列與小路');
{
  const cells = new Function(fn('taskMapCells') + 'return taskMapCells;')();
  ok(JSON.stringify(cells(7, 4, 0)) === JSON.stringify([[1, 1], [2, 1], [3, 1], [4, 1], [4, 2], [3, 2], [2, 2]]), '電腦版一排 4 關、來回蛇行');
  ok(JSON.stringify(cells(2, 4, 1)) === JSON.stringify([[4, 1], [3, 1]]) && cells(0, 4, 0).length === 0, '第二段接著前一段的方向；沒有任務不出錯');
  let adj = true; for (let n = 1; n < 40; n++) { const c = cells(n, 4, 0); for (let i = 1; i < n; i++) if (Math.abs(c[i][0] - c[i - 1][0]) + Math.abs(c[i][1] - c[i - 1][1]) !== 1) adj = false; }
  ok(adj, '任何數量：下一關一定在隔壁（老師增減任務也接得起來）');
  const p = new Function(fn('taskMapPath') + 'return taskMapPath;')();
  ok(p([[10, 10], [90, 110], [10, 210]]).split('C').length === 3 && /^M10,10/.test(p([[10, 10]])) && p([]) === '', '小路一段接一段；空的不出錯');
}

console.log('C. 名稱斷行');
{
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const f = new Function('esc', fn('taskLabelHtml') + 'return taskLabelHtml;')(esc);
  ok(f('在生活中加入測量的概念').replace(/<wbr>/g, '') === '在生活中加入測量的概念' && /加入/.test(f('在生活中加入測量的概念')), '只在詞與詞之間換行，字不會少');
  ok(!/<img/.test(f('<img src=x onerror=1>')) && f('') === '', '內容會跳脫');
}

console.log('D. 地圖與小卡');
{
  const r = fn('renderTaskMap'), s = fn('openTaskStop'), t = fn('taskStopToggle');
  ok(/<button type="button" class="fm-stop/.test(r) && /data-task-key="' \+ esc\(key\) \+ '" onclick="openTaskStop\(this\.dataset\.taskKey\)"/.test(r), '每一關是整塊按鈕，編號用屬性帶入');
  ok(/sr-only/.test(r) && /tasks\.stopDone/.test(r) && /tasks\.stopTodo/.test(r), '報讀軟體聽得到「完成了／還沒完成」');
  ok(!/disabled/.test(r), '不用照順序，沒有鎖住的關卡');
  ok(/doneN === totalN/.test(r) && /openStampBook\(\)/.test(r) && /cert\.getCert/.test(r), '全部點亮才能領小獎狀');
  ok(/toggleTaskDone\(key\)/.test(t) && /closeTaskStop\(\)/.test(t), '沿用原本的打卡（任務章、紀錄同一份）');
  ok(/taskLabelHtml\(tx\(tk\.title\)\)/.test(s) && /esc\(desc\)/.test(s), '小卡內容會跳脫並支援英文');
  ok(/renderTaskMap\(/.test(fn('renderSemesterTasks')), '資料更新、換學期、切換語言時一起重畫');
  ok(/new ResizeObserver\(/.test(html) && /if \(!w\) return;/.test(fn('drawTaskMapRoad')), '畫面寬度、大字改變時重畫小路；看不見時不畫');
  ok(/<div id="taskStopModal" role="dialog" aria-modal="true" aria-labelledby="taskStopTitle"/.test(html), '小卡是對話框');
  ok(/deco\('pine'/.test(r) && !/deco\('tree'/.test(r), '地圖用一般的樹（不是聖誕樹）');
}

ok(!/fm-zone m-0/.test(html) && /\.fm-zone \{[^}]*margin: 0 auto;/.test(html), '路牌置中，不蓋到旁邊的樹');

ok(/e\.style\.visibility = solid\.some\(/.test(fn('drawTaskMapRoad')), '放不下時不顯示裝飾，不會疊在牌子下面');
console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
