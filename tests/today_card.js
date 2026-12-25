// 首頁「今天／明天」小卡、後台待辦提醒、手機版標題不換行、「今天」按鈕回到真正的今天（瀏覽器）。
(async function () {
  const res = []; const ok = (c, m) => res.push((c ? '✓ ' : '✗ FAIL: ') + m);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await wait(4000);
  const realHandle = window.handleDataLoaded; window.handleDataLoaded = function () {};
  const startLang = state.lang; if (state.lang === 'en') { toggleLanguage(); await wait(300); }
  const saved = { ev: state.events, me: state.menus, sp: state.spotlights, pwd: state.adminPassword, tm: state.textMap, st: (typeof mapAdmin !== 'undefined') ? mapAdmin.status : null, sel: state.selectedDateStr, vy: state.viewYear, vm: state.viewMonth };
  const real = { plan: window.todayCardPlan, today: window.getTodayDateStr, sub: window.switchAdminSubtab };
  const $ = id => document.getElementById(id);
  const panels = () => [...document.querySelectorAll('#todayCard .today-panel')];
  const usePlan = (now) => { window.todayCardPlan = (d, ev) => real.plan(now, ev); };
  const at = (s, h) => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], h, 0, 0); };
  state.events = [
    { id: 'e1', date: '2026-10-21', title: '牙齒塗氟日', calendarPrompt: '牙齒塗氟', timeLocation: '08:30 教室', target: '諾貝爾 A', categoryMajor: '重要活動' },
    { id: 'e2', date: '2026-10-22', title: '十月份幸福廚房', target: '諾貝爾 A', categoryMajor: '班級主題', categoryMinor: '幸福廚房' },
    { id: 'e3', date: '2026-10-26', title: '補假', categoryMajor: '節慶放假' },
    { id: 'e4', date: '2026-10-27', title: '<img src=x onerror=window.__tcpwn=1>惡意活動', calendarPrompt: '<b id=tc-b>x</b>', target: '全園' }
  ];
  state.menus = [
    { date: '2026-10-21', morningSnack: '饅頭', fruit: '香蕉', lunchStaple: '糙米飯', lunchMain: '滷雞腿', lunchSide1: '青菜', lunchSoup: '湯', afternoonSnack: '綠豆湯' },
    { date: '2026-10-27', lunchMain: '<img src=x onerror=window.__tcpwn2=1>' }
  ];

  // A. 平日白天
  usePlan(at('2026-10-21', 10)); renderTodayCard();
  ok(!$('todayCard').classList.contains('hidden') && panels().length === 2 && $('todayCard').parentElement.id === 'tabContent-home' && $('todayCard').nextElementSibling.id === 'talkCard' && $('talkCard').nextElementSibling.id === 'spotlightContainer', '小卡在首頁最上方（聊天卡、焦點活動之前），兩格');
  ok(panels()[0].getAttribute('data-date') === '2026-10-21' && /今天/.test(panels()[0].querySelector('.today-label').textContent) && /10\/21（三）/.test(panels()[0].textContent) && panels()[1].getAttribute('data-date') === '2026-10-22' && /明天/.test(panels()[1].querySelector('.today-label').textContent), '平日白天：今天在前（10/21（三））、明天在後');
  ok(/border-peach-300/.test(panels()[0].className) && !/border-peach-300/.test(panels()[1].className), '前面那格是醒目的主卡');
  // 圖示已改成自己畫的 SVG（2026-10-23），所以比對圖形本身，不比對 Emoji 文字
  const icoOf = k => iconNode(k, '').querySelector('svg').innerHTML;
  const hasIco = (el, k) => [...el.querySelectorAll('svg')].some(s => s.innerHTML === icoOf(k));
  const p0 = panels()[0];
  ok(hasIco(p0.querySelector('.today-prompt'), 'bell') && /牙齒塗氟/.test(p0.querySelector('.today-prompt').textContent) && /牙齒塗氟日/.test(p0.querySelector('.today-event').textContent) && /08:30 教室/.test(p0.textContent), '活動：行事曆提示放在最醒目處、活動名稱、時間地點');
  ok(/🍱 午餐：糙米飯・滷雞腿/.test(p0.querySelector('.today-menu').textContent) && /🍪 點心：早點 饅頭／水果 香蕉／午點 綠豆湯/.test(p0.querySelector('.today-menu').textContent), '午餐（主食・主菜）與點心（早點／水果／午點）');
  ok(hasIco(panels()[1], 'chef') && /幸福廚房/.test(panels()[1].textContent) && /菜單尚未公布/.test(panels()[1].textContent), '明天：幸福廚房圖示；上課日沒有菜單 → 「菜單尚未公布」');

  // B. 晚上 6 點、週五晚上、週末
  usePlan(at('2026-10-21', 18)); renderTodayCard();
  ok(panels()[0].getAttribute('data-date') === '2026-10-22' && /明天/.test(panels()[0].querySelector('.today-label').textContent) && /border-peach-300/.test(panels()[0].className), '晚上 6 點：明天放前面並成為主卡');
  usePlan(at('2026-10-23', 20)); renderTodayCard();
  ok(panels()[0].getAttribute('data-date') === '2026-10-27' && /下一個上課日/.test(panels()[0].querySelector('.today-label').textContent) && /10\/27（二）/.test(panels()[0].textContent), '週五晚上：「下一個上課日」是 10/27（二）（跳過週末與 10/26 補假）');
  ok(!window.__tcpwn && !window.__tcpwn2 && !$('tc-b') && !document.querySelector('#todayCard img[src="x"]') && /<img src=x/.test(panels()[0].textContent), '惡意活動名稱、提示、菜單：以純文字顯示，沒有注入元素');
  usePlan(at('2026-10-24', 9)); renderTodayCard();
  ok(panels()[0].getAttribute('data-date') === '2026-10-27' && panels()[1].getAttribute('data-date') === '2026-10-24' && /放假在家/.test(panels()[1].textContent) && !/菜單尚未公布/.test(panels()[1].textContent), '週六：下一個上課日在前；今天顯示「放假在家」，不顯示菜單尚未公布');

  // C. 完整內容在卡片內展開（不跳到別處）
  usePlan(at('2026-10-21', 10)); renderTodayCard();
  let tg = panels()[0].querySelector('.today-toggle'), det = panels()[0].querySelector('.today-details');
  ok(!!tg && !!det && det.classList.contains('hidden') && tg.getAttribute('aria-expanded') === 'false' && /展開完整內容 ▾/.test(tg.textContent) && tg.getAttribute('aria-controls') === det.id, '有更多內容（副菜、湯品）：顯示「展開完整內容 ▾」，預設收合');
  const sel0 = state.selectedDateStr, y0 = window.scrollY;
  tg.click();
  ok(!det.classList.contains('hidden') && tg.getAttribute('aria-expanded') === 'true' && /收合 ▴/.test(tg.textContent) && state.selectedDateStr === sel0, '按一下：在這張卡片內展開，不會改月曆選取的日期（不跳到別處）');
  const mtxt = det.querySelector('.today-detail-menu').textContent;
  ok(/主食糙米飯/.test(mtxt) && /主菜滷雞腿/.test(mtxt) && /副菜青菜/.test(mtxt) && /湯品湯/.test(mtxt) && /早點饅頭/.test(mtxt) && /午點綠豆湯/.test(mtxt), '展開後：完整菜單（早點、水果、主食、主菜、副菜、湯品、午點）');
  ok(panels()[0].querySelector('.today-menu').classList.contains('hidden'), '展開時：上方的午餐／點心摘要先隱藏（避免同樣的菜重複出現）');
  ok(/牙齒塗氟日/.test(det.querySelector('.today-detail-event').textContent) && /08:30 教室/.test(det.textContent), '展開後：活動名稱與時間地點');
  renderTodayCard(); ok(!panels()[0].querySelector('.today-details').classList.contains('hidden'), '重畫（每 10 分鐘或回到前景）：保持展開');
  panels()[0].querySelector('.today-toggle').click(); ok(panels()[0].querySelector('.today-details').classList.contains('hidden') && /展開完整內容/.test(panels()[0].querySelector('.today-toggle').textContent), '再按一次：收合');
  ok(!panels()[0].querySelector('.today-menu').classList.contains('hidden'), '收合後：摘要菜單恢復顯示');
  ok(!panels()[1].querySelector('.today-toggle') && !panels()[1].querySelector('.today-details'), '明天（活動沒有說明、沒有菜單）：沒有更多內容 → 不顯示展開鈕');
  state.events.push({ id: 'e5', date: '2026-10-22', title: '親師座談', description: '請家長 18:30 到教室\n可攜帶孩子作品', target: '諾貝爾 A' }); renderTodayCard();
  tg = panels()[1].querySelector('.today-toggle'); tg.click();
  ok(/請家長 18:30 到教室/.test(panels()[1].querySelector('.today-details').textContent) && panels()[1].querySelector('.today-details p').className.indexOf('whitespace-pre-line') >= 0, '活動有說明：可展開看完整說明（保留換行）');
  ok(!panels()[0].querySelector('.today-details:not(.hidden)'), '兩張卡片各自展開，互不影響');
  state.events.pop();
  usePlan(at('2026-10-24', 9)); renderTodayCard(); ok(!panels()[1].querySelector('.today-toggle'), '週末放假那格：沒有展開鈕');
  ok(!document.querySelector('#todayCard .today-more'), '不再有會跳到月曆的「看詳細內容」');

  // D. 英文
  state.textMap = Object.assign({}, state.textMap || {}, { '牙齒塗氟日': 'Fluoride day' });
  toggleLanguage(); await wait(200); usePlan(at('2026-10-21', 10)); renderTodayCard();
  ok(/Today/.test(panels()[0].querySelector('.today-label').textContent) && /Wed 10\/21/.test(panels()[0].textContent) && /Fluoride day/.test(panels()[0].textContent) && /Lunch/.test(panels()[0].textContent) && /Happy Kitchen/.test(panels()[1].textContent) && /Show full details/.test(panels()[0].textContent), '英文介面：標籤、日期、午餐、圖示說明、展開鈕是英文；活動走英文對照');
  toggleLanguage(); await wait(200);

  // E. 後台待辦提醒
  state.adminPassword = 'tok'.repeat(15);
  window.getTodayDateStr = () => '2026-10-20';
  state.spotlights = [{ title: '快結束的焦點', startDate: '2026-10-01', endDate: '2026-10-22', status: '啟用' }];
  if (typeof mapAdmin !== 'undefined') mapAdmin.status = { text: { pendingNew: 3 }, name: { pendingNew: 1 } };
  renderAdminReminders();
  const kinds = [...document.querySelectorAll('#adminReminders .admin-reminder')].map(r => r.getAttribute('data-kind')).join();
  ok(kinds === 'menu,mapText,mapName,spotEnding,nextMonth' && /待辦提醒（5）/.test($('adminReminders').textContent), '待辦提醒：菜單快沒了、英文對照（內容）3 筆與（名稱）1 筆各一則、焦點快下架、下個月行事曆是空的');
  ok(/（內容）有 3 筆新文字/.test($('adminReminders').textContent) && /（名稱）有 1 筆新名稱/.test($('adminReminders').textContent) && /「快結束的焦點」10\/22/.test($('adminReminders').textContent), '提醒內容：內容與名稱的筆數分開寫、焦點活動名稱與下架日');
  let went = ''; window.switchAdminSubtab = s => { went = s; };
  document.querySelector('#adminReminders .admin-reminder[data-kind="menu"] button').click(); ok(went === 'menu', '按「前往每日菜單」：切到菜單子面板');
  const realKind = mapAdmin.kind, realSetKind = window.mapAdminSetKind; let kindAsked = '';
  window.mapAdminSetKind = k => { kindAsked = k; };
  went = ''; document.querySelector('#adminReminders .admin-reminder[data-kind="mapName"] button').click();
  ok(went === 'translations' && kindAsked === 'name' && /前往名稱/.test(document.querySelector('#adminReminders .admin-reminder[data-kind="mapName"] button').textContent), '按「前往名稱」：先切到英文對照的「名稱」分頁，再打開英文對照');
  went = ''; kindAsked = ''; document.querySelector('#adminReminders .admin-reminder[data-kind="mapText"] button').click();
  ok(went === 'translations' && kindAsked === 'text', '按「前往內容」：切到「內容」分頁');
  window.mapAdminSetKind = realSetKind; mapAdmin.kind = realKind;
  window.switchAdminSubtab = real.sub;
  const menus14 = []; for (let i = 0; i < 14; i++) menus14.push({ date: ymdAdd('2026-10-20', i), lunchMain: 'x' });
  state.menus = menus14; state.events = state.events.concat([{ date: '2026-11-05', title: '下個月的活動' }]); state.spotlights = [{ title: 'ok', startDate: '2026-10-01', endDate: '2099-01-01', status: '啟用' }]; if (typeof mapAdmin !== 'undefined') mapAdmin.status = { text: { pendingNew: 0 }, name: { pendingNew: 0 } };
  renderAdminReminders();
  ok(document.querySelectorAll('#adminReminders .admin-reminder').length === 0 && /目前沒有待辦提醒/.test($('adminReminders').textContent) && $('adminReminders').classList.contains('border-emerald-200'), '都沒事：顯示「目前沒有待辦提醒」（綠框）');
  window.getTodayDateStr = real.today;
  ok($('adminDashboard').contains($('adminReminders')) && $('adminReminders').nextElementSibling === $('adminGroupBar') && $('adminGroupBar').nextElementSibling === $('adminSubtabBar'), '提醒卡在後台頂部列下方、組別與子頁籤上方');

  // F. 「今天」按鈕與版面
  goToToday();
  const now = new Date();
  ok(state.selectedDateStr === getTodayDateStr() && state.viewYear === now.getFullYear() && state.viewMonth === now.getMonth() + 1, '「今天」按鈕：回到真正的今天（不再固定跳到 2026/10/23）');
  ok((() => { const g = document.createRange(); g.selectNodeContents($('headerClass')); return new Set([...g.getClientRects()].map(r => Math.round(r.top))).size === 1; })() && /flex-wrap/.test($('headerClass').parentElement.className), '班名實際顯示為一行（標題列可換行讓 Happy Life 移到下一行；後台可改名稱，太長時允許換行）');
  ok(/truncate/.test($('headerSchool').className) && /min-w-0/.test($('headerSchool').parentElement.className), '學校名稱保持一行，太窄時以「…」結尾（不再把「園」擠到下一行）');
  ok(/whitespace-nowrap/.test($('spotlightHistoryBtn').className) && /whitespace-nowrap/.test($('spotlightSlideCounter').className), '「歷史焦點」與「3 / 4」不會被擠成兩行');

  window.todayCardPlan = real.plan; window.getTodayDateStr = real.today;
  state.events = saved.ev; state.menus = saved.me; state.spotlights = saved.sp; state.adminPassword = saved.pwd; state.textMap = saved.tm; if (typeof mapAdmin !== 'undefined') mapAdmin.status = saved.st;
  state.selectedDateStr = saved.sel; state.viewYear = saved.vy; state.viewMonth = saved.vm; window.handleDataLoaded = realHandle;
  if (state.lang !== startLang) toggleLanguage();
  try { renderTodayCard(); renderCalendar(); renderSelectedDayDetails(state.selectedDateStr); } catch (e) {}
  console.log(res.join('\n')); return res;
})();
