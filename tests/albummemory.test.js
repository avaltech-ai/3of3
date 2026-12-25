// 影像記錄「翻一張回憶」（2026-12-25 使用者確認示意圖，放在頁面最上面）：
// 三張牌選一張，翻出一張班級照片＋桃子問一句話。照片只用相簿封面輪換的那批（coverCandidates），不另外公開照片；排除親職講座。
// 執行：node tests/albummemory.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); return i < 0 ? '' : html.slice(i, html.indexOf('\n    }\n', i) + 6); }
const need = ['memPool', 'memPick', 'memTitle', 'memQuestion', 'renderAlbumMemory', 'memFlip', 'memPhotoError', 'memOpenAlbum'];
if (need.some(n => !fn(n))) { console.log('  ✗ FAIL: 找不到 ' + need.filter(n => !fn(n)).join('、')); process.exit(1); }
const qi = html.indexOf('    const MEM_QUESTIONS = {'), qsrc = html.slice(qi, html.indexOf('\n    };\n', qi) + 7);
const Q = new Function(qsrc + 'return MEM_QUESTIONS;')();
const ID = n => 'photo_' + String(n).padStart(8, '0');

console.log('A. 照片來源');
{
  const pool = new Function((html.match(/const MEM_SKIP = .*;/) || [''])[0] + fn('memPool') + 'return memPool;')();
  const L = [{ id: 'a', category: '幸福廚房', coverCandidates: [ID(1), ID(2), '"><img src=x>', 5] }, { id: 'b', category: '親職講座', coverCandidates: [ID(3)] }, { id: 'c', category: '生活日常' }];
  ok(JSON.stringify(pool(L)) === JSON.stringify([{ album: 'a', photo: ID(1) }, { album: 'a', photo: ID(2) }]), '只用封面候選照片；排除親職講座；不合格的編號略過');
  ok(pool(null).length === 0, '沒有相簿不出錯');
  const src = need.map(fn).join('\n');
  ok(!/callBackend\(/.test(src), '翻牌不向後端多要照片');
}

console.log('B. 選照片');
{
  const pick = new Function(fn('memPick') + 'return memPick;')();
  const P = []; for (let a = 0; a < 3; a++) for (let i = 0; i < (a ? 2 : 40); i++) P.push({ album: 'A' + a, photo: ID(a * 100 + i) });
  const seen = {}; let dup = 0; const cnt = { A0: 0, A1: 0, A2: 0 };
  for (let i = 0; i < 6; i++) { const x = pick(P, seen, Math.random); if (seen[x.photo]) dup++; seen[x.photo] = 1; }
  ok(dup === 0, '看過的先不重複');
  for (let i = 0; i < 3000; i++) cnt[pick(P, {}, Math.random).album]++;
  ok(Object.values(cnt).every(n => n > 800), '先選相簿再選照片：照片多的相簿不會一直出現');
  const all = {}; P.forEach(x => { all[x.photo] = 1; });
  ok(!!pick(P, all, Math.random) && pick([], {}, Math.random) === null, '全部看過就重新開始；沒有照片回傳空');
}

console.log('C. 標題與提問');
{
  const T = new Function(fn('memTitle') + 'return memTitle;')();
  const eq = (a, n, y, m) => { const r = T(a); return r.name === n && r.year === y && r.month === m; };
  ok(eq('2026.10 諾貝爾 A 十月份幸福廚房（布丁蛋糕）', '十月份幸福廚房（布丁蛋糕）', 2026, 10), '去掉日期與班名');
  ok(eq('2026.1030 諾貝爾 A 戶外踏訪@新北市立圖書館三峽北大分館', '戶外踏訪@新北市立圖書館三峽北大分館', 2026, 10) && eq('2026.09 桃子腳幼兒園九月慶生活動', '九月慶生活動', 2026, 9), '有日期、有園名也可以');
  ok(eq('校外教學', '校外教學', 0, 0) && eq('2026.10', '2026.10', 2026, 10) && eq('', '', 0, 0), '沒有日期或只有日期：不會變空白');
  const cats = ['主題活動', '生活日常', '學習區', '大肌肉活動', '戶外踏訪', '幸福廚房', '慶生會', '節慶活動', '其他'];
  ok(cats.every(c => Q[c] && Q[c].length >= 3), '每個類別至少 3 句');
  const all = [].concat(...Object.values(Q));
  ok(all.every(q => q.length === 2 && /？$/.test(q[0]) && q[0].length <= 18 && /\?$/.test(q[1])), '都是短問句，中英文都有');
  ok(new Set(all.map(q => q[0])).size === all.length, '問句不重複');
  const mq = new Function(qsrc + fn('memQuestion') + 'return memQuestion;')();
  ok(mq('幸福廚房', false, () => 0) === Q['幸福廚房'][0][0] && mq('沒看過的類別', true, () => 0) === Q['其他'][0][1], '新類別用通用問句');
}

console.log('D. 畫面');
{
  const r = fn('renderAlbumMemory');
  const sec = html.slice(html.indexOf('<section id="tabContent-albums"'), html.indexOf('id="albumsGrid"'));
  ok(sec.indexOf('id="albumMemory"') > 0 && sec.indexOf('id="albumMemory"') < sec.indexOf('id="albumFilter-keyword"'), '放在搜尋與相簿列表上面');
  ok((r.match(/onclick="memFlip\(\)"/g) || []).length >= 2 && /aria-label="/.test(r), '三張牌與「再翻一張」都是按鈕、有名稱');
  ok(/object-fit: contain/.test(html.slice(html.indexOf('.mem-photo img'), html.indexOf('.mem-photo img') + 200)), '照片完整顯示，不裁掉頭');
  ok(/onerror="memPhotoError\(\)"/.test(r) && /memState\.tries/.test(fn('memPhotoError')), '照片載入失敗：自動換一張，連續失敗就停');
  ok(/dataset\.key === key/.test(r), '搜尋相簿時不會重畫、照片不閃');
  ok(/aria-live="polite"/.test(r), '翻到新照片時報讀軟體會念');
  ok(/openAlbumPhotos\(/.test(fn('memOpenAlbum')), '看整本相簿：沿用原本的相簿視窗');
  ok(/@media \(prefers-reduced-motion: reduce\) \{ \.mem-in \{ animation: none; \} \}/.test(html), '減少動態效果時不翻轉');
}

ok(/memRedraw\(!auto\)/.test(fn('memFlip')) && /memRedraw\(false\)/.test(fn('memPhotoError')) && /contains\(document\.activeElement\)/.test(fn('memRedraw')), '換照片後鍵盤焦點留在這一區');
ok(/en && tx\(alb\.title\) === alb\.title \? \{ name: tn\(alb\.category\)/.test(fn('renderAlbumMemory')), '英文介面：相簿名稱沒有翻譯時顯示類別英文');
ok(/setTimeout\(function\(\) \{ if \(memState\.photo === cur\) memFlip\(true\); \}, 900 \* memState\.tries\)/.test(fn('memPhotoError')), '重試前先等一下；這段時間使用者自己翻了就不再換');
console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
