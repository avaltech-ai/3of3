// 遊戲化集滿獎勵「桃子獎狀」（2026-12-25 使用者選：兩種都有、家長自己輸入名字、存成圖片）：
// ① 月獎狀：某個月集滿 20 枚圖章；② 學期獎狀：某學期的學期任務全部完成。
// 圖章冊視窗多「我的獎狀」：孩子的名字（家長自己填，只存在這台裝置 localStorage nobel_a_child_name，不上傳；沒填寫「桃子森林小探險家」），
// 每張獎狀一顆「存成圖片」：用 SVG 畫好再轉成 PNG 下載（1600×1130，可存相簿、傳給家人、拿去列印）。
// 執行：node tests/certificate.test.js（已納入 tests/ci.sh）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗ FAIL:', m); } };
function fn(name) { const i = html.indexOf('    function ' + name + '('); if (i < 0) throw new Error('找不到 ' + name); return html.slice(i, html.indexOf('\n    }\n', i) + 6); }
function constLine(name) { const m = html.match(new RegExp('    const ' + name + ' = [^\\n]*\\n')); if (!m) throw new Error('找不到 const ' + name); return m[0]; }
const memStore = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, _m: m }; };

console.log('A. 哪些獎狀拿到了 certList');
{
  const certList = new Function(constLine('STAMP_MONTH_GOAL') + fn('taskKey') + fn('certList') + '\nreturn certList;')();
  const items = [];
  for (let d = 1; d <= 20; d++) items.push({ id: 'd:2026-11-' + String(d).padStart(2, '0'), kind: 'daily', date: '2026-11-' + String(d).padStart(2, '0'), icon: 'star' });
  for (let d = 1; d <= 19; d++) items.push({ id: 'd:2026-12-' + String(d).padStart(2, '0'), kind: 'daily', date: '2026-12-' + String(d).padStart(2, '0'), icon: 'star' });
  const tasks = [{ id: 'a', semester: '115上' }, { id: 'b', semester: '115上' }, { id: 'c', semester: '114下' }, { semester: '114下', title: '沒編號' }];
  let l = certList({ items: items }, { a: '2026-12-01' }, tasks);
  ok(l.map(c => c.id).join() === 'm:2026-11', '11 月集滿 20 枚 → 月獎狀；12 月 19 枚還沒有；學期任務沒全部完成 → 沒有學期獎狀（實際 ' + l.map(c => c.id).join() + '）');
  ok(l[0].kind === 'month' && l[0].ym === '2026-11' && l[0].n === 20, '月獎狀記下月份與枚數');
  items.push({ id: 't:a', kind: 'task', date: '2026-12-20', icon: 'flag', title: 'x' });
  l = certList({ items: items }, { a: '2026-12-01', b: '2026-12-02', c: '2026-06-01', '114下|沒編號': '2026-06-02' }, tasks);
  ok(l.map(c => c.id).join() === 'm:2026-12,m:2026-11,s:115上,s:114下', '任務章也算進月數量；兩個學期都完成 → 兩張學期獎狀；月份新到舊，再來是學期（實際 ' + l.map(c => c.id).join() + '）');
  const s = l.filter(c => c.id === 's:115上')[0];
  ok(s.kind === 'sem' && s.semester === '115上' && s.n === 2, '學期獎狀記下學期與任務數');
  ok(certList({ items: [] }, {}, []).length === 0 && certList(null, null, null).length === 0, '沒有資料：沒有獎狀、不報錯');
}

console.log('B. 孩子的名字（只存在這台裝置）');
{
  const api = new Function(constLine('CERT_NAME_KEY') + fn('certNameRead') + fn('certNameWrite') + '\nreturn { certNameRead, certNameWrite };')();
  ok(/const CERT_NAME_KEY = 'nobel_a_child_name';/.test(html), '存放鍵值');
  const st = memStore();
  ok(api.certNameRead(st) === '', '一開始：沒有名字');
  api.certNameWrite(st, '  小桃  '); ok(api.certNameRead(st) === '小桃', '前後空白去掉');
  api.certNameWrite(st, '一二三四五六七八九十一二三四'); ok(api.certNameRead(st) === '一二三四五六七八九十一二', '最多 12 個字');
  const bad = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  ok(api.certNameRead(bad) === '' && (api.certNameWrite(bad, 'x'), true), '瀏覽器不給存：不報錯');
}

