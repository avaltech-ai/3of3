// 歌曲毛玻璃播放視窗盡量放大（2026-12-18 使用者：「讓毛玻璃播放視窗盡量最大化」）：
// 原本面板寬度上限 max-w-3xl（約 912px），大螢幕上四周留很多空白。
// 改成：寬度盡量撐滿，但受「視窗高度」限制，讓 16:9 影片＋標題列＋控制列整個放得進畫面、不用捲動。
// 執行：node tests/songplayersize.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };

const mi = html.indexOf('<div id="songPlayerModal"');
const modalTag = html.slice(mi, html.indexOf('>', mi) + 1);
const pi = html.indexOf('<div id="songPlayerPanel"');
const panelTag = pi > 0 ? html.slice(pi, html.indexOf('>', pi) + 1) : '';

console.log('A. 版面');
ok(pi > mi && pi - mi < 1200, '面板有 id="songPlayerPanel"，緊接在背景遮罩裡');
ok(/class="[^"]*\bsong-player-panel\b/.test(panelTag), '面板套用 .song-player-panel');
ok(!/max-w-3xl/.test(panelTag), '拿掉 max-w-3xl 的寬度上限');
ok(/\bp-2 sm:p-4\b/.test(modalTag) && !/p-3 sm:p-6/.test(modalTag), '遮罩四周留白縮小（p-2／sm:p-4）');
ok(/role="dialog" aria-modal="true" aria-labelledby="songPlayerTitle"/.test(modalTag), '外層 dialog 語意不變');

console.log('B. 寬度依畫面高度計算（16:9）');
const m = html.match(/\.song-player-panel\s*\{([^}]*)\}/);
ok(!!m && /width:\s*100%/.test(m[1]), '寬度預設撐滿');
ok(!!m && /max-width:\s*calc\(\(100vh - 12rem\) \* 16 \/ 9 \+ 1\.5rem\)/.test(m[1]), '手機：最大寬度＝(畫面高 − 12rem) × 16/9 ＋ 左右內距（舊瀏覽器用 vh）');
ok(!!m && /max-width:\s*calc\(\(100dvh - 12rem\) \* 16 \/ 9 \+ 1\.5rem\)/.test(m[1]), '手機：支援 dvh 的瀏覽器用 dvh（扣掉網址列）');
const sm = html.match(/@media \(min-width: 640px\)\s*\{\s*\.song-player-panel\s*\{([^}]*)\}/);
ok(!!sm && /max-width:\s*calc\(\(100dvh - 11rem\) \* 16 \/ 9 \+ 2\.5rem\)/.test(sm[1]), '平板以上：(畫面高 − 11rem) × 16/9 ＋ 左右內距');
ok(!!m && /max-height:\s*100%/.test(m[1]) && /overflow-y:\s*auto/.test(m[1]), '極端比例時面板不超出畫面（可捲動）');

console.log('C. 實際數字（19px 字級）');
{
  const rem = 19;
  const width = (vw, vh, small) => {
    const pad = small ? 1 : 2;   // 遮罩左右內距（rem）
    const cap = small ? (vh - 12 * rem) * 16 / 9 + 1.5 * rem : (vh - 11 * rem) * 16 / 9 + 2.5 * rem;
    return Math.min(vw - pad * rem, cap);
  };
  const w1 = width(1440, 900, false);
  ok(w1 > 912 * 1.2, '1440×900 筆電：面板約 ' + Math.round(w1) + 'px（原本上限約 912px）');
  const w2 = width(1920, 1080, false);
  ok(w2 > 1400, '1920×1080 螢幕：面板約 ' + Math.round(w2) + 'px');
  const w3 = width(390, 844, true);
  ok(Math.round(w3) === 390 - 19, 'iPhone 直向：撐滿寬度（' + Math.round(w3) + 'px）');
  const vid = (w2 - 2.5 * rem) * 9 / 16, total = vid + 11 * rem;
  ok(total <= 1080 + 0.5, '1920×1080：影片高 ' + Math.round(vid) + 'px＋上下其他 ' + 11 * rem + 'px ≤ 畫面高');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
