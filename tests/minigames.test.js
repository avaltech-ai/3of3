// 遊戲館（2026-12-25 使用者：移除刷牙洗手、翻牌記憶改成遊戲館、再加幾個簡單的小遊戲）：
// 翻牌記憶、找一找、影子猜猜看、數一數、接下來是誰、戳泡泡。不用認字、答錯不扣分、沒有時間限制；一回合 5 題。
// 每種遊戲每天最多 1 枚遊戲章、全部加起來每天最多 2 枚；全部遊戲合計每玩 5 回合提醒休息，家長答對算術題才繼續。紀錄只存在這台裝置。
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

console.log('D. 出題 quizMake');
{
  const api = new Function(constBlock('STAMP_POOL') + constBlock('QUIZ_POOL') + constBlock('SHADOW_POOL') + constBlock('QUIZ_LEN') + fn('quizMake') + '\nreturn { quizMake, QUIZ_POOL, SHADOW_POOL, QUIZ_LEN, STAMP_POOL };')();
  const names = api.STAMP_POOL.map(x => x[0]);
  ok(api.QUIZ_LEN === 5, '一回合 5 題');
  ok(api.QUIZ_POOL.length >= 16 && api.QUIZ_POOL.every(x => names.indexOf(x) >= 0) && ['hearts', 'confetti', 'abc', 'dice', 'broccoli'].every(x => api.QUIZ_POOL.indexOf(x) < 0), '題目圖案都有名稱，排除容易混淆的');
  ok(api.SHADOW_POOL.length >= 8 && api.SHADOW_POOL.every(x => names.indexOf(x) >= 0) && !(api.SHADOW_POOL.includes('apple') && api.SHADOW_POOL.includes('peach')) && !(api.SHADOW_POOL.includes('tree') && api.SHADOW_POOL.includes('broccoli')), '影子只用外形分得出來的圖案');
  let bad = { find: 0, shadow: 0, count: 0, pattern: 0 };
  const uniq = a => new Set(a).size === a.length;
  for (let k = 0; k < 300; k++) for (let i = 0; i < 5; i++) {
    const f = api.quizMake('find', i, Math.random); if (!(f.options.length === [4, 4, 6, 6, 9][i] && uniq(f.options) && f.options[f.answer] === f.icon)) bad.find++;
    const s = api.quizMake('shadow', i, Math.random); if (!(s.options.length === 3 && uniq(s.options) && s.options[s.answer] === s.icon && api.SHADOW_POOL.includes(s.icon))) bad.shadow++;
    const c = api.quizMake('count', i, Math.random); if (!(c.n >= 1 && c.n <= [3, 4, 5, 6, 8][i] && c.options.length === 3 && uniq(c.options) && c.options.every(v => v >= 1) && c.options[c.answer] === c.n)) bad.count++;
    const p = api.quizMake('pattern', i, Math.random);
    const s2 = p.seq.concat(p.options[p.answer]); const per = [2, 3].some(d => s2.every((v, x) => x < d || v === s2[x - d]));
    if (!(p.options.length === 3 && uniq(p.options) && p.seq.length >= 4 && per)) bad.pattern++;
  }
  ok(bad.find === 0, '找一找：4→9 個選項、不重複、正好一個答案');
  ok(bad.shadow === 0, '影子猜猜看：3 選 1');
  ok(bad.count === 0, '數一數：由 1～3 慢慢到 1～8，三個不同的數字');
  ok(bad.pattern === 0, '接下來是誰：答案真的符合規律');
}