console.log('C. 獎狀文字 certTexts');
{
  const T = { 'cert.title': '桃子獎狀', 'cert.defaultName': '桃子森林小探險家', 'cert.monthLine1': '在 {m}', 'cert.monthLine2': '集滿了 {n} 枚森林圖章！', 'cert.monthCheer': '每天都來森林探險，真了不起！', 'cert.semLine1': '在 {s}', 'cert.semLine2': '完成了全部 {n} 個學期任務！', 'cert.semCheer': '和家人一起努力，真棒！', 'cert.issued': '{d} 頒發', 'header.school': '新北市桃子腳非營利幼兒園', 'header.class': '諾貝爾 A 班' };
  const t = (k, p) => { let s = T[k] || k; Object.keys(p || {}).forEach(x => { s = s.replace('{' + x + '}', p[x]); }); return s; };
  const certTexts = new Function('t', 'stampMonthLabel', 'tn', 'getTodayDateStr', fn('certTexts') + '\nreturn certTexts;')(t, ym => ym.slice(0, 4) + ' 年 ' + Number(ym.slice(5)) + ' 月', s => s, () => '2026-12-25');
  const m = certTexts({ kind: 'month', ym: '2026-12', n: 21 }, '小桃');
  ok(m.title === '桃子獎狀' && m.name === '小桃' && m.line1 === '在 2026 年 12 月' && m.line2 === '集滿了 21 枚森林圖章！' && m.cheer === '每天都來森林探險，真了不起！', '月獎狀文字');
  ok(m.footer === '新北市桃子腳非營利幼兒園・諾貝爾 A 班' && m.issued === '2026/12/25 頒發', '頁尾：學校與班級、頒發日期');
  const s = certTexts({ kind: 'sem', semester: '115上', n: 15 }, '');
  ok(s.name === '桃子森林小探險家' && s.line1 === '在 115上' && s.line2 === '完成了全部 15 個學期任務！' && s.cheer === '和家人一起努力，真棒！', '學期獎狀文字；沒填名字用「桃子森林小探險家」');
}

console.log('D. 獎狀圖 certSvg');
{
  const certSvg = new Function(fn('certXml') + fn('certSvg') + '\nreturn certSvg;')();
  const svg = certSvg({ title: '桃子獎狀', name: '<小桃>&"', line1: '在 2026 年 12 月', line2: '集滿了 20 枚森林圖章！', cheer: '真了不起！', footer: '學校・班級', issued: '2026/12/25 頒發' }, '<circle cx="12" cy="12" r="5"/>');
  ok(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="1600" height="1130" viewBox="0 0 1600 1130">/.test(svg) && /<\/svg>$/.test(svg), '1600×1130 的 SVG');
  ok(svg.indexOf('&lt;小桃&gt;&amp;&quot;') > 0 && svg.indexOf('<小桃>') < 0, '名字等文字有跳脫（不會破壞圖片）');
  ['桃子獎狀', '在 2026 年 12 月', '集滿了 20 枚森林圖章！', '真了不起！', '學校・班級', '2026/12/25 頒發'].forEach(x => ok(svg.indexOf(x) > 0, '有「' + x + '」'));
  ok((svg.match(/<circle cx="12" cy="12" r="5"\/>/g) || []).length >= 3, '可愛臉桃子畫在上方與角落');
  ok(/font-family="[^"]*PingFang TC[^"]*Microsoft JhengHei[^"]*Noto Sans CJK TC/.test(svg), '用各平台內建的中文字型（圖片裡不能載入網路字型）');
}

