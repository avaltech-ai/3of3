// 故事屋（2026-12-25 使用者選「連結＋少量內建」）：
// ① 內建播放 6 則華語有聲故事：Storybooks Canada（African Storybook 故事）、朗讀 Zhuo Sun、CC BY 3.0（逐則在故事頁確認過授權；標題改為繁體字並註明）；
// ② 英文小耳朵：LibriVox《The Aesop for Children》6 段（公共領域 Public Domain Mark 1.0，archive.org 音檔）；
// ③ 更多好故事：連結到文化部「兒童文化館」（著作權宣告允許自由超連結、請用其標誌；有聲書只能在該站播放，所以另開新分頁）。
// 音檔都放在原網站（不下載到我們的網站），每則標示作者、繪者、譯者、朗讀者與授權。聽完一則故事每天拿 1 枚故事章。
// 執行：node tests/storyhouse.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); if (i < 0) throw new Error('找不到 ' + name); return html.slice(i, html.indexOf('\n    }\n', i) + 6); }
const one = name => { const i = html.indexOf('    function ' + name + '('); return html.slice(i, html.indexOf('\n', i)) + '\n'; };   // 單行函式
function constBlock(name) { const i = html.indexOf('    const ' + name + ' = '); if (i < 0) throw new Error('找不到 const ' + name); return html.slice(i, html.indexOf('];\n', i) + 3); }
const load = name => new Function(constBlock(name) + '\nreturn ' + name + ';')();

console.log('A. 內建華語故事（CC BY 3.0）');
{
  const S = load('STORY_ZH');
  ok(S.length === 13, '13 則（實際 ' + S.length + '）');
  const ids = S.map(s => s.id).join();
  ok(ids === '0008,0087,0156,0302,0327,0210,0001,0089,0095,0296,0004,0006,0342', '都是逐則確認過授權（CC BY）與內容適合幼兒的故事（實際 ' + ids + '）');
  S.forEach(s => {
    ok(/^https:\/\/www\.storybookscanada\.globalstorybooks\.net\/audio\/zh\/\d{4}\/zh-\d{4}_[a-z]+\.mp3$/.test(s.mp3) && s.mp3.indexOf('/' + s.id + '/') > 0, s.id + '：音檔在原網站');
    ok(s.cover === 'https://www.storybookscanada.globalstorybooks.net/images/' + s.id + '/01.jpg', s.id + '：封面');
    ok(s.page === 'https://www.storybookscanada.globalstorybooks.net/stories/zh/' + s.id + '/', s.id + '：原故事頁');
    ok(s.mp3en === s.mp3.replace('/zh/', '/en/').replace('/zh-', '/en-') && s.narratorEn === 'Darshan Soni', s.id + '：英文朗讀版');
    ok(s.lic === (/^(0089|0296)$/.test(s.id) ? '4.0' : '3.0'), s.id + '：授權版本 CC BY ' + s.lic);
    ok(s.zh && s.en && s.author && s.illustrator && s.translator && s.narrator === 'Zhuo Sun', s.id + '：標題（中英）與作者、繪者、譯者、朗讀者都有');
    ok(!/[们书饿鳄数鸡个赞玛莱卖汤惩罚]/.test(s.zh), s.id + '：標題用繁體字（' + s.zh + '）');
  });
  ok(S[2].zh === '很餓的鱷魚' && S[4].zh === '數數動物', '例：很餓的鱷魚、數數動物');
}

console.log('B. 英文小耳朵（LibriVox，公共領域）');
{
  const A = load('STORY_AESOP');
  ok(A.length === 14 && new Set(A.map(a => a.n)).size === 14, '14 段，沒有重複');
  A.forEach(a => {
    ok(/^https:\/\/archive\.org\/download\/aesopforchildren_1308_librivox\/theaesopforchildren_\d{2}_aesop_64kb\.mp3$/.test(a.mp3), a.n + '：archive.org 的 LibriVox 音檔');
    ok(a.zh && a.en && a.len, a.n + '：寓言名稱（中英）與長度');
  });
  ok(A.some(a => /Lion and the Mouse/.test(a.en)) && A.some(a => /Hare and the Tortoise/.test(a.en)), '有《獅子與老鼠》《龜兔賽跑》等名篇');
}