console.log('E. 遊戲章 stampGameAward');
{
  const award = new Function(fn('stampGameAward') + '\nreturn stampGameAward;')();
  let r = award({ items: [] }, 'memory', '2026-12-25', '');
  ok(r.got && r.got.id === 'g:memory:2026-12-25' && r.got.kind === 'game' && r.got.icon === 'dice' && r.got.title === 'memory' && r.data.items.length === 1, '翻牌過關：今天的遊戲章（骰子）');
  ok(award(r.data, 'memory', '2026-12-25', '').got === null, '同一天再過關：不再給（每天上限）');
  r = award(r.data, 'find', '2026-12-25', ''); ok(r.got && r.got.id === 'g:find:2026-12-25' && r.got.icon === 'magnifier', '另一個遊戲：第 2 枚');
  ok(award(r.data, 'count', '2026-12-25', '').got === null, '每天最多 2 枚遊戲章（不鼓勵一直玩）');
  ok(award(r.data, 'story', '2026-12-25', '').got !== null, '故事章另外算');
  ok(award(r.data, 'count', '2026-12-26', '').got !== null, '隔天重新算');
  ok(award({ items: [] }, 'brush', '2026-12-25', 'am').got === null, '刷牙章不再發');
  ok(award(r.data, 'nope', '2026-12-25', '').got === null, '不認得的遊戲：不給');
  const b = fn('stampBadgeHtml'), n = fn('stampName');
  ok(/item\.kind === 'game'/.test(b) && /stamp-game/.test(b) && /\.stamp-game \{/.test(html), '圖章冊：遊戲章有自己的樣式');
  ok(/item\.kind === 'game'/.test(n) && /t\('game\.name_' \+ item\.title\)/.test(n) && /'brush', 'wash'/.test(n) && /name_brush: '刷牙'/.test(html) && /name_wash: '洗手'/.test(html), '章的名稱；以前拿到的刷牙、洗手章仍能顯示');
}

console.log('F. 畫面');
{
  const fh = html.slice(html.indexOf('<div id="forestHome"'), html.indexOf('<!-- /forestHome -->'));
  ok(/<div id="gameRow"/.test(fh), '森林首頁有小遊戲區（簡潔模式一起收起）');
  ok(/<button type="button" onclick="openGame\(\)"/.test(fh) && /data-i18n="game\.hall">遊戲館</.test(fh) && !/刷牙洗手/.test(html) && !/startTimer|TIMER_META|timer-ring/.test(html), '首頁一個「遊戲館」入口；刷牙洗手計時器已移除');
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
  ok(/gameFinish\('memory'/.test(oc) && /gameRoundsAdd\(localStorage, today\)/.test(fn('gameFinish')) && /gameAward\(game, ''\)/.test(fn('gameFinish')) && /stampGameAward\(stampsRead\(localStorage\), game, getTodayDateStr\(\), slot\)/.test(fn('gameAward')), '過關：記一回合、試著給遊戲章');
  ok(/gameNeedRest\(rounds\)/.test(fn('gameFinish')) && /showGameRest\(\)/.test(fn('gameFinish')), '所有遊戲合計每 5 回合：休息提示');
  ok(/playSound\('done'\)/.test(oc) && /playSound\('tap'\)/.test(oc), '翻牌、過關有音效（音效開著才響）');
  const sr = fn('showGameRest');
  ok(/parentGateQuestion\(Math\.random\)/.test(sr) && /onclick="closeGame\(\)"/.test(sr) && /onclick="parentGateAnswer\(/.test(sr), '休息畫面：「好，休息一下」與家長算術題');
  ok(/t\('game\.restTitle'\)/.test(sr) && /t\('game\.parentAsk'/.test(sr), '桃子說「眼睛休息一下」、請家長回答');
  const pg = fn('parentGateAnswer');
  ok(/if \(v === gameGate\.answer\)/.test(pg) && /renderGameMenu\(\)|startMemory\(/.test(pg) && /t\('game\.parentWrong'\)/.test(pg), '答對才回到遊戲；答錯提示');
  const hall = fn('renderGameMenu');
  ok(['memory', 'find', 'shadow', 'count', 'pattern', 'bubble'].every(g => new RegExp("\\['" + g + "',").test(html.slice(html.indexOf('    const GAME_LIST = '), html.indexOf('    const GAME_LIST = ') + 700))) && /GAME_LIST/.test(hall), '遊戲館有 6 個遊戲');
  const q = fn('renderQuiz'), a = fn('quizAnswer');
  ok(/gameAskHtml\(quizAsk\(\)\)/.test(q) && /data-speak-key="game" onclick="speakQuiz\(\)"/.test(fn('gameAskHtml')), '題目可以按「唸給我聽」（孩子不用認字）');
  ok(/<button type="button" class="quiz-opt/.test(q) && /aria-label="'/.test(q), '選項是按鈕、有名稱');
  ok(/quiz\.lock/.test(a) && /t\('game\.tryAgain'\)/.test(a) && !/quiz = null|gameFinish/.test(a.slice(0, a.indexOf('quiz.lock = true'))), '答錯：請孩子再試，不扣分也不結束');
  ok(/if \(quiz !== cur\) return;/.test(a), '等待換題時關掉視窗，不會跳出下一題');
  ok(/quiz = null/.test(fn('closeGame')) && /bubbles = null/.test(fn('closeGame')) && /speechStop\(\)/.test(fn('closeGame')), '關閉時結束遊戲、停止朗讀');
  ok(/prefers-reduced-motion: reduce\)\s*\{[^@]*\.bubble-btn[^}]*animation: none/.test(html), '減少動態效果時，泡泡不飄動');
  ok(/@keyframes memory-pop/.test(html) && /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.memory-card/.test(html), '翻牌動畫；減少動態效果時不動');
}

console.log('G. 中英文字');
{
  const zi = html.indexOf('        game: {'), ei = html.indexOf('        game: {', zi + 10);
  const zh = html.slice(zi, zi + 3500), en = html.slice(ei, ei + 3500);
  ['hall', 'hallOpen', 'memory', 'find', 'shadow', 'count', 'pattern', 'bubble', 'easy', 'normal', 'hard', 'cardHidden', 'moves', 'win', 'gotStamp', 'again', 'back', 'restTitle', 'restBody', 'restOk', 'parentAsk', 'parentWrong', 'askFind', 'askShadow', 'askCount', 'askPattern', 'askBubble', 'tryAgain', 'right', 'quizNo', 'quizWin', 'name_memory', 'name_brush', 'name_wash', 'name_story', 'name_find', 'name_shadow', 'name_count', 'name_pattern', 'name_bubble'].forEach(k => ok(new RegExp('\\b' + k + ": '").test(zh) && new RegExp('\\b' + k + ": '").test(en), 'game.' + k));
  const re = /<script>([\s\S]*?)<\/script>/g; let mm, bad = 0; while ((mm = re.exec(html))) { try { new Function(mm[1]); } catch (e) { bad++; } }
  ok(bad === 0, '頁面內的程式都能正確解析');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