console.log('E. 存成圖片 certRender／certDownload');
{
  const r = fn('certRender'), d = fn('certDownload');
  ok(/certList\(stampsRead\(localStorage\), taskDoneRead\(localStorage\), state\.semesterTasks \|\| \[\]\)/.test(r) && /if \(!c\) return;/.test(r), '只處理真的拿到的獎狀');
  ok(/STICKER_SVG\.peachFace/.test(r) && /certSvg\(certTexts\(c, certNameRead\(localStorage\)\)/.test(r), '用可愛臉桃子與家長填的名字');
  ok(/new Image\(\)/.test(r) && /canvas\.width = 1600/.test(r) && /canvas\.height = 1130/.test(r), 'SVG 畫到 1600×1130 的畫布');
  ok(/toBlob\(/.test(d) && /a\.download = certFileName\(c\) \+ '\.png'/.test(d) && /URL\.revokeObjectURL/.test(d), '轉 PNG、用下載連結存檔、用完釋放');
  ok(/showToast\(t\('cert\.saveFail'\), '⚠️'\)/.test(r), '做不出來時提示');
}

console.log('F. 圖章冊裡的「我的獎狀」');
{
  const mi = html.indexOf('<div id="stampBookModal"'); const m = html.slice(mi, mi + 6000);
  ok(/<section id="certSection"/.test(m) && /data-i18n="cert\.section"/.test(m), '圖章冊有「我的獎狀」區');
  ok(/<label for="certName"[^>]*data-i18n="cert\.nameLabel"/.test(m) && /<input type="text" id="certName" maxlength="12"[^>]*oninput="certNameSave\(this\.value\)"/.test(m), '名字欄位（有標籤、最多 12 字、輸入就存）');
  ok(/id="certList"/.test(m), '獎狀清單');
  const r = fn('renderCertSection');
  ok(/onclick="certDownload\(this\.dataset\.cert\)"/.test(r) && /data-cert="' \+ esc\(c\.id\)/.test(r), '每張獎狀一顆「存成圖片」（鍵值跳脫、不塞進程式碼）');
  ok(/certNameWrap/.test(r) && /t\('cert\.empty'\)/.test(r), '還沒有獎狀：說明怎麼拿，名字欄先藏起來');
  ok(/renderCertSection\(\)/.test(fn('renderStampBook')), '打開圖章冊時一起畫');
}

console.log('G. 拿到獎狀的時候');
{
  const c = fn('stampClaimToday');
  ok(/const before = stampMonthItems\(data, today\.slice\(0, 7\)\)\.length;/.test(c) && /before < STAMP_MONTH_GOAL && stampMonthItems\(r\.data, today\.slice\(0, 7\)\)\.length >= STAMP_MONTH_GOAL/.test(c), '這次拆開剛好集滿 20 枚：圖章冊裡提示去領獎狀');
  ok(/t\('cert\.newMonth'\)/.test(fn('renderStampBook')), '提示文字');
  const tg = fn('toggleTaskDone');
  ok(/semesterAllDone/.test(tg) && /showToast\(t\('cert\.semToast'\), '🎉'\)/.test(tg), '學期任務全部完成：提示去圖章冊領學期獎狀');
  const r = fn('renderSemesterTasks');
  ok(/doneN === totalN/.test(r) && /onclick="openStampBook\(\)"/.test(r) && /t\('cert\.getCert'\)/.test(r), '任務頁全部完成時有「領桃子獎狀」按鈕');
}

console.log('I. 加入孩子的照片（選填）與列印（2026-12-25 使用者：家長可用 iPhone／iPad 相機幫小朋友拍照加入獎狀，自己決定要不要加，並可印出來）');
{
  const mi = html.indexOf('<div id="stampBookModal"'); const m = html.slice(mi, mi + 8000);
  ok(/<input type="file" id="certPhotoInput" accept="image\/\*"[^>]*onchange="certPhotoPicked\(this\)"/.test(m), '選照片欄位：只收圖片；iPhone／iPad 會讓家長選「拍照」或「照片圖庫」');
  ok(!/id="certPhotoInput"[^>]*capture=/.test(m), '不強制只能拍照（也可以選相簿裡的）');
  ok(/<label for="certPhotoInput"[^>]*data-i18n="cert\.photoPick"/.test(m), '「拍照或選照片」按鈕（標籤）');
  ok(/id="certPhotoThumb"/.test(m) && /<button type="button" id="certPhotoRemove"[^>]*onclick="certPhotoClear\(\)"/.test(m), '選好後顯示小圖，可以「不用照片」');
  ok(/data-i18n="cert\.photoLabel"/.test(m), '說明：選填、只用在獎狀、不會上傳');
  const pk = fn('certPhotoPicked');
  ok(/URL\.createObjectURL/.test(pk) && /URL\.revokeObjectURL/.test(pk) && /certPhoto = /.test(pk), '照片只在這台裝置的記憶體裡處理（不上傳、不存檔）');
  ok(/Math\.min\(img\.naturalWidth, img\.naturalHeight\)/.test(pk) && /width = 600/.test(pk), '裁成正方形（取中間）、縮成 600px');
  ok(/input\.value = ''/.test(pk), '同一張照片可以重選');
  ok(/showToast\(t\('cert\.photoFail'\), '⚠️'\)/.test(pk), '讀不到照片時提示');
  ok(!/localStorage\.setItem\([^)]*certPhoto/.test(html) && !/callBackend\([^)]*certPhoto/.test(html), '照片不寫入 localStorage、不送到後端');
  const certSvg = new Function(fn('certXml') + fn('certSvg') + '\nreturn certSvg;')();
  const tx = { title: 'T', name: 'N', line1: 'L1', line2: 'L2', cheer: 'C', footer: 'F', issued: 'I' };
  const noPhoto = certSvg(tx, '<circle cx="12" cy="12" r="5"/>', false), withPhoto = certSvg(tx, '<circle cx="12" cy="12" r="5"/>', true);
  ok((noPhoto.match(/<circle cx="12" cy="12" r="5"\/>/g) || []).length === 5 && (withPhoto.match(/<circle cx="12" cy="12" r="5"\/>/g) || []).length === 4, '有照片：上方大桃子換成照片框（四角桃子保留）');
  ok(/<circle cx="800" cy="190" r="124"/.test(withPhoto) && !/<circle cx="800" cy="190" r="124"/.test(noPhoto), '有照片：畫圓形相框');
  ok(/y="380"/.test(noPhoto) && /y="440"/.test(withPhoto), '有照片：文字往下挪，不壓到照片');
  const r = fn('certRender');
  ok(/certSvg\(certTexts\(c, certNameRead\(localStorage\)\), STICKER_SVG\.peachFace \|\| '', !!certPhoto\)/.test(r), '畫獎狀時帶入「有沒有照片」');
  ok(/ctx\.arc\(800, 190, 116, 0, Math\.PI \* 2\)/.test(r) && /ctx\.clip\(\)/.test(r) && /ctx\.drawImage\(certPhoto, 684, 74, 232, 232\)/.test(r), '照片直接畫在畫布上，裁成圓形放進相框');
  ok(/certRender\(id, function\(canvas/.test(fn('certDownload')), '存成圖片用同一份畫法');
  const pr = fn('certPrint');
  ok(/certRender\(id, function\(canvas/.test(pr) && /trPrintArea\('<img class="cert-print" src="' \+ canvas\.toDataURL\('image\/png'\) \+ '" alt="">', 'landscape'/.test(pr), '列印：A4 橫式，只印獎狀');
  ok(/#printTransitionArea img\.cert-print \{[^}]*max-height:\s*180mm/.test(html), '列印時獎狀放滿一頁');
  const rc = fn('renderCertSection');
  ok(/onclick="certPrint\(this\.dataset\.cert\)"/.test(rc) && /t\('cert\.print'\)/.test(rc), '每張獎狀有「列印」按鈕');
  const zi = html.indexOf('        cert: {'), ei = html.indexOf('        cert: {', zi + 10);
  ['photoLabel', 'photoPick', 'photoRemove', 'photoFail', 'print'].forEach(k => ok(new RegExp('\\b' + k + ": '").test(html.slice(zi, zi + 2600)) && new RegExp('\\b' + k + ": '").test(html.slice(ei, ei + 2600)), '中英：cert.' + k));
}

console.log('H. 中英文字');
{
  const zi = html.indexOf('        cert: {'), ei = html.indexOf('        cert: {', zi + 10);
  const zh = html.slice(zi, zi + 2000), en = html.slice(ei, ei + 2000);
  ['title', 'section', 'empty', 'nameLabel', 'namePlaceholder', 'defaultName', 'monthLine1', 'monthLine2', 'monthCheer', 'semLine1', 'semLine2', 'semCheer', 'monthItem', 'semItem', 'download', 'newMonth', 'semToast', 'getCert', 'issued', 'saveFail'].forEach(k => ok(zi > 0 && ei > zi && new RegExp('\\b' + k + ": '").test(zh) && new RegExp('\\b' + k + ": '").test(en), '中英：cert.' + k));
  const re = /<script>([\s\S]*?)<\/script>/g; let mm, bad = 0; while ((mm = re.exec(html))) { try { new Function(mm[1]); } catch (e) { bad++; } }
  ok(bad === 0, '頁面內的程式都能正確解析');
}

console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗');
process.exit(fail ? 1 : 0);
