// 小遊戲（2026-12-25 使用者：開始做小遊戲；五局休息提示、家長可自行決定是否繼續；音效照建議預設關閉）：
// 森林首頁圖章列下方「小遊戲」：① 翻牌記憶（簡單 3 對、普通 6 對、困難 8 對，用網站的手繪圖示）；
// ② 刷牙／洗手計時器（刷牙 2 分鐘分 6 步、洗手 30 秒「內外夾弓大立腕」，桃子帶著做）。
// 每天：翻牌記憶過關拿 1 枚遊戲章、刷牙早晚各 1 枚、洗手 1 枚（收進同一本圖章冊）。
// 每玩 5 局翻牌，桃子提醒休息；家長答對簡單算術題才繼續（小朋友不容易自己按掉）。紀錄只存在這台裝置。
// 執行：node tests/minigames.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); if (i < 0) throw new Error('找不到 ' + name); return html.slice(i, html.indexOf('\n    }\n', i) + 6); }
function constBlock(name) { const i = html.indexOf('    const ' + name + ' = '); if (i < 0) throw new Error('找不到 const ' + name); const end = html.indexOf(';\n', i); return html.slice(i, end + 2); }
const memStore = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, _m: m }; };
const seq = arr => { let i = 0; return () => arr[i++ % arr.length]; };

console.log('A. 翻牌記憶：發牌 memoryDeal');
{
  const pre = constBlock('STAMP_POOL') + constBlock('MEMORY_LEVELS');
  const deal = new Function(pre + fn('memoryDeal') + '\nreturn { memoryDeal, MEMORY_LEVELS, STAMP_POOL };')();
  ok(JSON.stringify(deal.MEMORY_LEVELS) === '{"easy":{"pairs":3,"cols":3},"normal":{"pairs":6,"cols":4},"hard":{"pairs":8,"cols":4}}', '三種難度：簡單 3 對（3 欄）、普通 6 對（4 欄）、困難 8 對（4 欄）');
  ['easy', 'normal', 'hard'].forEach(lv => {
    const cards = deal.memoryDeal(lv, Math.random);
    const n = deal.MEMORY_LEVELS[lv].pairs;
    const cnt = {}; cards.forEach(c => { cnt[c] = (cnt[c] || 0) + 1; });
    ok(cards.length === n * 2 && Object.keys(cnt).length === n && Object.values(cnt).every(v => v === 2), lv + '：' + n * 2 + ' 張，每種圖剛好兩張');
  });
  const pool = deal.STAMP_POOL.map(p => p[0]);
  ok(deal.memoryDeal('hard', Math.random).every(c => pool.indexOf(c) >= 0), '圖案都來自 24 款手繪圖示');
  const a = deal.memoryDeal('normal', seq([0.1, 0.7, 0.3, 0.9, 0.5])), b = deal.memoryDeal('normal', seq([0.1, 0.7, 0.3, 0.9, 0.5]));
  ok(JSON.stringify(a) === JSON.stringify(b), '同樣的亂數得到同樣的牌（可測試）');
  ok(deal.memoryDeal('xx', Math.random).length === 6, '不認得的難度：用簡單');
}