console.log('C. 兒童文化館連結');
{
  const L = load('STORY_LINKS');
  ok(L.length === 10 && new Set(L.map(l => l.url)).size === 10 && L.every(l => /^https:\/\/children\.moc\.gov\.tw\//.test(l.url)), '連結都是兒童文化館官網');
  ok(L.some(l => /bookCategory=473/.test(l.url)) && L.some(l => /bookCategory=474/.test(l.url)) && L.some(l => /ageId=356/.test(l.url)) && L.some(l => /type=3/.test(l.url)), '童話、民間故事、學齡前、聽書');
  ok([1, 2, 4, 7, 9, 10].every(n => L.some(l => l.url.indexOf('ageId=356&animateCategory=' + n + '&') > 0)), '學齡前主題：親情友誼、勇氣冒險、生活教育、創意想像、情緒管理、自然生態');
  const r = fn('renderStoryHouse');
  ok(/target="_blank" rel="noopener noreferrer"/.test(r), '另開新分頁（不帶來源資訊）');
  ok(/src="icons\/moc-children\.png" alt="兒童文化館"/.test(html) && fs.existsSync(path.join(__dirname, '..', 'icons', 'moc-children.png')) && !/er_pic\.png/.test(html), '依著作權宣告使用兒童文化館標誌（下載放在本站；該站會擋外站直接引用圖片）');
  ok(/t\('story\.mocNote'\)/.test(r), '說明：會開啟文化部兒童文化館網站');
}

console.log('C2. 童話動畫（連到兒童文化館單篇故事）');
{
  const T = load('STORY_TALES'), r = fn('renderStoryHouse');
  ok(T.length === 16 && new Set(T.map(x => x.id)).size === 16 && T.every(x => /^\d{6}$/.test(x.id)), '16 則，編號不重複');
  ok(T.every(x => x.zh && x.en && x.min >= 1 && x.min <= 10), '都有中英文名稱與片長（10 分鐘以內）');
  ok(T.every(x => html.indexOf('    ' + x.icon + ": '") > 0 || new RegExp('\\b' + x.icon + '\\b').test(html)), '圖示都存在');
  ok(['國王的新衣', '三隻熊', '十二生肖的故事', '年獸來了'].every(n => T.some(x => x.zh === n)), '有國王的新衣、三隻熊、十二生肖、年獸');
  ok(/'https:\/\/children\.moc\.gov\.tw\/book\/' \+ s\.id/.test(r) && !/imedia\.culture\.tw/.test(html), '只連到官網頁面，不直接取用影片檔（著作權宣告：影音限該站內使用）');
}

console.log('D. 出處與授權標示');
{
  const c = fn('storyCreditHtml');
  ok(/'CC BY ' \+ s\.lic/.test(c) && /creativecommons\.org\/licenses\/by\/' \+ s\.lic \+ '\//.test(c), '授權版本與連結依每則故事（3.0 或 4.0）');
  ok(/s\.narratorEn/.test(c), '英文版標示英文朗讀者');
  ok(/Storybooks Canada/.test(c) && /African Storybook/.test(c) && /esc\(s\.author\)/.test(c) && /esc\(s\.illustrator\)/.test(c) && /esc\(s\.translator\)/.test(c) && /esc\(s\.narrator\)/.test(c), '來源、作者、繪者、譯者、朗讀者');
  ok(/t\('story\.changed'\)/.test(c), '註明「標題改為繁體字」（CC BY 要求標示修改）');
  ok(/LibriVox/.test(c) && /publicdomain\/mark\/1\.0\//.test(c), '英文寓言：LibriVox 公共領域標示');
  ok(!/download=/.test(fn('renderStoryHouse')) && !/download=/.test(fn('playStory')), '不提供下載（音檔留在原網站）');
}

console.log('E. 播放');
{
  ok(/<audio id="storyAudio" controls preload="none"/.test(html), '一個共用播放器，不預先下載');
  const p = fn('playStory');
  ok(/speechStop\(\)/.test(p), '開始播放時停止朗讀');
  ok(/audio\.src = kind === 'es'/.test(p) && /audio\.play\(\)/.test(p), '換音檔並播放');
  ok(/storyCreditHtml\(/.test(p), '正在播放的故事顯示出處');
  ok(/storyAudio'\)\.addEventListener\('ended', storyEnded\)/.test(html) && /gameAward\('story', ''\)/.test(fn('storyEnded')), '聽完一則：每天 1 枚故事章');
  const cl = fn('closeStoryHouse');
  ok(/pause\(\)/.test(cl), '關閉故事屋時停止播放');
  const aw = new Function(fn('stampGameAward') + '\nreturn stampGameAward;')();
  const r = aw({ items: [] }, 'story', '2026-12-25', '');
  ok(r.got && r.got.id === 'g:story:2026-12-25' && r.got.icon === 'bookOpen', '故事章（打開的書）');
  ok(aw(r.data, 'story', '2026-12-25', '').got === null, '每天上限 1 枚');
}

console.log('F. 入口與視窗');
{
  const fh = html.slice(html.indexOf('<div id="forestHome"'), html.indexOf('<!-- /forestHome -->'));
  ok(/<button type="button" onclick="openStoryHouse\(\)"/.test(fh), '森林首頁有「故事屋」入口');
  ok(/<div id="storyModal" role="dialog" aria-modal="true" aria-labelledby="storyTitle"/.test(html), '故事屋是對話框');
  const mi = html.indexOf('<div id="storyModal"'); const m = html.slice(mi, mi + 3000);
  ok(/<button type="button" onclick="closeStoryHouse\(\)"[^>]*aria-label="關閉"/.test(m), '關閉鈕（Esc 也會按到）');
  const r = fn('storyGrid') + one('storyPlayBtn') + fn('renderStoryHouse');
  ok(/<img src="' \+ escUrl\(s\.cover\) \+ '" alt="' \+ esc\(/.test(r) && /loading="lazy"/.test(r), '封面圖有替代文字、延遲載入');
  ok(/onclick="playStory\(\\'' \+ kind \+ '\\', ' \+ i \+ '\)"/.test(r) && /storyGrid\('zh'\)/.test(r) && /storyPlayBtn\('en', i, name\)/.test(r) && /storyGrid\('es'\)/.test(r), '每則故事一顆播放鈕（華語、英文短故事、寓言）');
}

console.log('H. 三個類別膠囊');
{
  const mi = html.indexOf('<div id="storyModal"'), m = html.slice(mi, html.indexOf('<div id="storyBody"', mi) + 40);
  const pills = m.match(/<button type="button" data-story-tab="(zh|tale|en|more)" onclick="switchStoryTab\('\1'\)" aria-pressed="(true|false)"/g) || [];
  ok(pills.length === 4 && pills.filter(p => /aria-pressed="true"/.test(p)).length === 1, '華語故事、童話、英文小耳朵、更多好故事四顆，預設一顆選取');
  ok(/role="group" aria-label="[^"]+"/.test(m.slice(m.indexOf('id="storyTabs"') - 5, m.indexOf('id="storyTabs"') + 200)), '膠囊列有名稱');
  const rb = html.indexOf('    const STORY_READ = '), readBlock = html.slice(rb, html.indexOf('\n    ];\n', rb) + 7);
  const mk = tab => { const body = { innerHTML: '' }, btns = ['zh', 'tale', 'en', 'more'].map(k => ({ k, a: {}, className: '', getAttribute: () => k, setAttribute(n, v) { this.a[n] = v; } }));
    const src = ['STORY_ZH', 'STORY_TALES', 'STORY_AESOP', 'STORY_LINKS'].map(constBlock).join('\n') + readBlock + fn('storySrc') + fn('storyGrid') + one('storyPlayBtn') + fn('renderStoryHouse');
    new Function('document', 'state', 't', 'esc', 'escUrl', 'stickerSvg', 'storySync', 'speechSupported', 'storyState', src + 'renderStoryHouse();')({ getElementById: () => body, querySelectorAll: () => btns }, { lang: 'zh-TW' }, k => k, x => String(x), x => String(x), () => '', () => {}, () => true, { tab });
    return { h: body.innerHTML, on: btns.filter(b => b.a['aria-pressed'] === 'true').map(b => b.k).join() }; };
  const n = (h, k) => (h.match(new RegExp("playStory\\('" + k + "'", 'g')) || []).length;
  const z = mk('zh'), e = mk('en'), o = mk('more'), k = mk('tale');
  ok((k.h.match(/\/book\/\d{6}"/g) || []).length === 16 && (k.h.match(/target="_blank" rel="noopener noreferrer"/g) || []).length === 17 && /moc-children\.png/.test(k.h) && n(k.h, 'read') === 10 && n(k.h, 'zh') === 0 && k.on === 'tale', '童話：10 則朗讀＋16 個動畫連結（另開新分頁）、有兒童文化館標誌');
  ok(n(z.h, 'zh') === 13 && n(z.h, 'en') + n(z.h, 'es') === 0 && !/children\.moc/.test(z.h) && z.on === 'zh', '華語故事：只顯示 13 則華語');
  ok(n(e.h, 'es') === 13 && n(e.h, 'en') === 14 && n(e.h, 'zh') === 0 && !/children\.moc/.test(e.h) && e.on === 'en', '英文小耳朵：13 則短故事＋14 段寓言');
  ok(n(o.h, 'zh') + n(o.h, 'es') + n(o.h, 'en') === 0 && (o.h.match(/animate_list/g) || []).length === 10 && o.on === 'more', '更多好故事：只顯示 10 個兒童文化館連結');
  ok(!/pause\(\)|\.src/.test(fn('switchStoryTab')) && fn('switchStoryTab').length > 0, '切換類別時，正在播放的故事不中斷');
  ok(/kind === 'es' \? item\.mp3en : item\.mp3/.test(fn('playStory')), '英文短故事播放英文音檔');
}

console.log('G. 中英文字');
{
  const zi = html.indexOf('        story: {'), ei = html.indexOf('        story: {', zi + 10);
  ['title', 'open', 'tabs', 'tabZh', 'tabTale', 'taleTitle', 'taleNote', 'min', 'tabEn', 'tabMore', 'esTitle', 'zhTitle', 'enTitle', 'moreTitle', 'mocNote', 'play', 'nowPlaying', 'changed', 'by', 'illus', 'trans', 'read', 'source', 'license', 'gotStamp'].forEach(k => ok(zi > 0 && ei > zi && new RegExp('\\b' + k + ": '").test(html.slice(zi, zi + 3200)) && new RegExp('\\b' + k + ": '").test(html.slice(ei, ei + 3200)), '中英：story.' + k));
  ok(/name_story: '/.test(html), '圖章名稱：故事');
  const re = /<script>([\s\S]*?)<\/script>/g; let mm, bad = 0; while ((mm = re.exec(html))) { try { new Function(mm[1]); } catch (e) { bad++; } }
  ok(bad === 0, '頁面內的程式都能正確解析');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
