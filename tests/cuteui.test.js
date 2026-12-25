// 全站可愛化 A 包（2026-12-25 使用者：照建議繼續；音效照建議預設關閉）：
// ① 手機上子頁面標題縮成一列、篩選標籤改成可橫向滑動的一排，打開就看得到相簿與歌曲；
// ② 桃子陪你逛：沒有資料、找不到結果時由可愛臉桃子說話；
// ③ 主題活動兩種看法：「小朋友看」（大照片＋一句這週在玩什麼，預設）／「家長看」（原本的課程目標表格）；
// ④ 手機底部導覽列圖示放大，目前頁面的圖示有桃色底；
// ⑤ 可愛音效：預設關閉，森林首頁與手機「更多」可以開關（用瀏覽器內建合成音，不用音檔）。
// 執行：node tests/cuteui.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); if (i < 0) throw new Error('找不到 ' + name); return html.slice(i, html.indexOf('\n    }\n', i) + 6); }
function constLine(name) { const m = html.match(new RegExp('    const ' + name + ' = [^\\n]*\\n')); if (!m) throw new Error('找不到 const ' + name); return m[0]; }
const memStore = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, _m: m }; };
const section = id => { const i = html.indexOf('<section id="tabContent-' + id + '"'); return html.slice(i, html.indexOf('</section>', i)); };