console.log('B. 翻牌規則 memoryFlip');
{
  const flip = new Function(fn('memoryFlip') + '\nreturn memoryFlip;')();
  const mk = icons => ({ cards: icons.map(i => ({ icon: i, open: false, done: false })), first: null, moves: 0 });
  let s = mk(['a', 'b', 'a', 'b']), r;
  r = flip(s, 0); ok(r.event === 'first' && r.state.cards[0].open && r.state.first === 0 && s.cards[0].open === false, '翻第一張：打開、記下；不改動原本的狀態');
  r = flip(r.state, 0); ok(r.event === 'ignore', '同一張再按：不算');
  r = flip(r.state, 2); ok(r.event === 'match' && r.state.cards[0].done && r.state.cards[2].done && r.state.first === null && r.state.moves === 1, '翻到一樣的：配對成功、算一步');
  r = flip(r.state, 0); ok(r.event === 'ignore', '已配對的牌：不能再翻');
  r = flip(r.state, 1); r = flip(r.state, 3); ok(r.event === 'win' && r.state.moves === 2 && r.state.cards.every(c => c.done), '全部配完：過關');
  s = mk(['a', 'b', 'a', 'b']); r = flip(s, 0); r = flip(r.state, 1);
  ok(r.event === 'miss' && r.state.cards[0].open && r.state.cards[1].open && r.state.lock === true && r.state.moves === 1, '翻錯：兩張先打開讓孩子看，鎖住');
  ok(flip(r.state, 2).event === 'ignore', '鎖住時不能再翻');
  const cover = new Function(fn('memoryCover') + '\nreturn memoryCover;')();
  const c = cover(r.state); ok(!c.cards[0].open && !c.cards[1].open && c.lock === false && c.first === null, '翻錯後蓋回去、解鎖');
}

console.log('C. 每 5 局提醒休息、家長算術題');
{
  const api = new Function(constBlock('GAME_ROUNDS_KEY') + constBlock('GAME_REST_EVERY') + fn('gameRoundsRead') + fn('gameRoundsAdd') + fn('gameNeedRest') + fn('parentGateQuestion') + '\nreturn { gameRoundsRead, gameRoundsAdd, gameNeedRest, parentGateQuestion };')();
  ok(/const GAME_REST_EVERY = 5;/.test(html), '每 5 局提醒一次');
  const st = memStore();
  ok(api.gameRoundsRead(st, '2026-12-25') === 0, '一開始 0 局');
  for (let i = 0; i < 5; i++) api.gameRoundsAdd(st, '2026-12-25');
  ok(api.gameRoundsRead(st, '2026-12-25') === 5, '玩了 5 局');
  ok(api.gameRoundsRead(st, '2026-12-26') === 0, '隔天重新算');
  ok(!api.gameNeedRest(0) && !api.gameNeedRest(4) && api.gameNeedRest(5) && !api.gameNeedRest(6) && api.gameNeedRest(10), '第 5、10…局後提醒');
  st.setItem('nobel_a_game_rounds', '{壞掉'); ok(api.gameRoundsRead(st, '2026-12-25') === 0, '資料壞掉：不報錯');
  const q = api.parentGateQuestion(seq([0.2, 0.6, 0.1, 0.9, 0.4, 0.3]));
  ok(q.a >= 3 && q.a <= 9 && q.b >= 3 && q.b <= 9 && q.answer === q.a + q.b, '算術題：兩個 3～9 的數相加');
  ok(q.choices.length === 3 && new Set(q.choices).size === 3 && q.choices.indexOf(q.answer) >= 0, '三個不同選項，其中一個是答案');
  for (let k = 0; k < 30; k++) { const x = api.parentGateQuestion(Math.random); if (!(x.choices.length === 3 && new Set(x.choices).size === 3 && x.choices.indexOf(x.answer) >= 0 && x.choices.every(v => v > 0))) { ok(false, '隨機出題 30 次都合法'); break; } if (k === 29) ok(true, '隨機出題 30 次都合法'); }
}

console.log('D. 刷牙／洗手計時器');
{
  const pre = constBlock('TIMER_META');
  const api = new Function(pre + fn('timerStepAt') + fn('brushSlot') + '\nreturn { TIMER_META, timerStepAt, brushSlot };')();
  const sum = k => api.TIMER_META[k].steps.reduce((a, s) => a + s.sec, 0);
  ok(sum('brush') === 120 && api.TIMER_META.brush.steps.length === 6, '刷牙：6 步共 120 秒');
  ok(sum('wash') === 28 && api.TIMER_META.wash.steps.length === 7, '洗手：內外夾弓大立腕 7 步共 28 秒');
  ok(api.TIMER_META.brush.icon === 'tooth' && api.TIMER_META.wash.icon === 'soap', '圖示：牙齒、肥皂');
  ok(api.timerStepAt(api.TIMER_META.brush, 0) === 0 && api.timerStepAt(api.TIMER_META.brush, 19) === 0 && api.timerStepAt(api.TIMER_META.brush, 20) === 1 && api.timerStepAt(api.TIMER_META.brush, 119) === 5 && api.timerStepAt(api.TIMER_META.brush, 999) === 5, '依經過秒數算出現在第幾步');
  ok(api.brushSlot(7) === 'am' && api.brushSlot(14) === 'am' && api.brushSlot(15) === 'pm' && api.brushSlot(21) === 'pm', '刷牙分早上（15 點前）、晚上');
}

