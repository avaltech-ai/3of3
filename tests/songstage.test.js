// 唱跳音符「小朋友看」歌曲小舞台（2026-12-25 使用者確認示意圖；預設先顯示小朋友看）：
// 今天跳這首（每天固定、隔天換）、換一首、大封面一點就播；一次一首，跳完自動關閉播放器。家長看＝原本的清單，功能不變。
// 執行：node tests/songstage.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); return i < 0 ? '' : html.slice(i, html.indexOf('\n    }\n', i) + 6); }
const need = ['songViewRead', 'setSongView', 'songKidTitle', 'songOfDay', 'songRandomOther', 'songStageSong', 'renderSongStage', 'songStageNext', 'playSongKid'];
if (need.some(n => !fn(n))) { console.log('  ✗ FAIL: 找不到 ' + need.filter(n => !fn(n)).join('、')); process.exit(1); }

console.log('A. 兩種看法');
{
  const read = new Function("const SONG_VIEW_KEY = 'nobel_a_song_view';" + fn('songViewRead') + 'return songViewRead;')();
  const st = v => ({ getItem: () => v });
  ok(read(st(null)) === 'kid' && read(st('x')) === 'kid' && read(st('parent')) === 'parent' && read({ getItem() { throw 1; } }) === 'kid', '預設小朋友看；記得家長看；讀不到也不出錯');
  const s = fn('setSongView');
  ok(/classList\.toggle\('songs-kid', v === 'kid'\)/.test(s) && /aria-pressed/.test(s) && /localStorage\.setItem\(SONG_VIEW_KEY, v\)/.test(s), '切換並記在這台裝置');
  const sec = html.slice(html.indexOf('<section id="tabContent-songs"'), html.indexOf('id="songsBottomPlayBar"') + 200);
  ok(/<section id="tabContent-songs" class="[^"]*songs-kid/.test(sec), '載入時就是小朋友看（不會先閃清單）');
  ok((sec.match(/class="songs-parent-only /g) || []).length === 3 && /\.songs-kid \.songs-parent-only \{ display: none !important; \}/.test(html), '篩選、清單、底部播放列只在家長看出現');
  ok(/#tabContent-songs:not\(\.songs-kid\) #songsKid \{ display: none; \}/.test(html), '小舞台只在小朋友看出現');
  ok(/data-song-view="kid" onclick="setSongView\('kid'\)" aria-pressed="true"/.test(sec) && /data-song-view="parent" onclick="setSongView\('parent'\)" aria-pressed="false"/.test(sec), '兩顆切換鈕');
}

console.log('B. 歌名');
{
  const f = new Function(fn('songKidTitle') + 'return songKidTitle;')();
  ok(f('The rabbit jumps 兔子跳跳跳', false) === '兔子跳跳跳' && f('Kagab Island卡加布列島', false) === '卡加布列島' && f('Little Hand Wulala 小手Wulala', false) === '小手Wulala', '中文介面只留中文');
  ok(f('Happy Little Sun 快樂小太陽（三之三園歌）', false) === '快樂小太陽' && f('Starting from the feet of Taozihjiao 從桃子腳出發（荳荳園長 張意琳 原創）', false) === '從桃子腳出發', '括號裡的說明不顯示');
  ok(f('The rabbit jumps 兔子跳跳跳', true) === 'The rabbit jumps' && f('Great, great, great 棒棒棒', true) === 'Great, great, great', '英文介面只留英文');
  ok(f('YOYO COLORFUL', false) === 'YOYO COLORFUL' && f('小毛驢', true) === '小毛驢' && f('（測試）', false) === '（測試）' && f(null, false) === '', '只有一種語言或空的：照原樣，不會變空白');
}

console.log('C. 選歌');
{
  const api = new Function(fn('songOfDay') + fn('songRandomOther') + 'return { songOfDay, songRandomOther };')();
  const L = Array.from({ length: 35 }, (_, i) => ({ id: 'S' + i }));
  ok(api.songOfDay(L, '2026-12-25') === api.songOfDay(L, '2026-12-25') && api.songOfDay(L, '2026-12-25') !== api.songOfDay(L, '2026-12-26'), '同一天固定、隔天換');
  const seen = new Set(); for (let d = 1; d <= 31; d++) seen.add(api.songOfDay(L, '2027-01-' + ('0' + d).slice(-2)).id); ok(seen.size === 31, '一個月內不重複');
  let same = 0; for (let i = 0; i < 300; i++) if (api.songRandomOther(L, 'S3', Math.random).id === 'S3') same++; ok(same === 0, '換一首：一定換成別首');
  ok(api.songOfDay([], '2026-12-25') === null && api.songRandomOther([{ id: 'a' }], 'a', Math.random).id === 'a' && api.songRandomOther([], 'a', Math.random) === null, '沒有歌、只有一首：不出錯');
}

console.log('D. 播放');
{
  const p = fn('playSongKid');
  ok(/songPlayerQueue = \[song\]/.test(p) && /songPlayerMode = 'kid'/.test(p) && /openSongPlayerFromQueue\(0\)/.test(p), '一次一首，沿用原本的播放視窗');
  const i = html.indexOf('if (e.data === YT.PlayerState.ENDED) {'), e = html.slice(i, i + 260);
  ok(/if \(songPlayerMode === 'kid'\) \{ closeSongPlayer\(\);/.test(e), '跳完自動關閉（不重播、不停在推薦影片）');
  ok(/songRepeatList && songPlayerMode !== 'kid' \? '&loop=1/.test(html), '備用播放方式也不循環');
  ok(/songPlayerMode = queue\.length > 1 \? 'queue' : 'single';/.test(fn('openSongPlayer')), '家長看的連播、循環不變');
}

console.log('E. 畫面');
{
  const r = fn('renderSongStage');
  ok(/<button type="button" class="song-tile/.test(r) && /aria-label="' \+ esc\(/.test(r) && /loading="lazy"/.test(r), '封面是整塊按鈕、有名稱、延遲載入');
  ok(/songJsArg\(|data-song-id="' \+ esc\(/.test(r) && !/onclick="playSongKid\(\\?'/.test(r), '歌曲編號用屬性帶入，不拼進程式');
  ok(/peachEmptyHtml\(/.test(r), '沒有歌曲時顯示桃子提示');
  ok(/renderSongStage\(\)/.test(fn('applySongFilters')), '資料更新、切換語言時一起重畫');
  ok((html.match(/<span class="icon-on-dark">🔄<\/span>/g) || []).length === 2 && /\.icon-on-dark svg \{ stroke: #FFFFFF;/.test(html), '影像記錄、唱跳音符的重新整理圖示改白色');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