console.log('A. 手機上子頁面標題縮小、篩選標籤橫向滑動');
{
  ['albums', 'songs', 'docs'].forEach(id => ok(/<div class="page-head relative isolate overflow-hidden/.test(section(id)), id + '：標題卡有 page-head'));
  ok((section('albums') + section('songs')).match(/<span class="head-btn-text" data-i18n="(albums|songs)\.refreshBtn">/g).length === 2, '「重新整理」文字在手機上只給報讀軟體（按鈕仍有名稱）');
  ['albumCategoryPills', 'songCategoryPills', 'docCategoryPills'].forEach(id => ok(new RegExp('id="' + id + '"[^>]*class="[^"]*pill-row|class="[^"]*pill-row[^"]*"[^>]*id="' + id + '"').test(html), id + '：pill-row'));
  const m = html.match(/@media \(max-width: 639px\) \{\n      \.page-head \{([\s\S]*?)\n    \}\n/);
  ok(!!m, '手機（640px 以下）專用樣式');
  const css = m ? m[0] : '';
  ok(/\.page-head \{[^}]*flex-direction: row !important/.test(css) && /\.page-head \{[^}]*padding: 0\.75rem 1rem !important/.test(css), '標題卡縮成一列、內距變小');
  ok(/\.page-head p \{ display: none; \}/.test(css), '副標題在手機上收起');
  ok(/\.page-head \.head-btn-text \{[^}]*position: absolute[^}]*clip: rect\(0 0 0 0\)/.test(css), '按鈕文字隱藏但報讀軟體唸得到');
  ok(/\.pill-row \{[^}]*flex-wrap: nowrap !important[^}]*overflow-x: auto/.test(css) && /\.pill-row > \* \{ flex-shrink: 0; \}/.test(css), '篩選標籤一排、可以橫向滑');
  ok(/\.pill-row \{[^}]*mask-image: linear-gradient/.test(css), '右邊淡出，看得出還有更多');
}

console.log('B. 桃子陪你逛（空狀態）');
{
  const pe = new Function('esc', 'stickerSvg', fn('peachEmptyHtml') + '\nreturn peachEmptyHtml;')(s => String(s).replace(/</g, '&lt;').replace(/>/g, '&gt;'), (n, c) => '<svg data-n="' + n + '" class="' + c + '"></svg>');
  const out = pe('找不到<相簿>', '換個關鍵字試試');
  ok(/data-n="peachFace"/.test(out) && /peach-empty/.test(out), '可愛臉桃子');
  ok(out.indexOf('找不到&lt;相簿&gt;') > 0 && out.indexOf('換個關鍵字試試') > 0, '桃子說的話（有跳脫）');
  ok(!/text-slate-400/.test(out), '文字顏色對比足夠（不用淺灰）');
  ok(pe('只有標題', '').indexOf('peach-empty-sub') < 0, '沒有第二句就不放');
  ok(/grid\.innerHTML = peachEmptyHtml\(/.test(html), '影像記錄：找不到相簿時桃子說話');
  ok(/container\.innerHTML = peachEmptyHtml\(emptyTitle, emptySub\)/.test(html), '唱跳音符：找不到歌曲時桃子說話');
  ['themesEmptyState', 'tasksEmptyState', 'trPlanEmpty', 'trArticleEmpty'].forEach(id => {
    const i = html.indexOf('id="' + id + '"'); const seg = html.slice(i, i + 900);
    ok(/peach-wave/.test(seg) && /<svg class="sticker w-16 h-16"/.test(seg) && !/grayscale/.test(seg), id + '：換成揮手的桃子');
  });
  ok(/@keyframes peach-wave/.test(html) && /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.peach-wave/.test(html), '桃子輕輕搖；減少動態效果時不動');
}

console.log('C. 主題活動兩種看法');
{
  const sec = section('themes');
  ok(/<div id="themeViewToggle" role="group"[^>]*aria-label="主題活動的看法"/.test(sec), '切換鈕群組有名稱');
  ok(/<button type="button" data-theme-view="kid" onclick="setThemeView\('kid'\)"[^>]*aria-pressed="true"[^>]*data-i18n="themes\.viewKid"/.test(sec) && /<button type="button" data-theme-view="parent" onclick="setThemeView\('parent'\)"[^>]*aria-pressed="false"[^>]*data-i18n="themes\.viewParent"/.test(sec), '「小朋友看」「家長看」兩顆，預設小朋友看');
  ok(/<p id="themeKidHint"[^>]*data-i18n="themes\.kidHint"/.test(sec), '小朋友看時提示家長可切換');
  ok(/const THEME_VIEW_KEY = 'nobel_a_theme_view';/.test(html), '記住選擇（這台裝置）');
  const api = new Function(constLine('THEME_VIEW_KEY') + fn('themeViewRead') + '\nreturn themeViewRead;')();
  const st = memStore();
  ok(api(st) === 'kid', '預設：小朋友看');
  st.setItem('nobel_a_theme_view', 'parent'); ok(api(st) === 'parent', '記得家長看');
  st.setItem('nobel_a_theme_view', 'x'); ok(api(st) === 'kid', '其他值：小朋友看');
  ok(api({ getItem() { throw new Error('x'); } }) === 'kid', '瀏覽器不給存：小朋友看');
  const sv = fn('setThemeView');
  ok(/classList\.toggle\('themes-kid', v === 'kid'\)/.test(sv) && /setAttribute\('aria-pressed'/.test(sv) && /localStorage\.setItem\(THEME_VIEW_KEY, v\)/.test(sv), '切換：加減 themes-kid、更新 aria-pressed、記住');
  const rt = fn('renderThemes');
  ok(/<div class="theme-goals mt-4/.test(rt), '課程目標表格包在 theme-goals');
  ok(/class="theme-concept-label /.test(rt) && /class="theme-concept-text /.test(rt), '主題概念標籤與內容可分別調整');
  ok(/class="theme-photos mt-4 grid/.test(rt), '照片區有 theme-photos');
  ok(/setThemeView\(themeViewRead\(localStorage\), true\)/.test(rt), '畫列表時套用目前的看法');
  ok(/\.themes-kid \.theme-goals \{ display: none; \}/.test(html) && /\.themes-kid \.theme-concept-label \{ display: none; \}/.test(html), '小朋友看：藏起課程目標與「主題概念」字樣');
  ok(/\.themes-kid \.theme-concept-text \{[^}]*font-size: 1\.15rem/.test(html) && /\.themes-kid \.theme-photos \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/.test(html), '小朋友看：主題一句話放大、照片兩欄大圖');
  ok(/#themesList:not\(\.themes-kid\) ~ #themeKidHint|html:not\(\.x\) #themeKidHint|\.theme-kid-hint-hidden/.test(html) || /hint\.classList\.toggle\('hidden', v !== 'kid'\)/.test(sv), '家長看時隱藏提示');
}

console.log('D. 手機底部導覽列');
{
  const nb = fn('navBtn');
  ok(/iconNode\(icon, 'mnav-icon w-\[1\.65rem\] h-\[1\.65rem\]'\)/.test(nb), '圖示放大（1.4 → 1.65rem）');
  ok(/\.mnav-btn\[aria-current="page"\] \.mnav-icon \{[^}]*background: #FFE4DE/.test(html), '目前頁面的圖示有桃色底');
}

console.log('E. 可愛音效（預設關閉）');
{
  ok(/const SOUND_KEY = 'nobel_a_sound';/.test(html), '存放鍵值');
  const api = new Function(constLine('SOUND_KEY') + fn('soundOn') + '\nreturn soundOn;')();
  const st = memStore();
  ok(api(st) === false, '預設關閉');
  st.setItem('nobel_a_sound', '1'); ok(api(st) === true, '開啟後記得');
  ok(api({ getItem() { throw new Error('x'); } }) === false, '瀏覽器不給存：關閉');
  const ps = fn('playSound');
  ok(/if \(!soundOn\(localStorage\)\) return;/.test(ps) && /AudioContext \|\| window\.webkitAudioContext/.test(ps) && /createOscillator/.test(ps) && /catch \(e\)/.test(ps), '只在開啟時播放；用瀏覽器合成音；失敗不報錯');
  ok(/const SOUND_NOTES = \{ tap: \[/.test(html) && /stamp: \[/.test(html) && /done: \[/.test(html), '幾種短音：點一下、拿到圖章、完成');
  const fh = html.slice(html.indexOf('<div id="forestHome"'), html.indexOf('<!-- /forestHome -->'));
  ok(/<button type="button" id="soundToggleBtn" onclick="toggleSound\(\)"[^>]*aria-pressed="false"/.test(fh), '森林首頁有音效開關（aria-pressed）');
  const tg = fn('toggleSound');
  ok(/localStorage\.setItem\(SOUND_KEY, on \? '1' : '0'\)/.test(tg) && /syncSoundBtn\(\)/.test(tg) && /if \(on\) playSound\('tap'\)/.test(tg), '切換：記住、更新按鈕、開啟時響一聲');
  ok(/t\('sound\.on'\)/.test(fn('syncSoundBtn')) && /t\('sound\.off'\)/.test(fn('syncSoundBtn')), '按鈕文字「音效：開／關」');
  ok(/tools\.appendChild\(tile\('bell', t\('sound\.tile'\)/.test(html), '手機「更多」也有音效開關');
  ok(/playSound\('stamp'\)/.test(fn('stampClaimToday')) && /playSound\('done'\)/.test(fn('toggleTaskDone')) && /playSound\('tap'\)/.test(fn('forestGo')), '拆圖章、完成任務、點地圖站點時發聲');
}

console.log('F. 中英文字');
{
  const zt = html.indexOf("        themes: {"), et = html.indexOf("        themes: {", zt + 10);
  ['viewKid', 'viewParent', 'kidHint'].forEach(k => ok(new RegExp('\\b' + k + ": '").test(html.slice(zt, zt + 3000)) && new RegExp('\\b' + k + ": '").test(html.slice(et, et + 3000)), '中英：themes.' + k));
  const zs = html.indexOf('        sound: {'), es = html.indexOf('        sound: {', zs + 10);
  ['on', 'off', 'tile'].forEach(k => ok(zs > 0 && es > zs && new RegExp('\\b' + k + ": '").test(html.slice(zs, zs + 300)) && new RegExp('\\b' + k + ": '").test(html.slice(es, es + 300)), '中英：sound.' + k));
  const re = /<script>([\s\S]*?)<\/script>/g; let mm, bad = 0; while ((mm = re.exec(html))) { try { new Function(mm[1]); } catch (e) { bad++; } }
  ok(bad === 0, '頁面內的程式都能正確解析');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