console.log('E. 遊戲章 stampGameAward');
{
  const award = new Function(fn('stampGameAward') + '\nreturn stampGameAward;')();
  let r = award({ items: [] }, 'memory', '2026-12-25', '');
  ok(r.got && r.got.id === 'g:memory:2026-12-25' && r.got.kind === 'game' && r.got.icon === 'dice' && r.got.title === 'memory' && r.data.items.length === 1, '翻牌過關：今天的遊戲章（骰子）');
  ok(award(r.data, 'memory', '2026-12-25', '').got === null, '同一天再過關：不再給（每天上限）');
  r = award(r.data, 'brush', '2026-12-25', 'am'); ok(r.got.id === 'g:brush:2026-12-25:am' && r.got.icon === 'tooth', '早上刷牙章');
  r = award(r.data, 'brush', '2026-12-25', 'pm'); ok(r.got.id === 'g:brush:2026-12-25:pm', '晚上刷牙章（早晚各一）');
  r = award(r.data, 'wash', '2026-12-25', ''); ok(r.got.icon === 'soap', '洗手章');
  ok(award(r.data, 'nope', '2026-12-25', '').got === null, '不認得的遊戲：不給');
  const b = fn('stampBadgeHtml'), n = fn('stampName');
  ok(/item\.kind === 'game'/.test(b) && /stamp-game/.test(b) && /\.stamp-game \{/.test(html), '圖章冊：遊戲章有自己的樣式');
  ok(/item\.kind === 'game'/.test(n) && /t\('game\.name_' \+ item\.title\)/.test(n), '名稱：翻牌記憶／刷牙／洗手');
}

console.log('F. 畫面');
{
  const fh = html.slice(html.indexOf('<div id="forestHome"'), html.indexOf('<!-- /forestHome -->'));
  ok(/<div id="gameRow"/.test(fh), '森林首頁有小遊戲區（簡潔模式一起收起）');
  ok(/<button type="button" onclick="openGame\('memory'\)"/.test(fh) && /<button type="button" onclick="openGame\('timer'\)"/.test(fh), '「翻牌記憶」「刷牙洗手」兩顆入口');
  ok(/<div id="gameModal" role="dialog" aria-modal="true" aria-labelledby="gameTitle"/.test(html), '遊戲視窗是對話框');
  const mi = html.indexOf('<div id="gameModal"'); const m = html.slice(mi, mi + 3000);
  ok(/<button type="button" onclick="closeGame\(\)"[^>]*aria-label="關閉"/.test(m), '關閉鈕（Esc 也會按到）');
  ok(/id="gameBody"/.test(m) && /aria-live="polite"/.test(m), '遊戲內容區；狀態變化會被報讀');
  const rm = fn('renderMemory');
  ok(/<button type="button" class="memory-card/.test(rm) && /data-i="' \+ i \+ '"/.test(rm) && /onclick="onMemoryCard\(\+this\.dataset\.i\)"/.test(rm), '每張牌是按鈕（鍵盤可操作）');
  ok(/aria-label="' \+ esc\(/.test(rm) && /t\('game\.cardHidden'/.test(rm), '蓋著的牌唸「第 N 張，蓋著」，打開唸圖名');
  ok(/grid-template-columns: repeat\(' \+ lv\.cols \+ ', minmax\(0, 1fr\)\)/.test(rm), '依難度排成 3 或 4 欄');
  const oc = fn('onMemoryCard');
  ok(/setTimeout\(function\(\) \{ memoryGame = memoryCover\(memoryGame\); renderMemory\(\); \}, 900\)/.test(oc), '翻錯 0.9 秒後蓋回');
  ok(/gameRoundsAdd\(localStorage, today\)/.test(oc) && /gameAward\('memory', ''\)/.test(oc) && /stampGameAward\(stampsRead\(localStorage\), game, getTodayDateStr\(\), slot\)/.test(fn('gameAward')), '過關：記一局、試著給遊戲章（每天上限由 stampGameAward 把關）');
  ok(/gameNeedRest\(rounds\)/.test(oc) && /showGameRest\(\)/.test(oc), '每 5 局：休息提示');
  ok(/playSound\('done'\)/.test(oc) && /playSound\('tap'\)/.test(oc), '翻牌、過關有音效（音效開著才響）');
  const sr = fn('showGameRest');
  ok(/parentGateQuestion\(Math\.random\)/.test(sr) && /onclick="closeGame\(\)"/.test(sr) && /onclick="parentGateAnswer\(/.test(sr), '休息畫面：「好，休息一下」與家長算術題');
  ok(/t\('game\.restTitle'\)/.test(sr) && /t\('game\.parentAsk'/.test(sr), '桃子說「眼睛休息一下」、請家長回答');
  const pg = fn('parentGateAnswer');
  ok(/if \(v === gameGate\.answer\)/.test(pg) && /renderGameMenu\(\)|startMemory\(/.test(pg) && /t\('game\.parentWrong'\)/.test(pg), '答對才回到遊戲；答錯提示');
  const st = fn('startTimer'), tk = fn('timerTick');
  ok(/setInterval\(timerTick, 1000\)/.test(st), '計時器每秒走一次');
  ok(/timerStepAt\(/.test(tk) && /finishTimer\(\)/.test(tk), '自動換步驟、時間到完成');
  const ft = fn('finishTimer');
  ok(/stampGameAward\(stampsRead\(localStorage\), timerGame\.kind, today, timerGame\.kind === 'brush' \? brushSlot\(new Date\(\)\.getHours\(\)\) : ''\)/.test(ft), '完成：刷牙早晚各一、洗手一枚');
  ok(/clearInterval\(timerGame\.iv\)/.test(fn('stopTimer')) && /stopTimer\(\)/.test(fn('closeGame')), '關掉視窗時停止計時（不會在背景一直跑）');
  ok(/role="timer"/.test(fn('renderTimer')) || /role="timer"/.test(m), '倒數有 timer 語意');
  ok(/@keyframes memory-pop/.test(html) && /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.memory-card/.test(html), '翻牌動畫；減少動態效果時不動');
}

console.log('G. 中英文字');
{
  const zi = html.indexOf('        game: {'), ei = html.indexOf('        game: {', zi + 10);
  const zh = html.slice(zi, zi + 3500), en = html.slice(ei, ei + 3500);
  ['title', 'memory', 'timer', 'easy', 'normal', 'hard', 'cardHidden', 'moves', 'win', 'gotStamp', 'again', 'back', 'restTitle', 'restBody', 'restOk', 'parentAsk', 'parentWrong', 'brush', 'wash', 'start', 'pause', 'resume', 'stop', 'done', 'name_memory', 'name_brush', 'name_wash'].forEach(k => ok(zi > 0 && ei > zi && new RegExp('\\b' + k + ": '").test(zh) && new RegExp('\\b' + k + ": '").test(en), '中英：game.' + k));
  const re = /<script>([\s\S]*?)<\/script>/g; let mm, bad = 0; while ((mm = re.exec(html))) { try { new Function(mm[1]); } catch (e) { bad++; } }
  ok(bad === 0, '頁面內的程式都能正確解析');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
