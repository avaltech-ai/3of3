const fs = require('fs');

const logoB64 = fs.readFileSync('logo_b64.txt', 'utf8').trim();

// ---------- 自己畫的「柔和貼紙」圖示（2026-10-23 起分批取代 Emoji；使用者選定 B 風格）----------
// 每個圖示是 24×24 的 SVG 內容；外框色與線寬由 stickerSvg() 統一給。class="d" 是細節線條，小尺寸（sticker-sm）會隱藏。
// 建置時用 stickerSvg() 直接寫進 HTML；同一份資料也以 STICKER_SVG 放進網頁，給瀏覽器端動態產生的地方用（例如手機導覽列）。
const STICKERS = {
  home: '<rect x="5" y="10.5" width="14" height="10" rx="1.6" fill="#FFF1E6"/><path d="M2.8 11.6L12 4.2l9.2 7.4a.9.9 0 0 1-.6 1.6H3.4a.9.9 0 0 1-.6-1.6Z" fill="#FF7A85"/><rect x="10" y="15" width="4" height="5.5" rx="1" fill="#FBBF24"/><circle class="d" cx="12" cy="9.6" r="1.1" fill="#FFFFFF" stroke="none"/>',
  books: '<rect x="3.5" y="15.2" width="17" height="4.8" rx="1.2" fill="#34D399"/><rect x="5" y="10.4" width="14" height="4.8" rx="1.2" fill="#FBBF24"/><rect x="4" y="5.6" width="13" height="4.8" rx="1.2" fill="#A78BFA"/><path class="d" d="M17.2 17.6h2.2M15.6 12.8h2.2M13.6 8h2.2" stroke="#FFFFFF"/>',
  target: '<circle cx="11" cy="13" r="8" fill="#FED7D7"/><circle cx="11" cy="13" r="5" fill="#FF7A85"/><circle cx="11" cy="13" r="2" fill="#FFFFFF"/><path d="M11 13l8.2-8.2"/><path class="d" d="M19.2 4.8v2.6h2.4M19.2 4.8h-2.6V2.4" stroke="#F59E0B"/>',
  bag: '<path d="M9 7.5V6a3 3 0 0 1 6 0v1.5"/><rect x="4.5" y="7.5" width="15" height="13.5" rx="4" fill="#FBBF24"/><path class="d" d="M4.5 12h15"/><rect x="8" y="14" width="8" height="5" rx="1.5" fill="#FFF1E6"/><path class="d" d="M12 14v1.6"/>',
  photo: '<path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" fill="#A78BFA"/><circle cx="12" cy="13.5" r="3.8" fill="#FFFFFF"/><circle cx="12" cy="13.5" r="1.8" fill="#8B5CF6"/><rect class="d" x="17.2" y="9.6" width="2" height="1.3" rx=".5" fill="#FBBF24" stroke="none"/>',
  song: '<path d="M9 18V6.2l10-2.2v12"/><path class="d" d="M9 9.2l10-2.2"/><circle cx="6.5" cy="18" r="2.6" fill="#10B981"/><circle cx="16.5" cy="16" r="2.6" fill="#34D399"/>',
  folder: '<path d="M3 8a2.5 2.5 0 0 1 2.5-2.5h3.8l2 2h7.2A2.5 2.5 0 0 1 21 10v.5H3Z" fill="#F59E0B"/><rect class="d" x="6" y="7.6" width="12" height="5" rx="1" fill="#FFFFFF"/><path d="M3 10.5h18v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18Z" fill="#FBBF24"/>',
  set: '<path d="M4 7h16M4 17h16"/><circle cx="15" cy="7" r="2.4" fill="#FBBF24"/><circle cx="9" cy="17" r="2.4" fill="#34D399"/>',
  dots: '<circle cx="5.5" cy="12" r="2.6" fill="#FF7A85"/><circle cx="12" cy="12" r="2.6" fill="#FBBF24"/><circle cx="18.5" cy="12" r="2.6" fill="#34D399"/>',
  heart: '<path d="M12 20.5S3 15.2 3 9.2A4.6 4.6 0 0 1 12 7.3a4.6 4.6 0 0 1 9 1.9c0 6-9 11.3-9 11.3Z" fill="#FF7A85"/><path class="d" d="M6.3 8.6a2.3 2.3 0 0 1 2.2-1.6" stroke="#FFFFFF"/>',
  meal: '<path class="d" d="M14 2.8l-3.2 7.4M18.2 3.8l-4.6 6.4" stroke="#F59E0B" stroke-width="1.8"/><path d="M5.2 11a6.8 4.6 0 0 1 13.6 0Z" fill="#FFFFFF"/><path d="M3 11h18a9 7.5 0 0 1-18 0Z" fill="#FF7A85"/><path class="d" d="M6 14.4h12" stroke="#FFFFFF" stroke-opacity=".7"/><path d="M9.5 20.5h5"/>',
  chef: '<path d="M7 14.2a3.6 3.6 0 0 1-.6-7.1A4.2 4.2 0 0 1 12 4.3a4.2 4.2 0 0 1 5.6 2.8 3.6 3.6 0 0 1-.6 7.1Z" fill="#FFFFFF"/><rect x="7" y="14.2" width="10" height="5.8" rx="1.2" fill="#FED7D7"/><path class="d" d="M12 18.4s-1.6-.9-1.6-1.9a.8.8 0 0 1 1.6-.3.8.8 0 0 1 1.6.3c0 1-1.6 1.9-1.6 1.9Z" fill="#FF7A85" stroke="none"/>',
  cake: '<path d="M2.5 20.5h19"/><rect x="4" y="11" width="16" height="9.5" rx="2" fill="#FED7D7"/><path d="M4 13a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1.6c-1.3 1-2.7 1-4 0s-2.7-1-4 0-2.7 1-4 0-2.7-1-4 0Z" fill="#FF7A85"/><rect x="11" y="6.6" width="2" height="4.4" rx=".6" fill="#34D399"/><path class="d" d="M12 2.9c1.2 1 1.2 2.3 0 2.9-1.2-.6-1.2-1.9 0-2.9Z" fill="#FBBF24"/>',
  sparkle: '<path d="M11 3c.8 4.2 2.8 6.2 7 7-4.2.8-6.2 2.8-7 7-.8-4.2-2.8-6.2-7-7 4.2-.8 6.2-2.8 7-7Z" fill="#FBBF24"/><path class="d" d="M18.5 14.5c.3 1.5 1 2.2 2.5 2.5-1.5.3-2.2 1-2.5 2.5-.3-1.5-1-2.2-2.5-2.5 1.5-.3 2.2-1 2.5-2.5Z" fill="#FF7A85"/>',
  clock: '<circle cx="12" cy="12.5" r="8.5" fill="#FEF3C7"/><path d="M12 8v4.5l3 2"/><path class="d" d="M12 5.2v.8M19.3 12.5h-.8M12 19.8V19M4.7 12.5h.8" stroke-width="1.4"/>',
  clipboard: '<rect x="4.5" y="4.5" width="15" height="17" rx="2.2" fill="#FBBF24"/><rect x="7" y="7.2" width="10" height="12" rx="1" fill="#FFFFFF"/><rect x="9" y="3" width="6" height="3.4" rx="1.2" fill="#A78BFA"/><path class="d" d="M9.3 11h5.4M9.3 13.8h5.4M9.3 16.6h3.4"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3" fill="#FFFFFF"/><path d="M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v2H3Z" fill="#FF7A85"/><path d="M8 3v4M16 3v4"/><path d="M12 18.4s-2.7-1.5-2.7-3.2a1.35 1.35 0 0 1 2.7-.4 1.35 1.35 0 0 1 2.7.4c0 1.7-2.7 3.2-2.7 3.2Z" fill="#FF7A85"/>',
  calMonth: '<rect x="3" y="5" width="18" height="16" rx="3" fill="#FFFFFF"/><path d="M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v2H3Z" fill="#34D399"/><path d="M8 3v4M16 3v4"/><g stroke="none" fill="#FEB2B2"><rect x="6" y="12.3" width="3" height="2.6" rx=".6"/><rect x="10.5" y="12.3" width="3" height="2.6" rx=".6"/><rect class="d" x="15" y="12.3" width="3" height="2.6" rx=".6"/><rect class="d" x="6" y="16.2" width="3" height="2.6" rx=".6"/><rect x="10.5" y="16.2" width="3" height="2.6" rx=".6"/><rect x="15" y="16.2" width="3" height="2.6" rx=".6" fill="#FF7A85"/></g>',
  calSub: '<rect x="3" y="5" width="16" height="15" rx="3" fill="#FFFFFF"/><path d="M3 8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v2H3Z" fill="#A78BFA"/><path d="M7.5 3v4M14.5 3v4"/><path class="d" d="M6.5 13.5h6M6.5 16.5h4"/><circle cx="18" cy="18" r="4" fill="#34D399"/><path d="M18 16v4M16 18h4" stroke="#FFFFFF" stroke-width="1.6"/>',
  star: '<path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8Z" fill="#FBBF24"/><path class="d" d="M8.6 10.2l1.8-.3" stroke="#FFFFFF"/>',
  sprout: '<path d="M12 21v-8.5"/><path d="M12 14C7.5 14 5 11.5 5 7c4.5 0 7 2.5 7 7Z" fill="#34D399"/><path d="M12 12c0-4 2.4-6.5 7-6.5 0 4-2.4 6.5-7 6.5Z" fill="#10B981"/><path d="M7.5 21h9"/>',
  grain: '<path d="M12 21.5V5"/><g fill="#FBBF24"><path d="M12 9.5C9.6 9.5 8 8 8 5.5c2.4 0 4 1.5 4 4Z"/><path d="M12 9.5c2.4 0 4-1.5 4-4-2.4 0-4 1.5-4 4Z"/><path d="M12 14C9.6 14 8 12.5 8 10c2.4 0 4 1.5 4 4Z"/><path d="M12 14c2.4 0 4-1.5 4-4-2.4 0-4 1.5-4 4Z"/><path class="d" d="M12 18.5c-2.4 0-4-1.5-4-4 2.4 0 4 1.5 4 4Z"/><path class="d" d="M12 18.5c2.4 0 4-1.5 4-4-2.4 0-4 1.5-4 4Z"/><path d="M12 5c-.9-1-.9-2.2 0-3 .9.8.9 2 0 3Z"/></g>',
  fish: '<path d="M3 12c2.6-4.2 6.8-5.6 11-3.4l4.5-3.3v13.4L14 15.4C9.8 17.6 5.6 16.2 3 12Z" fill="#FDBA74"/><path class="d" d="M10.5 9.3c.8 1.7.8 3.7 0 5.4"/><circle cx="7.2" cy="11.2" r=".9" fill="#6B4A44" stroke="none"/>',
  broccoli: '<path d="M10 12h4l1.2 8.5a.8.8 0 0 1-.8.9h-4.8a.8.8 0 0 1-.8-.9Z" fill="#DCFCE7"/><circle cx="8" cy="10" r="4" fill="#34D399"/><circle cx="16" cy="10" r="4" fill="#34D399"/><circle cx="12" cy="7" r="4.4" fill="#10B981"/><circle class="d" cx="10.6" cy="5.8" r=".8" fill="#FFFFFF" stroke="none"/>',
  apple: '<path d="M12 8.2c-1.6-1.2-4.5-1.3-6 .6-2 2.5-1 7.5 1.5 10.2 1.3 1.4 2.8 1.6 4.5.8 1.7.8 3.2.6 4.5-.8 2.5-2.7 3.5-7.7 1.5-10.2-1.5-1.9-4.4-1.8-6-.6Z" fill="#FF7A85"/><path d="M12 8.2c0-2 .6-3.4 2-4.5"/><path class="d" d="M13.4 5.6c1.6-1.6 3.6-1.6 4.6-.8-1 1.6-2.9 2-4.6.8Z" fill="#34D399"/><path class="d" d="M7.6 11.2a2.4 2.4 0 0 1 1.4-1.6" stroke="#FFFFFF"/>',
  bookOpen: '<path d="M12 6.8C10 5.3 7 4.8 3.2 5.3v13.6c3.8-.5 6.8 0 8.8 1.5Z" fill="#FFFFFF"/><path d="M12 6.8c2-1.5 5-2 8.8-1.5v13.6c-3.8-.5-6.8 0-8.8 1.5Z" fill="#EDE9FE"/><path class="d" d="M5.5 9.2c1.6-.1 3 .2 4.3.8M5.5 12.2c1.6-.1 3 .2 4.3.8M14.2 10c1.3-.6 2.7-.9 4.3-.8M14.2 13c1.3-.6 2.7-.9 4.3-.8"/>',
  school: '<rect x="4.5" y="10.5" width="15" height="10" rx="1" fill="#FFF1E6"/><path d="M3 11L12 5.5 21 11Z" fill="#34D399"/><path d="M12 5.5V2.3"/><path d="M12 2.3l3 1-3 1.1Z" fill="#FF7A85"/><rect x="10" y="15" width="4" height="5.5" rx="1" fill="#FBBF24"/><g class="d" fill="#A78BFA"><rect x="6.3" y="13" width="2.4" height="2.4" rx=".5"/><rect x="15.3" y="13" width="2.4" height="2.4" rx=".5"/></g>',
  together: '<path d="M2.8 20.5a4.7 4.7 0 0 1 9.4 0Z" fill="#34D399"/><path d="M11.8 20.5a4.7 4.7 0 0 1 9.4 0Z" fill="#FBBF24"/><circle cx="7.5" cy="10.5" r="2.8" fill="#FED7D7"/><circle cx="16.5" cy="10.5" r="2.8" fill="#FED7D7"/><path class="d" d="M12 6.4s-1.7-1-1.7-2a.85.85 0 0 1 1.7-.3.85.85 0 0 1 1.7.3c0 1-1.7 2-1.7 2Z" fill="#FF7A85" stroke="none"/>',
  broom: '<path d="M18.5 2.8l-5.6 9.2"/><path d="M11.2 10.8l4 2.4-2 7.8H4.4Z" fill="#FBBF24"/><path class="d" d="M8.2 15.2l-1.4 5.6M10.8 16.2l-.8 4.6"/><path d="M10.6 11.5l4.2 2.6" stroke-width="2.2" stroke="#FF7A85"/>',
  speech: '<path d="M4 4.5h16A1.5 1.5 0 0 1 21.5 6v9.5A1.5 1.5 0 0 1 20 17h-8.5l-4.8 3.6V17H4a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 4 4.5Z" fill="#EDE9FE"/><g fill="#8B5CF6" stroke="none"><circle cx="8" cy="10.8" r="1.2"/><circle cx="12" cy="10.8" r="1.2"/><circle cx="16" cy="10.8" r="1.2"/></g>',
  jump: '<path d="M4.5 6.5L10 10M19.5 6.5L14 10M9 21l1.6-6M15 21l-1.6-6" stroke-width="1.8"/><rect x="9.6" y="8.6" width="4.8" height="7.4" rx="2.2" fill="#34D399"/><circle cx="12" cy="5" r="2.5" fill="#FED7D7"/>',
  puzzle: '<path d="M4.5 8.5h4a2.2 2.2 0 1 1 4.4 0h4v4a2.2 2.2 0 1 1 0 4.4v4h-4a2.2 2.2 0 1 0-4.4 0h-4v-4a2.2 2.2 0 1 0 0-4.4Z" fill="#2DD4BF"/>',
  magnifier: '<path d="M15 15l5.5 5.5" stroke-width="3"/><circle cx="10.5" cy="10.5" r="6.2" fill="#EDE9FE"/><path class="d" d="M7.4 9a3.4 3.4 0 0 1 2.4-2.2" stroke="#FFFFFF" stroke-width="1.6"/>',
  hearts: '<path d="M17 11.5s-3.6-2-3.6-4.6a1.8 1.8 0 0 1 3.6-.8 1.8 1.8 0 0 1 3.6.8c0 2.6-3.6 4.6-3.6 4.6Z" fill="#FEB2B2"/><path d="M10 20s-6.5-3.8-6.5-8.4A3.4 3.4 0 0 1 10 10.2a3.4 3.4 0 0 1 6.5 1.4C16.5 16.2 10 20 10 20Z" fill="#FF7A85"/>',
  globe: '<circle cx="12" cy="12" r="8.6" fill="#BFDBFE"/><path d="M6.6 6.8c1.8-.3 3.4.6 3.2 2.2-.2 1.4-1.8 1.8-1.4 3.4.3 1.5-1.4 2.4-2.6 1.5A8.6 8.6 0 0 1 6.6 6.8Z" fill="#34D399"/><path d="M14.2 5.2c2 .3 4 1.7 4.8 3.6-1.5.4-2.7-.4-3.6.6-.8.9.2 2.6-1.3 3.1-1.1.4-1.7-1.4-1.3-2.8.4-1.3-.7-2.8 1.4-4.5Z" fill="#34D399"/><path class="d" d="M11 17.4c1-.8 2.4-.9 3.4-.1-.6 1.3-2.4 1.6-3.4.1Z" fill="#34D399"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2.1H4.4Z" fill="#FBBF24"/><path d="M10 20.5a2 2 0 0 0 4 0"/><circle class="d" cx="12" cy="4.3" r="1" fill="#FBBF24"/><path class="d" d="M8.8 10.4a3.4 3.4 0 0 1 1.6-2.3" stroke="#FFFFFF"/>',
  bulb: '<path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z" fill="#FDE68A"/><rect x="9.5" y="16" width="5" height="3.4" rx="1" fill="#CBD5E1"/><path d="M10.6 21.2h2.8"/><path class="d" d="M10.3 9.4a2.2 2.2 0 0 1 1.6-1.8" stroke="#FFFFFF"/>',
  pin: '<path d="M8.5 15.5L3.5 20.5"/><path d="M14 3.2l6.8 6.8-2.2 1-2.6 2.6.5 3.6-1.6 1.6-8.1-8.1L8.4 9.1l3.6.5 2.6-2.6Z" fill="#FF7A85"/><path class="d" d="M14.6 6.4l2.8 2.8" stroke="#FFFFFF"/>',
  add: '<circle cx="12" cy="12" r="8.6" fill="#FF7A85"/><path d="M12 7.8v8.4M7.8 12h8.4" stroke="#FFFFFF" stroke-width="2"/>',
  minus: '<circle cx="12" cy="12" r="8.6" fill="#FBBF24"/><path d="M7.8 12h8.4" stroke="#FFFFFF" stroke-width="2"/>',
  save: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h10.2L20 8.3v10.2a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5Z" fill="#A78BFA"/><rect x="7.5" y="4" width="7" height="4.6" rx=".8" fill="#FFFFFF"/><rect x="7" y="12.5" width="10" height="7.5" rx="1" fill="#FFFFFF"/><path class="d" d="M9.5 15.2h5M9.5 17.6h3"/>',
  refresh: '<path d="M19.2 9.2A7.8 7.8 0 0 0 5.6 7.6"/><path d="M4.8 14.8a7.8 7.8 0 0 0 13.6 1.6"/><path d="M19.6 4.4v5h-5" fill="#FBBF24"/><path d="M4.4 19.6v-5h5" fill="#34D399"/>',
  trash: '<path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12Z" fill="#E2E8F0"/><path class="d" d="M10 11v6M14 11v6"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><rect x="3.5" y="6" width="17" height="2.2" rx="1.1" fill="#94A3B8"/>',
  pencil: '<g transform="rotate(-45 11.5 12)"><rect x="16" y="10" width="4" height="4" rx="1" fill="#FF7A85"/><rect x="7" y="10" width="9" height="4" fill="#FBBF24"/><path d="M7 10L3 12l4 2Z" fill="#FED7D7"/></g>',
  folderOpen: '<path d="M3 8a2.5 2.5 0 0 1 2.5-2.5h3.8l2 2H18A2.5 2.5 0 0 1 20.5 10v1H3Z" fill="#F59E0B"/><path d="M2.4 12.2a1.6 1.6 0 0 1 1.6-1.2h16.4a1.6 1.6 0 0 1 1.5 2.1l-1.9 5.6a2 2 0 0 1-1.9 1.3H5.5A2.5 2.5 0 0 1 3 17.5Z" fill="#FBBF24"/>',
  doc: '<path d="M6 3.5h8.5L19 8v11.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-14A2 2 0 0 1 6 3.5Z" fill="#FFFFFF"/><path d="M14.5 3.5V8H19" fill="#FED7D7"/><path class="d" d="M8.5 12.5h7M8.5 15.5h7M8.5 18.5h4"/>',
  print: '<rect x="7" y="3.5" width="10" height="5" rx="1" fill="#FFFFFF"/><rect x="3" y="8.5" width="18" height="8.5" rx="2.2" fill="#A78BFA"/><rect x="7" y="13.5" width="10" height="7" rx="1" fill="#FFFFFF"/><circle class="d" cx="17.8" cy="11.4" r=".9" fill="#FFFFFF" stroke="none"/>',
  link: '<path d="M10.5 13.5a3.6 3.6 0 0 0 5.1 0l3-3a3.6 3.6 0 0 0-5.1-5.1l-1.2 1.2"/><path d="M13.5 10.5a3.6 3.6 0 0 0-5.1 0l-3 3a3.6 3.6 0 0 0 5.1 5.1l1.2-1.2"/>',
  lock: '<path d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="5" y="11" width="14" height="9.5" rx="2.4" fill="#FBBF24"/><circle cx="12" cy="15.3" r="1.5" fill="#FFFFFF"/><path class="d" d="M12 16.5v1.6"/>',
  unlock: '<path d="M8 11V8a4 4 0 0 1 7.6-1.8"/><rect x="5" y="11" width="14" height="9.5" rx="2.4" fill="#34D399"/><circle cx="12" cy="15.3" r="1.5" fill="#FFFFFF"/><path class="d" d="M12 16.5v1.6"/>',
  image: '<rect x="3" y="4.5" width="18" height="15" rx="3" fill="#BFDBFE"/><circle cx="8.4" cy="9.4" r="1.9" fill="#FBBF24"/><path d="M3.4 17l5-4.6 3.6 3.2 3-2.6 5.6 4.8" fill="#34D399"/>',
  play: '<rect x="3" y="5" width="18" height="14" rx="3.4" fill="#FF7A85"/><path d="M10 9.2v5.6l5-2.8Z" fill="#FFFFFF"/>',
  shuffle: '<path d="M3.5 7.5h3c4 0 5 9 9 9h3.5M3.5 16.5h3c1.4 0 2.4-.9 3.2-2.2M13.4 9.7c.7-1.2 1.6-2.2 3.1-2.2h3"/><path d="M17.5 4.8l3 2.7-3 2.7M17.5 13.8l3 2.7-3 2.7" fill="#FBBF24"/>',
  repeat: '<path d="M4 11V9.5A3 3 0 0 1 7 6.5h11"/><path d="M20 13v1.5a3 3 0 0 1-3 3H6"/><path d="M15.5 3.8l3 2.7-3 2.7" fill="#FBBF24"/><path d="M8.5 20.2l-3-2.7 3-2.7" fill="#34D399"/>',
  tag: '<path d="M3.5 5.5a2 2 0 0 1 2-2h5.6l9.4 9.4a2 2 0 0 1 0 2.8l-5.3 5.3a2 2 0 0 1-2.8 0L3.5 11.1Z" fill="#FBBF24"/><circle cx="8" cy="8" r="1.6" fill="#FFFFFF"/>',
  phone: '<rect x="6.5" y="2.8" width="11" height="18.4" rx="3" fill="#A78BFA"/><rect x="8.3" y="5.6" width="7.4" height="10.4" rx="1" fill="#FFFFFF"/><circle class="d" cx="12" cy="18.6" r=".9" fill="#FFFFFF" stroke="none"/>',
  door: '<path d="M6 20.5V4.5a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 17 4.5v16Z" fill="#FED7D7"/><path d="M3.5 20.5h17"/><circle cx="14" cy="12.3" r="1" fill="#6B4A44" stroke="none"/>',
  textSize: '<rect x="2.5" y="3.5" width="19" height="17" rx="3.4" fill="#FEF3C7"/><path d="M6 17l3.2-9 3.2 9M7.1 14h4.2"/><path d="M15 17l2-5.6 2 5.6M15.8 15.2h2.4" stroke-width="1.4"/>',
  cookie: '<path d="M12 3.2a8.8 8.8 0 1 0 8.8 8.8 4.4 4.4 0 0 1-4.6-3.9A4.4 4.4 0 0 1 12 3.2Z" fill="#FDBA74"/><g fill="#6B4A44" stroke="none"><circle cx="8.6" cy="10" r="1"/><circle cx="12.6" cy="14.6" r="1"/><circle class="d" cx="8.4" cy="15.4" r=".9"/><circle class="d" cx="15.6" cy="12.6" r=".8"/></g>',
  camera: '<path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" fill="#A78BFA"/><circle cx="12" cy="13.5" r="3.8" fill="#FFFFFF"/><circle cx="12" cy="13.5" r="1.8" fill="#8B5CF6"/><path d="M12 2.8v3M9.6 4.2L12 2.8l2.4 1.4" stroke="#FF7A85"/>',
  check: '<circle cx="12" cy="12" r="8.8" fill="#34D399"/><path d="M7.8 12.4l3 3 5.4-6.2" stroke="#FFFFFF" stroke-width="2.2"/>',
  cross: '<circle cx="12" cy="12" r="8.8" fill="#FB7185"/><path d="M8.6 8.6l6.8 6.8M15.4 8.6l-6.8 6.8" stroke="#FFFFFF" stroke-width="2.2"/>',
  warn: '<path d="M12 3.6c.5 0 1 .3 1.3.8l7.4 13a1.5 1.5 0 0 1-1.3 2.3H4.6a1.5 1.5 0 0 1-1.3-2.3l7.4-13c.3-.5.8-.8 1.3-.8Z" fill="#FBBF24"/><path d="M12 9.6v4.4" stroke-width="2"/><circle cx="12" cy="17" r=".9" fill="#6B4A44" stroke="none"/>',
  hourglass: '<path d="M6.5 3.5h11M6.5 20.5h11"/><path d="M7.7 3.5c0 4.4 3 5.2 4.3 8.5-1.3 3.3-4.3 4.1-4.3 8.5h8.6c0-4.4-3-5.2-4.3-8.5 1.3-3.3 4.3-4.1 4.3-8.5Z" fill="#FEF3C7"/><path d="M9.2 18.6c.8-1.6 1.8-2 2.8-2s2 .4 2.8 2Z" fill="#FBBF24" stroke="none"/>',
  party: '<path d="M3.8 20.2l3.6-10.4 6.8 6.8Z" fill="#FBBF24"/><path class="d" d="M6 14.6l3.6 3.6M5 17.4l1.8 1.8" stroke="#FF7A85"/><path d="M12.5 8.5c.8-2 2.4-2.6 3.8-1.6M15 11.5c2-1 3.8-.2 4.4 1.4" stroke="#8B5CF6"/><circle cx="17" cy="5" r="1.1" fill="#FF7A85" stroke="none"/><circle cx="10.5" cy="4.6" r="1" fill="#34D399" stroke="none"/><circle cx="20" cy="9" r="1" fill="#FBBF24" stroke="none"/>',
  gift: '<rect x="3.5" y="9.5" width="17" height="11" rx="1.8" fill="#FF7A85"/><rect x="2.8" y="6.8" width="18.4" height="4" rx="1.4" fill="#FED7D7"/><path d="M12 6.8v13.7" stroke="#FBBF24" stroke-width="2.2"/><path d="M12 6.8c-1-3.2-4.8-3.4-4.8-1.2 0 1.6 3 1.4 4.8 1.2Zm0 0c1-3.2 4.8-3.4 4.8-1.2 0 1.6-3 1.4-4.8 1.2Z" fill="#FBBF24"/>',
  dotGreen: '<circle cx="12" cy="12" r="6.6" fill="#10B981"/>',
  dotRed: '<circle cx="12" cy="12" r="6.6" fill="#F43F5E"/>',
  dotYellow: '<circle cx="12" cy="12" r="6.6" fill="#FBBF24"/>',
  dotWhite: '<circle cx="12" cy="12" r="6.6" fill="#FFFFFF"/>',
  heartYellow: '<path d="M12 20.5S3 15.2 3 9.2A4.6 4.6 0 0 1 12 7.3a4.6 4.6 0 0 1 9 1.9c0 6-9 11.3-9 11.3Z" fill="#FBBF24"/><path class="d" d="M6.3 8.6a2.3 2.3 0 0 1 2.2-1.6" stroke="#FFFFFF"/>',
  girl: '<circle cx="5.6" cy="7.6" r="2.4" fill="#8B5E3C"/><circle cx="18.4" cy="7.6" r="2.4" fill="#8B5E3C"/><circle cx="12" cy="13" r="6.8" fill="#FFE4D6"/><path d="M5.6 11.2c1-4.2 3.6-5.6 6.4-5.6s5.4 1.4 6.4 5.6c-2.4-.4-5.4-1.8-6.4-3.6-1 1.8-4 3.2-6.4 3.6Z" fill="#8B5E3C"/><g class="d" fill="#6B4A44" stroke="none"><circle cx="9.4" cy="13.4" r=".9"/><circle cx="14.6" cy="13.4" r=".9"/></g>',
  boy: '<circle cx="12" cy="13" r="7" fill="#FFE4D6"/><path d="M5.2 11.6c-.4-4.4 2.6-7 6.8-7s7.2 2.6 6.8 7c-1.2-2.2-3.4-3-6.8-3s-5.6.8-6.8 3Z" fill="#6B4A44"/><g class="d" fill="#6B4A44" stroke="none"><circle cx="9.4" cy="13.8" r=".9"/><circle cx="14.6" cy="13.8" r=".9"/></g>',
  woman: '<path d="M5 20c-.6-8.6 1-15.4 7-15.4S18.6 11.4 19 20c-2.6-1-4-3.6-4-6H9c0 2.4-1.4 5-4 6Z" fill="#8B5E3C"/><circle cx="12" cy="12.6" r="5.6" fill="#FFE4D6"/><g class="d" fill="#6B4A44" stroke="none"><circle cx="9.9" cy="13" r=".8"/><circle cx="14.1" cy="13" r=".8"/></g>',
  man: '<circle cx="12" cy="13" r="6.6" fill="#FFE4D6"/><path d="M5.6 12.2c-.6-5 2.2-7.8 6.4-7.8s7 2.8 6.4 7.8c-.8-2.4-2-3.4-3.4-3.8-1.6 1-5 1-6.2-.2-1.8.2-2.6 1.6-3.2 4Z" fill="#4B5563"/><g class="d" fill="#6B4A44" stroke="none"><circle cx="9.5" cy="13.6" r=".9"/><circle cx="14.5" cy="13.6" r=".9"/></g>',
  envelope: '<rect x="5.5" y="3" width="13" height="18" rx="2.2" fill="#EF4444"/><path d="M5.5 9c2.4 2.6 10.6 2.6 13 0" fill="#DC2626"/><circle cx="12" cy="10.6" r="2.3" fill="#FBBF24"/>',
  lantern: '<path d="M12 2.6v2.2"/><rect x="8.6" y="4.4" width="6.8" height="2.2" rx=".8" fill="#FBBF24"/><ellipse cx="12" cy="12.2" rx="7.6" ry="6.2" fill="#EF4444"/><path class="d" d="M12 6v12.4M8.2 7.4c-1 3.4-1 7.2 0 9.6M15.8 7.4c1 3.4 1 7.2 0 9.6"/><rect x="8.6" y="17.8" width="6.8" height="2.2" rx=".8" fill="#FBBF24"/><path d="M12 20v2.2" stroke="#FBBF24"/>',
  zongzi: '<path d="M12 3.4l8 14.2a1.4 1.4 0 0 1-1.2 2.1H5.2a1.4 1.4 0 0 1-1.2-2.1Z" fill="#34D399"/><path class="d" d="M8 12.6l8-1.2M6 16.4l12-1.6" stroke="#FBBF24"/><path d="M12 3.4v16.3" stroke="#10B981" class="d"/>',
  tie: '<path d="M9.6 3.2h4.8l-.9 3.4H10.5Z" fill="#3B82F6"/><path d="M10.5 6.6h3l2 12.6-3.5 2.2-3.5-2.2Z" fill="#3B82F6"/><path class="d" d="M10.6 10.6l2.8 1.8M10 14.4l3.6 2" stroke="#BFDBFE"/>',
  moon: '<circle cx="12" cy="12" r="9" fill="#FDE68A"/><path d="M9.2 6.2c-.8-2.6-.4-3.8.6-3.8s1.4 1.8.8 4.2M13.4 6.6c-.4-2.6.2-3.8 1.2-3.6 1 .2 1 2 .2 4.2" fill="#FFFFFF" stroke-width="1.4"/><ellipse cx="12" cy="9.4" rx="3.4" ry="2.8" fill="#FFFFFF"/><ellipse cx="11.6" cy="15.6" rx="4.4" ry="3.6" fill="#FFFFFF"/><circle cx="14.4" cy="14.8" r="1.1" fill="#FFFFFF" stroke="none"/><circle cx="10.6" cy="9" r=".6" fill="#6B4A44" stroke="none"/><circle cx="13.4" cy="9" r=".6" fill="#6B4A44" stroke="none"/><path class="d" d="M3 19.5a2 2 0 0 0 3 0M18 20a2 2 0 0 0 3 0" stroke="#F59E0B"/>',
  pumpkin: '<path d="M12 6.2c-5.4-2.2-9.4 1.4-9.4 6.2 0 4 3.6 7.6 9.4 7.6s9.4-3.6 9.4-7.6c0-4.8-4-8.4-9.4-6.2Z" fill="#F97316"/><path d="M12 6.2V3.8c0-.8.6-1.2 1.6-1.2" stroke="#16A34A" stroke-width="2"/><path class="d" d="M8.4 8c-1.6 2.6-1.6 7 0 9.8M15.6 8c1.6 2.6 1.6 7 0 9.8"/><path d="M8.8 12.6l1.6 1.6M15.2 12.6l-1.6 1.6M10 16.4c1.2.8 2.8.8 4 0" stroke-width="1.4"/>',
  tree: '<path d="M12 3.4l4.2 6.2h-2.4l4.2 5.8h-3l3.6 4.4H5.4L9 15.4H6l4.2-5.8H7.8Z" fill="#34D399"/><rect x="10.4" y="19.8" width="3.2" height="2.2" fill="#B45309"/><path d="M12 2.2l.5 1.2 1.2.1-.9.8.3 1.2-1.1-.7-1.1.7.3-1.2-.9-.8 1.2-.1Z" fill="#FBBF24" stroke="none"/>',
  blossom: '<g fill="#FBCFE8"><circle cx="12" cy="6.2" r="3.4"/><circle cx="17.5" cy="10.2" r="3.4"/><circle cx="15.4" cy="16.7" r="3.4"/><circle cx="8.6" cy="16.7" r="3.4"/><circle cx="6.5" cy="10.2" r="3.4"/></g><circle cx="12" cy="12.2" r="2.1" fill="#FBBF24"/>',
  watermelon: '<path d="M3 9.4a9 9 0 0 0 18 0Z" fill="#34D399"/><path d="M4.6 9.4a7.4 7.4 0 0 0 14.8 0Z" fill="#FB7185"/><g fill="#6B4A44" stroke="none"><circle cx="9" cy="12" r=".8"/><circle cx="12" cy="14" r=".8"/><circle cx="15" cy="12" r=".8"/></g>',
  maple: '<path d="M12 17V21.6"/><path d="M12 2.4l2.2 4 2.2-1.2-.6 4.6 3.8-1.6-1.4 3.8 3.4 1.2-4.6 3.2.6 2.4-5.6-.8L12 17l-.0 0-.6-.4-5.6.8.6-2.4-4.6-3.2 3.4-1.2-1.4-3.8 3.8 1.6-.6-4.6 2.2 1.2Z" fill="#F97316"/><path class="d" d="M12 17V8.4M12 14l-4.6-3M12 14l4.6-3M12 11.2L9.6 7.6M12 11.2l2.4-3.6" stroke="#FED7AA" stroke-width="1.2"/>',
  snowman: '<circle cx="12" cy="16.2" r="5.2" fill="#FFFFFF"/><circle cx="12" cy="8.8" r="3.8" fill="#FFFFFF"/><path d="M9 6.4h6M10 6.4V4h4v2.4" fill="#6B4A44"/><path d="M12 9l2.6.8" stroke="#F97316"/><g class="d" fill="#6B4A44" stroke="none"><circle cx="10.8" cy="8.2" r=".6"/><circle cx="13.2" cy="8.2" r=".6"/><circle cx="12" cy="15" r=".7"/><circle cx="12" cy="17.4" r=".7"/></g>',
  stew: '<path d="M4 10h16v3.6A6.4 6.4 0 0 1 13.6 20h-3.2A6.4 6.4 0 0 1 4 13.6Z" fill="#FDBA74"/><path d="M2.6 10.4h18.8M20 11.6c1.8.2 2.6 1 2.4 2.4" /><path d="M8 3.6c-1 1-1 2 0 3M12 2.8c-1 1.2-1 2.6 0 3.8M16 3.6c-1 1-1 2 0 3" class="d"/>',
  bowl: '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z" fill="#FED7AA"/><path d="M6 11c0-3 2.6-4.6 6-4.6s6 1.6 6 4.6" fill="#FFFFFF"/><path d="M9 20.5h6"/><path class="d" d="M9.4 9.4c.8-.8 1.6-.8 2.4 0M12.8 9c.8-.8 1.6-.8 2.4 0"/>',
  milk: '<path d="M8 6.4h8l1.2 3.6V20a1 1 0 0 1-1 1H7.8a1 1 0 0 1-1-1V10Z" fill="#FFFFFF"/><path d="M8 6.4L9.8 3h4.4L16 6.4Z" fill="#BFDBFE"/><rect x="6.8" y="11.8" width="10.4" height="5.2" fill="#93C5FD" stroke="none"/><path class="d" d="M6.8 11.8h10.4M6.8 17h10.4"/>',
  curry: '<ellipse cx="12" cy="15.6" rx="9" ry="4.6" fill="#FFFFFF"/><path d="M5.2 13.4C5.6 8.6 8.4 6 12 6s6.4 2.6 6.8 7.4c-3.8 1.6-9.8 1.6-13.6 0Z" fill="#F59E0B"/><path d="M12 6c2.2.4 4 2 4.8 4.6-2.4-.2-4.2-1.8-4.8-4.6Z" fill="#FFFFFF" class="d"/><circle cx="9.2" cy="11.2" r="1.1" fill="#FB923C" stroke="none"/>',
  cakeSlice: '<path d="M3.5 13.5L20.5 8v9.2a1.6 1.6 0 0 1-1.6 1.6H5.1a1.6 1.6 0 0 1-1.6-1.6Z" fill="#FED7D7"/><path d="M3.5 13.5L20.5 8c-.2-1.4-1.4-2.2-2.8-1.8L5 10.2c-1.4.4-2 1.6-1.5 3.3Z" fill="#FF7A85"/><circle cx="16.6" cy="6" r="1.8" fill="#EF4444"/><path class="d" d="M12 6.4V4.6"/>',
  tooth: '<path d="M7.6 4.2c-2.6 0-4 2.2-3.6 4.8.4 2.6 1.4 3.6 1.8 6 .3 2 .6 5 2 5 1.8 0 1.4-4.4 3.2-4.4h1.6c1.8 0 1.4 4.4 3.2 4.4 1.4 0 1.7-3 2-5 .4-2.4 1.4-3.4 1.8-6 .4-2.6-1-4.8-3.6-4.8-1.6 0-2.4.8-4.2.8S9.2 4.2 7.6 4.2Z" fill="#FFFFFF"/><path class="d" d="M7.6 7.4a2 2 0 0 1 1.6-1.4" stroke="#BFDBFE"/>',
  stethoscope: '<path d="M6 3.6v5.4a4 4 0 0 0 8 0V3.6M4.5 3.6h3M12.5 3.6h3"/><path d="M10 13v1.6a4.4 4.4 0 0 0 8.8 0V12.4"/><circle cx="18.8" cy="10.6" r="2.2" fill="#34D399"/>',
  peach: '<path d="M12 6.6C7 3.4 2.6 7.4 3.4 12.8 4 17.4 8 21 12 21s8-3.6 8.6-8.2c.8-5.4-3.6-9.4-8.6-6.2Z" fill="#FDA4AF"/><path d="M12 6.6c0-2 1-3.2 2.6-3.6" /><path d="M13.4 5.2c1.6-1.8 4-2 5.4-1-.8 2-3.4 2.8-5.4 1Z" fill="#34D399"/><path class="d" d="M7.2 11.4a4 4 0 0 1 1.6-2.8" stroke="#FFFFFF"/>',
  mushroom: '<path d="M3.6 12.4c0-5 3.8-8.8 8.4-8.8s8.4 3.8 8.4 8.8c0 .8-.6 1.2-1.4 1.2H5c-.8 0-1.4-.4-1.4-1.2Z" fill="#F43F5E"/><path d="M8.6 13.6v5.2c0 1.2 1.4 2 3.4 2s3.4-.8 3.4-2v-5.2Z" fill="#FFF1E6"/><g fill="#FFFFFF" stroke="none"><circle cx="8.4" cy="9" r="1.5"/><circle cx="14.6" cy="8" r="1.8"/><circle class="d" cx="12" cy="11.4" r="1"/></g>',
  antenna: '<path d="M12 11l-4 10h8Z" fill="#E2E8F0"/><circle cx="12" cy="9.2" r="1.8" fill="#FF7A85"/><path d="M7.6 5.2a6 6 0 0 0 0 8M16.4 5.2a6 6 0 0 1 0 8"/><path class="d" d="M4.8 3a9.6 9.6 0 0 0 0 12.4M19.2 3a9.6 9.6 0 0 1 0 12.4"/>',
  headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2.8" y="13.4" width="4.6" height="7" rx="2.2" fill="#A78BFA"/><rect x="16.6" y="13.4" width="4.6" height="7" rx="2.2" fill="#A78BFA"/>',
  flag: '<path d="M5.6 21V3.6"/><path d="M5.6 4.4c3-1.6 5.6 1.6 8.6 0 1.8-1 3.4-.8 4.8 0v8.4c-1.4-.8-3-1-4.8 0-3 1.6-5.6-1.6-8.6 0Z" fill="#FF7A85"/><g class="d" fill="#FFFFFF" stroke="none"><rect x="8" y="6" width="2.4" height="2.4"/><rect x="12.8" y="6.6" width="2.4" height="2.4"/><rect x="10.4" y="8.4" width="2.4" height="2.4"/></g>',
  robot: '<path d="M12 3.4v3"/><circle cx="12" cy="3" r="1.2" fill="#FF7A85"/><rect x="4.5" y="6.4" width="15" height="12.6" rx="3.6" fill="#BFDBFE"/><circle cx="9" cy="12" r="1.9" fill="#FFFFFF"/><circle cx="15" cy="12" r="1.9" fill="#FFFFFF"/><circle cx="9" cy="12" r=".8" fill="#6B4A44" stroke="none"/><circle cx="15" cy="12" r=".8" fill="#6B4A44" stroke="none"/><path class="d" d="M9.6 16h4.8"/><path class="d" d="M2.8 11v3M21.2 11v3"/>',
  sad: '<circle cx="12" cy="12" r="8.8" fill="#FDE68A"/><g fill="#6B4A44" stroke="none"><circle cx="9" cy="10.4" r="1"/><circle cx="15" cy="10.4" r="1"/></g><path d="M8.8 16.4c1-1.4 2.2-2 3.2-2s2.2.6 3.2 2"/><path class="d" d="M17.4 12.6c.8 1 .8 2 0 2.8-.8-.8-.8-1.8 0-2.8Z" fill="#93C5FD" stroke="none"/>',
  wave: '<path d="M8 12.4V6.2a1.4 1.4 0 0 1 2.8 0v4M10.8 10V4.6a1.4 1.4 0 0 1 2.8 0V10M13.6 10V5.6a1.4 1.4 0 0 1 2.8 0v6.2M16.4 9.4a1.4 1.4 0 0 1 2.8 0v5.2c0 3.6-2.6 6.4-6.2 6.4-2.4 0-4-1-5.4-2.6L3.8 14c-.8-1 .4-2.4 1.6-1.6L8 14.2" fill="#FED7AA"/>',
  key: '<circle cx="8.2" cy="12" r="4.6" fill="#FBBF24"/><circle cx="8.2" cy="12" r="1.5" fill="#FFFFFF"/><path d="M12.8 12h8.4M17.4 12v3.2M20.4 12v2.4"/>',
  sponge: '<path d="M6 10.4l-1.2 9.4a1 1 0 0 0 1 1.2h12.4a1 1 0 0 0 1-1.2L18 10.4Z" fill="#60A5FA"/><path class="d" d="M5.4 14.6h13.2" stroke="#FFFFFF"/><rect x="7.4" y="5.2" width="9.2" height="5.2" rx="1.6" fill="#FDE68A"/><g fill="#FBBF24" stroke="none"><circle cx="9.6" cy="7.6" r=".8"/><circle cx="12.6" cy="8.4" r=".7"/><circle cx="14.8" cy="7" r=".7"/></g><circle cx="8" cy="3.6" r="1.7" fill="#E0F2FE"/><circle cx="12.4" cy="2.8" r="1.3" fill="#E0F2FE"/><circle cx="16.2" cy="4.2" r="1.5" fill="#E0F2FE"/>',
  abc: '<rect x="3" y="4" width="18" height="16" rx="3.6" fill="#DBEAFE"/><path d="M6 16l2.6-7 2.6 7M6.9 13.6h3.4"/><path d="M14 16v-7M14 9.6h2.2a1.6 1.6 0 0 1 0 3.2H14M14 12.8h2.6a1.7 1.7 0 0 1 0 3.2H14" stroke-width="1.5"/>',
  traffic: '<rect x="7" y="2.6" width="10" height="18.8" rx="3.4" fill="#475569"/><circle cx="12" cy="7.4" r="2.2" fill="#EF4444"/><circle cx="12" cy="12" r="2.2" fill="#FBBF24"/><circle cx="12" cy="16.6" r="2.2" fill="#34D399"/>',
  dice: '<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="3.6" fill="#FFFFFF"/><g fill="#EF4444" stroke="none"><circle cx="8.6" cy="8.6" r="1.4"/><circle cx="15.4" cy="8.6" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="8.6" cy="15.4" r="1.4"/><circle cx="15.4" cy="15.4" r="1.4"/></g>',
  ruler: '<rect x="2.6" y="7.6" width="18.8" height="8.8" rx="1.8" fill="#FDE68A"/><path d="M6.4 7.8v3.4M10.2 7.8v2.4M14 7.8v3.4M17.8 7.8v2.4" class="d"/>',
  scale: '<path d="M12 4v15.6M7.6 20.4h8.8"/><path d="M4.4 7.2h15.2"/><path d="M4.4 7.2L2.2 13a2.6 2.6 0 0 0 4.4 0Zm15.2 0L17.4 13a2.6 2.6 0 0 0 4.4 0Z" fill="#FBBF24"/>',
  shirt: '<path d="M8.6 3.6L3 7l2.2 4.4 2.2-1V20.4h9.2V10.4l2.2 1L21 7l-5.6-3.4c-.4 1.6-1.8 2.6-3.4 2.6s-3-1-3.4-2.6Z" fill="#60A5FA"/>',
  pants: '<path d="M6.6 3.6h10.8l1.2 17h-4.8l-1.8-9.2-1.8 9.2H5.4Z" fill="#3B82F6"/><path class="d" d="M6.2 7.4h11.6M12 7.4v4" />',
  teddy: '<circle cx="6.4" cy="6.2" r="2.6" fill="#B45309"/><circle cx="17.6" cy="6.2" r="2.6" fill="#B45309"/><circle cx="12" cy="12.6" r="7.4" fill="#D97706"/><ellipse cx="12" cy="14.6" rx="3.2" ry="2.5" fill="#FDE68A"/><circle cx="12" cy="13.6" r=".9" fill="#6B4A44" stroke="none"/><g class="d" fill="#6B4A44" stroke="none"><circle cx="9" cy="10.8" r=".9"/><circle cx="15" cy="10.8" r=".9"/></g>',
  loveFace: '<circle cx="12" cy="12" r="8.8" fill="#FDE68A"/><path d="M8.8 15.4c.9 1.2 2 1.8 3.2 1.8s2.3-.6 3.2-1.8"/><path d="M6.6 9.6c.2-1.2 1.8-1.4 2.4-.4.6-1 2.2-.8 2.4.4.2 1.2-2.4 2.4-2.4 2.4s-2.6-1.2-2.4-2.4Zm6 0c.2-1.2 1.8-1.4 2.4-.4.6-1 2.2-.8 2.4.4.2 1.2-2.4 2.4-2.4 2.4s-2.6-1.2-2.4-2.4Z" fill="#FF7A85" stroke-width="1" class=""/>',
  palette: '<path d="M12 3C6.8 3 2.8 6.8 2.8 11.4c0 4 3 6.6 6.4 6.6 1.6 0 2-1 1.4-2.2-.6-1.2.2-2.4 1.6-2.4h3c2.6 0 4.2-1.4 4.2-3.8C19.4 6.2 16 3 12 3Z" fill="#FDE68A"/><g stroke="none"><circle cx="7.6" cy="10.4" r="1.4" fill="#FF7A85"/><circle cx="11" cy="7" r="1.4" fill="#34D399"/><circle cx="15.4" cy="8.2" r="1.4" fill="#60A5FA"/></g>',
  runner: '<path d="M14.4 9l3.6 2.4 2.2-1.6M13 9.4l-3.6 1.6-1.4 3.2M11.6 14.6l3.6 1.8.4 4.2M11 14.6l-3.2 2.6-3.4.6" stroke-width="2.2"/><path d="M12.4 7.4l3.8 1.6-2.8 6.4-3.8-1.6Z" fill="#34D399"/><circle cx="15.8" cy="4.4" r="2.5" fill="#FED7D7"/><path class="d" d="M3 7.4h3.4M2 10.4h3" stroke="#93C5FD"/>',
  soap: '<path d="M3 3.4h9a2.8 2.8 0 0 1 2.8 2.8v1.4h-3V6.4a.2.2 0 0 0-.2-.2H3Z" fill="#CBD5E1"/><path d="M14.2 9.4c.6 1 .4 1.8-.4 2.2-.8-.4-1-1.2-.4-2.2Z" fill="#60A5FA" stroke="none"/><path class="d" d="M14.2 12.6c.4.6.3 1.1-.2 1.4-.5-.3-.6-.8-.2-1.4Z" fill="#60A5FA" stroke="none"/><g transform="translate(6 10) scale(.66)"><path d="M8 12.4V6.2a1.4 1.4 0 0 1 2.8 0v4M10.8 10V4.6a1.4 1.4 0 0 1 2.8 0V10M13.6 10V5.6a1.4 1.4 0 0 1 2.8 0v6.2M16.4 9.4a1.4 1.4 0 0 1 2.8 0v5.2c0 3.6-2.6 6.4-6.2 6.4-2.4 0-4-1-5.4-2.6L3.8 14c-.8-1 .4-2.4 1.6-1.6L8 14.2" fill="#FED7AA" stroke-width="2.2"/></g><circle cx="5.4" cy="14.6" r="1.8" fill="#E0F2FE"/><circle cx="19.4" cy="11" r="2" fill="#E0F2FE"/><circle cx="20" cy="16.6" r="1.3" fill="#E0F2FE" class="d"/>',
  bouquet: '<path d="M12 21.4L4.8 11.2h14.4Z" fill="#FFF1E6"/><path class="d" d="M12 21.4V11.2M8.6 16.2l3.4 5.2M15.4 16.2L12 21.4" stroke="#FBCFE8"/><path d="M9.8 11.6L12 13.8l2.2-2.2" fill="#FF7A85" stroke-width="1.4"/><circle cx="8" cy="7.6" r="3.4" fill="#FF7A85"/><circle cx="16" cy="7.6" r="3.4" fill="#FDBA74"/><circle cx="12" cy="5" r="3.2" fill="#FECACA"/><g fill="#FBBF24" stroke="none"><circle cx="8" cy="7.6" r="1.2"/><circle cx="16" cy="7.6" r="1.2"/><circle cx="12" cy="5" r="1.1"/></g><path d="M5.4 12.4c-1.6-.2-2.6-1-2.8-2.4 1.8 0 2.8.8 2.8 2.4ZM18.6 12.4c1.6-.2 2.6-1 2.8-2.4-1.8 0-2.8.8-2.8 2.4Z" fill="#34D399" stroke-width="1.2"/>',
  pinwheel: '<path d="M12 10.4V21.4"/><g><path d="M12 9L12 2.6 18.2 5.8Z" fill="#FF7A85"/><path d="M12 9L12 2.6 18.2 5.8Z" fill="#FBBF24" transform="rotate(90 12 9)"/><path d="M12 9L12 2.6 18.2 5.8Z" fill="#34D399" transform="rotate(180 12 9)"/><path d="M12 9L12 2.6 18.2 5.8Z" fill="#60A5FA" transform="rotate(270 12 9)"/></g><circle cx="12" cy="9" r="1.5" fill="#FFFFFF"/>',
  download: '<path d="M9.8 3.2h4.4v6.2h3.6L12 15.6 6.2 9.4h3.6Z" fill="#60A5FA"/><path d="M3.4 14.6h17.2v3.8a2.2 2.2 0 0 1-2.2 2.2H5.6a2.2 2.2 0 0 1-2.2-2.2Z" fill="#FBBF24"/>',
  timer: '<rect x="9.6" y="2.6" width="4.8" height="2.2" rx=".8" fill="#FBBF24"/><path d="M12 4.8v1.8M18.2 7.6l1.4-1.4"/><circle cx="12" cy="13.6" r="7.4" fill="#FEF3C7"/><path d="M12 13.6V9.4"/><circle cx="12" cy="13.6" r="1.1" fill="#6B4A44" stroke="none"/><path class="d" d="M12 7.8v.8M18 13.6h-.8M12 19.4v-.8M6 13.6h.8" stroke-width="1.2"/>',
  skipPrev: '<rect x="4" y="5.4" width="3" height="13.2" rx="1.2" fill="#FBBF24"/><path d="M20 6.2v11.6a1 1 0 0 1-1.6.8L10 12.8a1 1 0 0 1 0-1.6l8.4-5.8a1 1 0 0 1 1.6.8Z" fill="#A78BFA"/>',
  skipNext: '<rect x="17" y="5.4" width="3" height="13.2" rx="1.2" fill="#FBBF24"/><path d="M4 6.2v11.6a1 1 0 0 0 1.6.8L14 12.8a1 1 0 0 0 0-1.6L5.6 5.4A1 1 0 0 0 4 6.2Z" fill="#A78BFA"/>',
  pause: '<rect x="5.6" y="4.6" width="4.6" height="14.8" rx="1.6" fill="#A78BFA"/><rect x="13.8" y="4.6" width="4.6" height="14.8" rx="1.6" fill="#A78BFA"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="3" fill="#FF7A85"/>',
  clip: '<path d="M16.6 8.2l-6.8 6.8a2.4 2.4 0 0 1-3.4-3.4l7.2-7.2a4 4 0 0 1 5.6 5.6l-7.6 7.6a5.6 5.6 0 0 1-7.9-7.9" stroke-width="2"/>',
  arrowRight: '<path d="M3.4 9.6h9V5.2L20.8 12l-8.4 6.8v-4.4h-9Z" fill="#34D399"/>',
  info: '<circle cx="12" cy="12" r="8.8" fill="#60A5FA"/><path d="M12 11v5.2" stroke="#FFFFFF" stroke-width="2.2"/><circle cx="12" cy="7.8" r="1.3" fill="#FFFFFF" stroke="none"/>',
// 第 5 批（2026-10-23）：試算表內容裡的符號（行事曆提示、幼小銜接文章、頁尾聯絡資訊），網頁程式裡沒有
  fullMoon: '<circle cx="12" cy="12" r="9" fill="#FDE68A"/><g fill="#FCD34D" stroke-width="1.2"><circle cx="9" cy="9.4" r="1.9"/><circle cx="15.2" cy="14" r="2.4"/></g><circle class="d" cx="9.6" cy="16.2" r="1" fill="#FCD34D" stroke="none"/><path class="d" d="M6.5 6.4a7 7 0 0 1 3-2" stroke="#FFFFFF" stroke-width="1.4"/>',
  confetti: '<path d="M3 20.4L7.6 8l8.4 8.4Z" fill="#FBBF24"/><path class="d" d="M5.6 13.6l4.2 4.2M4.4 17l2.4 2.4" stroke="#FF7A85"/><path d="M11.6 6.4c1-2.4 3-3 4.6-1.8M15 11c2.2-1.2 4.4-.4 5.2 1.6" stroke="#8B5CF6"/><rect x="16" y="3" width="3.2" height="3.2" rx=".8" fill="#34D399" transform="rotate(25 17.6 4.6)"/><circle cx="20" cy="8.6" r="1.4" fill="#FF7A85"/><circle cx="12.6" cy="2.8" r="1.2" fill="#60A5FA"/><rect x="18" y="16" width="3" height="3" rx=".8" fill="#FBBF24" transform="rotate(-20 19.5 17.5)"/>',
  memo: '<path d="M5.5 4.2h10.6a1.5 1.5 0 0 1 1.5 1.5V12" fill="none"/><rect x="4" y="3.5" width="13.6" height="17" rx="2" fill="#FFFFFF"/><path class="d" d="M7.2 8.2h7.2M7.2 11.6h7.2M7.2 15h3.6"/><g transform="rotate(40 17.4 15.2)"><rect x="16" y="9.4" width="3.2" height="9" fill="#FBBF24"/><path d="M16 18.4l1.6 3.2 1.6-3.2Z" fill="#FED7D7"/><rect x="16" y="8" width="3.2" height="2.2" rx=".8" fill="#FF7A85"/></g>',
  hand: '<path d="M3.4 21.5a6.2 6.2 0 0 1 12.4 0Z" fill="#A78BFA"/><circle cx="9.6" cy="11.4" r="3.4" fill="#FFE4D6"/><path d="M14 18.2l3.2-8.6" stroke="#6B4A44" stroke-width="4.6"/><path d="M14 18.2l3.2-8.6" stroke="#FFE4D6" stroke-width="2.4"/><circle cx="17.8" cy="6.6" r="2.6" fill="#FFE4D6"/><g class="d" fill="#6B4A44" stroke="none"><circle cx="8.3" cy="11.7" r=".7"/><circle cx="11" cy="11.7" r=".7"/></g>',
  think: '<circle cx="11.5" cy="12" r="8.8" fill="#FDE68A"/><g fill="#6B4A44" stroke="none"><circle cx="8.6" cy="10.8" r="1"/><circle cx="14.4" cy="10.8" r="1"/></g><path d="M7.4 8.2c.8-.7 1.8-.9 2.7-.6M13 7.6c.9-.3 1.9-.1 2.6.6" stroke-width="1.3"/><path d="M8.6 16.4h4.4" /><path d="M12.2 17.6c1.6-.4 3.2.2 4.2 1.4 1 1.2 3 1.4 3.6 0 .6-1.4-.4-3-2-3.2l-2.2-.2" fill="#FED7AA" stroke-width="1.4"/>',
  phoneDesk: '<path d="M3 10.2C3 7.4 7 5.4 12 5.4s9 2 9 4.8v1a1.1 1.1 0 0 1-1.1 1.1h-3a1.1 1.1 0 0 1-1.1-1.1V9.8c-2.2-.9-5.4-.9-7.6 0v1.4a1.1 1.1 0 0 1-1.1 1.1H4.1A1.1 1.1 0 0 1 3 11.2Z" fill="#A78BFA"/><path d="M3.4 20.6v-4.4a2.4 2.4 0 0 1 2.4-2.4h12.4a2.4 2.4 0 0 1 2.4 2.4v4.4Z" fill="#FF7A85"/><circle cx="12" cy="17.2" r="2.1" fill="#FFFFFF"/><g class="d" fill="#6B4A44" stroke="none"><circle cx="12" cy="17.2" r=".6"/></g>',
  fax: '<path d="M7 9.4V3.8a1 1 0 0 1 1-1h6.4l2.6 2.6v4" fill="#FFFFFF"/><path class="d" d="M9.4 5.8h3.2"/><rect x="3" y="9.4" width="18" height="8.6" rx="2.2" fill="#A78BFA"/><rect x="6.4" y="14.6" width="11.2" height="6.6" rx="1" fill="#FFFFFF"/><path class="d" d="M8.6 17.4h6.8M8.6 19.4h4"/><g class="d" fill="#FBBF24" stroke="none"><circle cx="16.8" cy="12.2" r="1"/><circle cx="13.4" cy="12.2" r="1" fill="#34D399"/></g>',
  peachFace: '<path d="M12 7.4C8 4.6 2.8 7.6 3.4 13 3.9 17.6 7.6 20.8 12 20.8s8.1-3.2 8.6-7.8C21.2 7.6 16 4.6 12 7.4Z" fill="#FDA4AF"/><path d="M13.2 5.4c1.6-1.8 4.2-2 5.6-.8-.8 2.2-3.6 3-5.6.8Z" fill="#34D399"/><path d="M11 6c-1.4-1.6-3.6-1.8-5-.6.6 2 3.2 2.8 5 .6Z" fill="#34D399"/><g class="d" fill="#6B4A44" stroke="none"><circle cx="9" cy="14.2" r=".9"/><circle cx="15" cy="14.2" r=".9"/></g><path class="d" d="M10.8 16.4q1.2 1 2.4 0" stroke-width="1.3"/><g class="d" fill="#FF7A85" stroke="none" opacity=".6"><circle cx="7.4" cy="16" r="1.3"/><circle cx="16.6" cy="16" r="1.3"/></g>'
};
// 給 CSS 偽元素用的內嵌圖片（::after 的 content 放不了 SVG 元素）：完整版（頁首圖示 38px，細節線條保留）
const stickerCssUrl = (name) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6B4A44" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + STICKERS[name] + '</svg>') + '")';
const stickerSvg = (name, cls) => STICKERS[name] ? '<svg class="sticker ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="#6B4A44" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + STICKERS[name] + '</svg>' : '';

// ---------- 載入骨架畫面（第一次開啟、手機裡還沒有資料時，資料到之前顯示的灰色區塊） ----------
// 只在 <html> 有 app-loading class 時顯示（見 CSS 的 .app-skel）；資料到了 handleDataLoaded() 會拿掉。
// 骨架色塊。同一個元素不能同時有兩個圓角類別（rounded-xl 與 rounded-2xl／rounded-none）：兩者誰生效取決於樣式表裡的排列順序，
// 建置時這個順序和以前不同，所以改成互斥（維持目前畫面上實際看到的圓角）。
const SKEL_BASE = 'bg-slate-200/70 motion-safe:animate-pulse';
const SKEL = SKEL_BASE + ' rounded-xl';
const skelLine = (w, h) => '<div class="' + SKEL + ' ' + (h || 'h-3.5') + ' ' + w + '"></div>';
const skelWrap = (inner, extra) => '<div class="app-skel ' + (extra || '') + '" aria-busy="true"><span class="sr-only" data-i18n="ui.skelLoading">正在載入最新資料…</span>' + inner + '</div>';
const skelCard = (body, border) => '<div class="bg-white rounded-3xl p-4 sm:p-5 border ' + (border || 'border-slate-200/80') + ' shadow-xs space-y-3">' + body + '</div>';
const skelTextCard = (border) => skelCard(skelLine('w-1/3', 'h-5') + skelLine('w-full') + skelLine('w-5/6') + skelLine('w-2/3'), border);
function skelHome() {
  const small = skelCard(skelLine('w-28', 'h-6') + skelLine('w-3/4') + skelLine('w-1/2'));
  const spot = '<div class="bg-white/70 rounded-3xl p-4 sm:p-5 border-2 border-rose-100 shadow-xs space-y-3">' + skelLine('w-32', 'h-6') +
    '<div class="' + SKEL + ' w-full aspect-video"></div>' + skelLine('w-2/3', 'h-5') + skelLine('w-1/2') + '</div>';
  let cells = '';
  for (let i = 0; i < 7; i++) cells += '<div class="' + SKEL + ' h-4"></div>';
  for (let i = 0; i < 14; i++) cells += '<div class="' + SKEL + ' h-12 sm:h-16"></div>';
  const cal = skelCard('<div class="flex justify-center">' + skelLine('w-40', 'h-7') + '</div>' + skelLine('w-full', 'h-9') +
    '<div class="grid grid-cols-7 gap-1 sm:gap-1.5">' + cells + '</div>');
  return skelWrap('<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' + small + small + '</div>' + spot + cal, 'space-y-6');
}
function skelAlbums() {
  const card = '<div class="bg-white rounded-3xl border border-teal-100 shadow-xs overflow-hidden"><div class="' + SKEL_BASE + ' rounded-none aspect-[4/3]"></div>' +
    '<div class="p-4 space-y-2.5">' + skelLine('w-3/4', 'h-5') + skelLine('w-1/2') + '</div></div>';
  return skelWrap('<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">' + card.repeat(6) + '</div>');
}
function skelSongs() {
  const row = '<div class="bg-white rounded-2xl p-3 border border-fuchsia-100 shadow-2xs flex items-center gap-3"><div class="' + SKEL + ' w-20 h-14 shrink-0"></div>' +
    '<div class="flex-1 space-y-2">' + skelLine('w-2/3', 'h-4') + skelLine('w-1/3') + '</div></div>';
  return skelWrap(row.repeat(6), 'space-y-3');
}
const skelTextList = (n, border) => skelWrap(skelTextCard(border).repeat(n), 'space-y-4');

// 森林地圖（電腦版）的裝飾：[種類, 左%, 上%, 寬px, 顏色, 只在較寬的畫面顯示]
const FOREST_DECO = [
  ['pond', 80, 87, 150], ['tree', 46, 17, 52, '#BFD9A6', 1], ['tree', 92, 12, 56, '#B3D199'], ['tree', 9, 36, 60, '#B3D199'], ['tree', 18, 41, 42, '#C6DEAF', 1],
  ['tree', 58, 41, 42, '#BFD9A6', 1], ['tree', 92, 45, 48, '#C6DEAF'], ['tree', 11, 66, 52, '#BFD9A6'], ['tree', 50, 62, 48, '#B3D199', 1], ['tree', 9, 90, 48, '#C6DEAF'],
  ['tree', 53, 91, 52, '#BFD9A6', 1], ['mush', 27, 63, 26, '', 1], ['mush', 61, 78, 26, '', 1], ['mush', 92, 75, 26]
].map(function(d) {
  const shape = d[0] === 'tree' ? ['0 0 50 56', '<rect x="21" y="36" width="8" height="19" rx="3" fill="#B88A55"/><g fill="' + d[4] + '"><circle cx="25" cy="20" r="19"/><circle cx="13" cy="29" r="12"/><circle cx="37" cy="29" r="12"/></g>']
    : d[0] === 'mush' ? ['0 0 28 24', '<rect x="10" y="11" width="8" height="12" rx="3" fill="#FFF6E3"/><path d="M1 13a13 12 0 0 1 26 0z" fill="#E58A8A"/><g fill="#FFFFFF"><circle cx="10" cy="7" r="2"/><circle cx="18" cy="8" r="2"/></g>']
    : ['0 0 150 68', '<ellipse cx="75" cy="34" rx="74" ry="33" fill="#CDE6EE"/><ellipse cx="60" cy="27" rx="26" ry="7" fill="#E3F2F6"/>'];
  return '<svg class="forest-deco' + (d[5] ? ' forest-deco-wide' : '') + '" style="left:' + d[1] + '%;top:' + d[2] + '%;width:' + d[3] + 'px" viewBox="' + shape[0] + '" aria-hidden="true" focusable="false">' + shape[1] + '</svg>';
}).join('');

const htmlContent = `<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <!-- 內容安全政策（紅隊檢查 L-3）：腳本只能來自本站與 YouTube（播放器 API）；擋掉其他網站的腳本與外掛物件。
       只限制 script／object／base，不限制圖片、影片、GAS 呼叫與 iframe（這些維持原樣）。meta 必須放在所有外部腳本之前才有效。
       因為頁面有大量內嵌腳本與 onclick，必須保留 unsafe-inline，所以這個政策只能擋「從其他網站載入腳本」。
       Tailwind 已改成建置時產生（不再載入外部腳本），所以這裡不用再允許它。 -->
  <meta http-equiv="Content-Security-Policy" content="script-src 'self' 'unsafe-inline' https://www.youtube.com; object-src 'none'; base-uri 'self'">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>桃子腳幼兒園 - 諾貝爾 A 班</title>
  <script>try { if (localStorage.getItem('nobel_a_big_text') === '1') document.documentElement.classList.add('big-text'); } catch (e) {}</script>
  <script>try { if (localStorage.getItem('nobel_a_simple_mode') === '1') document.documentElement.classList.add('forest-simple'); } catch (e) {}</script>
  <!-- 手機裡還沒有任何資料（第一次開啟）：先顯示載入骨架，資料到了才顯示內容。initApp() 會依實際情況再設定一次 -->
  <script>try { if (!localStorage.getItem('nobel_a_cached_app_data')) document.documentElement.classList.add('app-loading'); } catch (e) {}</script>
  <!-- 季節主題色：依月份（春 3～5、夏 6～8、秋 9～11、冬 12～2）設定 data-season；規則與 seasonOf() 相同 -->
  <!-- 節慶主題：在畫面出來前就依日期設定 data-festival（節慶優先於季節）。FESTIVAL-START～FESTIVAL-END 之間是純函式，tests/festival.test.js 會取出測試 -->
  <script>
    /* FESTIVAL-START */
    // 節慶主題（2026-10-18，使用者拍板）：9 個節慶；農曆新年＝小年夜前 7 天（春節前 9 天）～元宵，元宵前 3 天起小圖示換成 🏮；其餘＝節日前 3 天～當天。
    var FESTIVALS = {
      lny: { zh: '農曆新年', en: 'Lunar New Year', icon: '🧧' },
      children: { zh: '兒童節', en: "Children's Day", icon: '🎈' },
      mother: { zh: '母親節', en: "Mother's Day", icon: '💐' },
      dragon: { zh: '端午節', en: 'Dragon Boat Festival', icon: '🐲' },
      father: { zh: '父親節', en: "Father's Day", icon: '👔' },
      moon: { zh: '中秋節', en: 'Mid-Autumn Festival', icon: '🥮' },
      teacher: { zh: '教師節', en: "Teachers' Day", icon: '🍎' },
      halloween: { zh: '萬聖節', en: 'Halloween', icon: '🎃' },
      xmas: { zh: '聖誕節', en: 'Christmas', icon: '🎄' }
    };
    // 農曆節日的國曆日期：[春節（初一）, 元宵, 端午, 中秋]。來源：香港天文台公農曆對照表（UTC+8，與台灣行政院行事曆一致），2026-10-18 核對。
    // 注意：瀏覽器內建的農曆換算（Intl chinese）在 2027、2030 年春節會差一天，所以不用它。2036 年起需補表（沒有資料的年份只是不顯示農曆節慶）。
    var FESTIVAL_LUNAR = {
      2026: ['2026-02-17', '2026-03-03', '2026-06-19', '2026-09-25'],
      2027: ['2027-02-06', '2027-02-20', '2027-06-09', '2027-09-15'],
      2028: ['2028-01-26', '2028-02-09', '2028-05-28', '2028-10-03'],
      2029: ['2029-02-13', '2029-02-27', '2029-06-16', '2029-09-22'],
      2030: ['2030-02-03', '2030-02-17', '2030-06-05', '2030-09-12'],
      2031: ['2031-01-23', '2031-02-06', '2031-06-24', '2031-10-01'],
      2032: ['2032-02-11', '2032-02-25', '2032-06-12', '2032-09-19'],
      2033: ['2033-01-31', '2033-02-14', '2033-06-01', '2033-09-08'],
      2034: ['2034-02-19', '2034-03-05', '2034-06-20', '2034-09-27'],
      2035: ['2035-02-08', '2035-02-22', '2035-06-10', '2035-09-16']
    };
    function festYmd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function festAdd(ymd, n) { var p = String(ymd).split('-'); return festYmd(new Date(+p[0], +p[1] - 1, +p[2] + n)); }
    // 某一年所有節慶的期間：start～end（含）；days＝節日當天（月曆圖示、今天小卡插圖用）
    function festivalsOfYear(y) {
      var list = [], L = FESTIVAL_LUNAR[y];
      var md = function(m, d) { return y + '-' + m + '-' + d; };
      var span = function(key, day) { list.push({ key: key, start: festAdd(day, -3), end: day, days: [{ date: day, icon: FESTIVALS[key].icon }] }); };
      if (L) list.push({ key: 'lny', start: festAdd(L[0], -9), end: L[1], lantern: festAdd(L[1], -3), days: [{ date: L[0], icon: '🧧' }, { date: L[1], icon: '🏮' }] });
      span('children', md('04', '04'));
      var may1 = new Date(y, 4, 1).getDay();
      span('mother', md('05', ('0' + (1 + (7 - may1) % 7 + 7)).slice(-2)));   // 5 月第二個星期日
      if (L) span('dragon', L[2]);
      span('father', md('08', '08'));
      if (L) span('moon', L[3]);
      span('teacher', md('09', '28'));
      span('halloween', md('10', '31'));
      span('xmas', md('12', '25'));
      return list;
    }
    // 這一天落在哪個節慶期間（重疊時取最先結束的，例如中秋 9/25 與教師節期間重疊時，9/25 是中秋）；phase＝'lantern' 表示元宵前 3 天起
    function festivalOn(ymd) {
      var y = +String(ymd).slice(0, 4), best = null;
      festivalsOfYear(y).forEach(function(x) { if (ymd >= x.start && ymd <= x.end && (!best || x.end < best.end)) best = x; });
      return best ? { key: best.key, phase: best.lantern && ymd >= best.lantern ? 'lantern' : '' } : null;
    }
    // 這一天是不是節日當天（農曆新年有兩天：春節 🧧、元宵 🏮）
    function festivalDayOf(ymd) {
      var hit = null;
      festivalsOfYear(+String(ymd).slice(0, 4)).forEach(function(x) { x.days.forEach(function(d) { if (d.date === ymd) hit = { key: x.key, icon: d.icon }; }); });
      return hit;
    }
    function applyFestival(date) {
      var h = document.documentElement, f = festivalOn(festYmd(date instanceof Date ? date : new Date()));
      if (f) { h.setAttribute('data-festival', f.key); if (f.phase) h.setAttribute('data-festival-phase', f.phase); else h.removeAttribute('data-festival-phase'); }
      else { h.removeAttribute('data-festival'); h.removeAttribute('data-festival-phase'); }
    }
    /* FESTIVAL-END */
    try { applyFestival(); } catch (e) {}
  </script>
  <script>try { var sm = new Date().getMonth() + 1; document.documentElement.setAttribute('data-season', sm >= 3 && sm <= 5 ? 'spring' : sm >= 6 && sm <= 8 ? 'summer' : sm >= 9 && sm <= 11 ? 'autumn' : 'winter'); } catch (e) {}</script>
  <!-- 加到手機主畫面（PWA）：名稱「諾貝爾A」、圖示由 tools/make_icons.py 從 logo-hires.png 產生（白底，iPhone 會把透明區域顯示成黑色）。
       不做 service worker／離線快取（容易讓使用者卡在舊版）。以 App 模式開啟時沒有網址列與重新整理鈕，所以另有標頭的重新整理鈕與回到前景自動同步。 -->
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
  <link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
  <meta name="theme-color" content="#ffffff">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="諾貝爾A">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <!-- Tailwind 樣式在建置時產生，放在 head 結尾前（見 build_index.js 最下方的建置步驟），頁面不再載入外部的 Tailwind 腳本 -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@400;500;700;900&family=Noto+Sans+TC:wght@400;500;700&display=swap" rel="stylesheet">
  <style>
    
    /* 自己畫的貼紙圖示：小尺寸（sticker-sm）外框加粗、隱藏細節線條（class="d"） */
    /* 「跳到主要內容」：平常藏在畫面外，鍵盤聚焦時才出現（無障礙 2.4.1） */
    .skip-link { position: absolute; left: 0.5rem; top: -4rem; z-index: 100; background: #FFFFFF; color: #B03040; font-weight: 800; font-size: 0.875rem; padding: 0.5rem 1rem; border-radius: 0.75rem; border: 2px solid #B03040; text-decoration: none; }
    .skip-link:focus { top: 0.5rem; }
    #mainContent:focus { outline: none; }
    .sticker { display: inline-block; flex: none; vertical-align: middle; overflow: visible; }
    .sticker-sm { stroke-width: 1.9; }
    .sticker-sm .d { display: none; }
    /* 文字裡的 Emoji 在執行時換成圖示（見 stickerizeNode）：大小隨文字，行內對齊 */
    .sticker-emoji { display: inline-flex; align-items: center; vertical-align: middle; }
    .sticker-inline { width: 1.15em; height: 1.15em; }
    html {
      font-size: 19px; /* Base font size increased from 16px for larger text globally */
    }
    /* 「大字」模式：根字級放大約 16%（文字用 rem 會一起放大；元件寬度用 px 不變） */
    html.big-text {
      font-size: 22px;
    }
    /* 觸控裝置（沒有 hover，例如 iPad）：側邊欄無法靠滑鼠移入展開，所以顯示明確的展開鈕，並讓圖釘常顯 */
    #sidebarTouchToggle { display: none; }
    @media (hover: none) and (min-width: 768px) {
      #sidebarTouchToggle { display: flex; }
      #pinSidebarBtn { opacity: 1; }
    }
    /* 列印本週菜單：螢幕上隱藏列印區；列印時只輸出列印區（#printMenuArea 必須是 body 的直接子元素） */
    #footerLineWrap:not(.hidden) { display: flex; align-items: center; }   /* 外框自己是 flex：裡面的連結才會和旁邊的聯絡資訊垂直置中對齊（不然 inline 的行高基線會讓它偏高約 2px） */
    .wrap-any { overflow-wrap: anywhere; word-break: break-word; }   /* 很長又沒有空白的檔名也要能換行（break-words 不會縮小最小寬度，會把版面撐出橫向捲動） */
    #printMenuArea, #printTransitionArea { display: none; }
    @media print {
      @page { size: A4 landscape; margin: 12mm; }
      body:not(.printing-transition) > *:not(#printMenuArea) { display: none !important; }
      body.printing-transition > *:not(#printTransitionArea) { display: none !important; }
      body.printing-transition #printTransitionArea { display: block !important; color: #000; background: #fff; font-family: 'Noto Sans TC', sans-serif; }
      #printTransitionArea h1 { font-size: 18pt; font-weight: 900; margin: 0 0 1mm; }
      #printTransitionArea .print-sub { font-size: 10pt; color: #444; margin-bottom: 3mm; }
      #printTransitionArea h2 { font-size: 12pt; font-weight: 800; margin: 3mm 0 1mm; page-break-after: avoid; }
      /* 寬度留 1.5mm：border-collapse 的最外側框線有一半在表格外，表格剛好撐滿版心時最右邊那條會被列印邊界切掉（Safari 實測） */
      #printTransitionArea table { width: calc(100% - 1.5mm); border-collapse: collapse; table-layout: fixed; margin-bottom: 1mm; }
      #printTransitionArea td { border: 1px solid #555; padding: 1.6mm 2mm; font-size: 10.5pt; vertical-align: middle; word-break: break-word; }
      #printTransitionArea td.box { width: 9mm; text-align: center; font-size: 14pt; }
      #printTransitionArea td.kind { width: 18mm; text-align: center; font-size: 9pt; color: #333; }
      #printTransitionArea tr { page-break-inside: avoid; }
      #printTransitionArea .print-note { margin-top: 3mm; font-size: 9pt; color: #444; }
      #printTransitionArea .habit-info { display: flex; gap: 12mm; font-size: 11pt; margin: 0 0 3mm; }
      #printTransitionArea table.habit { margin-bottom: 3mm; }
      #printTransitionArea table.habit th { border: 1px solid #555; background: #eee; font-size: 9pt; font-weight: 800; padding: 1mm 0; }
      #printTransitionArea table.habit th.hname { width: 56mm; font-size: 10.5pt; }
      #printTransitionArea table.habit td.hname { font-size: 10.5pt; font-weight: 700; text-align: left; padding: 1.5mm 2mm; }
      #printTransitionArea table.habit td.day { height: 14mm; padding: 0; }
      #printTransitionArea table.habit td.off { background: #d9d9d9; }
      #printTransitionArea table.habit.w1 td.day { height: 20mm; }
      #printTransitionArea table.habit.w1 th { font-size: 11pt; padding: 2mm 0; }
      #printTransitionArea table.habit.w1 td.hname { font-size: 12pt; }
      #printTransitionArea table.habit td.wk-start, #printTransitionArea table.habit th.wk-start { border-left: 2px solid #000; }
      #printTransitionArea .habit-reward { border: 2px dashed #555; border-radius: 3mm; padding: 3mm 5mm; font-size: 11pt; page-break-inside: avoid; }
      #printTransitionArea .habit-reward b { font-size: 12pt; }
      #printTransitionArea .habit-reward .line { display: inline-block; min-width: 80mm; border-bottom: 1px solid #000; height: 7mm; vertical-align: bottom; }
      #printTransitionArea img.cert-print { display: block; max-width: 100%; max-height: 180mm; width: auto; height: auto; margin: 0 auto; }
      #printMenuArea { display: block !important; color: #000; background: #fff; font-family: 'Noto Sans TC', sans-serif; }
      #printMenuArea h1 { font-size: 20pt; font-weight: 900; margin: 0 0 2mm; }
      #printMenuArea .print-sub { font-size: 11pt; color: #444; margin-bottom: 4mm; }
      #printMenuArea table { width: calc(100% - 1.5mm); border-collapse: collapse; table-layout: fixed; }
      #printMenuArea th, #printMenuArea td { border: 1px solid #333; padding: 2.5mm; font-size: 11pt; vertical-align: top; word-break: break-word; }
      #printMenuArea th { background: #eee; font-weight: 800; }
      #printMenuArea tr { page-break-inside: avoid; }
      #printMenuArea .print-note { margin-top: 4mm; font-size: 9.5pt; color: #444; }
    }
    /* 季節主題色（2026-10-18）：只換氣氛，不換主色。沒有 data-season（例如舊瀏覽器）時維持原本的米白與彩虹色條 */
    :root { --season-bg: #FDFBF7; --season-bar: linear-gradient(to right, #FF7A85, #FBBF24, #34D399); }
    html[data-season="spring"] { --season-bg: #FFF6F8; --season-bar: linear-gradient(to right, #F9A8D4, #BBF7D0, #FDE68A); }
    html[data-season="summer"] { --season-bg: #F2F9FE; --season-bar: linear-gradient(to right, #7DD3FC, #FDE047, #5EEAD4); }
    html[data-season="autumn"] { --season-bg: #FFF7EE; --season-bar: linear-gradient(to right, #FDBA74, #FCD34D, #D6A77A); }
    html[data-season="winter"] { --season-bg: #F5F8FC; --season-bar: linear-gradient(to right, #93C5FD, #E2E8F0, #FCA5A5); }
    .season-bar { background-image: var(--season-bar); }
    /* 季節與節慶的圖示（頁首最右側）：自己畫的貼紙圖示，38px、微微傾斜、不放底色。圖片以內嵌 SVG 放進 ::after。
       有季節或節慶設定才顯示並佔位；手機的 App 模式下重新整理鈕貼在右上角，圖示往下移一點避免遮住。 */
    #seasonBadge { display: none; position: absolute; right: 10px; top: 50%; width: 38px; height: 38px; transform: translateY(-50%) rotate(10deg); pointer-events: none; user-select: none; }
    html[data-season] #seasonBadge, html[data-festival] #seasonBadge { display: block; }
    #seasonBadge::after { content: ''; display: block; width: 100%; height: 100%; background-repeat: no-repeat; background-position: center; background-size: contain; }
    @media (max-width: 767px) { #appRefreshBtn:not(.hidden) ~ #seasonBadge { top: calc(50% + 14px); } }
    @media (min-width: 768px) { #seasonBadge { position: static; transform: rotate(10deg); } }
    @media (max-width: 767px) { #globalAdminStatus:not(.hidden) ~ #seasonBadge { display: none !important; } }   /* 手機上管理員已登入：右側要給登出鈕，裝飾圖示先隱藏，免得頁首變高 */
    html[data-season="spring"] #seasonBadge::after { background-image: ${stickerCssUrl('blossom')}; }
    html[data-season="summer"] #seasonBadge::after { background-image: ${stickerCssUrl('watermelon')}; }
    html[data-season="autumn"] #seasonBadge::after { background-image: ${stickerCssUrl('maple')}; }
    html[data-season="winter"] #seasonBadge::after { background-image: ${stickerCssUrl('snowman')}; }
    /* 節慶主題（2026-10-18）：節慶期間覆蓋季節的底色、色條、小圖示，並顯示頁首下方掛飾與標題卡角落淡圖。圖片只在對應節慶時才下載 */
    html[data-festival="lny"] { --season-bg: #FFF5F2; --season-bar: linear-gradient(to right, #E24B4A, #EF9F27, #E24B4A); --festival-garland: url(festival/lny-garland.svg); --festival-sticker: url(festival/lny-sticker.svg); }
    html[data-festival="lny"] #seasonBadge::after { background-image: ${stickerCssUrl('envelope')}; }
    html[data-festival="children"] { --season-bg: #F7FBFF; --season-bar: linear-gradient(to right, #F09595, #FAC775, #85B7EB); --festival-garland: url(festival/children-garland.svg); --festival-sticker: url(festival/children-sticker.svg); }
    html[data-festival="children"] #seasonBadge::after { background-image: ${stickerCssUrl('pinwheel')}; }
    html[data-festival="mother"] { --season-bg: #FFF6F8; --season-bar: linear-gradient(to right, #ED93B1, #F4C0D1, #ED93B1); --festival-garland: url(festival/mother-garland.svg); --festival-sticker: url(festival/mother-sticker.svg); }
    html[data-festival="mother"] #seasonBadge::after { background-image: ${stickerCssUrl('bouquet')}; }
    html[data-festival="dragon"] { --season-bg: #F5FAEE; --season-bar: linear-gradient(to right, #639922, #FAC775, #639922); --festival-garland: url(festival/dragon-garland.svg); --festival-sticker: url(festival/dragon-sticker.svg); }
    html[data-festival="dragon"] #seasonBadge::after { background-image: ${stickerCssUrl('zongzi')}; }
    html[data-festival="father"] { --season-bg: #F5F7FA; --season-bar: linear-gradient(to right, #378ADD, #B4B2A9, #378ADD); --festival-garland: url(festival/father-garland.svg); --festival-sticker: url(festival/father-sticker.svg); }
    html[data-festival="father"] #seasonBadge::after { background-image: ${stickerCssUrl('tie')}; }
    html[data-festival="moon"] { --season-bg: #F6F6FC; --season-bar: linear-gradient(to right, #3C3489, #FAC775, #3C3489); --festival-garland: url(festival/moon-garland.svg); --festival-sticker: url(festival/moon-sticker.svg); }
    html[data-festival="moon"] #seasonBadge::after { background-image: ${stickerCssUrl('moon')}; }
    html[data-festival="teacher"] { --season-bg: #F4F9FC; --season-bar: linear-gradient(to right, #85B7EB, #5DCAA5, #85B7EB); --festival-garland: url(festival/teacher-garland.svg); --festival-sticker: url(festival/teacher-sticker.svg); }
    html[data-festival="teacher"] #seasonBadge::after { background-image: ${stickerCssUrl('apple')}; }
    html[data-festival="halloween"] { --season-bg: #FBF6FF; --season-bar: linear-gradient(to right, #D85A30, #7F77DD, #D85A30); --festival-garland: url(festival/halloween-garland.svg); --festival-sticker: url(festival/halloween-sticker.svg); }
    html[data-festival="halloween"] #seasonBadge::after { background-image: ${stickerCssUrl('pumpkin')}; }
    html[data-festival="xmas"] { --season-bg: #F8FAF6; --season-bar: linear-gradient(to right, #E24B4A, #3B6D11, #E24B4A); --festival-garland: url(festival/xmas-garland.svg); --festival-sticker: url(festival/xmas-sticker.svg); }
    html[data-festival="xmas"] #seasonBadge::after { background-image: ${stickerCssUrl('tree')}; }
    html[data-festival="lny"][data-festival-phase="lantern"] #seasonBadge::after { background-image: ${stickerCssUrl('lantern')}; }
    #festivalGarland { display: none; height: 44px; margin-bottom: -12px; background-repeat: repeat-x; background-size: auto 100%; background-position: center top; pointer-events: none; }
    html[data-festival] #festivalGarland { display: block; background-image: var(--festival-garland); }
    .festival-shadow { display: none; position: absolute; right: -10px; bottom: -16px; width: 104px; height: 104px; background: var(--festival-sticker) no-repeat center / contain; opacity: .22; z-index: -1; pointer-events: none; }
    html[data-festival] .festival-shadow { display: block; }
    body {
      background-color: var(--season-bg);
      font-family: 'Zen Maru Gothic', 'Noto Sans TC', sans-serif;
      -webkit-tap-highlight-color: transparent;
    }
    /* 自訂可愛滾動條 */
    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    ::-webkit-scrollbar-track {
      background: #FDFBF7;
    }
    ::-webkit-scrollbar-thumb {
      background: #FED7D7;
      border-radius: 9999px;
    }
    .tap-bounce:active {
      transform: scale(0.96);
      transition: transform 0.1s ease;
    }
    .modal-backdrop {
      background-color: rgba(30, 41, 59, 0.45);
      backdrop-filter: blur(4px);
    }
    @keyframes pulse-subtle {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }
    .animate-pulse-subtle {
      animation: pulse-subtle 2.5s infinite;
    }
    /* 鍵盤焦點框：欄位原本用 focus:outline-none 只換邊框色，不夠明顯（2.4.7）；只在鍵盤操作時畫外框 */
    input:focus-visible, select:focus-visible, textarea:focus-visible {
      outline: 2px solid #4338CA !important;
      outline-offset: 1px;
    }
    /* 使用者設定「減少動態效果」：停掉閃爍、跳動與平滑捲動（2.3.3） */
    @media (prefers-reduced-motion: reduce) {
      .animate-ping, .animate-pulse, .animate-bounce, .animate-pulse-subtle { animation: none !important; }
      html { scroll-behavior: auto !important; }
    }
    /* 歌曲播放視窗盡量放大：寬度撐滿，但受畫面高度限制，讓 16:9 影片＋標題列＋控制列整個放得進畫面。
       扣掉的高度＝遮罩上下內距＋面板上下內距＋標題列＋控制列＋間距（手機 12rem、平板以上 11rem）；加回的是面板左右內距 */
    .song-player-panel {
      width: 100%;
      max-width: calc((100vh - 12rem) * 16 / 9 + 1.5rem);
      max-width: calc((100dvh - 12rem) * 16 / 9 + 1.5rem);
      max-height: 100%;
      overflow-y: auto;
    }
    @media (min-width: 640px) {
      .song-player-panel {
        max-width: calc((100vh - 11rem) * 16 / 9 + 2.5rem);
        max-width: calc((100dvh - 11rem) * 16 / 9 + 2.5rem);
      }
    }
    /* 後台列表：手機改成卡片式，操作鈕不用往右滑就看得到（2026-12-25） */
    #adminDashboard [id$="FormCard"], #adminDashboard [id$="FormWrap"], #spAdminFormContainer, #docEditModal { scroll-margin-top: 8.5rem; }
    @media (max-width: 767px) {
      .admin-cards { display: block; min-width: 0 !important; }
      .admin-cards tbody { display: block; }
      .admin-cards thead { display: block; }
      .admin-cards thead tr { display: flex; border: 0; background: none; }
      .admin-cards thead th { display: none; }
      .admin-cards thead th.admin-cards-keep { display: flex; align-items: center; gap: 0.5rem; width: auto; padding: 0.4rem 0.7rem; }
      .admin-cards tbody tr { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.6rem; padding: 0.7rem; margin-bottom: 0.6rem; border: 1px solid #E2E8F0; border-radius: 1rem; }
      .admin-cards tbody td { display: block; padding: 0; min-width: 0; text-align: left; white-space: normal; overflow-wrap: anywhere; }
      .admin-cards tbody td.admin-cards-main { flex: 1 1 60%; }
      .admin-cards tbody td.admin-cards-full, .admin-cards tbody td[colspan] { flex: 1 1 100%; }
      .admin-cards tbody td.admin-cards-ops { flex: 1 1 100%; display: flex; justify-content: flex-end; border-top: 1px dashed #E2E8F0; padding-top: 0.5rem; }
    }
    #eventForm-target label, #docAdminListContainer a { min-height: 24px; align-items: center; }
    /* 平板直向：表格欄距縮小，大字模式也不用橫向捲動 */
    @media (min-width: 768px) and (max-width: 1023px) { .admin-cards th, .admin-cards td { padding-left: 0.35rem; padding-right: 0.35rem; } }
    /* 最小的手機（<360px）＋大字＋管理員登入：登出鈕占掉寬度，班名縮小並收起登出鈕的圖示，維持一行 */
    @media (max-width: 359px) {
      html.big-text header:has(#globalAdminStatus.flex) h1 { font-size: 1.05rem; }
      html.big-text #globalAdminStatus button > span:first-child { display: none; }
    }
    /* 後台活動列表的「諾貝爾 A」標籤：小字白字需要深一點的底色 */
    #adminEventsTableContainer .bg-peach-500 { background-color: #BF3345; }
    /* 森林首頁（遊戲化第一階段）：簡潔模式整塊收起；站點位置用百分比，手機是直向彎曲小路、電腦版是橫向小路 */
    html.forest-simple #forestHome { display: none !important; }
    #forestRestore { display: none; }
    html.forest-simple #forestRestore { display: flex; }
    .forest-home { background: #FBF4E6; border: 2px solid #EAD9BC; }
    .forest-bubble { background: #FFFFFF; border: 2px solid #E6D3B3; border-radius: 1.1rem 1.1rem 1.1rem 0.3rem; }
    .forest-board { background: #FFF6E3; border: 2.5px solid #B88A55; box-shadow: 0 3px 0 #D9B98A; }
    .forest-map { position: relative; height: 290px; background: #EAF3DF; border: 2px solid #CFE0BB; overflow: hidden; }
    .forest-path { pointer-events: none; }
    .forest-deco { display: none; position: absolute; transform: translate(-50%, -50%); pointer-events: none; }
    /* 公告板、地圖捲到的目標：留出上方固定標頭的高度（手機約 112px），不被蓋住 */
    #spotlightContainer, #todayCard, #todayCard .today-panel, #calendarSection { scroll-margin-top: 7.5rem; }
    .forest-stop { position: absolute; transform: translate(-50%, -50%); min-width: 44px; min-height: 44px; display: flex; flex-direction: column; align-items: center; gap: 2px; background: none; border: 0; padding: 0; cursor: pointer; color: #4A3B2A; }
    .forest-stop-icon { width: 3rem; height: 3rem; border-radius: 9999px; background: #FFFFFF; border: 3px solid currentColor; display: flex; align-items: center; justify-content: center; }
    .forest-stop-label { font-size: 0.75rem; font-weight: 900; color: #4A3B2A; background: #FBF4E6; padding: 0 0.4rem; border-radius: 0.4rem; white-space: nowrap; }
    .forest-stop:hover .forest-stop-icon { background: #FFF6E3; }
    .forest-stop[data-forest-go="calendar"] { left: 20%; top: 17%; color: #D0485A; }
    .forest-stop[data-forest-go="menu"] { left: 77%; top: 22%; color: #C98A1E; }
    .forest-stop[data-forest-go="albums"] { left: 49%; top: 50%; color: #0F766E; }
    .forest-stop[data-forest-go="songs"] { left: 21%; top: 81%; color: #A21CAF; }
    .forest-stop[data-forest-go="tasks"] { left: 78%; top: 81%; color: #4E7F3E; }
    @media (min-width: 768px) {
      /* 地圖會被左欄（公告板＋圖章＋遊戲＋故事屋）撐高，所以小路由上往下蜿蜒、站點放大，並用樹和蘑菇填滿（2026-12-25） */
      .forest-map { height: 100%; min-height: 440px; }
      .forest-stop-icon { width: 4.2rem; height: 4.2rem; }
      .forest-stop-icon svg { width: 2.5rem; height: 2.5rem; }
      .forest-stop-label { font-size: 0.95rem; }
      .forest-stop[data-forest-go="calendar"] { left: 22%; top: 14%; }
      .forest-stop[data-forest-go="menu"] { left: 74%; top: 25%; }
      .forest-stop[data-forest-go="albums"] { left: 34%; top: 47%; }
      .forest-stop[data-forest-go="songs"] { left: 76%; top: 65%; }
      .forest-stop[data-forest-go="tasks"] { left: 30%; top: 83%; }
      .forest-deco { display: block; }
    }
    /* 卡片較窄（平板直向）時，中間的裝飾會碰到站點，只留兩側 */
    @media (min-width: 768px) and (max-width: 1023px) { .forest-deco-wide { display: none; } }
    @keyframes forest-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
    .forest-peach { animation: forest-float 3s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) {
      .forest-peach { animation: none; }
    }
    /* 圖章冊（遊戲化第二階段）：每日圖章六種底色輪流、節日／活動章金色外圈；拿到時彈一下 */
    .stamp-badge { width: 2.75rem; height: 2.75rem; border-radius: 9999px; display: inline-flex; align-items: center; justify-content: center; border: 2.5px solid #E07A6E; flex: none; }
    .stamp-badge-lg { width: 4.5rem; height: 4.5rem; }
    .stamp-c0 { background: #FFE4DE; border-color: #E07A6E; }
    .stamp-c1 { background: #E3F1D9; border-color: #5E8F4B; }
    .stamp-c2 { background: #DDE8F8; border-color: #4A6FA5; }
    .stamp-c3 { background: #FFF3C9; border-color: #C99A1E; }
    .stamp-c4 { background: #F3E3F7; border-color: #A24BB0; }
    .stamp-c5 { background: #DDF2EF; border-color: #2F8A83; }
    .stamp-gold { background: #FFF6CC; border-color: #B88A1E; box-shadow: 0 0 0 3px #FBE7A1; }
    .stamp-task { background: #E9F4E1; border-color: #4E7F3E; box-shadow: 0 0 0 3px #CFE6BE; }
    .task-card-done { background: #F3FAEE; border-color: #8DB97B !important; }
    .stamp-slot-empty { width: 2.75rem; height: 2.75rem; border-radius: 9999px; border: 2px dashed #D9C4A3; background: #FBF4E6; display: inline-block; }
    .stamp-ready { border-style: dashed !important; border-color: #E07A6E !important; }
    @keyframes stamp-pop { 0% { transform: scale(0.4) rotate(-12deg); opacity: 0.2; } 70% { transform: scale(1.12) rotate(4deg); opacity: 1; } 100% { transform: scale(1) rotate(0); opacity: 1; } }
    .stamp-pop { animation: stamp-pop 0.6s ease-out both; }
    @media (prefers-reduced-motion: reduce) {
      .stamp-pop { animation: none; }
    }
    /* 全站可愛化（2026-12-25）：手機上子頁面標題縮成一列、篩選標籤一排可橫向滑動 */
    @media (max-width: 639px) {
      .page-head { padding: 0.75rem 1rem !important; flex-direction: row !important; align-items: center !important; gap: 0.5rem !important; }
      .page-head p { display: none; }
      .page-head .head-btn-text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
      .pill-row { flex-wrap: nowrap !important; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; -webkit-mask-image: linear-gradient(to right, #000 85%, transparent); mask-image: linear-gradient(to right, #000 85%, transparent); }
      .pill-row::-webkit-scrollbar { display: none; }
      .pill-row > * { flex-shrink: 0; }
    }
    /* 桃子陪你逛：空狀態由可愛臉桃子說話 */
    .peach-empty-bubble { background: #FFFFFF; border: 2px solid #E6D3B3; border-radius: 1.1rem; }
    .peach-empty-sub { line-height: 1.5; }
    @keyframes peach-wave { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-8deg); } 75% { transform: rotate(8deg); } }
    .peach-wave { animation: peach-wave 2.4s ease-in-out infinite; transform-origin: 50% 90%; }
    @media (prefers-reduced-motion: reduce) {
      .peach-wave { animation: none; }
    }
    /* 主題活動「小朋友看」：藏起課程目標表格，主題一句話放大、照片兩欄大圖 */
    .theme-view-btn { color: #475569; }
    .theme-view-btn[aria-pressed="true"] { background: #BF3345; color: #FFFFFF; }
    .themes-kid .theme-goals { display: none; }
    .themes-kid .theme-concept-label { display: none; }
    .themes-kid .theme-concept-text { font-size: 1.15rem; font-weight: 800; color: #4A3B2A; background: #FFF6E3; border: 2px solid #E9C99A; border-radius: 1rem; padding: 0.6rem 0.9rem; }
    .themes-kid .theme-photos { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.6rem; }
    .themes-kid .theme-photos > div { border-radius: 1.1rem; }
    /* 手機底部導覽列：目前頁面的圖示有桃色底 */
    .mnav-btn[aria-current="page"] .mnav-icon { background: #FFE4DE; border-radius: 9999px; padding: 0.1rem 0.7rem; box-sizing: content-box; }
    /* 小遊戲（2026-12-25）：翻牌記憶、刷牙洗手計時器 */
    .memory-card { aspect-ratio: 1 / 1; border-radius: 1rem; border: 3px solid #93C5FD; background: #DBEAFE; display: flex; align-items: center; justify-content: center; min-height: 32px; cursor: pointer; padding: 0; }
    .memory-card.memory-open { background: #FFFFFF; border-color: #F59E0B; animation: memory-pop 0.25s ease-out; }
    .memory-card.memory-done { background: #ECFDF5; border-color: #10B981; }
    .memory-back { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; }
    @keyframes memory-pop { 0% { transform: scale(0.85); } 100% { transform: scale(1); } }
    .stamp-game { background: #E0F2FE; border-color: #0369A1; box-shadow: 0 0 0 3px #BAE6FD; }
    .timer-ring { width: 12rem; height: 12rem; border-radius: 9999px; display: flex; align-items: center; justify-content: center; background: conic-gradient(#F59E0B var(--p, 0%), #FDE7C7 0); }
    .timer-ring-inner { width: 9.6rem; height: 9.6rem; border-radius: 9999px; background: #FFFFFF; display: flex; flex-direction: column; align-items: center; justify-content: center; }
    @keyframes timer-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
    .timer-peach { animation: timer-bob 1s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) {
      .memory-card { animation: none !important; }
      .timer-peach { animation: none; }
    }
    /* 桃子唸給你聽（2026-12-25）：瀏覽器支援朗讀才顯示按鈕 */
    .speak-btn { display: none; }
    .speak-label { white-space: nowrap; }
    html.can-speak .speak-btn { display: inline-flex; }
    .speak-btn[aria-pressed="true"] { background: #BF3345 !important; color: #FFFFFF !important; border-color: #BF3345 !important; }
    /* RWD 檢查（2026-12-25）：橫向手機翻牌整盤放得進畫面；觸控裝置輸入框至少 16px（允許雙指放大後，iPhone 不會一點輸入框就自動放大） */
    .memory-grid { margin: 0 auto; max-width: min(100%, calc((100vh - 10rem) * var(--memory-ratio, 1))); max-width: min(100%, calc((100dvh - 10rem) * var(--memory-ratio, 1))); }
    @media (max-height: 480px) { #gameModal > div { padding: 0.75rem; gap: 0.5rem; } }
    @media (pointer: coarse) {
      input:not([type="checkbox"]):not([type="radio"]):not([type="file"]), select, textarea { font-size: max(16px, 1em) !important; }
    }
    /* 小按鈕的點擊範圍至少 24×24px（2.5.8） */
    .tap-min { min-height: 24px; min-width: 24px; }
    .aspect-square {
      aspect-ratio: 1 / 1 !important;
    }
    .aspect-video {
      aspect-ratio: 16 / 9 !important;
    }
    .aspect-\[4\/3\] {
      aspect-ratio: 4 / 3 !important;
    }
    .aspect-\[16\/10\] {
      aspect-ratio: 16 / 10 !important;
    }
    .z-60 { z-index: 60 !important; }
    .z-70 { z-index: 70 !important; }
    #albumPhotosGrid, #albumThumbnails {
      grid-auto-rows: max-content !important;
    }
    /* 載入骨架與「連線失敗」：app-loading＝第一次開啟、資料還沒到；app-load-failed＝第一次開啟就連線失敗（手上沒有任何資料） */
    .app-skel, .app-fail { display: none; }
    html.app-loading .app-skel { display: block; }
    html.app-load-failed .app-fail { display: block; }
    html.app-loading .skel-data, html.app-load-failed .skel-data { display: none !important; }
    #songPlayerHolder { position: relative; }
    #songPlayerHolder iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
  </style>
</head>
<body class="text-slate-700 min-h-screen flex flex-col antialiased selection:bg-peach-200">
<a href="#mainContent" class="skip-link" data-i18n="ui.skipToMain">跳到主要內容</a>

  <!-- ==================== 頂部全彩色帶 (取代原本的走馬燈) ==================== -->
  <div id="seasonBar" class="season-bar h-1.5 w-full sticky top-0 z-50"></div>

  <!-- ==================== HEADER 導覽標題列 ==================== -->
  
  <div class="flex flex-row w-full min-h-[calc(100vh-6px)] items-stretch">
    
    <!-- Desktop Sidebar Wrapper (occupies layout space when pinned) -->
    <div id="sidebarWrapper" class="hidden md:block w-12 shrink-0 transition-all duration-300"></div>

    <!-- Mobile Sidebar Backdrop -->
    <div id="mobileSidebarBackdrop" class="md:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs opacity-0 pointer-events-none transition-opacity duration-300" onclick="toggleMobileSidebar()"></div>

    <!-- The actual floating/sticky sidebar (Desktop + Mobile) -->
    <aside id="desktopSidebar" class="flex flex-col bg-white border-r border-slate-200/80 shadow-sm fixed top-1.5 bottom-0 left-0 z-50 w-[8.5rem] md:w-12 transition-all duration-300 overflow-hidden group -translate-x-full md:translate-x-0" onmouseenter="expandSidebar()" onmouseleave="collapseSidebar()">
      <div class="px-1.5 flex items-center border-b border-slate-100 relative min-h-[52px] whitespace-nowrap overflow-hidden">
        <div class="flex items-center pl-1.5 pr-0 py-1.5 w-full">
          <span class="w-6 shrink-0 flex justify-center select-none cursor-pointer transition-transform hover:scale-110" onclick="switchTab('home')" aria-hidden="true">${stickerSvg('peachFace', 'w-6 h-6')}</span>
          <span class="font-bold text-xs text-slate-700 whitespace-nowrap opacity-0 transition-opacity duration-300 sidebar-text ml-1 select-none flex-1 min-w-0 truncate" data-i18n="nav.menu">選單導覽</span>
          <button id="pinSidebarBtn" onclick="togglePinSidebar()" class="shrink-0 ml-1 p-1 text-slate-400 hover:text-slate-700 transition-colors opacity-0 sidebar-pin-btn rounded-md hover:bg-slate-100 group-hover:opacity-100 focus:opacity-100 tap-bounce" title="釘選選單" data-i18n-title="nav.pin">
            <span class="text-xs">📌</span>
          </button>
        </div>
      </div>
      
      <nav class="flex-1 py-2.5 flex flex-col gap-1 px-1.5 overflow-y-auto no-scrollbar overflow-x-hidden">
        <button type="button" id="sidebarTouchToggle" onclick="toggleSidebarTouch()" aria-expanded="false" class="items-center px-1.5 py-1.5 rounded-xl transition-all text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:text-slate-800 tap-bounce mb-1" title="展開／收合選單" aria-label="展開／收合選單" data-i18n-title="nav.toggleTitle" data-i18n-aria="nav.toggleTitle">
          <span id="sidebarTouchIcon" class="text-base w-6 text-center shrink-0 font-black select-none">»</span>
          <span class="font-bold text-xs whitespace-nowrap opacity-0 transition-opacity duration-300 sidebar-text ml-1" data-i18n="nav.collapse">收合選單</span>
        </button>
        <button onclick="switchTab('home')" id="tabBtn-home" class="tab-btn flex items-center px-1.5 py-1.5 rounded-xl transition-all group/btn text-slate-500 hover:bg-slate-100 hover:text-slate-800">
          <span class="w-6 shrink-0 flex justify-center" aria-hidden="true">${stickerSvg('home', 'sticker-sm w-5 h-5')}</span>
          <span class="font-bold text-xs whitespace-nowrap opacity-0 transition-opacity duration-300 sidebar-text ml-1" data-i18n="nav.daily">班級日常</span>
        </button>
        <button onclick="switchTab('themes')" id="tabBtn-themes" class="tab-btn flex items-center px-1.5 py-1.5 rounded-xl transition-all group/btn text-slate-500 hover:bg-slate-100 hover:text-slate-800">
          <span class="w-6 shrink-0 flex justify-center" aria-hidden="true">${stickerSvg('books', 'sticker-sm w-5 h-5')}</span>
          <span class="font-bold text-xs whitespace-nowrap opacity-0 transition-opacity duration-300 sidebar-text ml-1" data-i18n="nav.themes">主題活動</span>
        </button>
        <button onclick="switchTab('tasks')" id="tabBtn-tasks" class="tab-btn flex items-center px-1.5 py-1.5 rounded-xl transition-all group/btn text-slate-500 hover:bg-slate-100 hover:text-slate-800">
          <span class="w-6 shrink-0 flex justify-center" aria-hidden="true">${stickerSvg('target', 'sticker-sm w-5 h-5')}</span>
          <span class="font-bold text-xs whitespace-nowrap opacity-0 transition-opacity duration-300 sidebar-text ml-1" data-i18n="nav.tasks">學期任務</span>
        </button>
        <button onclick="switchTab('transition')" id="tabBtn-transition" class="tab-btn flex items-center px-1.5 py-1.5 rounded-xl transition-all group/btn text-slate-500 hover:bg-slate-100 hover:text-slate-800">
          <span class="w-6 shrink-0 flex justify-center" aria-hidden="true">${stickerSvg('bag', 'sticker-sm w-5 h-5')}</span>
          <span class="font-bold text-xs whitespace-nowrap opacity-0 transition-opacity duration-300 sidebar-text ml-1" data-i18n="nav.transition">幼小銜接</span>
        </button>
        <button onclick="switchTab('albums')" id="tabBtn-albums" class="tab-btn flex items-center px-1.5 py-1.5 rounded-xl transition-all group/btn text-slate-500 hover:bg-slate-100 hover:text-slate-800">
          <span class="w-6 shrink-0 flex justify-center" aria-hidden="true">${stickerSvg('photo', 'sticker-sm w-5 h-5')}</span>
          <span class="font-bold text-xs whitespace-nowrap opacity-0 transition-opacity duration-300 sidebar-text ml-1" data-i18n="nav.albums">影像記錄</span>
        </button>
        <button onclick="switchTab('songs')" id="tabBtn-songs" class="tab-btn flex items-center px-1.5 py-1.5 rounded-xl transition-all group/btn text-slate-500 hover:bg-slate-100 hover:text-slate-800">
          <span class="w-6 shrink-0 flex justify-center" aria-hidden="true">${stickerSvg('song', 'sticker-sm w-5 h-5')}</span>
          <span class="font-bold text-xs whitespace-nowrap opacity-0 transition-opacity duration-300 sidebar-text ml-1" data-i18n="nav.songs">唱跳音符</span>
        </button>
        <button onclick="switchTab('docs')" id="tabBtn-docs" class="tab-btn flex items-center px-1.5 py-1.5 rounded-xl transition-all group/btn text-slate-500 hover:bg-slate-100 hover:text-slate-800">
          <span class="w-6 shrink-0 flex justify-center" aria-hidden="true">${stickerSvg('folder', 'sticker-sm w-5 h-5')}</span>
          <span class="font-bold text-xs whitespace-nowrap opacity-0 transition-opacity duration-300 sidebar-text ml-1" data-i18n="nav.docs">常用文件</span>
        </button>
        <div class="flex-1"></div>
        <button onclick="switchTab('admin')" id="tabBtn-admin" class="tab-btn flex items-center px-1.5 py-1.5 rounded-xl transition-all group/btn text-slate-500 hover:bg-slate-100 hover:text-slate-800">
          <span class="w-6 shrink-0 flex justify-center" aria-hidden="true">${stickerSvg('set', 'sticker-sm w-5 h-5')}</span>
          <span class="font-bold text-xs whitespace-nowrap opacity-0 transition-opacity duration-300 sidebar-text ml-1" data-i18n="nav.admin">管理後台</span>
        </button>
        <button type="button" onclick="toggleBigText()" id="bigTextToggleBtn" aria-pressed="false" class="flex items-center px-1.5 py-1.5 rounded-xl transition-all group/btn text-slate-500 hover:bg-slate-100 hover:text-slate-800 tap-bounce" title="放大文字" data-i18n-title="nav.bigTextTitle">
          <span class="w-6 shrink-0 flex justify-center" aria-hidden="true">${stickerSvg('textSize', 'sticker-sm w-5 h-5')}</span>
          <span id="bigTextToggleText" class="font-bold text-xs whitespace-nowrap opacity-0 transition-opacity duration-300 sidebar-text ml-1" data-i18n="nav.bigText">大字</span>
        </button>
        <button type="button" onclick="toggleLanguage()" id="langToggleBtn" class="flex items-center px-1.5 py-1.5 rounded-xl transition-all group/btn text-slate-500 hover:bg-slate-100 hover:text-slate-800 border-t border-slate-100 mt-1 pt-[calc(0.375rem_-_1px)] tap-bounce" title="切換語言 / Switch Language" data-i18n-title="nav.langTitle">
          <span class="w-6 shrink-0 flex justify-center" aria-hidden="true">${stickerSvg('globe', 'sticker-sm w-5 h-5')}</span>
          <span id="langToggleText" class="font-bold text-xs whitespace-nowrap opacity-0 transition-opacity duration-300 sidebar-text ml-1" data-i18n="nav.langToggle">English</span>
        </button>
      </nav>
    </aside>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col min-w-0 transition-all duration-300 relative pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0">
      <header class="bg-white/90 backdrop-blur-md border-b border-rose-100 shadow-sm sticky top-1.5 z-30 flex-shrink-0">
        <div class="relative max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <!-- 園所與班級 Logo 識別 -->
          <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <!-- 手機原本的 ☰ 漢堡選單已移除（2026-10-18）：所有頁面與工具都在底部導覽列與「更多」裡 -->
            <div class="cursor-pointer flex items-center gap-2.5 min-w-0" onclick="switchTab('home')">
              <!-- 圖三 Logo (參照圖四設計) -->
              <div class="relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white border-2 border-rose-200 p-1 flex items-center justify-center shrink-0 shadow-xs">
                <img src="${logoB64}" class="w-full h-full object-contain" alt="三之三生命教育基金會" data-i18n-alt="ui.logoAlt">
              </div>
              <div class="flex flex-col justify-center min-w-0">
                <div class="flex items-center gap-x-2 gap-y-1 flex-wrap min-w-0 pr-11 md:pr-0">
                  <span id="headerFoundation" data-site-title="headerFoundation" class="text-[11px] sm:text-xs font-bold text-rose-500 bg-rose-50/80 border border-rose-300 px-2.5 py-0.5 rounded-full whitespace-nowrap min-w-0 max-w-full truncate">三之三生命教育基金會</span>
                  <span id="headerSchool" data-site-title="headerSchool" class="text-xs sm:text-sm font-semibold text-slate-500 min-w-0 max-w-full truncate">新北市桃子腳非營利幼兒園</span>
                </div>
                <h1 class="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex flex-wrap items-center gap-x-2 gap-y-1 mt-0.5">
                  <span id="headerClass" data-site-title="headerClass" class="min-w-0 max-w-full wrap-any">諾貝爾 A 班</span>
                  <span id="headerBadge" data-site-title="headerBadge" class="text-xs sm:text-sm font-bold text-white bg-rose-500 px-3 py-0.5 rounded-full shadow-xs max-w-full wrap-any">Happy Life</span>
                </h1>
              </div>
            </div>
          </div>

          <!-- 頁面最右上角：重新整理鈕（只在以 App 模式開啟時顯示；手機用絕對定位貼在標頭右上角，不佔版面，否則標題會被擠成兩行；md 以上才排進版面）、系統管理員登入狀態與即時登出按鈕 (圖一) -->
          <div class="flex items-center gap-2 shrink-0">
          <button type="button" id="appRefreshBtn" onclick="appRefresh()" class="hidden absolute top-0.5 right-2 md:static w-7 h-7 md:w-9 md:h-9 rounded-full bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 items-center justify-center text-sm md:text-lg font-bold tap-bounce cursor-pointer" title="重新整理" aria-label="重新整理" data-i18n-title="ui.appRefresh" data-i18n-aria="ui.appRefresh">↻</button>
          <div id="globalAdminStatus" class="hidden items-center gap-2 shrink-0">
            <div class="hidden sm:flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-300 text-xs px-3 py-1 rounded-full font-bold shadow-xs">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span id="headerAdminStatusText" data-i18n="header.adminActive">管理員已登入</span>
            </div>
            <button onclick="doAdminLogout()" class="px-3 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-600 border border-slate-200 text-xs font-bold transition-all tap-bounce flex items-center gap-1.5 shadow-xs" title="即時登出系統管理員" data-i18n-title="header.logout">
              <span class="text-xs">🚪</span>
              <span id="headerLogoutText" data-i18n="header.logout">登出</span>
            </button>
          </div>
          <!-- 季節／節慶圖示（2026-10-23）：頁首最右側、上下置中、38px、微微傾斜。手機用絕對定位浮在右側，不增加頁首高度；管理員已登入時手機先隱藏圖示；
               電腦版改在版面流程內排列，不會和管理員狀態、登出鈕互相疊住。圖片由 CSS 依 data-season／data-festival 給 -->
          <span id="seasonBadge" class="shrink-0" aria-hidden="true"></span>
          </div>
        </div>
      </header>
      <!-- 節慶掛飾：掛在頁首正下方、跟著頁面捲動（不讓固定在頂端的頁首變高）；只有節慶期間顯示 -->
      <div id="festivalGarland" aria-hidden="true"></div>


  <!-- ==================== 主要內容區塊 CONTAINER ==================== -->
  <main id="mainContent" tabindex="-1" class="max-w-5xl mx-auto px-4 py-5 flex-1 w-full mb-6">

    <!-- 雲端靜默同步提示 Badge (非阻塞式，保證隨時可順暢操作) -->
    <div id="bgSyncBadge" class="fixed top-16 right-4 bg-white/95 backdrop-blur border border-peach-200 text-peach-600 text-[0.6875rem] font-bold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1.5 hidden z-50 transition-all pointer-events-none">
      <span class="inline-block w-2 h-2 rounded-full bg-peach-500 animate-ping"></span>
      <span id="headerSyncText" data-i18n="header.syncing">雲端資料同步中...</span>
    </div>

  
  <!-- ==================== THEME MODAL (主題活動編輯) ==================== -->
  <div id="themeModal" role="dialog" aria-modal="true" aria-labelledby="modalThemeTitle" class="fixed inset-0 z-50 hidden items-center justify-center">
    <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onclick="closeThemeModal()"></div>
    <div id="themeModalBox" class="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl relative z-10 flex flex-col m-4 border-2 border-emerald-200">
      
      <!-- Modal Header -->
      <div class="px-5 py-4 border-b border-rose-100 flex items-center justify-between bg-slate-50/80">
        <h3 id="modalThemeTitle" class="text-lg font-black text-slate-800 flex items-center gap-2">
          <span class="text-rose-500">📚</span> 新增主題活動
        </h3>
        <button type="button" onclick="closeThemeModal()" class="w-8 h-8 rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300 flex items-center justify-center font-bold transition-colors">✕</button>
      </div>
      
      <!-- Modal Body -->
      <div class="p-5 overflow-y-auto custom-scrollbar flex-1">
        <div id="themeFormModeBanner" class="mb-3 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
          <span id="themeFormModeText">➕ 新增主題活動：儲存後會建立一筆新的主題活動</span>
        </div>
        <form id="modalThemeForm" class="space-y-4">
          <input type="hidden" id="modalThemeId">
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label for="modalThemeSemester" class="block text-xs font-bold text-slate-500 mb-1">學期</label>
              <select id="modalThemeSemester" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:border-rose-300 focus:ring-2 focus:ring-rose-100 outline-none transition-all text-slate-700 font-medium">
              </select>
            </div>
            <div>
              <label for="modalThemeWeek" class="block text-xs font-bold text-slate-500 mb-1">週別 (例: 第 1 週)</label>
              <input type="text" id="modalThemeWeek" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:border-rose-300 focus:ring-2 focus:ring-rose-100 outline-none transition-all" placeholder="第 1 週">
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label for="modalThemeStartDate" class="block text-xs font-bold text-slate-500 mb-1">起始日</label>
              <input type="date" id="modalThemeStartDate" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:border-rose-300 focus:ring-2 focus:ring-rose-100 outline-none transition-all text-slate-700">
            </div>
            <div>
              <label for="modalThemeEndDate" class="block text-xs font-bold text-slate-500 mb-1">截止日</label>
              <input type="date" id="modalThemeEndDate" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:border-rose-300 focus:ring-2 focus:ring-rose-100 outline-none transition-all text-slate-700">
            </div>
          </div>
          <div>
            <label for="modalThemeName" class="block text-xs font-bold text-slate-500 mb-1">主題名稱</label>
            <input type="text" id="modalThemeName" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:border-rose-300 focus:ring-2 focus:ring-rose-100 outline-none transition-all" placeholder="進入幼兒園">
          </div>
          
          <div>
            <label for="modalThemeConcept" class="block text-xs font-bold text-slate-500 mb-1">主題概念 (支援換行)</label>
            <textarea id="modalThemeConcept" rows="3" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:border-rose-300 focus:ring-2 focus:ring-rose-100 outline-none transition-all" placeholder="請輸入主題概念..."></textarea>
          </div>
          
          <div class="border-t border-slate-100 pt-4">
            <div class="flex items-center justify-between mb-2">
              <label class="block text-xs font-bold text-slate-500">活動目標與課程目標</label>
              <button type="button" onclick="addThemeGoalRow()" class="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-2 py-1 rounded-lg tap-bounce">+ 新增列</button>
            </div>
            <div id="modalThemeGoalsContainer" class="space-y-2">
              <!-- JS 會動態加入 row -->
            </div>
          </div>
          
          <div class="border-t border-slate-100 pt-4">
            <label for="modalThemeResults" class="block text-xs font-bold text-slate-500 mb-1">成果照片 / 雲端連結 (一行一個連結)</label>
            <textarea id="modalThemeResults" rows="3" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:border-rose-300 focus:ring-2 focus:ring-rose-100 outline-none transition-all" placeholder="https://drive.google.com/..."></textarea>
          </div>
        </form>
      </div>
      
      <!-- Modal Footer -->
      <div class="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
        <button type="button" onclick="closeThemeModal()" class="px-4 py-2 rounded-xl text-slate-500 font-bold hover:bg-slate-200 transition-colors">取消</button>
        <button type="button" id="btnSaveThemeAsNew" onclick="saveThemeData(true)" class="hidden px-4 py-2 rounded-xl border-2 border-emerald-500 text-emerald-700 bg-white font-bold hover:bg-emerald-50 transition-colors tap-bounce">➕ 另存為新主題活動</button>
        <button type="button" id="btnSaveTheme" onclick="saveThemeData()" class="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-800 shadow-md transition-colors tap-bounce">➕ 新增這筆主題活動</button>
      </div>
    </div>
  </div>

  <!-- 全域載入狀態提示（備用） -->
    <div id="loadingOverlay" class="py-12 flex flex-col items-center justify-center gap-3 hidden">
      <div class="w-12 h-12 border-4 border-peach-200 border-t-peach-500 rounded-full animate-spin"></div>
      <p id="loadingOverlayText" class="text-sm font-bold text-slate-500 text-center"><span class="animate-pulse" data-i18n="ui.loading">正在連線至雲端讀取最新資料庫，請稍候...</span></p>
    </div>

    <!-- 第一次開啟就連線失敗（手上沒有任何資料）：不顯示空白內容，免得家長以為沒有活動 -->
    <div id="appLoadFail" class="app-fail bg-white rounded-3xl p-6 sm:p-8 border-2 border-amber-200 shadow-sm text-center space-y-3 mb-6" role="alert">
      <div class="text-4xl" aria-hidden="true">📡</div>
      <h3 class="text-lg font-black text-slate-800" data-i18n="ui.loadFailTitle">暫時連不上雲端資料</h3>
      <p class="text-sm font-semibold text-slate-600 leading-relaxed" data-i18n="ui.loadFailBody">可能是網路不穩或伺服器忙碌，所以還看不到班級的活動、菜單與相簿。請稍後再試一次。</p>
      <button type="button" onclick="retryAppLoad()" class="px-5 py-2.5 rounded-2xl bg-peach-500 hover:bg-peach-600 text-white text-sm font-black shadow-xs tap-bounce" data-i18n="ui.loadRetry">🔄 重新載入</button>
      <p id="appLoadFailWhy" class="text-[0.6875rem] text-slate-500 break-all"></p>
    </div>

    <!-- ==================== TAB 1: 班級日常 (HOME) ==================== -->
    <section id="tabContent-home" class="space-y-6">
      ${skelHome()}

      <!-- 0a. 森林首頁（遊戲化第一階段，2026-12-25）：可愛臉桃子打招呼、森林公告板（沒看過的標「新」）、森林小路地圖；「簡潔模式」可整塊收起。看過了、簡潔模式只記在這台裝置 -->
      <div id="forestRestore" class="skel-data justify-end">
        <button type="button" onclick="forestToggleSimple()" data-i18n="forest.restore" class="text-xs font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-full tap-bounce tap-min">回到森林首頁</button>
      </div>
      <div id="forestHome" class="skel-data forest-home rounded-3xl p-3 sm:p-4 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <span class="text-sm font-black text-amber-900" data-i18n="forest.title">桃子森林</span>
          <span class="flex items-center gap-1.5">
            <button type="button" id="soundToggleBtn" onclick="toggleSound()" aria-pressed="false" class="text-xs font-bold text-amber-900 bg-white hover:bg-amber-50 border border-amber-300 px-3 py-1.5 rounded-full tap-bounce tap-min">音效：關</button>
            <button type="button" id="forestSimpleBtn" onclick="forestToggleSimple()" aria-pressed="false" data-i18n="forest.simple" class="text-xs font-bold text-amber-900 bg-white hover:bg-amber-50 border border-amber-300 px-3 py-1.5 rounded-full tap-bounce tap-min">簡潔模式</button>
          </span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div class="space-y-3">
            <div class="flex items-end gap-2">
              <span class="forest-peach shrink-0" aria-hidden="true">${stickerSvg('peachFace', 'w-14 h-14')}</span>
              <p id="forestGreeting" aria-live="polite" class="forest-bubble flex-1 m-0 px-3.5 py-2.5 text-base font-bold text-slate-800 leading-snug"></p>
            </div>
            <div class="forest-board relative rounded-2xl px-3.5 pt-4 pb-1.5 mt-2">
              <h2 id="forestBoardTitle" data-i18n="forest.boardTitle" class="absolute -top-3 left-4 m-0 text-xs font-black text-white px-2.5 py-0.5 rounded-lg" style="background:#8A5A2B">森林公告板</h2>
              <button type="button" class="speak-btn absolute -top-3 right-3 items-center gap-1 text-xs font-black text-amber-900 bg-white border-2 border-amber-300 px-2.5 py-0.5 rounded-full tap-bounce tap-min" data-speak-key="board" onclick="speakBoard()" aria-pressed="false"><span aria-hidden="true">${stickerSvg('speech', 'sticker-sm w-4 h-4')}</span><span class="speak-label" data-i18n="speak.read">唸給我聽</span></button>
              <ul id="forestBoardList" aria-labelledby="forestBoardTitle" class="list-none m-0 p-0"></ul>
            </div>
            <div id="stampRow" class="grid grid-cols-2 gap-2">
              <button type="button" id="stampTodayBtn" onclick="stampClaimToday()" class="flex items-center gap-2 bg-white border-2 border-amber-200 rounded-2xl p-2 text-left tap-bounce min-w-0">
                <span id="stampTodayIcon" class="shrink-0 flex items-center justify-center w-10 h-10" aria-hidden="true">${stickerSvg('gift', 'w-8 h-8')}</span>
                <span class="min-w-0"><span id="stampTodayTitle" class="block text-sm font-black text-slate-800 whitespace-nowrap" data-i18n="stamp.todayTitle">今日圖章</span><span id="stampTodaySub" class="block text-xs text-slate-600 break-words">點一下拆開</span></span>
              </button>
              <button type="button" id="stampBookBtn" onclick="openStampBook()" class="flex flex-col justify-center gap-1.5 bg-white border-2 border-amber-200 rounded-2xl p-2 text-left tap-bounce min-w-0">
                <span class="flex items-center justify-between gap-1 flex-wrap"><span class="text-sm font-black text-slate-800" data-i18n="stamp.bookBtn">我的圖章冊</span><span id="stampBookCount" class="text-xs font-bold text-slate-600">0 / 20</span></span>
                <span id="stampBookBar" role="progressbar" aria-valuemin="0" aria-valuemax="20" aria-valuenow="0" class="block h-2.5 rounded-full bg-amber-100 overflow-hidden"><span id="stampBookFill" class="block h-full rounded-full bg-peach-500" style="width:0%"></span></span>
              </button>
            </div>
            <div id="gameRow" class="grid grid-cols-2 gap-2">
              <button type="button" onclick="openGame('memory')" class="flex items-center gap-2 bg-white border-2 border-sky-200 rounded-2xl p-2 text-left tap-bounce min-w-0">
                <span class="shrink-0 flex items-center justify-center w-10 h-10" aria-hidden="true">${stickerSvg('dice', 'w-8 h-8')}</span>
                <span class="text-sm font-black text-slate-800 whitespace-nowrap" data-i18n="game.memory">翻牌記憶</span>
              </button>
              <button type="button" onclick="openGame('timer')" class="flex items-center gap-2 bg-white border-2 border-sky-200 rounded-2xl p-2 text-left tap-bounce min-w-0">
                <span class="shrink-0 flex items-center justify-center w-10 h-10" aria-hidden="true">${stickerSvg('tooth', 'w-8 h-8')}</span>
                <span class="text-sm font-black text-slate-800 whitespace-nowrap" data-i18n="game.timer">刷牙洗手</span>
              </button>
            </div>
            <button type="button" onclick="openStoryHouse()" class="w-full flex items-center gap-2 bg-white border-2 border-violet-200 rounded-2xl p-2 text-left tap-bounce">
              <span class="shrink-0 flex items-center justify-center w-10 h-10" aria-hidden="true">${stickerSvg('bookOpen', 'w-8 h-8')}</span>
              <span class="min-w-0"><span class="block text-sm font-black text-slate-800" data-i18n="story.title">故事屋</span><span class="block text-xs text-slate-600" data-i18n="story.open">聽故事、英文小耳朵、更多好故事</span></span>
            </button>
          </div>
          <nav id="forestMap" aria-label="森林小路地圖" data-i18n-aria="forest.mapLabel" class="forest-map rounded-2xl">
            <svg class="forest-path md:hidden absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M20 17 C45 6 62 30 77 22 S72 48 49 50 S15 62 21 81 S62 96 78 81" fill="none" stroke="#E9C99A" stroke-width="16" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
              <path d="M20 17 C45 6 62 30 77 22 S72 48 49 50 S15 62 21 81 S62 96 78 81" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-dasharray="6 8" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
            </svg>
            <svg class="forest-path hidden md:block absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M22 14 C45 6 88 8 74 25 S20 32 34 47 S92 48 76 65 S42 72 30 83" fill="none" stroke="#E9C99A" stroke-width="16" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
              <path d="M22 14 C45 6 88 8 74 25 S20 32 34 47 S92 48 76 65 S42 72 30 83" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-dasharray="6 8" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
            </svg>
            ${FOREST_DECO}
            <button type="button" class="forest-stop tap-bounce" data-forest-go="calendar" onclick="forestGo(this.dataset.forestGo)">
              <span class="forest-stop-icon">${stickerSvg('cal', 'w-7 h-7')}</span>
              <span class="forest-stop-label" data-i18n="forest.stopCalendar">冒險日曆</span>
            </button>
            <button type="button" class="forest-stop tap-bounce" data-forest-go="menu" onclick="forestGo(this.dataset.forestGo)">
              <span class="forest-stop-icon">${stickerSvg('bowl', 'w-7 h-7')}</span>
              <span class="forest-stop-label" data-i18n="forest.stopMenu">今日菜單</span>
            </button>
            <button type="button" class="forest-stop tap-bounce" data-forest-go="albums" onclick="forestGo(this.dataset.forestGo)">
              <span class="forest-stop-icon">${stickerSvg('camera', 'w-7 h-7')}</span>
              <span class="forest-stop-label" data-i18n="forest.stopAlbums">回憶寶箱</span>
            </button>
            <button type="button" class="forest-stop tap-bounce" data-forest-go="songs" onclick="forestGo(this.dataset.forestGo)">
              <span class="forest-stop-icon">${stickerSvg('song', 'w-7 h-7')}</span>
              <span class="forest-stop-label" data-i18n="forest.stopSongs">音樂島</span>
            </button>
            <button type="button" class="forest-stop tap-bounce" data-forest-go="tasks" onclick="forestGo(this.dataset.forestGo)">
              <span class="forest-stop-icon">${stickerSvg('flag', 'w-7 h-7')}</span>
              <span class="forest-stop-label" data-i18n="forest.stopTasks">學期任務</span>
            </button>
          </nav>
        </div>
      </div>
      <!-- /forestHome -->

      <!-- 0. 今天／明天小卡（家長最常看的：活動、提示、午餐與點心）；晚上 6 點後或放假日把「下一個上課日」放前面 -->
      <div id="todayCard" class="skel-data hidden grid grid-cols-1 md:grid-cols-2 gap-3" aria-live="polite"></div>

      <!-- 1. SPOTLIGHT 重點活動焦點卡片 -->
      <div id="spotlightContainer" class="skel-data bg-gradient-to-br from-rose-50 via-amber-50 to-teal-50 rounded-3xl p-4 sm:p-5 border-2 border-rose-200/80 shadow-md relative overflow-hidden transition-all" onmouseenter="pauseSpotlightTimer()" onmouseleave="resumeSpotlightTimer()" ontouchstart="pauseSpotlightTimer()" ontouchend="resumeSpotlightTimer()" onfocusin="spotlightFocusChanged(true, event)" onfocusout="spotlightFocusChanged(false, event)">
        <!-- 裝飾背景符號 -->
        <div class="absolute -right-6 -bottom-6 text-7xl opacity-15 select-none pointer-events-none">🍑</div>

        <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-2 mb-3">
          <div class="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span class="bg-peach-600 text-white text-xs font-extrabold px-2.5 sm:px-3 py-1 rounded-full shadow-sm flex items-center gap-1 sm:gap-1.5 whitespace-nowrap">
              ${stickerSvg('sparkle', 'sticker-sm w-4 h-4')} <span data-i18n="cal.spotlightTag">焦點活動</span>
            </span>
            <button type="button" id="spotlightHistoryBtn" onclick="openSpotlightHistory()" class="bg-white/80 hover:bg-white text-peach-600 border border-peach-200 text-xs font-extrabold px-2.5 sm:px-3 py-1 rounded-full shadow-sm flex items-center gap-1 sm:gap-1.5 tap-bounce cursor-pointer whitespace-nowrap">
              ${stickerSvg('clock', 'sticker-sm w-4 h-4')} <span data-i18n="ui.spotHistBtn">歷史焦點</span>
            </button>
          </div>

          <!-- 輪播控制與狀態 (多活動自動顯示) -->
          <div id="spotlightNavControls" class="flex items-center gap-2 shrink-0 ml-auto">
            <span id="spotlightSlideCounter" class="text-xs sm:text-sm font-extrabold text-slate-500 bg-white/80 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full border border-rose-100 shadow-2xs whitespace-nowrap">
              1 / 1
            </span>
            <button type="button" id="spotlightPauseBtn" onclick="toggleSpotlightPause()" aria-pressed="false" class="text-xs font-bold text-slate-600 bg-white/80 hover:bg-white px-3 py-1 rounded-full border border-rose-100 shadow-2xs whitespace-nowrap tap-bounce">
              <span id="spotlightPauseLabel" data-i18n="cal.spotlightPause">暫停輪播</span>
            </button>
            
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <!-- 焦點視覺/攻略圖或影片卡 -->
          <div class="md:col-span-5 bg-white p-2.5 rounded-2xl shadow-sm border border-rose-100 flex flex-col items-center justify-center group relative">
            <div id="spotlightMediaFrame" class="w-full aspect-[16/10] bg-rose-50 rounded-xl overflow-hidden relative flex items-center justify-center group/nav">
              <button type="button" onclick="event.stopPropagation(); prevSpotlightSlide(event)" class="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 text-base sm:text-xl rounded-full bg-black/45 hover:bg-black/60 active:scale-95 text-white flex items-center justify-center font-black backdrop-blur-md shadow-lg transition-all tap-bounce z-10 hidden" id="spotlightOverlayPrevBtn" title="上一個焦點活動" data-i18n-title="ui.spotlightPrev">
                ❮
              </button>
              <button type="button" onclick="event.stopPropagation(); nextSpotlightSlide(event)" class="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 text-base sm:text-xl rounded-full bg-black/45 hover:bg-black/60 active:scale-95 text-white flex items-center justify-center font-black backdrop-blur-md shadow-lg transition-all tap-bounce z-10 hidden" id="spotlightOverlayNextBtn" title="下一個焦點活動" data-i18n-title="ui.spotlightNext">
                ❯
              </button>
              <!-- 圖片模式 -->
              <img id="spotlightImg" src="./spotlight-fluoride.jpg" alt="焦點活動" class="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300 cursor-pointer tap-bounce" onclick="openSpotlightModal()" data-i18n-alt="ui.spotlightImgAlt">
              <!-- Drive 影片的 ▶：Drive 預覽沒有自動播放，首頁改顯示影片封面加這個圖示，點縮圖開彈窗（圖示不攔截點擊） -->
              <div id="spotlightPlayBadge" class="hidden absolute inset-0 flex items-center justify-center pointer-events-none">
                <span class="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-black/55 text-white text-2xl sm:text-3xl flex items-center justify-center shadow-lg backdrop-blur-sm pl-1">▶</span>
              </div>
              <!-- 影片播放器 (YouTube / Drive preview / HTML5 video) -->
              <div id="spotlightVideoBox" class="w-full h-full hidden">
                <iframe id="spotlightIframe" class="w-full h-full border-0 rounded-xl pointer-events-none" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
                <video id="spotlightHtml5Video" class="w-full h-full object-cover rounded-xl hidden pointer-events-none" playsinline autoplay muted loop></video>
              </div>
            </div>
            <div class="mt-2 text-center w-full flex items-center justify-between px-1">
              <button type="button" id="spotlightMediaHint" class="text-xs text-rose-500 font-bold flex items-center gap-1 cursor-pointer" onclick="openSpotlightModal()">
                <span>🔍</span> <span data-i18n="cal.spotlightEnlarge">放大查看</span>
              </button>
              <span id="spotlightDurationBadge" class="text-[0.625rem] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md" data-i18n="cal.spotlightSlideInterval">
                ⏱️ 5s 輪播
              </span>
            </div>
          </div>

          <!-- 焦點文字與說明卡片 -->
          <div class="md:col-span-7 space-y-2.5">
            <div class="flex items-start gap-2 flex-wrap">
              <h2 id="spotlightTitle" class="text-lg sm:text-xl font-black text-slate-800 leading-snug">
                桃子腳幼兒園 牙齒塗氟日 活動攻略圖
              </h2>
              <span id="spotlightStatusBadge" class="text-xs font-bold px-2 py-0.5 rounded-md mt-1 hidden shrink-0 whitespace-nowrap"></span>
            </div>
            <p id="spotlightSubtitle" class="text-xs sm:text-sm text-slate-600 font-semibold flex items-center gap-1">
              📅 日期：2026/10/23 (五) 08:30 起全園分班檢查
            </p>

            <!-- 重點標籤清單 -->
            <div id="spotlightPoints" class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div class="bg-white/80 p-2.5 rounded-xl border border-rose-100 shadow-2xs">
                <div class="font-bold text-rose-600 flex items-center gap-1 mb-0.5">
                  【衛教宣導】
                </div>
                <div class="text-slate-600">正確刷牙示範，引導幼兒養成每日潔牙好習慣。</div>
              </div>
              <div class="bg-white/80 p-2.5 rounded-xl border border-rose-100 shadow-2xs">
                <div class="font-bold text-teal-600 flex items-center gap-1 mb-0.5">
                  【塗氟檢查】
                </div>
                <div class="text-slate-600">每六個月定期專業口腔保健，細心守護孩子健康小乳牙。</div>
              </div>
              <div class="p-2.5 rounded-xl border border-amber-200 bg-amber-50/70 shadow-2xs col-span-1 sm:col-span-2">
                <div class="font-bold text-amber-700 flex items-center gap-1 mb-0.5">
                  <span>⚠️</span> 【重要注意事項】
                </div>
                <div class="text-slate-700 font-medium">請家長務必攜帶「健保卡」！未攜帶健保卡將無法參加塗氟檢查喔！</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 輪播圓點指示器 -->
        <div id="spotlightDots" class="flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 mt-3 pt-2 border-t border-rose-100/60">
        </div>
      </div>

      <!-- 沒有播映中的焦點、但最近三個月有舊焦點時：只留「歷史焦點」入口 -->
      <div id="spotlightEmptyRow" class="hidden flex items-center justify-between gap-2 flex-wrap bg-white rounded-2xl border border-rose-100 px-4 py-2.5">
        <span class="text-xs font-bold text-slate-600" data-i18n="ui.spotNone">目前沒有焦點活動</span>
        <button type="button" onclick="openSpotlightHistory()" class="bg-white hover:bg-rose-50 text-peach-600 border border-peach-200 text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1.5 tap-bounce tap-min cursor-pointer whitespace-nowrap">
          ${stickerSvg('clock', 'sticker-sm w-4 h-4')} <span data-i18n="ui.spotHistBtn">歷史焦點</span>
        </button>
      </div>

      <!-- 2. 行事曆切換工具列與主要互動日曆 -->
      <div id="calendarSection" class="skel-data bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
        
        <!-- 工具列：年月份切換、檢視模式切換、回到今天 -->
        <div class="flex flex-col sm:flex-row sm:flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <!-- 年月與切換鈕 -->
          <div class="flex items-center gap-1.5 sm:gap-2 max-w-full">
            <button onclick="changeMonth(-1)" id="calPrevBtn" class="shrink-0 w-9 h-9 max-sm:w-[34px] max-sm:h-[34px] rounded-xl bg-slate-100 hover:bg-peach-100 hover:text-peach-600 flex items-center justify-center font-bold text-slate-600 transition-colors tap-bounce" title="上個月" data-i18n-title="cal.prevMonth">
              ❮
            </button>
            <h3 id="calendarCurrentMonthText" class="text-[15px] max-[359px]:text-[14px] sm:text-lg font-black text-slate-800 min-w-0 sm:min-w-[130px] whitespace-nowrap text-center tracking-tight">
              2026 年 10 月
            </h3>
            <button onclick="changeMonth(1)" id="calNextBtn" class="shrink-0 w-9 h-9 max-sm:w-[34px] max-sm:h-[34px] rounded-xl bg-slate-100 hover:bg-peach-100 hover:text-peach-600 flex items-center justify-center font-bold text-slate-600 transition-colors tap-bounce" title="下個月" data-i18n-title="cal.nextMonth">
              ❯
            </button>
            <button onclick="goToToday()" data-i18n="cal.todayBtn" class="whitespace-nowrap shrink-0 px-2.5 sm:px-3 py-1.5 rounded-xl bg-rose-50 text-peach-600 hover:bg-peach-100 text-xs max-sm:text-[13px] font-bold border border-rose-200/70 tap-bounce ml-1">
              今天
            </button>
          </div>

          <!-- 檢視模式選擇按鈕 (每日點選 / 本週行程 / 本月活動) -->
          <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl w-full sm:w-auto justify-center">
            <button onclick="setCalViewMode('day')" id="viewModeBtn-day" class="cal-view-btn flex-auto sm:flex-none px-1.5 sm:px-3 py-1 min-w-0 truncate max-[359px]:text-[13px] rounded-xl text-xs font-bold transition-all bg-white text-slate-800 shadow-xs">
              <span class="hidden sm:inline" aria-hidden="true">${stickerSvg('cal', 'sticker-sm w-4 h-4')}</span> <span data-i18n="cal.dayView">單日點選</span>
            </button>
            <button onclick="setCalViewMode('week')" id="viewModeBtn-week" class="cal-view-btn flex-auto sm:flex-none px-1.5 sm:px-3 py-1 min-w-0 truncate max-[359px]:text-[13px] rounded-xl text-xs font-bold transition-all text-slate-600 hover:text-slate-900">
              <span class="hidden sm:inline" aria-hidden="true">${stickerSvg('clipboard', 'sticker-sm w-4 h-4')}</span> <span data-i18n="cal.weekView">查看本週</span>
            </button>
            <button onclick="setCalViewMode('month')" id="viewModeBtn-month" class="cal-view-btn flex-auto sm:flex-none px-1.5 sm:px-3 py-1 min-w-0 truncate max-[359px]:text-[13px] rounded-xl text-xs font-bold transition-all text-slate-600 hover:text-slate-900">
              <span class="hidden sm:inline" aria-hidden="true">${stickerSvg('calMonth', 'sticker-sm w-4 h-4')}</span> <span data-i18n="cal.monthView">本月總覽</span>
            </button>
          </div>
        </div>
        <div class="flex justify-end -mt-1 mb-1">
          <button type="button" onclick="openCalendarSubscribe()" id="btnCalendarSubscribe" class="text-xs font-bold text-slate-600 hover:text-peach-600 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-peach-50 border border-slate-200 tap-bounce flex items-center gap-1 cursor-pointer">
            ${stickerSvg('calSub', 'sticker-sm w-4 h-4')} <span data-i18n="cal.subscribeBtn">訂閱行事曆</span>
          </button>
        </div>

        <!-- 星期表頭 (週日為每週第一天) -->
        <div id="calendarWeekdaysHeader" class="grid grid-cols-7 gap-1 text-center font-bold text-xs">
          <div class="text-rose-500 py-1.5 bg-rose-50/50 rounded-lg">週日</div>
          <div class="text-slate-600 py-1.5">週一</div>
          <div class="text-slate-600 py-1.5">週二</div>
          <div class="text-slate-600 py-1.5">週三</div>
          <div class="text-slate-600 py-1.5">週四</div>
          <div class="text-slate-600 py-1.5">週五</div>
          <div class="text-teal-600 py-1.5 bg-teal-50/50 rounded-lg">週六</div>
        </div>

        <!-- 日曆天數格子 (7欄網格，動態生成) -->
        <div id="calendarGrid" class="grid grid-cols-7 gap-1 sm:gap-1.5">
          <!-- JS 動態插入 -->
        </div>

        <!-- 圖例說明 -->
        <div class="flex items-center justify-center gap-3 sm:gap-4 text-xs text-slate-500 pt-2 border-t border-slate-100 flex-wrap">
          <span class="flex items-center gap-1 font-bold text-peach-600">
            ${stickerSvg('heart', 'sticker-sm w-4 h-4')} <span data-i18n="cal.legendNobel">諾貝爾 A 班</span>
          </span>
          <span class="flex items-center gap-1">
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> <span data-i18n="cal.legendAllSchool">全園活動</span>
          </span>
          <span class="flex items-center gap-1">
            <span class="w-2.5 h-2.5 rounded-sm bg-amber-400"></span> <span data-i18n="cal.legendTheme">班級主題</span>
          </span>
          <span class="flex items-center gap-1">
            <span class="w-2 h-2 rotate-45 bg-rose-500"></span> <span data-i18n="cal.legendImportant">重要活動</span>
          </span>
          <span class="flex items-center gap-1 text-slate-600">
            ${stickerSvg('meal', 'sticker-sm w-4 h-4')} <span data-i18n="cal.legendSnack">每日點心／餐點</span>
          </span>
          <span class="flex items-center gap-1 text-slate-600">
            ${stickerSvg('chef', 'sticker-sm w-4 h-4')} <span data-i18n="cal.legendKitchen">幸福廚房日</span>
          </span>
          <span class="flex items-center gap-1 text-slate-600">
            ${stickerSvg('cake', 'sticker-sm w-4 h-4')} <span data-i18n="cal.legendBirthday">當月慶生日</span>
          </span>
        </div>
      </div>

      <!-- 3. 【連動區段】點擊個別日期時帶出之當日生活與活動 / 菜單 -->
      <div id="linkedContentSection" class="skel-data space-y-4">
        
        <!-- 當日選取抬頭 -->
        <div class="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-rose-100 shadow-2xs hidden">
          <div class="flex items-center gap-2">
            <span aria-hidden="true">${stickerSvg('star', 'sticker-sm w-6 h-6')}</span>
            <div>
              <div class="text-xs text-slate-500 font-medium" data-i18n="ui.linkedSubtitle">生活動態與餐點資訊</div>
              <div id="selectedDateHeader" class="text-base sm:text-lg font-black text-slate-800">
                2026 年 10 月 23 日（週五）
              </div>
            </div>
          </div>
          <div id="selectedDayBadges" class="flex items-center gap-1 flex-wrap justify-end">
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-peach-100 text-peach-700">諾A塗氟日</span>
          </div>
        </div>

        <!-- 雙欄卡片：左側【今日活動與行程】、右側【今日營養美味菜單】 -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <!-- 左側：活動行程區段 (參考 115 上 行事曆) -->
          <div class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <div class="flex items-center gap-2">
                  <div class="w-8 h-8 rounded-xl bg-rose-100 text-peach-600 flex items-center justify-center font-bold text-sm">
                    ${stickerSvg('cal', 'sticker-sm w-5 h-5')}
                  </div>
                  <div>
                    <h4 data-i18n="cal.todayEventsTitle" class="font-black text-slate-800 text-base">當日活動與行程</h4>
                    <p data-i18n="cal.todayEventsSub" class="text-xs text-slate-500">依全園及諾A班行事曆安排</p>
                  </div>
                </div>
                <span id="activeEventCount" class="text-xs font-bold text-peach-600 bg-peach-50 px-2.5 py-1 rounded-full border border-peach-100">
                  1 項活動
                </span>
              </div>

              <!-- 活動列表容器 -->
              <div id="selectedDayEventsList" class="space-y-3">
                <!-- JS 動態帶出 -->
              </div>
            </div>

            <!-- 底部主題資訊 -->
            <div id="semesterThemeNotice" class="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-1.5">
              ${stickerSvg('sprout', 'sticker-sm w-4 h-4')}
              <span><span data-i18n="cal.semesterThemePrefix">本期學期主題：</span><strong id="themeNameText" class="text-slate-700">主題活動：人與自己／人與他人概念</strong></span>
            </div>
          </div>

          <!-- 右側：菜單區段 (參考 10 月份菜單) -->
          <div class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <div class="flex items-center gap-2">
                  <div class="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-sm">
                    ${stickerSvg('meal', 'sticker-sm w-5 h-5')}
                  </div>
                  <div>
                    <h4 data-i18n="cal.todayMenuTitle" class="font-black text-slate-800 text-base">每日營養美味菜單</h4>
                    <p data-i18n="cal.todayMenuSub" class="text-xs text-slate-500">用心烹調・均衡健康守護</p>
                  </div>
                </div>
                <span data-i18n="cal.foodSafetyPass" class="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  食安檢核合格
                </span>
              </div>

              <!-- 菜單餐點列表容器 -->
              <div id="selectedDayMenuList" class="space-y-2.5 text-xs sm:text-sm">
                <!-- JS 動態帶出 -->
              </div>
            </div>

            <!-- 營養檢核與安心說明標籤 -->
            <div class="mt-4 pt-3 border-t border-slate-100 space-y-2">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span data-i18n="cal.nutriCheckTitle" class="text-xs font-bold text-slate-500">營養類別檢核：</span>
                <span data-i18n="cal.nutriGrain" class="bg-amber-100 text-amber-800 text-xs px-2 py-0.5 rounded-md font-bold inline-flex items-center">${stickerSvg('grain', 'sticker-sm w-3.5 h-3.5 mr-0.5')} 全穀雜糧</span>
                <span data-i18n="cal.nutriProtein" class="bg-rose-100 text-rose-800 text-xs px-2 py-0.5 rounded-md font-bold inline-flex items-center">${stickerSvg('fish', 'sticker-sm w-3.5 h-3.5 mr-0.5')} 豆魚蛋肉</span>
                <span data-i18n="cal.nutriVeg" class="bg-emerald-100 text-emerald-800 text-xs px-2 py-0.5 rounded-md font-bold inline-flex items-center">${stickerSvg('broccoli', 'sticker-sm w-3.5 h-3.5 mr-0.5')} 有機蔬菜</span>
                <span data-i18n="cal.nutriFruit" class="bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded-md font-bold inline-flex items-center">${stickerSvg('apple', 'sticker-sm w-3.5 h-3.5 mr-0.5')} 當季水果</span>
              </div>
              <p data-i18n="cal.menuNote" class="text-xs text-slate-500">
                註：本園餐點未使用主管機關公告之不合格油品。配合當令食材適時調整。
              </p>
            </div>
          </div>

        </div>

      </div>

      <!-- 4. 【本週行程總覽容器】(切換至查看本週時呈現) -->
      <div id="weekViewContainer" class="skel-data hidden bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div class="flex items-center justify-between flex-wrap gap-x-3 gap-y-2 pb-3 border-b border-slate-100">
          <h4 class="text-base font-black text-slate-800 flex items-center gap-2">
            ${stickerSvg('clipboard', 'sticker-sm w-5 h-5')} <span data-i18n="cal.weekOverviewTitle">本週生活與餐點總覽</span>
          </h4>
          <div class="flex items-center gap-3 shrink-0 whitespace-nowrap">
            <button type="button" onclick="printWeekMenu()" id="btnPrintWeekMenu" class="text-xs text-slate-600 font-bold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 tap-bounce flex items-center gap-1 cursor-pointer">
              <span>🖨️</span> <span data-i18n="cal.printWeekMenu">列印本週菜單</span>
            </button>
            <button onclick="setCalViewMode('day')" data-i18n="cal.backToDayView" class="text-xs text-peach-600 font-bold hover:underline tap-min">
              返回單日點選
            </button>
          </div>
        </div>
        <div id="weekDaysList" class="space-y-3">
          <!-- JS 動態產生本週 7 天 -->
        </div>
      </div>

      <!-- 5. 【本月活動總覽容器】(切換至查看本月時呈現) -->
      <div id="monthViewContainer" class="skel-data hidden bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <h4 class="text-base font-black text-slate-800 flex items-center gap-2">
            ${stickerSvg('calMonth', 'sticker-sm w-5 h-5')} <span id="monthViewTitle">2026年10月份 全月重點活動列表</span>
          </h4>
          <button onclick="setCalViewMode('day')" data-i18n="cal.backToDayView" class="text-xs text-peach-600 font-bold hover:underline tap-min">
            返回單日點選
          </button>
        </div>
        <div id="monthEventsTimeline" class="space-y-2.5">
          <!-- JS 動態產生本月所有活動時間軸 -->
        </div>
      </div>

    </section>

    <!-- ==================== TAB 2: 活動影像相簿 (ALBUMS) ==================== -->
    <section id="tabContent-albums" class="space-y-6 hidden">
      <!-- 相簿區抬頭 -->
      <div class="page-head relative isolate overflow-hidden bg-gradient-to-r from-teal-50 via-sky-50 to-rose-50 p-5 rounded-3xl border border-teal-200/70 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div class="festival-shadow" aria-hidden="true"></div>
        <div>
          <div class="flex items-center gap-2">
            <span aria-hidden="true">${stickerSvg('photo', 'w-8 h-8')}</span>
            <h2 data-i18n="albums.title" class="text-xl font-black text-slate-800 tracking-tight">影像記錄</h2>
          </div>
          <p data-i18n="albums.subtitle" class="text-xs sm:text-sm text-slate-600 mt-1">
            紀錄寶貝在幼兒園成長探索的點滴歡笑！
          </p>
        </div>
        <div class="flex items-center gap-2">
          <a id="btnBrowseCloudAlbums" href="https://drive.google.com/drive/folders/1iRFAr3FZMqV-okmktipdwamjAR7WWp6d" target="_blank" class="px-3.5 py-2 rounded-xl bg-white text-teal-700 border border-teal-300 text-xs font-bold hover:bg-teal-50 flex items-center gap-1.5 shadow-2xs tap-bounce hidden">
            <span>📂</span> <span data-i18n="albums.browseDrive">開啟 Google Drive 相簿</span>
          </a>
          <button onclick="refreshAlbums()" class="px-3 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 shadow-sm tap-bounce flex items-center gap-1">
            <span>🔄</span> <span class="head-btn-text" data-i18n="albums.refreshBtn">重新整理</span>
          </button>
        </div>
      </div>

      ${skelAlbums()}

      <!-- 相簿快速篩選工具列 -->
      <div class="skel-data bg-white p-4 sm:p-5 rounded-3xl border border-teal-200/70 shadow-xs space-y-3.5">
        <!-- 關鍵字搜尋欄 -->
        <div class="relative">
          <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 text-xs">🔍</span>
          <input type="text" id="albumFilter-keyword" placeholder="搜尋相簿主題名稱或關鍵字..." data-i18n-placeholder="albums.searchPlaceholder" class="w-full pl-9 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium focus:bg-white focus:border-teal-500 focus:outline-none transition-all" oninput="applyAlbumFilters()">
          <button type="button" id="albumFilter-clearKeyword" onclick="clearAlbumFilterKeyword()" class="hidden absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-600 text-xs font-bold tap-bounce">✕</button>
        </div>

        <!-- 活動類別氣泡按鈕（支援複選，預設全部） -->
        <div id="albumCategoryPills" class="pill-row flex flex-wrap items-center gap-2 pt-0.5">
          <!-- 由 JS 動態產生氣泡按鈕 -->
        </div>

        <!-- 篩選狀態與重設列 -->
        <div class="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
          <div class="flex items-center gap-2">
            <span id="albumFilterCountText" class="font-bold text-slate-700">共 0 本相簿</span>
          </div>
          <button id="btnResetAlbumFilters" onclick="resetAlbumFilters()" class="text-teal-600 hover:text-teal-800 font-bold hover:underline flex items-center gap-1 tap-bounce tap-min">
            <span>🔄</span> <span data-i18n="albums.resetBtn">重設</span>
          </button>
        </div>
      </div>

      <!-- 相簿列表格 -->
      <div id="albumsLoading" class="skel-data py-12 text-center text-slate-400 font-bold flex flex-col items-center justify-center gap-2">
        <div class="w-8 h-8 border-3 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
        <span data-i18n="albums.loading">正在讀取雲端相簿資料夾...</span>
      </div>

      <div id="albumsGrid" class="skel-data grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <!-- JS 動態產生相簿卡片 -->
      </div>

      <!-- 桃子腳幼兒園 完整 Google Drive 照片連結膠囊按鈕 (居中) -->
      <div class="flex justify-center items-center pt-8 pb-4">
        <button type="button" onclick="openFullDriveLinksModal()" class="px-6 py-3.5 rounded-full bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-800 border-2 border-teal-200/90 hover:border-teal-400 shadow-xs hover:shadow-md transition-all font-black text-xs sm:text-sm flex items-center gap-2.5 tap-bounce group cursor-pointer" title="查看桃子腳幼兒園各月份完整 Google Drive 照片" data-i18n-title="ui.drivePhotosTitle">
          <span class="text-base sm:text-lg">📂</span>
          <span data-i18n="albums.driveLinkBtn">桃子腳幼兒園 完整 Google Drive 照片連結</span>
          <span class="text-teal-600 group-hover:translate-x-0.5 transition-transform text-xs">➔</span>
        </button>
      </div>
    </section>

    <!-- ==================== TAB: 唱跳音符 (SONGS) ==================== -->
    <section id="tabContent-songs" class="space-y-6 hidden">
      <!-- 唱跳音符抬頭 -->
      <div class="page-head relative isolate overflow-hidden bg-gradient-to-r from-pink-50 via-fuchsia-50 to-violet-50 p-5 rounded-3xl border border-fuchsia-200/70 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div class="festival-shadow" aria-hidden="true"></div>
        <div>
          <div class="flex items-center gap-2">
            <span aria-hidden="true">${stickerSvg('song', 'w-8 h-8')}</span>
            <h2 data-i18n="songs.title" class="text-xl font-black text-slate-800 tracking-tight">唱跳音符</h2>
          </div>
          <p data-i18n="songs.subtitle" class="text-xs sm:text-sm text-slate-600 mt-1">
            跟著旋律一起唱唱跳跳，在家也能複習幼兒園的歌曲與律動！
          </p>
        </div>
        <div class="flex items-center gap-2">
          <a id="btnBrowseCloudSongs" href="https://drive.google.com/drive/folders/1vurxReuOW0laMDw1xSSOqeM5zT0TCmBQ" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 rounded-xl bg-white text-fuchsia-700 border border-fuchsia-300 text-xs font-bold hover:bg-fuchsia-50 flex items-center gap-1.5 shadow-2xs tap-bounce hidden">
            <span>📂</span> <span data-i18n="songs.browseDrive">開啟 Google Drive 音樂資料夾</span>
          </a>
          <button onclick="refreshSongs()" class="px-3 py-2 rounded-xl bg-fuchsia-600 text-white text-xs font-bold hover:bg-fuchsia-700 shadow-sm tap-bounce flex items-center gap-1">
            <span>🔄</span> <span class="head-btn-text" data-i18n="songs.refreshBtn">重新整理</span>
          </button>
        </div>
      </div>

      ${skelSongs()}

      <!-- 歌曲快速篩選工具列 -->
      <div class="skel-data bg-white p-4 sm:p-5 rounded-3xl border border-fuchsia-200/70 shadow-xs space-y-3.5">
        <div class="relative">
          <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 text-xs">🔍</span>
          <input type="text" id="songFilter-keyword" placeholder="搜尋歌名或關鍵字..." data-i18n-placeholder="songs.searchPlaceholder" class="w-full pl-9 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium focus:bg-white focus:border-fuchsia-500 focus:outline-none transition-all" oninput="applySongFilters()">
          <button type="button" id="songFilter-clearKeyword" onclick="clearSongFilterKeyword()" class="hidden absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-600 text-xs font-bold tap-bounce">✕</button>
        </div>

        <!-- 類別膠囊按鈕（可複選，預設全部） -->
        <div id="songCategoryPills" class="pill-row flex flex-wrap items-center gap-2 pt-0.5">
          <!-- 由 JS 動態產生 -->
        </div>

        <div class="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
          <div class="flex items-center gap-2">
            <span id="songFilterCountText" class="font-bold text-slate-700">共 0 首歌曲</span>
            <button type="button" id="btnToggleSelectAllFiltered" onclick="toggleSelectAllFilteredSongs()" class="text-xs font-bold text-fuchsia-600 hover:text-fuchsia-800 bg-fuchsia-50 hover:bg-fuchsia-100 px-2.5 py-0.5 rounded-full transition-colors cursor-pointer tap-bounce tap-min">
              <span data-i18n="songs.selectAll">全選目前歌曲</span>
            </button>
          </div>
          <button onclick="resetSongFilters()" class="text-fuchsia-600 hover:text-fuchsia-800 font-bold hover:underline flex items-center gap-1 tap-bounce tap-min">
            <span>🔄</span> <span data-i18n="songs.resetBtn">重設</span>
          </button>
        </div>
      </div>

      <!-- 歌曲列表 -->
      <div id="songsListContainer" class="skel-data space-y-3 pb-24 sm:pb-20">
        <!-- JS 動態插入歌曲 -->
      </div>

      <!-- 頁面下方固定播放控制列 (極簡自適應膠囊：選取統計 + 播放圖示按鈕) -->
      <div id="songsBottomPlayBar" class="skel-data fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-6 left-1/2 -translate-x-1/2 z-40 transition-all duration-300">
        <div class="bg-white/95 backdrop-blur-md border border-fuchsia-200/90 shadow-xl rounded-full px-3.5 py-1.5 sm:px-4 sm:py-2 flex items-center gap-3 sm:gap-3.5">
          <!-- 左側：勾選統計與核取方塊 -->
          <label for="bottomBarSelectAllCheckbox" class="flex items-center gap-2 cursor-pointer select-none tap-min">
            <input type="checkbox" id="bottomBarSelectAllCheckbox" onchange="handleBottomBarSelectAllChange(event)" class="w-4 h-4 rounded text-fuchsia-600 accent-fuchsia-500 cursor-pointer" title="全選/取消全選" data-i18n-title="songs.selectAllTitle">
            <span id="bottomBarSelectedCount" class="text-xs sm:text-sm font-bold text-slate-700 whitespace-nowrap">已選取 0 首</span>
          </label>

          <!-- 右側：僅保留播放圖示按鈕 (隨機與循環功能保留於毛玻璃播放視窗內部) -->
          <button type="button" id="btnPlaySelectedSongs" onclick="playSelectedSongs()" class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500 hover:from-fuchsia-600 hover:to-rose-600 text-white font-black text-xs sm:text-sm flex items-center justify-center shadow-md hover:shadow-lg active:scale-95 transition-all cursor-pointer shrink-0 pl-0.5 tap-bounce" title="播放歌曲" data-i18n-title="songs.playBtnTitle">
            <span>▶</span>
          </button>
        </div>
      </div>
    </section>

    <!-- ==================== TAB 4: 主題活動 (THEMES) ==================== -->
    <section id="tabContent-themes" class="hidden space-y-6">
      <!-- 頂部標題區塊 -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <span aria-hidden="true">${stickerSvg('books', 'w-7 h-7')}</span>
            <span data-i18n="themes.title">主題活動成果</span>
          </h2>
          <p data-i18n="themes.subtitle" class="text-sm text-slate-600 font-medium mt-1">
            記錄每週主題探索與學習成長的軌跡
          </p>
        </div>
        
        <div class="flex flex-wrap items-center gap-2">
          <select id="themeSemesterFilter" aria-label="篩選學期" onchange="filterThemes()" class="bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-xl px-3 py-2 outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-100 transition-all cursor-pointer shadow-sm">
            <option value="all" data-i18n="themes.allSemesters">全部學期</option>
          </select>
          <div id="themeViewToggle" role="group" aria-label="主題活動的看法" data-i18n-aria="themes.viewLabel" class="flex rounded-xl bg-white border border-slate-200 p-0.5 shadow-sm">
            <button type="button" data-theme-view="kid" onclick="setThemeView('kid')" aria-pressed="true" data-i18n="themes.viewKid" class="theme-view-btn px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap tap-bounce">小朋友看</button>
            <button type="button" data-theme-view="parent" onclick="setThemeView('parent')" aria-pressed="false" data-i18n="themes.viewParent" class="theme-view-btn px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap tap-bounce">家長看</button>
          </div>
          <button onclick="toggleAllThemeCards()" id="toggleAllThemesBtn" class="whitespace-nowrap bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800 text-sm font-bold rounded-xl px-3 py-2 transition-all tap-bounce shadow-sm flex items-center gap-1">
            <span id="toggleAllThemesIcon">➕</span>
            <span id="toggleAllThemesText" data-i18n="themes.expandAll">全部展開</span>
          </button>
        </div>
      </div>

      <!-- 列表容器 -->
      ${skelTextList(3, 'border-amber-100')}
      <p id="themeKidHint" data-i18n="themes.kidHint" class="skel-data -mt-3 text-xs font-bold text-amber-900">現在是「小朋友看」：只有照片和一句話。想看課程目標，請按「家長看」。</p>
      <div id="themesList" class="skel-data flex flex-col gap-4">
        <!-- JS 生成的主題卡片會在這裡 -->
      </div>
      
      <!-- 空狀態 -->
      <div id="themesEmptyState" class="skel-data hidden flex flex-col items-center justify-center py-16 bg-white/50 backdrop-blur rounded-3xl border border-slate-200 border-dashed">
        <div class="mb-3 peach-wave" aria-hidden="true">${stickerSvg('peachFace', 'w-16 h-16')}</div>
        <p data-i18n="themes.empty" class="text-slate-500 font-bold">目前還沒有主題活動紀錄喔</p>
      </div>
    </section>

    <!-- ==================== TAB: 學期任務 (TASKS) ==================== -->
    <section id="tabContent-tasks" class="hidden space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <span aria-hidden="true">${stickerSvg('target', 'w-7 h-7')}</span>
            <span data-i18n="tasks.title">學期任務</span>
            <span id="taskSemesterBadge" class="hidden text-xs sm:text-sm font-bold text-rose-600 bg-rose-50 border border-rose-200 px-3 py-0.5 rounded-full"></span>
          </h2>
          <p data-i18n="tasks.subtitle" class="text-sm text-slate-600 font-medium mt-1">
            這學期，我們和孩子一起努力的小目標
          </p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <select id="taskSemesterFilter" onchange="filterSemesterTasks()" class="hidden bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-xl px-3 py-2 outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-100 transition-all cursor-pointer shadow-sm" aria-label="學期"></select>
        </div>
      </div>

      ${skelTextList(3, 'border-emerald-100')}
      <div id="tasksOverview" class="skel-data"></div>
      <div id="tasksGroups" class="skel-data space-y-6"></div>

      <div id="tasksEmptyState" class="skel-data hidden flex flex-col items-center justify-center py-16 bg-white/50 backdrop-blur rounded-3xl border border-slate-200 border-dashed">
        <div class="mb-3 peach-wave" aria-hidden="true">${stickerSvg('peachFace', 'w-16 h-16')}</div>
        <p data-i18n="tasks.empty" class="text-slate-500 font-bold">這學期的任務還在準備中，請稍後再來看看</p>
      </div>
    </section>

    <!-- ==================== TAB: 幼小銜接 (TRANSITION) ==================== -->
    <section id="tabContent-transition" class="hidden space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2 flex-wrap">
            <span aria-hidden="true">${stickerSvg('bag', 'w-7 h-7')}</span>
            <span data-i18n="transition.title">幼小銜接</span>
            <span id="trYearBadge" class="hidden text-xs sm:text-sm font-bold text-sky-700 bg-sky-50 border border-sky-200 px-3 py-0.5 rounded-full"></span>
          </h2>
          <p data-i18n="transition.subtitle" class="text-sm text-slate-600 font-medium mt-1">陪孩子從幼兒園，穩穩走進小學一年級</p>
        </div>
        <select id="trYearFilter" aria-label="選擇學年度" onchange="filterTransitionYear()" class="hidden bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-xl px-3 py-2 outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 transition-all cursor-pointer shadow-sm shrink-0" aria-label="學年度" data-i18n-aria="transition.yearLabel"></select>
      </div>

      <div class="inline-flex p-1 rounded-2xl bg-white border border-slate-200 shadow-2xs gap-1" role="tablist">
        <button type="button" id="trViewBtn-plan" onclick="switchTransitionView('plan')" role="tab" class="tr-view-btn px-4 py-2 rounded-xl text-sm font-black transition-all tap-bounce"><span aria-hidden="true">${stickerSvg('clipboard', 'sticker-sm w-4 h-4')}</span> <span data-i18n="transition.viewPlan">銜接計畫</span></button>
        <button type="button" id="trViewBtn-article" onclick="switchTransitionView('article')" role="tab" class="tr-view-btn px-4 py-2 rounded-xl text-sm font-black transition-all tap-bounce"><span aria-hidden="true">${stickerSvg('bookOpen', 'sticker-sm w-4 h-4')}</span> <span data-i18n="transition.viewArticle">為什麼重要</span></button>
      </div>

      ${skelTextList(3, 'border-sky-100')}
      <div id="trPlanView" class="skel-data space-y-4">
        <div id="trPlanToolbar" class="bg-white rounded-3xl border border-slate-200 shadow-2xs p-4 space-y-3">
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed" data-i18n="transition.planIntro">這是園方今年為大班孩子安排的銜接計畫。標示「在家」和「一起」的項目可以勾選，勾選只記在這台手機或電腦上，也能列印成 PDF 貼在家裡。</p>
          <div class="flex flex-wrap items-center gap-2 justify-between">
            <div id="trFilterChips" class="flex flex-wrap gap-1.5" role="group"></div>
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" id="trPrintOpenBtn" onclick="openTrPrintPanel()" aria-haspopup="dialog" class="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold tap-bounce"><span aria-hidden="true">🖨️</span> <span data-i18n="transition.printOpen">列印…</span></button>
              <button type="button" onclick="clearTransitionChecks()" class="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 text-slate-500 hover:text-rose-600 text-xs font-bold tap-bounce" data-i18n="transition.clearChecks">清除勾選</button>
            </div>
          </div>
          <div>
            <div class="flex items-center justify-between text-xs font-bold text-slate-600 mb-1">
              <span data-i18n="transition.progressLabel">我們家的進度</span>
              <span id="trProgressText" class="text-emerald-700">0 / 0</span>
            </div>
            <div class="h-2.5 rounded-full bg-slate-100 overflow-hidden"><div id="trProgressFill" class="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all" style="width:0%"></div></div>
          </div>
        </div>
        <div id="trPlanCards" class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start"></div>
        <div id="trPlanEmpty" class="hidden flex flex-col items-center justify-center py-16 bg-white/50 rounded-3xl border border-slate-200 border-dashed">
          <div class="mb-3 peach-wave" aria-hidden="true">${stickerSvg('peachFace', 'w-16 h-16')}</div>
          <p data-i18n="transition.planEmpty" class="text-slate-500 font-bold">銜接計畫還在準備中，請稍後再來看看</p>
        </div>
      </div>

      <div id="trArticleView" class="skel-data hidden space-y-5">
        <div id="trArticleList" class="space-y-5"></div>
        <div id="trArticleEmpty" class="hidden flex flex-col items-center justify-center py-16 bg-white/50 rounded-3xl border border-slate-200 border-dashed">
          <div class="mb-3 peach-wave" aria-hidden="true">${stickerSvg('peachFace', 'w-16 h-16')}</div>
          <p data-i18n="transition.articleEmpty" class="text-slate-500 font-bold">文章整理中，請稍後再來看看</p>
        </div>
      </div>
    </section>

    <!-- ==================== TAB 3: 常用文件下載 (DOCS) ==================== -->
    <section id="tabContent-docs" class="space-y-6 hidden">
      <!-- 文件區抬頭 -->
      <div class="page-head relative isolate overflow-hidden bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 p-5 rounded-3xl border border-indigo-200/70 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div class="festival-shadow" aria-hidden="true"></div>
        <div>
          <div class="flex items-center gap-2">
            <span aria-hidden="true">${stickerSvg('folder', 'w-8 h-8')}</span>
            <h2 data-i18n="docs.title" class="text-xl font-black text-slate-800 tracking-tight">常用文件</h2>
          </div>
          <p data-i18n="docs.subtitle" class="text-xs sm:text-sm text-slate-600 mt-1">
            提供請假單、用藥委託單、學期行事曆與幼兒園作息手冊，方便家長線上預覽與列印。
          </p>
        </div>
      </div>

      ${skelTextList(4, 'border-indigo-100')}

      <!-- 文件分類與搜尋 -->
      <div class="skel-data bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div class="pill-row flex items-center gap-1.5 flex-wrap" id="docCategoryPills">
          <button onclick="filterDocs('全部')" class="doc-cat-btn px-3 py-1 rounded-xl text-xs font-bold bg-indigo-600 text-white shadow-xs">全部文件</button>
          <button onclick="filterDocs('保健用藥')" class="doc-cat-btn px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">保健用藥</button>
          <button onclick="filterDocs('學期行事曆')" class="doc-cat-btn px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">學期行事曆</button>
          <button onclick="filterDocs('餐飲菜單')" class="doc-cat-btn px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">餐飲菜單</button>
          <button onclick="filterDocs('親師手冊')" class="doc-cat-btn px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">親師手冊</button>
        </div>
        <div class="text-xs text-slate-500" data-i18n="docs.clickToPreview">
          點擊可立即下載或直接預覽
        </div>
      </div>

      <!-- 文件列表清單 -->
      <div id="docsListContainer" class="skel-data space-y-3">
        <!-- JS 動態插入文件項目 -->
      </div>
    </section>

    <!-- ==================== TAB 4: 管理後台 (ADMIN) ==================== -->
    <section id="tabContent-admin" class="space-y-6 hidden">
      
      <!-- 未登入：密碼驗證卡片 -->
      <div id="adminLoginCard" class="max-w-md mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-rose-200 shadow-lg text-center space-y-4 my-8">
        <div class="w-16 h-16 rounded-3xl bg-peach-100 text-peach-600 flex items-center justify-center text-3xl mx-auto shadow-inner">
          🔒
        </div>
        <div>
          <h2 data-i18n="admin.loginTitle" class="text-xl font-black text-slate-800">管理員身分驗證</h2>
        </div>
        <div class="space-y-3">
          <div>
            <input type="password" id="adminPasswordInput" placeholder="請輸入管理員密碼..." data-i18n-placeholder="admin.pwdPlaceholder" class="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-peach-500 focus:outline-none text-center font-bold tracking-widest text-base transition-colors" onkeydown="if(event.key==='Enter') doAdminLogin()">
          </div>
          <button onclick="doAdminLogin()" id="loginSubmitBtn" data-i18n="admin.loginBtn" class="w-full py-3 rounded-2xl bg-gradient-to-r from-peach-600 to-rose-600 text-white font-black text-sm shadow-md hover:from-peach-700 hover:to-rose-700 transition-all tap-bounce">
            確認進入管理後台
          </button>
        </div>
      </div>

      <!-- 已登入：後台主控制台 -->
      <div id="adminDashboard" class="hidden space-y-3 sm:space-y-6">
        
        <!-- 後台頂部列 -->
        <div class="bg-white px-4 py-2.5 sm:p-4 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between gap-3">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-3 h-3 shrink-0 rounded-full bg-emerald-500 animate-ping"></span>
            <h2 data-i18n="admin.title" class="m-0 font-black text-slate-800 text-sm sm:text-base">諾貝爾 A 班 內容管理中心</h2>
            <span data-i18n="admin.authenticated" class="hidden sm:inline-block shrink-0 whitespace-nowrap bg-emerald-100 text-emerald-800 text-xs px-2 py-0.5 rounded-full font-bold">已認證</span>
          </div>
        </div>

        <!-- 待辦提醒（菜單快沒了、英文對照新文字、焦點活動快下架、下個月行事曆是空的） -->
        <div id="adminReminders" class="bg-white px-4 py-3 sm:p-4 rounded-3xl border border-amber-200 shadow-sm space-y-2"></div>

        <!-- 後台功能分組（兩層）：上層 4 個組別（依更新頻率），下層只顯示目前組別的子分頁籤。對照表見 ADMIN_SUBTAB_GROUPS -->
        <div id="adminGroupBar" role="group" aria-label="後台功能組別" class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button type="button" onclick="switchAdminGroup('daily')" id="adminGroupBtn-daily" class="admin-group-btn flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl border text-sm font-black whitespace-nowrap tap-bounce bg-slate-800 border-slate-800 text-white shadow-xs">
            <span data-i18n="admin.groupDaily">📅 日常更新</span>
          </button>
          <button type="button" onclick="switchAdminGroup('media')" id="adminGroupBtn-media" class="admin-group-btn flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl border text-sm font-black whitespace-nowrap tap-bounce bg-white border-slate-200 text-slate-700 hover:bg-slate-50">
            <span data-i18n="admin.groupMedia">🖼️ 影音與文件</span>
          </button>
          <button type="button" onclick="switchAdminGroup('semester')" id="adminGroupBtn-semester" class="admin-group-btn flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl border text-sm font-black whitespace-nowrap tap-bounce bg-white border-slate-200 text-slate-700 hover:bg-slate-50">
            <span data-i18n="admin.groupSemester">📚 學期課程</span>
          </button>
          <button type="button" onclick="switchAdminGroup('system')" id="adminGroupBtn-system" class="admin-group-btn flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl border text-sm font-black whitespace-nowrap tap-bounce bg-white border-slate-200 text-slate-700 hover:bg-slate-50">
            <span data-i18n="admin.groupSystem">⚙️ 系統</span>
            <span id="adminGroupBadge-system" class="hidden w-2 h-2 rounded-full bg-rose-500 shrink-0" title="英文對照有新文字尚未加入"></span>
          </button>
        </div>

        <!-- 後台功能子分頁籤（只顯示目前組別的；其餘加 hidden） -->
        <div id="adminSubtabBar" role="group" aria-label="這一組的功能" class="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-200">
          <button onclick="switchAdminSubtab('events')" aria-pressed="true" id="adminSubtabBtn-events" data-group="daily" data-i18n="admin.tabEvents" class="admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold bg-peach-600 text-white shadow-xs whitespace-nowrap">
            📅 行事曆活動管理
          </button>
          <button onclick="switchAdminSubtab('menu')" aria-pressed="false" id="adminSubtabBtn-menu" data-group="daily" data-i18n="admin.tabMenu" class="admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap">
            🍱 每日菜單管理
          </button>
          <button onclick="switchAdminSubtab('spotlight')" aria-pressed="false" id="adminSubtabBtn-spotlight" data-group="daily" data-i18n="admin.tabSpotlight" class="admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap">
            🌟 焦點活動管理
          </button>
          <button onclick="switchAdminSubtab('uploadPhoto')" aria-pressed="false" id="adminSubtabBtn-uploadPhoto" data-group="media" data-i18n="admin.tabUploadPhoto" class="admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap hidden">
            📸 相簿批次上傳
          </button>
          <button onclick="switchAdminSubtab('songs')" aria-pressed="false" id="adminSubtabBtn-songs" data-group="media" data-i18n="admin.tabSongs" class="admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap hidden">
            🎵 唱跳音符管理
          </button>
          <button onclick="switchAdminSubtab('uploadDoc')" aria-pressed="false" id="adminSubtabBtn-uploadDoc" data-group="media" data-i18n="admin.tabUploadDoc" class="admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap hidden">
            📂 常用文件管理
          </button>
          <button onclick="switchAdminSubtab('themes')" aria-pressed="false" id="adminSubtabBtn-themes" data-group="semester" data-i18n="admin.tabThemes" class="admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap hidden">
            📚 主題活動
          </button>
          <button onclick="switchAdminSubtab('tasks')" aria-pressed="false" id="adminSubtabBtn-tasks" data-group="semester" data-i18n="admin.tabTasks" class="admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap hidden">
            🎯 學期任務
          </button>
          <button onclick="switchAdminSubtab('transition')" aria-pressed="false" id="adminSubtabBtn-transition" data-group="semester" data-i18n="admin.tabTransition" class="admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap hidden">
            🎒 幼小銜接
          </button>
          <button onclick="switchAdminSubtab('translations')" aria-pressed="false" id="adminSubtabBtn-translations" data-group="system" class="admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap hidden">
            <span data-i18n="admin.tabTranslations">🌐 英文對照</span>
            <span id="mapAdminTabBadge" class="hidden ml-1 text-[0.6875rem] font-extrabold text-white bg-rose-500 px-1.5 py-0.5 rounded-full align-middle" title="有新文字尚未加入對照表"></span>
          </button>
          <button onclick="switchAdminSubtab('mobileNav')" aria-pressed="false" id="adminSubtabBtn-mobileNav" data-group="system" class="admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap hidden">
            📱 手機導覽列
          </button>
          <button onclick="switchAdminSubtab('siteTitles')" aria-pressed="false" id="adminSubtabBtn-siteTitles" data-group="system" class="admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap hidden">
            🏷️ 介面標題
          </button>
          <button onclick="switchAdminSubtab('settings')" aria-pressed="false" id="adminSubtabBtn-settings" data-group="system" data-i18n="admin.tabSettings" class="admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap hidden">
            ⚙️ 密碼與設定
          </button>
        </div>

        <!-- 子分頁 1: 行事曆活動管理 -->
        <div id="adminPanel-events" class="admin-panel space-y-4">
          <div id="eventFormCard" class="bg-white p-5 rounded-3xl border-2 border-emerald-200 shadow-sm transition-colors">
            <h3 class="font-black text-slate-800 text-base mb-3 flex items-center justify-between">
              <span>新增／編輯行事曆活動</span>
              <button type="button" onclick="clearEventFormGuarded()" class="tap-min shrink-0 whitespace-nowrap text-xs text-peach-600 font-bold hover:underline">清空表單</button>
            </h3>
            <!-- 模式橫幅：清楚標示現在是「新增」、「編輯既有活動」還是「以舊活動為範本新增」 -->
            <div id="eventFormModeBanner" class="mb-3 px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between gap-2 flex-wrap bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span id="eventFormModeText">➕ 新增活動：儲存後會建立一筆新活動</span>
              <button type="button" id="eventFormCancelEditBtn" onclick="cancelEventEdit()" class="hidden px-2.5 py-1 rounded-lg bg-white/80 hover:bg-white border border-current text-[0.6875rem] font-bold tap-bounce">取消編輯</button>
            </div>
            <form id="eventForm" onsubmit="event.preventDefault(); handleSaveEvent(event)" class="space-y-3">
              <input type="hidden" id="eventForm-id">
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label for="eventForm-date" class="block text-xs font-bold text-slate-600 mb-1">活動日期 *</label>
                  <input type="date" id="eventForm-date" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none">
                </div>
                <div>
                  <label for="eventForm-endDate" class="block text-xs font-bold text-slate-600 mb-1">結束日期 (連假填寫)</label>
                  <input type="date" id="eventForm-endDate" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none">
                </div>
                <div>
                  <label for="eventForm-title" class="block text-xs font-bold text-slate-600 mb-1">活動名稱 *</label>
                  <input type="text" id="eventForm-title" placeholder="如：幸福廚房、牙齒塗氟日" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none">
                </div>
                <div>
                  <div class="flex items-center justify-between mb-1">
                    <label for="eventForm-calendarPrompt" class="block text-xs font-bold text-slate-600">行事曆提示</label>
                    <span class="text-[0.6875rem] text-slate-500 font-normal">（選填，填寫才會顯示於月曆格）</span>
                  </div>
                  <input type="text" id="eventForm-calendarPrompt" placeholder="如：牙齒塗氟（未填則月曆格不顯示）" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none">
                </div>
              </div>
              <div class="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2">
                <input type="checkbox" id="eventForm-stamp" class="w-6 h-6 accent-amber-600 shrink-0 cursor-pointer">
                <label for="eventForm-stamp" class="text-xs text-slate-700 cursor-pointer"><span class="font-bold">發特殊章</span>（家長在活動期間打開網站，可以在圖章冊拿到這個活動的限定圖章）</label>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <div class="flex items-center justify-between mb-1">
                    <span id="eventForm-targetLabel" class="block text-xs font-bold text-slate-600">適用對象 *</span>
                    <span class="text-[0.6875rem] text-slate-500 font-normal">（依點擊勾選順序排序）</span>
                  </div>
                  <div id="eventForm-target" role="group" aria-labelledby="eventForm-targetLabel" class="w-full flex flex-wrap gap-2 pt-1 border border-slate-300 rounded-xl px-3 py-2 bg-white min-h-[38px]"></div>
                  <div id="eventForm-target-preview" class="mt-1.5 text-[0.6875rem] text-slate-500 hidden flex items-center gap-1.5 flex-wrap bg-slate-50 p-2 rounded-xl border border-slate-200">
                    <span class="font-bold text-slate-600 shrink-0">已選順序：</span>
                    <div id="eventForm-target-badges" class="inline-flex items-center gap-1 flex-wrap"></div>
                  </div>
                </div>
                <div>
                  
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label for="eventForm-categoryMajor" class="block text-[0.6875rem] font-bold text-slate-600 mb-1">活動類別 (大項)</label>
                    <select id="eventForm-categoryMajor" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none"></select>
                  </div>
                  <div>
                    <label for="eventForm-categoryMinor" class="block text-[0.6875rem] font-bold text-slate-600 mb-1">活動類別 (細項)</label>
                    <select id="eventForm-categoryMinor" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none"></select>
                  </div>
                </div>
                </div>
                <div>
                  <label for="eventForm-timeLocation" class="block text-xs font-bold text-slate-600 mb-1">時間／地點備註</label>
                  <input type="text" id="eventForm-timeLocation" placeholder="如：08:30、17:00 開始" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none">
                </div>
              </div>
              <div>
                <label for="eventForm-description" class="block text-xs font-bold text-slate-600 mb-1">活動詳細說明 / 攜帶物品注意事項</label>
                <textarea id="eventForm-description" rows="4" placeholder="詳細說明、講師介紹或請家長配合攜帶之健保卡等..." class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none min-h-[5.5rem] leading-relaxed resize-y"></textarea>
              </div>
              <div class="flex justify-end gap-2 pt-1 flex-wrap">
                <button type="button" id="saveEventAsNewBtn" onclick="handleSaveEvent(null, true)" class="hidden px-5 py-2 rounded-xl border-2 border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-50 font-bold text-xs tap-bounce">
                  ➕ 另存為新活動
                </button>
                <button type="submit" id="saveEventBtn" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm tap-bounce">
                  ➕ 新增這筆活動
                </button>
              </div>
            </form>
          </div>

          <!-- 已排定活動列表 -->
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <h3 class="font-black text-slate-800 text-base">既有排定活動一覽</h3>
            <div class="flex flex-wrap items-center gap-2">
              <input id="adminEventsSearch" type="search" oninput="adminListOnQuery('events', this.value)" placeholder="搜尋活動名稱、說明、時間地點…" class="flex-1 min-w-[10rem] px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none" aria-label="搜尋活動">
              <select id="adminEventsCat" onchange="adminListOnFilter('events', 'cat', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="類別"></select>
              <select id="adminEventsTarget" onchange="adminListOnFilter('events', 'target', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="對象"></select>
              <select id="adminEventsSort" onchange="adminListOnFilter('events', 'sort', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="排序">
                <option value="new">最新建立</option>
                <option value="dateDesc">日期由新到舊</option>
                <option value="dateAsc">日期由舊到新</option>
              </select>
              <button type="button" id="adminEventsClear" onclick="adminListClear('events')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 tap-bounce cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" disabled>清除篩選</button>
            </div>
            <div id="adminEventsTableContainer" class="overflow-x-auto">
              <!-- JS 動態插入 -->
            </div>
            <div id="adminEventsPager"></div>
          </div>
        </div>

        <!-- 子分頁 2: 每日菜單管理 -->
        <div id="adminPanel-menu" class="admin-panel space-y-4 hidden">
          <div id="menuFormCard" class="bg-white p-5 rounded-3xl border-2 border-emerald-200 shadow-sm">
            <h3 class="font-black text-slate-800 text-base mb-3 flex items-center justify-between">
              <span>新增／編輯每日菜單</span>
              <button type="button" onclick="loadMenuForSelectedDate(true)" class="tap-min shrink-0 whitespace-nowrap text-xs text-amber-700 font-bold hover:underline">載入該日菜單</button>
            </h3>
            <!-- 模式橫幅：菜單以「日期」為識別——這天沒有菜單＝新增、已有菜單＝編輯（儲存會覆蓋）、複製＝以某天的菜單為範本存到另一天 -->
            <div id="menuFormModeBanner" class="mb-3 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span id="menuFormModeText">➕ 新增菜單：請先選擇日期</span>
            </div>
            <form id="menuForm" onsubmit="event.preventDefault(); handleSaveMenu(event)" class="space-y-3">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label for="menuForm-date" class="block text-xs font-bold text-slate-600 mb-1">菜單日期 *</label>
                  <input type="date" id="menuForm-date" required onchange="loadMenuForSelectedDate()" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-amber-500 focus:outline-none">
                </div>
                <div>
                  <label for="menuForm-morningSnack" class="block text-xs font-bold text-slate-600 mb-1">早點</label>
                  <input type="text" id="menuForm-morningSnack" placeholder="如：紅藜雙色饅頭、米漿" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-amber-500 focus:outline-none">
                </div>
                <div>
                  <label for="menuForm-fruit" class="block text-xs font-bold text-slate-600 mb-1">當季水果</label>
                  <input type="text" id="menuForm-fruit" placeholder="如：當季水果（香蕉/芭樂）" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-amber-500 focus:outline-none">
                </div>
              </div>

              <!-- 午餐五菜一湯 -->
              <div class="bg-amber-50/50 p-3 rounded-2xl border border-amber-200 space-y-2">
                <div class="text-xs font-bold text-amber-800">午餐內容配置（主食、主菜、兩道副菜、湯品）</div>
                <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  <div>
                    <label for="menuForm-lunchStaple" class="block text-xs text-slate-500 mb-0.5">主食</label>
                    <input type="text" id="menuForm-lunchStaple" placeholder="糙白米飯" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium">
                  </div>
                  <div>
                    <label for="menuForm-lunchMain" class="block text-xs text-slate-500 mb-0.5">主菜</label>
                    <input type="text" id="menuForm-lunchMain" placeholder="青椒炒雞柳" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium">
                  </div>
                  <div>
                    <label for="menuForm-lunchSide1" class="block text-xs text-slate-500 mb-0.5">副菜一</label>
                    <input type="text" id="menuForm-lunchSide1" placeholder="木須炒蛋" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium">
                  </div>
                  <div>
                    <label for="menuForm-lunchSide2" class="block text-xs text-slate-500 mb-0.5">副菜二</label>
                    <input type="text" id="menuForm-lunchSide2" placeholder="有機蔬菜" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium">
                  </div>
                  <div>
                    <label for="menuForm-lunchSoup" class="block text-xs text-slate-500 mb-0.5">湯品</label>
                    <input type="text" id="menuForm-lunchSoup" placeholder="玉米濃湯" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium">
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label for="menuForm-afternoonSnack" class="block text-xs font-bold text-slate-600 mb-1">午點（下午點心）</label>
                  <input type="text" id="menuForm-afternoonSnack" placeholder="如：滑蛋雞肉粥、綠豆薏仁湯" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-amber-500 focus:outline-none">
                </div>
                <div>
                  <label for="menuForm-note" class="block text-xs font-bold text-slate-600 mb-1">備註說明</label>
                  <input type="text" id="menuForm-note" placeholder="如：今日十月慶生會點心" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-amber-500 focus:outline-none">
                </div>
              </div>

              <div class="flex justify-end gap-2 pt-1">
                <button type="button" onclick="handleDeleteMenu()" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 font-bold text-xs tap-bounce">
                  刪除此日菜單
                </button>
                <button type="button" id="menuCopyBtn" onclick="copyMenuToAnotherDate()" class="hidden px-4 py-2 rounded-xl border-2 border-sky-400 text-sky-700 bg-white hover:bg-sky-50 font-bold text-xs tap-bounce" title="帶入目前表單的內容，改存到另一個日期（這一天的菜單不會改變）">
                  📄 複製到其他日期
                </button>
                <button type="submit" id="saveMenuBtn" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm tap-bounce">
                  ➕ 新增這天菜單
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- 子分頁 3: 相簿批次上傳與管理 (Google Drive Albums) -->
        <div id="adminPanel-uploadPhoto" class="admin-panel space-y-5 hidden">
          <!-- 上傳新相簿卡片 -->
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div>
              <h3 class="font-black text-slate-800 text-base">建立並上傳活動相簿至 Google Drive</h3>
              <p class="text-xs text-slate-500 mt-0.5">
                依照設定，系統會自動在 Albums 根目錄建立「<span class="text-teal-600 font-bold">活動主題</span>」的子資料夾，並存放照片與登記至試算表。
              </p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="albumUpload-category" class="block text-xs font-bold text-slate-600 mb-1">活動類別 *</label>
                <select id="albumUpload-category" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold focus:border-teal-500 focus:outline-none">
                  <!-- JS 動態載入 AlbumCategories -->
                </select>
              </div>
              <div>
                <label for="albumUpload-title" class="block text-xs font-bold text-slate-600 mb-1">活動主題名稱 *</label>
                <input type="text" id="albumUpload-title" placeholder="如：牙齒塗氟日口腔檢查、幸福廚房手作生活、親師座談" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-teal-500 focus:outline-none" oninput="updateAlbumPreviewName()">
              </div>
            </div>

            <!-- 自動預覽資料夾名稱 -->
            <div class="bg-teal-50 p-3 rounded-2xl border border-teal-200 text-xs text-teal-800 flex items-center justify-between">
              <span>預計建立資料夾名稱：</span>
              <strong id="albumUpload-previewName" class="font-mono text-sm text-teal-900">活動主題</strong>
            </div>

            <!-- 檔案選取區塊 -->
            <div class="border-2 border-dashed border-teal-200 rounded-2xl p-6 text-center hover:bg-teal-50/50 transition-colors cursor-pointer" role="button" tabindex="0" aria-label="選取照片，可一次選多張" onkeydown="fileZoneKey(event, 'albumFileInput')" onclick="document.getElementById('albumFileInput').click()">
              <input type="file" id="albumFileInput" multiple accept="image/*" class="hidden" onchange="handleAlbumFilesSelected(event)">
              <div class="text-3xl mb-1">📸</div>
              <div class="text-xs font-bold text-slate-700">點此選取照片（支援多張選取）</div>
              <div class="text-xs text-slate-500 mt-1">支援 JPG, PNG, WEBP，手機可直接拍照或選取多張圖檔</div>
            </div>

            <!-- 待上傳縮圖預覽 -->
            <div id="albumUploadPreviewArea" class="hidden space-y-2">
              <div class="flex items-center justify-between text-xs font-bold text-slate-600">
                <span id="albumSelectedCountText">已選擇 0 張相片</span>
                <button onclick="clearSelectedPhotos()" class="text-rose-500 hover:underline">清除重選</button>
              </div>
              <div id="albumThumbnails" class="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-48 overflow-y-auto p-1 bg-slate-50 rounded-xl content-start" style="grid-auto-rows: max-content;"></div>
            </div>

            <!-- 即時上傳進度與預估時間卡片 -->
            <div id="albumUploadProgressCard" class="hidden bg-gradient-to-br from-teal-50 via-emerald-50/60 to-cyan-50 border-2 border-teal-300 rounded-3xl p-5 shadow-sm space-y-4 transition-all">
              <!-- 頂部狀態列 -->
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <span id="albumUploadSpinIcon" class="text-2xl animate-spin">⏳</span>
                  <div>
                    <h4 id="albumUploadStatusTitle" class="text-sm font-black text-teal-950">正在準備相簿上傳...</h4>
                    <p id="albumUploadStatusSub" class="text-xs text-teal-700/80 font-medium mt-0.5">系統將分批安全上傳，請保持網頁開啟</p>
                  </div>
                </div>
                <div class="text-right shrink-0">
                  <span id="albumUploadPercentText" class="text-2xl font-black text-teal-700">0%</span>
                  <div id="albumUploadCountBadge" class="text-[0.6875rem] font-bold text-teal-600">0 / 0 張</div>
                </div>
              </div>

              <!-- 動畫進度條 -->
              <div class="w-full bg-teal-200/50 rounded-full h-3.5 overflow-hidden p-0.5 shadow-inner">
                <div id="albumUploadProgressBar" class="bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-400 h-full rounded-full transition-all duration-300 shadow-xs" style="width: 0%"></div>
              </div>

              <!-- 資訊三格統計數據 (已完成 / 已耗時 / 預估剩餘) -->
              <div class="grid grid-cols-3 gap-2 pt-1 text-center">
                <div class="bg-white/80 backdrop-blur rounded-2xl p-2.5 border border-teal-100/80 shadow-2xs">
                  <div class="text-[0.6875rem] text-slate-500 font-bold">已完成相片</div>
                  <div id="albumUploadProcessedText" class="text-xs sm:text-sm font-black text-slate-800 mt-0.5">0 張</div>
                </div>
                <div class="bg-white/80 backdrop-blur rounded-2xl p-2.5 border border-teal-100/80 shadow-2xs">
                  <div class="text-[0.6875rem] text-slate-500 font-bold">已耗時</div>
                  <div id="albumUploadElapsedText" class="text-xs sm:text-sm font-black text-slate-800 mt-0.5">0 秒</div>
                </div>
                <div class="bg-white/80 backdrop-blur rounded-2xl p-2.5 border border-teal-100/80 shadow-2xs">
                  <div class="text-[0.6875rem] text-slate-500 font-bold">預估剩餘時間</div>
                  <div id="albumUploadEtaText" class="text-xs sm:text-sm font-black text-teal-600 mt-0.5">計算中...</div>
                </div>
              </div>

              <!-- 即時動態日誌 -->
              <div class="flex items-center justify-between text-[0.6875rem] text-slate-500 px-1 border-t border-teal-100/60 pt-2.5">
                <div class="flex items-center gap-1.5 truncate">
                  <span class="inline-block w-2 h-2 rounded-full bg-teal-500 animate-ping"></span>
                  <span id="albumUploadDetailLog" class="truncate font-medium">準備中...</span>
                </div>
                <span class="text-teal-700/80 font-bold shrink-0 ml-2">Google Drive 同步中</span>
              </div>

              <!-- 錯誤處理與重試卡片 (預設隱藏) -->
              <div id="albumUploadErrorBox" class="hidden bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3.5 rounded-2xl space-y-2">
                <div class="flex items-center gap-2 font-bold">
                  <span>⚠️</span> <span id="albumUploadErrorMsg">上傳過程中遇到暫時性問題</span>
                </div>
                <p class="text-[0.6875rem] text-rose-600">已上傳的相片已妥善儲存於 Google Drive 與試算表，點擊「繼續上傳」將接續處理剩餘相片。</p>
                <div class="flex items-center gap-2 pt-1">
                  <button type="button" onclick="resumeOrRetryAlbumUpload()" class="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs shadow-xs tap-bounce">
                    🔄 繼續上傳剩餘相片
                  </button>
                  <button type="button" onclick="cancelAlbumUpload()" class="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-bold text-xs tap-bounce">
                    關閉面板
                  </button>
                </div>
              </div>

              <!-- 上傳成功完成區塊 (完成時顯示) -->
              <div id="albumUploadSuccessBox" class="hidden bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs p-3.5 rounded-2xl space-y-2">
                <div class="flex items-center gap-2 font-bold text-sm text-emerald-800">
                  <span>🎉</span> <span id="albumUploadSuccessMsg">相簿建立與相片上傳全部完成！</span>
                </div>
                <div class="flex flex-wrap items-center gap-2 pt-1">
                  <a id="albumUploadDriveFolderLink" href="#" target="_blank" class="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs shadow-xs tap-bounce flex items-center gap-1">
                    📂 開啟此相簿之 Google Drive 資料夾
                  </a>
                  <button type="button" onclick="resetUploadCard()" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs tap-bounce">
                    關閉並準備下次上傳
                  </button>
                </div>
              </div>
            </div>

            <div class="flex justify-end pt-2">
              <button onclick="startUploadAlbumPhotos()" id="albumUploadBtn" class="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-sm tap-bounce disabled:opacity-50">
                開始上傳相簿至 Google Drive
              </button>
            </div>
          </div>

          <!-- 既有活動相簿管理一覽 -->
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <h3 class="font-black text-slate-800 text-base">既有活動相簿管理一覽</h3>
                <p class="text-xs text-slate-500 mt-0.5">可在此直接編輯相簿之活動類別與主題名稱，或刪除相簿。</p>
              </div>
              <div class="flex items-center gap-2">
                <span id="albumRecountStatus" class="hidden text-[0.6875rem] font-bold text-teal-700"></span>
                <span id="adminAlbumsCountBadge" class="px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-bold border border-teal-200">共 0 本相簿</span>
                <button type="button" onclick="refreshAlbums()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold tap-bounce">
                  🔄 重新整理相簿
                </button>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <input id="adminAlbumsSearch" type="search" oninput="adminListOnQuery('albums', this.value)" placeholder="搜尋相簿主題、資料夾名稱…" class="flex-1 min-w-[10rem] px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-teal-500 focus:outline-none" aria-label="搜尋相簿">
              <select id="adminAlbumsCat" onchange="adminListOnFilter('albums', 'cat', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="活動類別"></select>
              <button type="button" id="adminAlbumsClear" onclick="adminListClear('albums')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 tap-bounce cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" disabled>清除篩選</button>
            </div>
            <div class="overflow-x-auto">
              <table class="admin-cards w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <th scope="col" class="py-2.5 px-3 rounded-l-xl">封面</th>
                    <th scope="col" class="py-2.5 px-3">活動類別</th>
                    <th scope="col" class="py-2.5 px-3">活動主題</th>
                    <th scope="col" class="py-2.5 px-3 text-center">照片數</th>
                    <th scope="col" class="py-2.5 px-3 text-right rounded-r-xl">管理操作</th>
                  </tr>
                </thead>
                <tbody id="adminAlbumsTableBody" class="divide-y divide-slate-100 font-medium text-slate-700">
                  <!-- 動態渲染相簿資料列 -->
                </tbody>
              </table>
            </div>
            <div id="adminAlbumsPager"></div>
          </div>
        </div>

        <!-- 子分頁: 唱跳音符管理 (Google Drive Songs) -->
        <div id="adminPanel-songs" class="admin-panel space-y-5 hidden">
          <div id="songFormCard" class="bg-white p-5 rounded-3xl border-2 border-emerald-200 shadow-sm space-y-4">
            <div id="songFormModeBanner" class="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span id="songFormModeText">➕ 新增歌曲：儲存後會建立一首新的歌曲</span>
            </div>
            <div>
              <h3 id="songFormTitle" class="font-black text-slate-800 text-base">新增歌曲</h3>
              <p class="text-xs text-slate-500 mt-0.5">
                音樂檔會存入 Google Drive「唱跳音符」資料夾（
                <a href="https://drive.google.com/drive/folders/1vurxReuOW0laMDw1xSSOqeM5zT0TCmBQ" target="_blank" rel="noopener noreferrer" class="tap-min inline-flex items-center text-fuchsia-700 font-bold hover:underline">開啟資料夾</a>
                ）。類別請直接在 Google 試算表的 <b>SongCategories</b> 工作表新增，重新整理後即會出現在下方選單。
              </p>
            </div>

            <form id="songForm" onsubmit="handleSaveSong(event)" class="space-y-3">
              <div>
                <label for="songForm-youtube" class="block text-xs font-bold text-slate-600 mb-1">YouTube 連結 *</label>
                <input type="url" id="songForm-youtube" placeholder="https://www.youtube.com/watch?v=... 或 https://youtu.be/..." oninput="onSongYoutubeInput()" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-fuchsia-500 focus:outline-none">
                <div id="songForm-youtubeMsg" class="text-[0.6875rem] mt-1"></div>
                <div id="songForm-thumbPreview" class="hidden mt-2">
                  <img id="songForm-thumbImg" src="" alt="縮圖預覽" class="w-40 aspect-video object-cover rounded-xl border border-slate-200 shadow-2xs">
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label for="songForm-category" class="block text-xs font-bold text-slate-600 mb-1">類別 *</label>
                  <select id="songForm-category" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-fuchsia-500 focus:outline-none"></select>
                </div>
                <div>
                  <label for="songForm-title" class="block text-xs font-bold text-slate-600 mb-1">歌名 *</label>
                  <input type="text" id="songForm-title" placeholder="如：小星星" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-fuchsia-500 focus:outline-none">
                </div>
                <div>
                  <label for="songForm-duration" class="block text-xs font-bold text-slate-600 mb-1">歌曲長度 (分:秒)</label>
                  <input type="text" id="songForm-duration" placeholder="例如 02:43（選檔或輸入 YouTube 自動帶入）" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-fuchsia-500 focus:outline-none">
                </div>
              </div>

              <div>
                <label for="songForm-fileInput" class="block text-xs font-bold text-slate-600 mb-1">音樂檔（選填，供前台下載）</label>
                <div class="border-2 border-dashed border-fuchsia-200 rounded-2xl p-4 text-center hover:bg-fuchsia-50/50 transition-colors cursor-pointer" role="button" tabindex="0" aria-label="選取音樂檔，上限 25 MB" onkeydown="fileZoneKey(event, 'songForm-fileInput')" onclick="document.getElementById('songForm-fileInput').click()">
                  <input type="file" id="songForm-fileInput" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.flac" class="hidden" onchange="handleSongFileChosen(event)">
                  <div class="text-2xl mb-0.5">🎧</div>
                  <div class="text-xs font-bold text-slate-700">點此選取音樂檔（MP3、M4A、WAV…，上限 25 MB）</div>
                </div>
                <div id="songForm-fileStatus" class="text-xs text-slate-500 mt-2">尚未上傳音樂檔（選填，上傳後前台才會出現下載圖示）</div>
                <label class="mt-3 flex items-start gap-2 cursor-pointer select-none bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <input type="checkbox" id="songForm-noDownload" class="mt-0.5 accent-fuchsia-600 w-4 h-4 shrink-0">
                  <span class="text-xs text-slate-700 leading-relaxed"><b>🔒 不開放下載</b>：勾選後，前台不顯示下載圖示、公開資料也不含下載網址，音樂檔會移到只有您能開的私人資料夾，只能用 YouTube 播放。取消勾選會恢復開放。</span>
                </label>
              </div>

              <!-- 上傳 / 儲存進度 -->
              <div id="songUploadProgressBox" class="hidden bg-fuchsia-50/60 border border-fuchsia-200 rounded-2xl p-3 space-y-2" aria-live="polite">
                <div class="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span id="songUploadStatus">準備中…</span>
                  <span id="songUploadPercent" class="text-fuchsia-700">0%</span>
                </div>
                <div class="h-2.5 rounded-full bg-white border border-fuchsia-100 overflow-hidden">
                  <div id="songUploadBar" class="h-full rounded-full bg-fuchsia-500 transition-all duration-300" style="width:0%"></div>
                </div>
                <div id="songUploadEta" class="text-[0.6875rem] text-slate-500"></div>
              </div>

              <div class="flex justify-end gap-2 pt-1">
                <button type="button" id="songFormCancelBtn" onclick="clearSongFormGuarded()" class="hidden px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs tap-bounce">取消編輯</button>
                <button type="button" onclick="clearSongFormGuarded()" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs tap-bounce">清空表單</button>
                <button type="submit" id="songFormSaveBtn" class="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm tap-bounce disabled:opacity-50">➕ 新增這首歌曲</button>
              </div>
            </form>
          </div>

          <!-- 既有歌曲一覽 -->
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <h3 class="font-black text-slate-800 text-base">既有歌曲清單</h3>
                <p class="text-xs text-slate-500 mt-0.5">可編輯歌曲資訊或更換音樂檔；刪除只會移除清單項目，不會刪除 Google Drive 內的檔案。</p>
              </div>
              <div class="flex items-center gap-2">
                <span id="adminSongsCountBadge" class="px-2.5 py-1 rounded-full bg-fuchsia-50 text-fuchsia-800 text-xs font-bold border border-fuchsia-200">共 0 首歌曲</span>
                <button type="button" onclick="refreshSongs()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold tap-bounce">🔄 重新整理</button>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <input id="adminSongsSearch" type="search" oninput="adminListOnQuery('songs', this.value)" placeholder="搜尋歌名、音樂檔名…" class="flex-1 min-w-[10rem] px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-fuchsia-500 focus:outline-none" aria-label="搜尋歌曲">
              <select id="adminSongsCat" onchange="adminListOnFilter('songs', 'cat', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="類別"></select>
              <button type="button" id="adminSongsClear" onclick="adminListClear('songs')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 tap-bounce cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" disabled>清除篩選</button>
            </div>
            <!-- 批次設定：勾選歌曲後，一次設為「不開放下載」或「開放」 -->
            <div id="songBatchBar" class="flex flex-wrap items-center gap-2 bg-fuchsia-50/60 border border-fuchsia-100 rounded-2xl px-3 py-2">
              <button type="button" id="songBatchSelAllBtn" onclick="songBatchSelectFiltered()" class="px-3 py-1.5 rounded-xl bg-white border border-fuchsia-200 hover:bg-fuchsia-50 text-xs font-bold text-fuchsia-800 tap-bounce cursor-pointer">☑ 全選目前篩選結果</button>
              <span id="songBatchCount" class="text-xs font-bold text-slate-600">尚未選取歌曲</span>
              <span class="flex-1"></span>
              <button type="button" id="songBatchBlockBtn" onclick="songBatchApply(true)" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 tap-bounce cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" disabled>🔒 設為不開放下載</button>
              <button type="button" id="songBatchOpenBtn" onclick="songBatchApply(false)" class="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold text-emerald-700 tap-bounce cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" disabled>🔓 設為開放下載</button>
              <button type="button" id="songBatchClearBtn" onclick="songBatchClear()" class="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 tap-bounce cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" disabled>取消選取</button>
            </div>
            <div id="songBatchProgress" class="hidden rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-1.5" aria-live="polite">
              <div class="flex items-center justify-between gap-2 text-xs font-bold text-slate-700">
                <span id="songBatchProgressText"></span>
                <button type="button" id="songBatchStopBtn" onclick="songBatchStop()" class="px-2 py-0.5 rounded-lg bg-white border border-slate-300 text-[0.6875rem] text-slate-600 cursor-pointer">停止</button>
              </div>
              <div class="h-1.5 rounded-full bg-slate-200 overflow-hidden"><div id="songBatchProgressBar" class="h-full bg-fuchsia-500 transition-all duration-200" style="width:0%"></div></div>
            </div>
            <div id="songBatchResult" class="hidden rounded-2xl border p-3 text-xs space-y-1"></div>
            <div class="overflow-x-auto">
              <table class="admin-cards w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <th scope="col" class="admin-cards-keep py-2.5 px-3 rounded-l-xl w-8"><input type="checkbox" id="songBatchPageAll" onchange="songBatchTogglePage(this.checked)" class="accent-fuchsia-600 w-6 h-6" title="選取／取消這一頁的歌曲" aria-label="選取這一頁的歌曲"><span class="md:hidden">選取這一頁</span></th>
                    <th scope="col" class="py-2.5 px-3">縮圖</th>
                    <th scope="col" class="py-2.5 px-3">類別</th>
                    <th scope="col" class="py-2.5 px-3">歌名</th>
                    <th scope="col" class="py-2.5 px-3">音樂檔</th>
                    <th scope="col" class="py-2.5 px-3 text-right rounded-r-xl">管理操作</th>
                  </tr>
                </thead>
                <tbody id="adminSongsTableBody" class="divide-y divide-slate-100 font-medium text-slate-700">
                  <!-- 動態渲染 -->
                </tbody>
              </table>
            </div>
            <div id="adminSongsPager"></div>
          </div>
        </div>

        <!-- 子分頁 4: 常用文件管理（新增／編輯／複製／刪除都在這裡；前台只有下載） -->
        <div id="adminPanel-uploadDoc" class="admin-panel space-y-4 hidden">
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xl">📂</span>
                <h3 class="font-black text-slate-800 text-base">常用文件管理</h3>
              </div>
              <p class="text-xs text-slate-500 mt-0.5">新增、編輯、複製、刪除常用文件；檔案會存入 Google Drive 的 Docs 資料夾，前台只提供下載。</p>
            </div>
            <div class="flex items-center gap-2 w-full sm:w-auto justify-end">
              <a id="btnBrowseCloudDocs" href="https://drive.google.com/drive/folders/1Ie8medB2JPYdUA9LOryVnPAdko1t5rjR" target="_blank" rel="noopener noreferrer" class="text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-2 rounded-xl transition-all flex items-center gap-1 tap-bounce">
                📂 開啟 Docs 雲端資料夾
              </a>
              <button type="button" onclick="openDocEditModal()" class="px-4 py-2 rounded-xl bg-peach-600 hover:bg-peach-700 text-white font-bold text-xs shadow-xs tap-bounce flex items-center gap-1">
                <span>➕</span> 新增常用文件
              </button>
            </div>
          </div>

          <!-- 新增／編輯／複製表單（平常收起；按「新增」或列表的編輯、複製才展開） -->
          <div id="docEditModal" class="hidden">
            <div id="docModalBox" class="bg-white rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 border-2 border-emerald-200">
              <div class="flex items-center gap-2">
                <span class="text-xl">📄</span>
                <h3 id="docModalTitle" class="font-black text-slate-800 text-base sm:text-lg">新增常用文件</h3>
              </div>

              <div id="docFormModeBanner" class="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <span id="docFormModeText">➕ 新增文件：儲存後會建立一筆新的常用文件</span>
              </div>

              <form id="docEditForm" onsubmit="event.preventDefault(); handleSaveDocModal(event)" class="space-y-3.5">
                <input type="hidden" id="docModal-id">

                <div>
                  <label for="docModal-fileName" class="block text-xs font-bold text-slate-700 mb-1">文件名稱 *</label>
                  <input type="text" id="docModal-fileName" required placeholder="如：幼兒用藥委託單" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none">
                </div>

                <div>
                  <label for="docModal-category" class="block text-xs font-bold text-slate-700 mb-1">文件分類 *</label>
                  <select id="docModal-category" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none">
                    <option value="保健用藥">保健用藥</option>
                    <option value="學期行事曆">學期行事曆</option>
                    <option value="餐飲菜單">餐飲菜單</option>
                    <option value="親師手冊">親師手冊</option>
                    <option value="一般文件">一般文件</option>
                    <option value="其他常用">其他常用</option>
                  </select>
                </div>

                <div>
                  <label for="docModal-description" class="block text-xs font-bold text-slate-700 mb-1">說明描述</label>
                  <textarea id="docModal-description" rows="2" placeholder="說明幼兒使用情況或列印注意事項..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></textarea>
                </div>

                <label class="flex items-start gap-2.5 p-3 rounded-xl border border-amber-200 bg-amber-50/60 cursor-pointer">
                  <input type="checkbox" id="docModal-pinned" class="mt-0.5 w-4 h-4 shrink-0 accent-amber-500">
                  <span class="text-xs">
                    <span class="font-bold text-amber-800">📌 釘選置頂</span>
                    <span class="block text-slate-600 mt-0.5">勾選後，這份文件固定排在列表最上方，不受更新時間影響（多份釘選時，依更新日期新到舊排列）。</span>
                  </span>
                </label>

                <div id="docModal-filesBox" role="group" aria-labelledby="docModal-filesLabel">
                  <div class="flex items-center justify-between mb-1">
                    <span id="docModal-filesLabel" class="block text-xs font-bold text-slate-700">檔案（一份文件最多 10 個，每個最大 25 MB）</span>
                    <span id="docModal-fileCount" class="text-[0.6875rem] font-bold text-slate-500">0 / 10</span>
                  </div>
                  <div id="docModal-fileList" class="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-2"></div>

                  <div class="mt-2 border border-dashed border-indigo-200 rounded-2xl p-3 bg-indigo-50/40 text-center">
                    <input type="file" id="docModal-fileInput" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.jpg,.jpeg,.png,.zip,.rar,.7z" class="hidden" onchange="handleDocModalFileChosen(event)">
                    <div class="flex flex-wrap items-center justify-center gap-2">
                      <button type="button" id="docModal-addFilesBtn" onclick="document.getElementById('docModal-fileInput').click()" class="text-xs font-bold text-indigo-700 bg-white border border-indigo-200 px-3.5 py-1.5 rounded-xl shadow-2xs hover:bg-indigo-50 tap-bounce inline-flex items-center gap-1.5">
                        <span>📁</span> 選取檔案上傳（可一次選多個）
                      </button>
                      <button type="button" id="docModal-addLinkBtn" onclick="toggleDocLinkForm()" class="text-xs font-bold text-sky-700 bg-white border border-sky-200 px-3.5 py-1.5 rounded-xl shadow-2xs hover:bg-sky-50 tap-bounce inline-flex items-center gap-1.5">
                        <span>🔗</span> 加入雲端連結
                      </button>
                    </div>
                    <div class="text-[0.6875rem] text-slate-500 mt-1.5">可傳 PDF、Word、Excel、PowerPoint、文字、圖片、ZIP／RAR／7Z；每個檔案的圖示依副檔名自動判斷。選好的檔案要按下方「儲存」才會上傳。</div>
                  </div>

                  <div id="docModal-linkForm" class="hidden mt-2 rounded-2xl border border-sky-200 bg-sky-50/50 p-3 space-y-2">
                    <div class="text-xs font-bold text-sky-800">加入雲端連結（沒有上傳檔案、只貼 Google Drive 等連結時用）</div>
                    <input type="text" id="docModal-linkName" placeholder="檔案名稱，如：注音學習卡.zip（可不填）" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-sky-500 focus:outline-none">
                    <input type="text" id="docModal-linkUrl" placeholder="https://drive.google.com/..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-sky-500 focus:outline-none">
                    <div>
                      <label for="docModal-linkType" class="block text-[0.6875rem] font-bold text-slate-600 mb-1">檔案類型（決定圖示）</label>
                      <select id="docModal-linkType" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-sky-500 focus:outline-none">
                        <option value="">自動判斷</option>
                        <option value="pdf">PDF</option>
                        <option value="doc">DOC</option>
                        <option value="docx">DOCX</option>
                        <option value="xls">XLS</option>
                        <option value="xlsx">XLSX</option>
                        <option value="ppt">PPT</option>
                        <option value="pptx">PPTX</option>
                        <option value="csv">CSV</option>
                        <option value="txt">TXT</option>
                        <option value="jpg">JPG</option>
                        <option value="jpeg">JPEG</option>
                        <option value="png">PNG</option>
                        <option value="zip">ZIP 壓縮檔</option>
                        <option value="rar">RAR 壓縮檔</option>
                        <option value="7z">7Z 壓縮檔</option>
                      </select>
                      <div class="text-[0.6875rem] text-slate-500 mt-1">「自動判斷」＝依上面名稱結尾的副檔名；連結看不出類型，名稱又沒寫副檔名時，請在這裡選，否則會顯示 PDF 圖示。</div>
                    </div>
                    <div class="flex items-center justify-end gap-2">
                      <button type="button" onclick="toggleDocLinkForm(false)" class="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-bold tap-bounce">取消</button>
                      <button type="button" onclick="handleDocLinkAdd()" class="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold tap-bounce">加入清單</button>
                    </div>
                  </div>
                </div>

                <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button type="button" onclick="closeDocEditModal()" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold tap-bounce">
                    取消
                  </button>
                  <button type="button" id="docModalSaveAsNewBtn" onclick="handleSaveDocModal(null, true)" class="hidden px-4 py-2 rounded-xl border-2 border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-50 text-xs font-bold tap-bounce">
                    ➕ 另存為新文件
                  </button>
                  <button type="submit" id="docModalSaveBtn" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm tap-bounce flex items-center gap-1.5">
                    <span>➕</span> 新增這筆文件
                  </button>
                </div>
              </form>
            </div>
          </div>

          <!-- 文件列表 -->
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-black text-slate-800 flex items-center gap-1.5">
                <span>📋</span> 現有常用文件列表
              </h4>
              <span id="docAdminCountBadge" class="text-xs text-slate-500 font-bold">共 0 份文件</span>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <input id="adminDocsSearch" type="search" oninput="adminListOnQuery('docs', this.value)" placeholder="搜尋文件名稱、說明…" class="flex-1 min-w-[10rem] px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none" aria-label="搜尋常用文件">
              <select id="adminDocsCat" onchange="adminListOnFilter('docs', 'cat', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="類別"></select>
              <button type="button" id="adminDocsClear" onclick="adminListClear('docs')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 tap-bounce cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" disabled>清除篩選</button>
            </div>
            <div id="docAdminListContainer" class="space-y-2">
              <!-- 動態渲染 -->
            </div>
            <div id="adminDocsPager"></div>
          </div>
        </div>

        <!-- 子分頁：學期任務管理（班級小任務、家長配合事項；每學期開始時更新一次） -->
        <div id="adminPanel-tasks" class="admin-panel space-y-4 hidden">
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xl">🎯</span>
                <h3 class="font-black text-slate-800 text-base">學期任務管理</h3>
              </div>
              <p class="text-xs text-slate-500 mt-0.5">每學期開始時整理一次：「班級小任務」與「家長配合事項」，前台用圖示卡片呈現；新學期可先整批複製上學期，再逐筆修改。</p>
            </div>
            <button type="button" onclick="openTaskForm()" class="px-4 py-2 rounded-xl bg-peach-600 hover:bg-peach-700 text-white font-bold text-xs shadow-xs tap-bounce flex items-center gap-1 shrink-0">
              <span>➕</span> 新增學期任務
            </button>
          </div>

          <div id="taskFormWrap" class="hidden">
            <div id="taskFormBox" class="bg-white rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 border-2 border-emerald-200">
              <div class="flex items-center gap-2">
                <span class="text-xl">🎯</span>
                <h3 id="taskFormTitle" class="font-black text-slate-800 text-base sm:text-lg">新增學期任務</h3>
              </div>
              <div id="taskFormModeBanner" class="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <span id="taskFormModeText">➕ 新增學期任務：儲存後會建立一筆新的任務</span>
              </div>
              <form id="taskForm" onsubmit="event.preventDefault(); handleSaveTask(event)" class="space-y-3.5">
                <input type="hidden" id="taskForm-id">
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label for="taskForm-semester" class="block text-xs font-bold text-slate-700 mb-1">學期 *</label>
                    <select id="taskForm-semester" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></select>
                  </div>
                  <div>
                    <label for="taskForm-group" class="block text-xs font-bold text-slate-700 mb-1">類別 *</label>
                    <select id="taskForm-group" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none">
                      <option value="班級小任務">班級小任務</option>
                      <option value="家長配合事項">家長配合事項</option>
                    </select>
                  </div>
                  <div>
                    <label for="taskForm-order" class="block text-xs font-bold text-slate-700 mb-1">順序</label>
                    <input type="number" id="taskForm-order" min="1" max="999" step="1" placeholder="留白＝接在最後" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none">
                  </div>
                </div>
                <div>
                  <label for="taskForm-icon" class="block text-xs font-bold text-slate-700 mb-1">圖示（一個表情符號，留白會用 ⭐）</label>
                  <div class="flex items-center gap-2">
                    <input type="text" id="taskForm-icon" maxlength="8" placeholder="📖" class="w-20 px-3 py-2 rounded-xl border border-slate-300 text-xl text-center focus:border-indigo-500 focus:outline-none" aria-label="圖示">
                    <div id="taskEmojiPicks" class="flex flex-wrap gap-1"></div>
                  </div>
                </div>
                <div>
                  <label for="taskForm-title" class="block text-xs font-bold text-slate-700 mb-1">標題 *</label>
                  <input type="text" id="taskForm-title" required maxlength="100" placeholder="如：每天共讀一本繪本" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none">
                </div>
                <div>
                  <label for="taskForm-description" class="block text-xs font-bold text-slate-700 mb-1">說明（選填，一兩句話）</label>
                  <textarea id="taskForm-description" rows="2" maxlength="500" placeholder="如：請孩子看圖敘述故事及說出故事情節中的感受。" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></textarea>
                </div>
                <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button type="button" onclick="closeTaskForm()" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold tap-bounce">取消</button>
                  <button type="button" id="taskFormSaveAsNewBtn" onclick="handleSaveTask(null, true)" class="hidden px-4 py-2 rounded-xl border-2 border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-50 text-xs font-bold tap-bounce">➕ 另存為新任務</button>
                  <button type="submit" id="taskFormSaveBtn" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm tap-bounce flex items-center gap-1.5">
                    <span>➕</span> <span id="taskFormSaveLabel">新增這筆任務</span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <h4 class="text-sm font-black text-slate-800 flex items-center gap-1.5"><span>📋</span> 新學期：整批複製上學期</h4>
              <p class="text-xs text-slate-500">把某個學期的所有任務複製到另一個學期，之後再逐筆修改。目標學期必須還沒有任何任務（避免重複）。學期清單在試算表 ThemeSemesters 工作表。</p>
              <div class="flex flex-wrap items-center gap-2">
                <select id="taskCopyFrom" onchange="this.dataset.touched='1'" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="來源學期"></select>
                <span class="text-xs font-bold text-slate-500">複製到</span>
                <select id="taskCopyTo" onchange="this.dataset.touched='1'" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="目標學期"></select>
                <button type="button" id="taskCopyBtn" onclick="copyTaskSemester()" class="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-bold text-sky-800 tap-bounce">複製整個學期</button>
              </div>
            </div>
            <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <h4 class="text-sm font-black text-slate-800 flex items-center gap-1.5"><span>🖼️</span> 學期總覽圖（選填）</h4>
              <p class="text-xs text-slate-500">在前台「學期任務」頁最上方多放一張你做好的資訊圖表。把圖檔放進 Google Drive（設為「知道連結的人可檢視」），貼上共用連結；留白再儲存＝清除。</p>
              <div class="flex flex-wrap items-center gap-2">
                <select id="taskOverviewSemester" onchange="renderTaskOverviewTool()" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="學期"></select>
                <input type="text" id="taskOverviewLink" placeholder="https://drive.google.com/file/d/…" class="flex-1 min-w-[10rem] px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none" aria-label="總覽圖連結">
                <button type="button" id="taskOverviewSaveBtn" onclick="saveTaskOverviewLink()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-800 text-white text-xs font-bold tap-bounce">儲存</button>
              </div>
              <div id="taskOverviewStatus" class="text-[0.6875rem] text-slate-500"></div>
              <img id="taskOverviewPreview" alt="" class="hidden w-40 h-auto rounded-xl border border-slate-200">
            </div>
          </div>

          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-black text-slate-800 flex items-center gap-1.5"><span>📋</span> 現有學期任務列表</h4>
              <span id="taskAdminCountBadge" class="text-xs text-slate-500 font-bold">共 0 筆任務</span>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <input id="adminTasksSearch" type="search" oninput="adminListOnQuery('tasks', this.value)" placeholder="搜尋標題、說明…" class="flex-1 min-w-[10rem] px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none" aria-label="搜尋學期任務">
              <select id="adminTasksSemester" onchange="adminListOnFilter('tasks', 'semester', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="學期"></select>
              <select id="adminTasksCat" onchange="adminListOnFilter('tasks', 'cat', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="類別"></select>
              <button type="button" id="adminTasksClear" onclick="adminListClear('tasks')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 tap-bounce cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" disabled>清除篩選</button>
            </div>
            <div id="taskAdminListContainer" class="space-y-2"></div>
            <div id="adminTasksPager"></div>
          </div>
        </div>

        <!-- 子分頁：幼小銜接管理（銜接計畫項目、銜接文章；一年整理一次） -->
        <div id="adminPanel-transition" class="admin-panel space-y-4 hidden">
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2"><span class="text-xl">🎒</span><h3 class="font-black text-slate-800 text-base">幼小銜接管理</h3></div>
              <p class="text-xs text-slate-500 mt-0.5">「銜接計畫」逐項管理（在園／在家／一起），家長可在前台勾選、列印；「銜接文章」放自己寫的摘要、重點與短引言，並附原文連結（不要貼整篇他人文章）。</p>
            </div>
            <div class="flex items-center gap-2 shrink-0 flex-wrap justify-end">
              <button type="button" onclick="openTrItemForm()" class="px-4 py-2 rounded-xl bg-peach-600 hover:bg-peach-700 text-white font-bold text-xs shadow-xs tap-bounce flex items-center gap-1"><span>➕</span> 新增計畫項目</button>
              <button type="button" onclick="openTrArtForm()" class="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs shadow-xs tap-bounce flex items-center gap-1"><span>➕</span> 新增文章</button>
            </div>
          </div>

          <div id="trItemFormWrap" class="hidden">
            <div id="trItemFormBox" class="bg-white rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 border-2 border-emerald-200">
              <div class="flex items-center gap-2"><span class="text-xl">📋</span><h3 id="trItemFormTitle" class="font-black text-slate-800 text-base sm:text-lg">新增計畫項目</h3></div>
              <div id="trItemFormModeBanner" class="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200"><span id="trItemFormModeText">➕ 新增計畫項目：儲存後會建立一筆新的項目</span></div>
              <form id="trItemForm" onsubmit="event.preventDefault(); handleSaveTrItem(event)" class="space-y-3.5">
                <input type="hidden" id="trItemForm-id">
                <datalist id="trYearOptions"></datalist>
                <datalist id="trCategoryOptions"></datalist>
                <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div><label for="trItemForm-year" class="block text-xs font-bold text-slate-700 mb-1">學年度 *</label><input type="text" id="trItemForm-year" list="trYearOptions" maxlength="30" placeholder="115 學年度" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></div>
                  <div><label for="trItemForm-category" class="block text-xs font-bold text-slate-700 mb-1">能力類別 *</label><input type="text" id="trItemForm-category" list="trCategoryOptions" maxlength="30" placeholder="生活自理能力" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></div>
                  <div><label for="trItemForm-kind" class="block text-xs font-bold text-slate-700 mb-1">誰來做 *</label>
                    <select id="trItemForm-kind" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none">
                      <option value="一起">🤝 一起（園所與家庭共同培養）</option>
                      <option value="在家">🏡 在家（家庭參與）</option>
                      <option value="在園">🏫 在園（幼兒園安排）</option>
                    </select></div>
                  <div><label for="trItemForm-order" class="block text-xs font-bold text-slate-700 mb-1">順序</label><input type="number" id="trItemForm-order" min="1" max="999" step="1" placeholder="留白＝接在最後" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></div>
                </div>
                <div><label for="trItemForm-text" class="block text-xs font-bold text-slate-700 mb-1">項目內容 *</label><input type="text" id="trItemForm-text" maxlength="200" placeholder="如：每日 10-15 分鐘親子共讀時間" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></div>
                <p class="text-[0.6875rem] text-slate-500">「在家」與「一起」的項目，家長可以在前台勾選；「在園」只顯示，讓家長知道園方在做什麼。</p>
                <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button type="button" onclick="closeTrItemForm()" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold tap-bounce">取消</button>
                  <button type="button" id="trItemFormSaveAsNewBtn" onclick="handleSaveTrItem(null, true)" class="hidden px-4 py-2 rounded-xl border-2 border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-50 text-xs font-bold tap-bounce">➕ 另存為新項目</button>
                  <button type="submit" id="trItemFormSaveBtn" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm tap-bounce flex items-center gap-1.5"><span>➕</span> <span id="trItemFormSaveLabel">新增這個項目</span></button>
                </div>
              </form>
            </div>
          </div>

          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <h4 class="text-sm font-black text-slate-800 flex items-center gap-1.5"><span>📋</span> 新學年度：整批複製去年的計畫</h4>
            <p class="text-xs text-slate-500">把某個學年度的所有計畫項目複製到新的學年度，之後再逐項修改。目標學年度必須還沒有任何項目（避免重複）。</p>
            <div class="flex flex-wrap items-center gap-2">
              <select id="trCopyFrom" onchange="this.dataset.touched='1'" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="來源學年度"></select>
              <span class="text-xs font-bold text-slate-500">複製到</span>
              <input type="text" id="trCopyTo" list="trYearOptions" maxlength="30" oninput="this.dataset.touched='1'" placeholder="116 學年度" class="w-32 px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700" aria-label="目標學年度">
              <button type="button" id="trCopyBtn" onclick="copyTrYear()" class="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-bold text-sky-800 tap-bounce">複製整個學年度</button>
            </div>
          </div>

          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div class="flex items-center justify-between"><h4 class="text-sm font-black text-slate-800 flex items-center gap-1.5"><span>📋</span> 銜接計畫項目</h4><span id="trItemCountBadge" class="text-xs text-slate-500 font-bold">共 0 個項目</span></div>
            <div class="flex flex-wrap items-center gap-2">
              <input id="adminTrItemsSearch" type="search" oninput="adminListOnQuery('trItems', this.value)" placeholder="搜尋項目內容、類別…" class="flex-1 min-w-[10rem] px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none" aria-label="搜尋銜接計畫項目">
              <select id="adminTrItemsYear" onchange="adminListOnFilter('trItems', 'year', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="學年度"></select>
              <select id="adminTrItemsCat" onchange="adminListOnFilter('trItems', 'cat', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="能力類別"></select>
              <select id="adminTrItemsKind" onchange="adminListOnFilter('trItems', 'kind', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="誰來做"></select>
              <button type="button" id="adminTrItemsClear" onclick="adminListClear('trItems')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 tap-bounce cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" disabled>清除篩選</button>
            </div>
            <div id="trItemListContainer" class="space-y-2"></div>
            <div id="adminTrItemsPager"></div>
          </div>

          <div id="trArtFormWrap" class="hidden">
            <div id="trArtFormBox" class="bg-white rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 border-2 border-emerald-200">
              <div class="flex items-center gap-2"><span class="text-xl">📖</span><h3 id="trArtFormTitle" class="font-black text-slate-800 text-base sm:text-lg">新增銜接文章</h3></div>
              <div id="trArtFormModeBanner" class="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200"><span id="trArtFormModeText">➕ 新增文章：儲存後會建立一篇新的文章重點</span></div>
              <form id="trArtForm" onsubmit="event.preventDefault(); handleSaveTrArt(event)" class="space-y-3.5">
                <input type="hidden" id="trArtForm-id">
                <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div class="sm:col-span-3"><label for="trArtForm-title" class="block text-xs font-bold text-slate-700 mb-1">標題 *</label><input type="text" id="trArtForm-title" maxlength="100" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></div>
                  <div><label for="trArtForm-order" class="block text-xs font-bold text-slate-700 mb-1">順序</label><input type="number" id="trArtForm-order" min="1" max="999" step="1" placeholder="留白＝排最後" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div><label for="trArtForm-source" class="block text-xs font-bold text-slate-700 mb-1">出處（作者、書名、刊登網站）</label><input type="text" id="trArtForm-source" maxlength="100" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></div>
                  <div><label for="trArtForm-url" class="block text-xs font-bold text-slate-700 mb-1">原文連結（https://…）</label><input type="text" id="trArtForm-url" maxlength="500" placeholder="https://" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></div>
                </div>
                <div><label for="trArtForm-summary" class="block text-xs font-bold text-slate-700 mb-1">摘要（請用自己的話寫；一行一段）</label><textarea id="trArtForm-summary" rows="4" maxlength="3000" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></textarea></div>
                <div><label for="trArtForm-points" class="block text-xs font-bold text-slate-700 mb-1">文章重點（一行一點；行首可放一個表情符號當圖示）</label><textarea id="trArtForm-points" rows="4" maxlength="1500" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></textarea></div>
                <div><label for="trArtForm-bubbles" class="block text-xs font-bold text-slate-700 mb-1">孩子心裡的聲音（一行一句，會顯示成對話泡泡）</label><textarea id="trArtForm-bubbles" rows="3" maxlength="1000" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></textarea></div>
                <div><label for="trArtForm-quote" class="block text-xs font-bold text-slate-700 mb-1">金句（一句話）</label><input type="text" id="trArtForm-quote" maxlength="200" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-indigo-500 focus:outline-none"></div>
                <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button type="button" onclick="closeTrArtForm()" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold tap-bounce">取消</button>
                  <button type="button" id="trArtFormSaveAsNewBtn" onclick="handleSaveTrArt(null, true)" class="hidden px-4 py-2 rounded-xl border-2 border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-50 text-xs font-bold tap-bounce">➕ 另存為新文章</button>
                  <button type="submit" id="trArtFormSaveBtn" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm tap-bounce flex items-center gap-1.5"><span>➕</span> <span id="trArtFormSaveLabel">新增這篇文章</span></button>
                </div>
              </form>
            </div>
          </div>

          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div class="flex items-center justify-between"><h4 class="text-sm font-black text-slate-800 flex items-center gap-1.5"><span>📖</span> 銜接文章</h4><span id="trArtCountBadge" class="text-xs text-slate-500 font-bold">共 0 篇</span></div>
            <div id="trArtListContainer" class="space-y-2"></div>
          </div>
        </div>

        <!-- 子分頁 5: Spotlight 管理 -->
        <div id="adminPanel-spotlight" class="admin-panel space-y-4 hidden">
          <!-- 頂部標題與快捷按鈕列 -->
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xl">🌟</span>
                <h3 class="font-black text-slate-800 text-base">焦點活動管理</h3>
              </div>
              <p class="text-xs text-slate-500 mt-0.5">支援多筆焦點活動、自動上下架排程、獨立輪播停留秒數、圖片與影片</p>
            </div>
            <div class="flex items-center gap-2 w-full sm:w-auto justify-end">
              <a id="activityFolderLink" href="javascript:void(0)" onclick="openActivityFolderInDrive()" class="text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-2 rounded-xl transition-all flex items-center gap-1 tap-bounce">
                📂 開啟 Acticity 雲端資料夾
              </a>
              <button type="button" onclick="openSpotlightCreateForm()" class="px-4 py-2 rounded-xl bg-peach-600 hover:bg-peach-700 text-white font-bold text-xs shadow-xs tap-bounce flex items-center gap-1">
                <span>➕</span> 新增焦點活動
              </button>
            </div>
          </div>

          <!-- 焦點活動列表清單 -->
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-black text-slate-800 flex items-center gap-1.5">
                <span>📋</span> 現有焦點活動列表
              </h4>
              <span id="spAdminCountBadge" class="text-xs text-slate-500 font-bold">共 0 個活動</span>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <input id="adminSpotlightsSearch" type="search" oninput="adminListOnQuery('spotlights', this.value)" placeholder="搜尋標題、副標題、重點…" class="flex-1 min-w-[10rem] px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none" aria-label="搜尋焦點活動">
              <select id="adminSpotlightsStatus" onchange="adminListOnFilter('spotlights', 'status', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="狀態">
                <option value="">全部狀態</option>
                <option value="啟用">啟用</option>
                <option value="停用">停用</option>
              </select>
              <select id="adminSpotlightsPlay" onchange="adminListOnFilter('spotlights', 'play', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="輪播狀態">
                <option value="">全部輪播狀態</option>
                <option value="playing">播映中</option>
                <option value="scheduled">排程中</option>
                <option value="ended">已下架</option>
              </select>
              <select id="adminSpotlightsSort" onchange="adminListOnFilter('spotlights', 'sort', this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="排序">
                <option value="new">最新建立</option>
                <option value="order">輪播順序</option>
              </select>
              <button type="button" id="adminSpotlightsClear" onclick="adminListClear('spotlights')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 tap-bounce cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" disabled>清除篩選</button>
            </div>
            <div id="spAdminListContainer" class="space-y-2.5">
              <!-- JS 動態生成焦點活動卡片 -->
            </div>
            <div id="adminSpotlightsPager"></div>
          </div>

          <!-- 編輯／新增表單卡片 (預設收合或點選新增/編輯時展開) -->
          <div id="spAdminFormContainer" class="bg-white p-5 rounded-3xl border-2 border-emerald-200 shadow-sm space-y-4 hidden">
            <div id="spFormModeBanner" class="px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between gap-2 flex-wrap bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span id="spFormModeText">➕ 新增焦點活動：儲存後會建立一筆新的焦點活動</span>
            </div>
            <div class="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 id="spAdminFormTitle" class="font-black text-slate-800 text-base flex items-center gap-1.5">
                <span>✏️</span> 編輯焦點活動
              </h3>
              <button type="button" onclick="cancelSpotlightEdit()" class="shrink-0 whitespace-nowrap tap-min text-slate-500 hover:text-slate-600 text-xs font-bold px-2 py-1 rounded-lg">
                ✕ 取消關閉
              </button>
            </div>

            <input type="hidden" id="spForm-id">

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="spForm-title" class="block text-xs font-bold text-slate-600 mb-1">主標題 *</label>
                <input type="text" id="spForm-title" placeholder="例如：桃子腳幼兒園 牙齒塗氟日 活動攻略圖" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none">
              </div>
              <div>
                <label for="spForm-subtitle" class="block text-xs font-bold text-slate-600 mb-1">副標題／時間 *</label>
                <input type="text" id="spForm-subtitle" placeholder="例如：日期：2026/10/23 (五) 08:30 起全園分班檢查" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none">
              </div>
            </div>

            <!-- 媒體設定 (圖片 / 影片) -->
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <label for="spForm-mediaType" class="block text-xs font-bold text-slate-700">
                  媒體類型與網址（支援圖片上傳、Google Drive 檔案、YouTube 影片連結）
                </label>
                <div class="flex items-center gap-2">
                  <select id="spForm-mediaType" onchange="handleMediaTypeChange()" class="text-xs font-bold bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 focus:outline-none">
                    <option value="image">🖼️ 圖片模式</option>
                    <option value="video">🎬 影片模式</option>
                  </select>
                </div>
              </div>

              <!-- 上傳與選取快捷操作按鈕列 -->
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="document.getElementById('spImageFileInput').click()" class="px-3.5 py-2 rounded-xl bg-gradient-to-r from-peach-600 to-rose-600 hover:from-peach-700 hover:to-rose-700 text-white text-xs font-bold shadow-xs tap-bounce flex items-center gap-1.5">
                  <span>📸</span> 本機／手機選擇圖片上傳 (自動高畫質壓縮)
                </button>
                <button type="button" onclick="openActivityFolderPicker()" class="px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 text-xs font-bold tap-bounce flex items-center gap-1.5">
                  <span>📂</span> 從 Acticity 資料夾選取現有檔案
                </button>
                <input type="file" id="spImageFileInput" accept="image/*,video/mp4" class="hidden" onchange="handleSpotlightImageSelected(event)">
              </div>

              <!-- 網址輸入框 (支援自動轉換 Google Drive 分享連結與 YouTube) -->
              <div class="relative flex items-center">
                <input type="text" id="spForm-imageUrl" placeholder="可貼上任意 Google Drive 檔案連結、YouTube 連結或圖片網址..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none" oninput="updateSpPreviewFromUrl()">
              </div>

              <!-- 影片上傳溫馨說明卡片 -->
              <div class="p-3 bg-amber-50/70 rounded-2xl border border-amber-200/80 text-[0.6875rem] text-amber-800 space-y-1">
                <div class="font-bold flex items-center gap-1">
                  <span>💡</span> 影片播放溫馨提示：
                </div>
                <div class="text-slate-600 leading-relaxed">
                  因 Google Apps Script 傳輸容量限制約 4MB，活動錄影長片強烈建議上傳至 <strong>YouTube</strong>（可設「不公開」保護幼兒隱私）或直接上傳到 <strong>Google Drive</strong>，並在此欄位貼上分享連結，前台將自動以高清串流順暢播放！短片（&lt; 4MB）亦支援直接上傳。
                </div>
              </div>

              <!-- 圖片與影片預覽與狀態卡片 -->
              <div id="spImagePreviewContainer" class="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap items-center gap-3 min-w-0">
                  <div class="w-24 h-16 rounded-xl bg-slate-200 overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center relative shadow-2xs">
                    <img id="spImagePreviewImg" src="" alt="預覽" class="w-full h-full object-cover">
                    <div id="spVideoPreviewBadge" class="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-xs font-bold hidden">
                      🎬 影片
                    </div>
                  </div>
                  <div class="min-w-[8rem] flex-1">
                    <div id="spImageUploadStatus" class="text-xs font-bold text-slate-800 break-words">目前焦點活動媒體</div>
                    <div class="text-[0.6875rem] text-slate-500 mt-0.5">雲端存檔目標：Google Drive ➔ 桃子腳幼兒園 ➔ Acticity</div>
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <button type="button" onclick="document.getElementById('spImageFileInput').click()" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-peach-600 text-xs font-bold shadow-2xs tap-bounce">
                    變更檔案
                  </button>
                </div>
              </div>
            </div>

            <input type="hidden" id="spForm-priority" value="1">

            <!-- 排程、秒數與狀態設定 -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              <div>
                <label for="spForm-startDate" class="block text-xs font-bold text-slate-600 mb-1">
                  📅 自動上架日期 <span class="text-slate-500 font-normal">(留空為立即)</span>
                </label>
                <input type="date" id="spForm-startDate" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none">
              </div>
              <div>
                <label for="spForm-endDate" class="block text-xs font-bold text-slate-600 mb-1">
                  🏁 自動下架日期 <span class="text-slate-500 font-normal">(留空為永久)</span>
                </label>
                <input type="date" id="spForm-endDate" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none">
              </div>
              <div>
                <label for="spForm-duration" class="block text-xs font-bold text-slate-600 mb-1">
                  ⏱️ 輪播停留時間 (秒) *
                </label>
                <input type="number" id="spForm-duration" min="2" max="60" value="5" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none">
              </div>
              <div>
                <label for="spForm-status" class="block text-xs font-bold text-slate-600 mb-1">狀態</label>
                <select id="spForm-status" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none">
                  <option value="啟用">🟢 啟用</option>
                  <option value="停用">🔴 停用</option>
                </select>
              </div>
            </div>

            <div>
              <label for="spForm-bulletPoints" class="block text-xs font-bold text-slate-600 mb-1">重點說明與注意事項 (換行分隔)</label>
              <textarea id="spForm-bulletPoints" rows="4" placeholder="例如：&#10;【衛教宣導】 正確刷牙示範&#10;【塗氟檢查】 每六個月定期專業口腔保健&#10;【注意事項】 請家長務必攜帶健保卡！" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none"></textarea>
            </div>

            <!-- 上傳進度條 (預設隱藏，儲存時動態顯示) -->
            <div id="spUploadProgressContainer" class="hidden p-4 bg-gradient-to-r from-amber-50 to-rose-50 rounded-2xl border border-amber-200/80 space-y-2">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <div id="spUploadSpinner" class="w-4 h-4 border-2 border-amber-300 border-t-amber-600 rounded-full animate-spin"></div>
                  <span id="spUploadStatusText" class="text-xs font-bold text-amber-800">正在準備上傳...</span>
                </div>
                <span id="spUploadTimeEstimate" class="text-[0.6875rem] font-extrabold text-slate-500 bg-white/80 px-2 py-0.5 rounded-full border border-amber-200 whitespace-nowrap"></span>
              </div>
              <div class="w-full bg-amber-100 rounded-full h-2.5 overflow-hidden">
                <div id="spUploadProgressBar" class="bg-gradient-to-r from-amber-400 to-peach-500 h-full rounded-full transition-all duration-300 ease-out" style="width: 0%"></div>
              </div>
              <div id="spUploadDetail" class="text-[0.6875rem] text-slate-500 text-right"></div>
            </div>

            <!-- 上傳結果訊息 (預設隱藏) -->
            <div id="spUploadResultContainer" class="hidden p-3.5 rounded-2xl border space-y-1">
              <div id="spUploadResultText" class="text-xs font-bold flex items-center gap-1.5"></div>
              <div id="spUploadResultDetail" class="text-[0.6875rem] text-slate-500"></div>
            </div>

            <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onclick="cancelSpotlightEdit()" id="spBtnCancel" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs tap-bounce">
                取消
              </button>
              <button type="button" onclick="saveSpotlightSettings(true)" id="spBtnSaveAsNew" class="hidden px-4 py-2 rounded-xl border-2 border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-50 font-bold text-xs tap-bounce">
                ➕ 另存為新焦點活動
              </button>
              <button type="button" onclick="saveSpotlightSettings()" id="spBtnSave" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm tap-bounce flex items-center gap-1.5">
                <span id="spBtnSaveIcon">💾</span> <span id="spBtnSaveLabel">新增這筆焦點活動</span>
              </button>
            </div>
          </div>
        </div>

        <!-- 子分頁: 主題活動管理 -->
        <div id="adminPanel-themes" class="admin-panel space-y-4 hidden">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-black text-slate-800 flex items-center gap-2">
              <span class="text-rose-500">📚</span> 主題活動管理
            </h3>
            <button onclick="openThemeModal()" class="px-4 py-2 bg-rose-600 text-white text-sm font-bold rounded-xl shadow-md shadow-rose-200 hover:bg-rose-700 transition-colors tap-bounce">
              + 新增每週活動
            </button>
          </div>
          
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
              <table class="admin-cards w-full text-sm text-left text-slate-600 min-w-[600px]">
                <thead class="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th scope="col" class="px-4 py-3 font-black">學期 / 週別</th>
                    <th scope="col" class="px-4 py-3 font-black">日期區間</th>
                    <th scope="col" class="px-4 py-3 font-black">主題名稱</th>
                    <th scope="col" class="px-4 py-3 font-black text-center w-24">操作</th>
                  </tr>
                </thead>
                <tbody id="adminThemesListBody" class="divide-y divide-slate-100">
                  <!-- JS 生成 -->
                </tbody>
              </table>
            </div>
            <div id="adminThemesEmpty" class="hidden py-8 text-center text-slate-500 font-bold text-sm bg-slate-50/50">
              尚無主題活動資料
            </div>
          </div>
        </div>

        <!-- 子分頁 6: 密碼與系統設定 -->
        <!-- 子分頁：英文對照（NameMap 名稱／TextMap 自由文字）網頁編輯 -->
        <div id="adminPanel-translations" class="admin-panel space-y-4 hidden">
          <div class="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="font-black text-slate-800 text-base flex items-center gap-2">🌐 英文對照表</h3>
              <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
                <button type="button" id="mapAdminKind-text" onclick="mapAdminSetKind('text')" class="px-3 py-1 rounded-xl text-xs font-bold bg-white text-slate-800 shadow-xs"><span>內容（活動、菜單等）</span><span id="mapAdminKindBadge-text" class="hidden ml-1 text-[0.6875rem] font-extrabold text-white bg-rose-500 px-1.5 py-0.5 rounded-full align-middle"></span></button>
                <button type="button" id="mapAdminKind-name" onclick="mapAdminSetKind('name')" class="px-3 py-1 rounded-xl text-xs font-bold text-slate-600"><span>名稱（類別、班級）</span><span id="mapAdminKindBadge-name" class="hidden ml-1 text-[0.6875rem] font-extrabold text-white bg-rose-500 px-1.5 py-0.5 rounded-full align-middle"></span></button>
              </div>
            </div>
            <p class="text-[0.6875rem] text-slate-500 leading-relaxed">流程：① 同步新文字 → ② 產生草稿（機器翻譯，不會公開）→ ③ 核對並修改英文 → ④ 儲存變更。英文空白的文字，英文介面會顯示中文。也可以直接在 Google 試算表的 TextMap／NameMap 編輯，兩種方式並存。中文只差一兩個字的內容（例如「和」與「與」）會標示「🔗 相似文字」，可用「有相似文字」篩選，並把其中一筆的英文套用到其餘相似列。</p>
            <div id="mapAdminSummary" class="text-xs font-bold text-slate-700"></div>

            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="mapAdminSyncBtn" onclick="mapAdminSync()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-700 tap-bounce cursor-pointer">🔄 同步新文字</button>
              <button type="button" id="mapAdminDraftBtn" onclick="mapAdminDraftRun()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-700 tap-bounce cursor-pointer">🤖 產生草稿</button>
              <button type="button" id="mapAdminAdoptAllBtn" onclick="mapAdminAdoptAll()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-700 tap-bounce cursor-pointer">✅ 採用全部草稿</button>
              <button type="button" id="mapAdminSaveBtn" onclick="mapAdminSave()" class="px-4 py-1.5 rounded-xl bg-peach-600 hover:bg-peach-700 text-white text-xs font-bold shadow-sm tap-bounce cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" disabled>💾 儲存變更</button>
            </div>

            <div id="mapAdminProgress" class="hidden rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
              <div class="flex items-center justify-between gap-2 text-xs font-bold text-slate-700">
                <span id="mapAdminProgressText"></span>
                <button type="button" id="mapAdminCancelBtn" onclick="mapAdminCancelDraft()" class="px-2 py-0.5 rounded-lg bg-white border border-slate-300 text-[0.6875rem] text-slate-600 cursor-pointer">停止</button>
              </div>
              <div class="h-1.5 rounded-full bg-slate-200 overflow-hidden"><div id="mapAdminProgressBar" class="h-full bg-peach-500 transition-all duration-200" style="width:0%"></div></div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <input id="mapAdminSearch" type="search" oninput="mapAdminOnQuery(this.value)" placeholder="搜尋中文或英文…" class="flex-1 min-w-[140px] px-3 py-1.5 rounded-xl border border-slate-300 text-xs" aria-label="搜尋">
              <select id="mapAdminFilter" onchange="mapAdminOnFilter(this.value)" class="min-w-0 max-w-full px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white" aria-label="篩選">
                <option value="all">全部</option>
                <option value="missing">尚未翻譯</option>
                <option value="draft">有草稿待確認</option>
                <option value="done">已有英文</option>
                <option value="unused">目前沒有使用</option>
                <option value="similar">有相似文字（可統一英文）</option>
                <option value="dirty">已修改未儲存</option>
              </select>
              <button type="button" id="mapAdminDeleteBtn" onclick="mapAdminDeleteSelected()" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 tap-bounce cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" disabled>🗑️ 刪除選取</button>
            </div>

            <div class="rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
              <div class="hidden sm:grid grid-cols-12 gap-2 px-3 py-2 bg-slate-50 text-[0.6875rem] font-black text-slate-500">
                <div class="col-span-4">中文原文（出處）</div><div class="col-span-3">機器草稿</div><div class="col-span-5">英文（公開顯示）</div>
              </div>
              <div id="mapAdminRows"></div>
              <div id="mapAdminEmpty" class="hidden py-8 text-center text-xs text-slate-500"></div>
            </div>

            <div id="adminTranslationsPager"></div>

            <details class="rounded-2xl bg-slate-50 border border-slate-200 p-3">
              <summary class="text-xs font-bold text-slate-700 cursor-pointer">＋ 手動新增一筆</summary>
              <div class="mt-2 grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input id="mapAdminAddZh" type="text" placeholder="中文原文（必須與網站上的文字完全相同）" class="sm:col-span-5 px-3 py-1.5 rounded-xl border border-slate-300 text-xs">
                <input id="mapAdminAddEn" type="text" placeholder="英文" class="sm:col-span-5 px-3 py-1.5 rounded-xl border border-slate-300 text-xs">
                <button type="button" onclick="mapAdminAddRow()" class="sm:col-span-2 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-black text-white text-xs font-bold cursor-pointer">加入</button>
              </div>
            </details>
          </div>
        </div>

        <div id="adminPanel-mobileNav" class="admin-panel space-y-4 hidden">
          <div id="mobileNavSettingsCard" class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3 max-w-xl">
            <h3 class="font-black text-slate-800 text-base">📱 手機底部導覽列</h3>
            <p class="text-xs text-slate-500">手機畫面最下方固定 4 個頁面＋「更多」（其他頁面、大字、English、管理後台在「更多」裡）。由左到右依序選擇，同一個頁面不能選兩次。</p>
            <div id="mobileNavSlots" class="grid grid-cols-2 sm:grid-cols-4 gap-2"></div>
            <div class="flex flex-wrap items-center justify-end gap-2">
              <button type="button" onclick="resetMobileNavSlots()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 tap-bounce">恢復預設</button>
              <button type="button" id="mobileNavSaveBtn" onclick="saveMobileNavSettings()" class="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-800 text-white text-xs font-bold tap-bounce">儲存</button>
            </div>
          </div>
        </div>

        <div id="adminPanel-siteTitles" class="admin-panel space-y-4 hidden">
          <div id="siteTitlesCard" class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4 max-w-2xl">
            <h3 class="font-black text-slate-800 text-base">🏷️ 介面標題</h3>
            <p class="text-xs text-slate-500 leading-relaxed">設定網站最上方（頁首）與最下方（頁尾）的文字。欄位留空，或按該欄的「恢復預設」，就是使用原本的文字。儲存後整個網站立刻換上新文字。</p>
            <div id="siteTitlesFields" class="space-y-5"></div>
            <div class="rounded-2xl bg-sky-50 border border-sky-200 p-3 text-xs text-sky-900 leading-relaxed space-y-2">
              <div><b>🌐 英文介面</b>：這裡只填中文。改過的名稱與標語，到「英文對照」按「同步新文字」後會出現在清單裡（名稱在「名稱」分頁、標語與聯絡資訊在「內容」分頁），填上英文就會顯示在英文介面；還沒填之前，英文介面暫時顯示中文。沒改過的欄位，英文介面維持原本的英文。</div>
              <button type="button" onclick="switchAdminSubtab('translations')" class="px-3 py-1.5 rounded-xl bg-white border border-sky-200 text-sky-700 font-bold tap-bounce">前往「英文對照」</button>
            </div>
            <div class="flex flex-wrap items-center justify-end gap-2">
              <button type="button" onclick="resetSiteTitlesForm()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 tap-bounce">全部恢復預設</button>
              <button type="button" id="siteTitlesSaveBtn" onclick="saveSiteTitleSettings()" class="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-800 text-white text-xs font-bold tap-bounce">儲存</button>
            </div>
          </div>
        </div>

        <div id="adminPanel-settings" class="admin-panel space-y-4 hidden">
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4 max-w-xl">
            <h3 class="font-black text-slate-800 text-base">密碼與系統設定</h3>
            <div>
              <label for="setting-newPassword" class="block text-xs font-bold text-slate-600 mb-1">修改管理員密碼</label>
              <input type="text" id="setting-newPassword" placeholder="輸入新的管理密碼" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium">
            </div>
            
            <div>
              <label for="setting-activityFolderUrl" class="block text-xs font-bold text-slate-600 mb-1">Acticity 雲端資料夾網址或 ID</label>
              <input type="text" id="setting-activityFolderUrl" placeholder="例如：https://drive.google.com/drive/folders/..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium">
              <p class="text-[0.6875rem] text-slate-500 mt-1">點擊「開啟 Acticity 雲端資料夾」時會直接開啟此網址，預設自動關聯至 Google Drive 相簿同層之 Acticity 資料夾。</p>
            </div>
            <div class="flex justify-end pt-2">
              <button onclick="saveSystemSettings()" class="px-5 py-2 rounded-xl bg-slate-800 hover:bg-black text-white font-bold text-xs shadow-sm tap-bounce">
                儲存系統設定
              </button>
            </div>
          </div>
        </div>

      </div>

    </section>

  </main>
    </div>
  </div>

  
  <!-- ==================== ACTICITY 資料夾現有檔案選取彈窗 (MODAL) ==================== -->
  <div id="activityPickerModal" role="dialog" aria-modal="true" aria-label="從活動資料夾選取圖片" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-3 sm:p-5 hidden">
    <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col p-5 shadow-2xl relative">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
        <div class="flex items-center gap-2">
          <span class="text-xl">📂</span>
          <div>
            <h3 class="text-base font-black text-slate-800">從 Acticity 資料夾選取圖片</h3>
            <p class="text-[0.6875rem] text-slate-500">點選任一張圖片即可直接設為焦點活動封面</p>
          </div>
        </div>
        <button onclick="closeActivityFolderPicker()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-base tap-bounce">
          ✕
        </button>
      </div>

      <div id="activityPickerLoading" class="py-12 text-center text-slate-500 font-bold flex flex-col items-center justify-center gap-2">
        <div class="w-10 h-10 border-3 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
        <span class="text-xs">正在讀取 Acticity 資料夾檔案清單...</span>
      </div>

      <div id="activityPickerGrid" class="flex-1 overflow-y-auto py-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
        <!-- JS 動態插入 -->
      </div>
    </div>
  </div>

  <!-- ==================== SPOTLIGHT 攻略大圖彈窗 (MODAL) ==================== -->
  <div id="spotlightModal" role="dialog" aria-modal="true" aria-labelledby="modalSpotlightTitle" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-3 sm:p-5 hidden">
    <div class="bg-white rounded-3xl max-w-2xl md:max-w-4xl lg:max-w-5xl w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 shadow-2xl space-y-4 relative">
      <button onclick="closeSpotlightModal()" class="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-base tap-bounce z-30" title="關閉" data-i18n-title="ui.close">
        ✕
      </button>
      <div class="flex items-center gap-2 pr-12 min-h-[32px] shrink-0">
        <span class="text-xl shrink-0">🍑</span>
        <h3 id="modalSpotlightTitle" class="text-base sm:text-lg font-black text-slate-800 truncate">桃子腳幼兒園 牙齒塗氟日 活動攻略圖</h3>
      </div>
      <div id="modalSpotlightMediaWrapper" class="w-full h-[52vh] sm:h-[62vh] min-h-[340px] max-h-[620px] rounded-2xl overflow-hidden border border-rose-100 bg-rose-50/60 flex items-center justify-center relative group shrink-0">
        <button onclick="prevSpotlightModal()" class="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 text-xl sm:text-2xl rounded-full bg-black/45 hover:bg-black/60 active:scale-95 text-white flex items-center justify-center font-black backdrop-blur-md shadow-lg transition-all tap-bounce z-20 hidden" id="modalSpotlightPrevBtn" title="上一張" data-i18n-title="ui.slidePrev">
          ❮
        </button>
        <button onclick="nextSpotlightModal()" class="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 text-xl sm:text-2xl rounded-full bg-black/45 hover:bg-black/60 active:scale-95 text-white flex items-center justify-center font-black backdrop-blur-md shadow-lg transition-all tap-bounce z-20 hidden" id="modalSpotlightNextBtn" title="下一張" data-i18n-title="ui.slideNext">
          ❯
        </button>
        <img id="modalSpotlightImg" src="./spotlight-fluoride.jpg" alt="活動攻略" class="w-full h-full object-contain select-none" data-i18n-alt="ui.guideAlt">
        <div id="modalSpotlightVideoContainer" class="w-full h-full flex items-center justify-center hidden">
          <iframe id="modalSpotlightIframe" class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
          <video id="modalSpotlightVideo" class="w-full h-full object-contain hidden" controls playsinline autoplay muted loop></video>
        </div>
      </div>
      <div id="modalSpotlightDesc" class="text-xs sm:text-sm text-slate-700 whitespace-pre-line bg-rose-50/60 p-4 rounded-2xl border border-rose-100">
        <!-- JS 插入 -->
      </div>
    </div>
  </div>

  <!-- ==================== 歷史焦點彈窗（只列最近一季內已結束的焦點活動）==================== -->
  <div id="spotlightHistoryModal" role="dialog" aria-modal="true" aria-label="歷史焦點" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-3 sm:p-5 hidden" onclick="if (event.target === this) closeSpotlightHistory()">
    <div class="bg-white rounded-3xl max-w-5xl w-full h-[90vh] flex flex-col p-4 sm:p-6 shadow-2xl relative">
      <div class="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 shrink-0">
        <div class="flex items-center gap-2 min-w-0">
          <span class="text-xl shrink-0">🕘</span>
          <div class="min-w-0">
            <h3 class="text-base sm:text-lg font-black text-slate-800 truncate" data-i18n="ui.spotHistTitle">歷史焦點</h3>
            <p class="text-[0.6875rem] text-slate-500 font-semibold truncate" data-i18n="ui.spotHistSub">最近一季已結束的焦點活動</p>
          </div>
        </div>
        <button type="button" onclick="closeSpotlightHistory()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-base tap-bounce shrink-0" title="關閉" data-i18n-title="ui.close">✕</button>
      </div>
      <div id="spotHistListPane" class="flex-1 min-h-0 overflow-y-auto pt-3 space-y-3">
        <input id="spotHistSearch" type="search" oninput="spotHistOnQuery(this.value)" placeholder="搜尋標題、標籤或內容…" data-i18n-placeholder="ui.spotHistSearch" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-peach-500 focus:outline-none" aria-label="搜尋">
        <div id="spotHistCards" class="space-y-4"></div>
        <div id="spotHistEmpty" class="hidden py-10 text-center text-xs text-slate-500"></div>
      </div>
      <div id="spotHistDetailPane" class="hidden flex-1 min-h-0 overflow-y-auto pt-3 space-y-3">
        <div class="flex items-center gap-2">
          <button type="button" onclick="spotHistBack()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 tap-bounce cursor-pointer" data-i18n="ui.spotHistBack">‹ 返回列表</button>
          <span id="spotHistDetailPos" class="text-xs font-bold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-full"></span>
        </div>
        <h4 id="spotHistDetailTitle" class="text-lg sm:text-xl font-black text-slate-800 leading-snug break-words"></h4>
        <p id="spotHistDetailSub" class="text-xs sm:text-sm text-slate-600 font-semibold break-words"></p>
        <div class="relative w-full h-[40vh] sm:h-[48vh] min-h-[220px]">
        <div class="w-full h-full rounded-2xl overflow-hidden border border-rose-100 bg-rose-50/60 flex items-center justify-center">
          <img id="spotHistDetailImg" src="" alt="" class="w-full h-full object-contain select-none">
          <div id="spotHistDetailVideoBox" class="w-full h-full hidden">
            <iframe id="spotHistDetailIframe" class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
            <video id="spotHistDetailVideo" class="w-full h-full object-contain hidden" controls playsinline muted loop></video>
          </div>
        </div>
        <button type="button" id="spotHistPrevBtn" onclick="spotHistStep(-1)" class="absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 text-xl sm:text-2xl rounded-full bg-black/45 hover:bg-black/60 active:scale-95 text-white flex items-center justify-center font-black backdrop-blur-md shadow-lg transition-all tap-bounce cursor-pointer z-10 disabled:opacity-30 disabled:cursor-not-allowed" title="上一則（較新，鍵盤 ← 鍵）" data-i18n-title="ui.spotHistPrev" aria-label="上一則（較新）" data-i18n-aria="ui.spotHistPrevAria">❮</button>
        <button type="button" id="spotHistNextBtn" onclick="spotHistStep(1)" class="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 text-xl sm:text-2xl rounded-full bg-black/45 hover:bg-black/60 active:scale-95 text-white flex items-center justify-center font-black backdrop-blur-md shadow-lg transition-all tap-bounce cursor-pointer z-10 disabled:opacity-30 disabled:cursor-not-allowed" title="下一則（較舊，鍵盤 → 鍵）" data-i18n-title="ui.spotHistNext" aria-label="下一則（較舊）" data-i18n-aria="ui.spotHistNextAria">❯</button>
        </div>
        <div id="spotHistDetailTags" class="flex flex-wrap gap-1.5"></div>
        <div id="spotHistDetailPoints" class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs"></div>
      </div>
    </div>
  </div>

  <!-- ==================== 相簿照片瀏覽彈窗 (ALBUM LIGHTBOX MODAL) ==================== -->
  <div id="albumPhotosModal" role="dialog" aria-modal="true" aria-labelledby="modalAlbumTitle" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-3 sm:p-5 hidden">
    <div class="bg-white rounded-3xl max-w-4xl w-full h-[90vh] flex flex-col p-4 sm:p-6 shadow-2xl relative">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
        <div class="flex items-center gap-2 min-w-0">
          <span class="text-xl shrink-0">📸</span>
          <h3 id="modalAlbumTitle" class="text-base sm:text-lg font-black text-slate-800 truncate">相簿照片</h3>
          <span id="modalAlbumCount" class="text-xs font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full shrink-0"></span>
        </div>
        <button onclick="closeAlbumModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-base tap-bounce shrink-0" title="關閉" data-i18n-title="ui.close">
          ✕
        </button>
      </div>

      <!-- 縮圖載入進度（只追蹤第一批縮圖；其餘縮圖隨捲動才載入，沒有固定總數所以不計入） -->
      <div id="albumThumbProgress" class="hidden pt-2 shrink-0">
        <div id="albumThumbProgressText" class="text-[0.6875rem] font-bold text-teal-700"></div>
        <div class="h-1.5 rounded-full bg-teal-100 overflow-hidden mt-1"><div id="albumThumbProgressBar" class="h-full bg-teal-500 transition-all duration-200" style="width:0%"></div></div>
      </div>

      <!-- 相片縮圖網格 -->
      <div id="albumPhotosGrid" class="flex-1 overflow-y-auto min-h-0 py-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 content-start" style="grid-auto-rows: max-content;">
        <!-- JS 動態插入照片 -->
      </div>
    </div>
  </div>

  <!-- ==================== 桃子腳幼兒園 完整 Google Drive 照片連結彈窗 ==================== -->
  <!-- ==================== 訂閱行事曆說明視窗 ==================== -->
  <!-- 幼小銜接「列印」面板：四種列印集中在這裡（直式：計畫清單；橫式：好習慣打卡表） -->
  <div id="trPrintModal" role="dialog" aria-modal="true" aria-labelledby="trPrintTitle" class="fixed inset-0 z-60 modal-backdrop flex items-center justify-center p-3 sm:p-5 hidden select-none" onclick="if(event.target===this)closeTrPrintPanel()">
    <div class="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl relative border border-slate-100 flex flex-col gap-3 max-h-[88vh] overflow-y-auto" onclick="event.stopPropagation()" role="dialog" aria-modal="true" aria-labelledby="trPrintTitle">
      <div class="flex items-center justify-between pb-2 border-b border-slate-100">
        <h3 id="trPrintTitle" class="text-base sm:text-lg font-black text-slate-800 flex items-center gap-2"><span aria-hidden="true">🖨️</span> <span data-i18n="transition.printPanelTitle">列印</span></h3>
        <button type="button" onclick="closeTrPrintPanel()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold tap-bounce shrink-0" title="關閉" data-i18n-title="ui.close" aria-label="關閉" data-i18n-aria="ui.close">✕</button>
      </div>
      <p class="text-xs text-slate-600 leading-relaxed" data-i18n="transition.printPanelIntro">選一份來列印，也可以在列印視窗存成 PDF。</p>
      <button type="button" data-print="check" onclick="trPrintFrom('check')" class="tr-print-card w-full text-left flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 p-3 tap-bounce">
        <span class="text-2xl shrink-0" aria-hidden="true">📋</span>
        <span class="flex-1 min-w-[7rem]"><span class="block text-sm font-black text-slate-800" data-i18n="transition.fileCheck"></span><span class="block text-xs text-slate-500 mt-0.5" data-i18n="transition.printDescCheck"></span></span>
        <span class="shrink-0 ml-auto text-[0.6875rem] font-black px-2 py-0.5 rounded-lg whitespace-nowrap bg-sky-100 text-sky-800" data-i18n="transition.orientPortrait"></span>
      </button>
      <button type="button" data-print="blank" onclick="trPrintFrom('blank')" class="tr-print-card w-full text-left flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 p-3 tap-bounce">
        <span class="text-2xl shrink-0" aria-hidden="true">📄</span>
        <span class="flex-1 min-w-[7rem]"><span class="block text-sm font-black text-slate-800" data-i18n="transition.fileBlank"></span><span class="block text-xs text-slate-500 mt-0.5" data-i18n="transition.printDescBlank"></span></span>
        <span class="shrink-0 ml-auto text-[0.6875rem] font-black px-2 py-0.5 rounded-lg whitespace-nowrap bg-sky-100 text-sky-800" data-i18n="transition.orientPortrait"></span>
      </button>
      <button type="button" data-print="habit4" onclick="trPrintFrom('habit4')" class="tr-print-card w-full text-left flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 p-3 tap-bounce">
        <span class="text-2xl shrink-0" aria-hidden="true">🗓️</span>
        <span class="flex-1 min-w-[7rem]"><span class="block text-sm font-black text-slate-800" data-i18n="transition.fileHabit4"></span><span class="block text-xs text-slate-500 mt-0.5" data-i18n="transition.printDescHabit4"></span></span>
        <span class="shrink-0 ml-auto text-[0.6875rem] font-black px-2 py-0.5 rounded-lg whitespace-nowrap bg-amber-100 text-amber-800" data-i18n="transition.orientLandscape"></span>
      </button>
      <button type="button" data-print="habit1" onclick="trPrintFrom('habit1')" class="tr-print-card w-full text-left flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 p-3 tap-bounce">
        <span class="text-2xl shrink-0" aria-hidden="true">📅</span>
        <span class="flex-1 min-w-[7rem]"><span class="block text-sm font-black text-slate-800" data-i18n="transition.fileHabit1"></span><span class="block text-xs text-slate-500 mt-0.5" data-i18n="transition.printDescHabit1"></span></span>
        <span class="shrink-0 ml-auto text-[0.6875rem] font-black px-2 py-0.5 rounded-lg whitespace-nowrap bg-amber-100 text-amber-800" data-i18n="transition.orientLandscape"></span>
      </button>
      <div id="trPrintTipSafari" class="hidden rounded-2xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-bold text-amber-900 leading-relaxed" data-i18n="transition.printTipSafari">用 Safari 列印橫式（打卡表）時，請在列印視窗把方向選成「橫向」；Chrome、Edge 會自動選好。</div>
      <div class="text-[0.6875rem] text-slate-500 leading-relaxed" data-i18n="transition.printTipFile">存成 PDF 時，檔名會自動是項目名稱，不會互相覆蓋。</div>
    </div>
  </div>

  <!-- 故事屋（2026-12-25）：內建華語有聲故事（CC BY 3.0）、英文伊索寓言（LibriVox 公共領域）、兒童文化館連結。音檔都放在原網站 -->
  <div id="storyModal" role="dialog" aria-modal="true" aria-labelledby="storyTitle" class="fixed inset-0 z-60 modal-backdrop flex items-center justify-center p-3 sm:p-5 hidden" onclick="if(event.target===this)closeStoryHouse()">
    <div class="rounded-3xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-violet-100 flex flex-col gap-4 max-h-[92vh] overflow-y-auto" style="background:#FBF8FF">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <span aria-hidden="true">${stickerSvg('bookOpen', 'w-8 h-8')}</span>
          <h2 id="storyTitle" data-i18n="story.title" class="m-0 text-lg font-black text-slate-800">故事屋</h2>
        </div>
        <button type="button" onclick="closeStoryHouse()" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold tap-bounce shrink-0" title="關閉" data-i18n-title="ui.close" aria-label="關閉" data-i18n-aria="ui.close">✕</button>
      </div>
      <div id="storyNow" class="hidden rounded-2xl bg-white border-2 border-violet-200 p-3 space-y-2">
        <div class="flex items-center gap-3">
          <img id="storyNowCover" alt="" class="hidden w-16 h-16 rounded-xl object-cover">
          <div class="min-w-0"><div class="text-xs font-bold text-violet-800" data-i18n="story.nowPlaying">正在播放</div><div id="storyNowTitle" class="text-base font-black text-slate-800 break-words"></div></div>
        </div>
        <audio id="storyAudio" controls preload="none" class="w-full"></audio>
        <div id="storyNowCredit"></div>
      </div>
      <div id="storyBody" class="space-y-5"></div>
    </div>
  </div>

  <!-- 小遊戲（2026-12-25）：翻牌記憶、刷牙洗手計時器、每 5 局休息提示 -->
  <div id="gameModal" role="dialog" aria-modal="true" aria-labelledby="gameTitle" class="fixed inset-0 z-60 modal-backdrop flex items-center justify-center p-3 sm:p-5 hidden" onclick="if(event.target===this)closeGame()">
    <div class="rounded-3xl max-w-lg w-full p-4 sm:p-6 shadow-2xl border border-sky-100 flex flex-col gap-3 max-h-[92vh] overflow-y-auto" style="background:#F6FBFF">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <span aria-hidden="true">${stickerSvg('peachFace', 'w-8 h-8')}</span>
          <h2 id="gameTitle" class="m-0 text-lg font-black text-slate-800">小遊戲</h2>
        </div>
        <button type="button" onclick="closeGame()" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold tap-bounce shrink-0" title="關閉" data-i18n-title="ui.close" aria-label="關閉" data-i18n-aria="ui.close">✕</button>
      </div>
      <p id="gameStatus" class="sr-only" aria-live="polite"></p>
      <div id="gameBody"></div>
    </div>
  </div>

  <!-- 圖章冊（遊戲化第二階段，2026-12-25）：今天拿到的、本月進度、特別圖章、以前各月。紀錄只存在這台裝置 -->
  <div id="stampBookModal" role="dialog" aria-modal="true" aria-labelledby="stampBookTitle" class="fixed inset-0 z-60 modal-backdrop flex items-center justify-center p-3 sm:p-5 hidden" onclick="if(event.target===this)closeStampBook()">
    <div class="rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-amber-100 flex flex-col gap-4 max-h-[88vh] overflow-y-auto" style="background:#FFFCF5">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <span aria-hidden="true">${stickerSvg('peachFace', 'w-8 h-8')}</span>
          <h2 id="stampBookTitle" data-i18n="stamp.bookTitle" class="m-0 text-lg font-black text-slate-800">我的圖章冊</h2>
        </div>
        <button type="button" onclick="closeStampBook()" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold tap-bounce shrink-0" title="關閉" data-i18n-title="ui.close" aria-label="關閉" data-i18n-aria="ui.close">✕</button>
      </div>
      <div id="stampNewBox" class="hidden rounded-2xl p-3 text-center" style="background:#FFF1E6"></div>
      <section>
        <h3 id="stampMonthTitle" class="m-0 mb-2 text-sm font-black text-slate-800"></h3>
        <div id="stampMonthGrid" class="grid grid-cols-5 gap-2 justify-items-center"></div>
      </section>
      <section id="certSection">
        <h3 class="m-0 mb-2 text-sm font-black text-slate-800" data-i18n="cert.section">我的獎狀</h3>
        <div id="certNameWrap" class="hidden mb-2">
          <label for="certName" class="block text-xs font-bold text-slate-700 mb-1" data-i18n="cert.nameLabel">孩子的名字（只存在這台手機或電腦）</label>
          <input type="text" id="certName" maxlength="12" placeholder="例如：小桃" data-i18n-placeholder="cert.namePlaceholder" oninput="certNameSave(this.value)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-peach-500 focus:outline-none">
          <div class="mt-3">
            <span class="block text-xs font-bold text-slate-700 mb-1" data-i18n="cert.photoLabel">孩子的照片（選填，只用在獎狀上，不會上傳）</span>
            <div class="flex items-center gap-2 flex-wrap">
              <img id="certPhotoThumb" alt="" class="hidden w-14 h-14 rounded-full object-cover border-2 border-peach-400">
              <input type="file" id="certPhotoInput" accept="image/*" class="sr-only peer" onchange="certPhotoPicked(this)">
              <label for="certPhotoInput" data-i18n="cert.photoPick" class="inline-flex items-center px-3 py-1.5 rounded-full bg-white border-2 border-peach-400 text-peach-700 text-xs font-black cursor-pointer tap-bounce tap-min hover:bg-peach-50 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-600">拍照或選照片</label>
              <button type="button" id="certPhotoRemove" onclick="certPhotoClear()" data-i18n="cert.photoRemove" class="hidden px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold tap-bounce tap-min">不用照片</button>
            </div>
          </div>
        </div>
        <ul id="certList" class="list-none m-0 p-0 space-y-2"></ul>
      </section>
      <section>
        <h3 class="m-0 mb-2 text-sm font-black text-slate-800" data-i18n="stamp.special">特別圖章</h3>
        <ul id="stampSpecialList" class="list-none m-0 p-0 space-y-2"></ul>
      </section>
      <section>
        <h3 class="m-0 mb-2 text-sm font-black text-slate-800" data-i18n="stamp.past">以前的月份</h3>
        <div id="stampPastMonths" class="flex flex-wrap gap-2"></div>
      </section>
      <p class="m-0 text-xs text-slate-600" data-i18n="stamp.note">圖章只存在這台手機或電腦，換裝置會重新開始。</p>
    </div>
  </div>

  <div id="calendarSubscribeModal" role="dialog" aria-modal="true" aria-labelledby="calSubTitle" class="fixed inset-0 z-60 modal-backdrop flex items-center justify-center p-3 sm:p-5 hidden select-none" onclick="if(event.target===this)closeCalendarSubscribe()">
    <div class="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl relative border border-slate-100 flex flex-col gap-3 max-h-[88vh] overflow-y-auto" onclick="event.stopPropagation()" role="dialog" aria-modal="true" aria-labelledby="calSubTitle">
      <div class="flex items-center justify-between pb-2 border-b border-slate-100">
        <h3 id="calSubTitle" class="text-base sm:text-lg font-black text-slate-800 flex items-center gap-2"><span>📆</span> <span data-i18n="cal.subscribeTitle">訂閱諾貝爾 A 班行事曆</span></h3>
        <button type="button" onclick="closeCalendarSubscribe()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold tap-bounce shrink-0" title="關閉" data-i18n-title="ui.close" aria-label="關閉" data-i18n-aria="ui.close">✕</button>
      </div>
      <p class="text-xs text-slate-600 leading-relaxed" data-i18n="cal.subscribeIntro">訂閱後，園內活動會自動出現在您手機的行事曆，有更新時自動同步。只包含諾貝爾 A 班、全園與親職活動。</p>
      <a id="calSubAppleLink" href="#" class="px-4 py-2.5 rounded-xl bg-peach-500 hover:bg-peach-600 text-white font-bold text-sm text-center shadow-sm tap-bounce" data-i18n="cal.subscribeApple">加入 iPhone／iPad／Mac 行事曆</a>
      <div class="rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-2">
        <div class="text-xs font-black text-slate-700" data-i18n="cal.subscribeGoogleTitle">Google 行事曆（Android／電腦）</div>
        <ol class="text-xs text-slate-600 leading-relaxed list-decimal pl-4 space-y-0.5">
          <li data-i18n="cal.subscribeStep1">複製下方訂閱網址</li>
          <li data-i18n="cal.subscribeStep2">電腦開啟 calendar.google.com，左側「其他日曆」旁按「＋」→「透過網址」</li>
          <li data-i18n="cal.subscribeStep3">貼上網址並按「新增日曆」</li>
        </ol>
        <div class="flex items-center gap-2">
          <input id="calSubUrl" type="text" readonly class="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-300 text-[0.6875rem] font-mono text-slate-600 bg-white" onfocus="this.select()" aria-label="訂閱網址" data-i18n-aria="cal.subscribeUrlLabel">
          <button type="button" onclick="copyCalendarSubscribeUrl()" id="btnCalSubCopy" class="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 tap-bounce shrink-0 cursor-pointer" data-i18n="cal.subscribeCopy">複製網址</button>
        </div>
      </div>
      <p class="text-[0.6875rem] text-slate-500 leading-relaxed" data-i18n="cal.subscribeNote">活動以「全天事件」顯示，時間與地點請看活動備註。Apple 行事曆約數小時內同步；Google 行事曆的更新可能需要 12～24 小時才會出現。</p>
    </div>
  </div>

  <div id="fullDriveLinksModal" role="dialog" aria-modal="true" aria-label="完整 Google Drive 照片連結" class="fixed inset-0 z-60 modal-backdrop flex items-center justify-center p-3 sm:p-5 hidden select-none" onclick="handleFullDriveModalBackdrop(event)">
    <div class="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl relative border border-slate-100 flex flex-col gap-4 max-h-[85vh] overflow-y-auto" onclick="event.stopPropagation()">
      <!-- 標題與關閉按鈕 -->
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="text-xl sm:text-2xl shrink-0">📂</span>
          <div>
            <h3 class="text-base sm:text-lg font-black text-slate-800 tracking-tight">完整 Google Drive 照片連結</h3>
            <p class="text-[0.6875rem] sm:text-xs text-slate-500 font-bold">點擊月份標籤，即可於新分頁開啟該月照片</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" id="btnToggleFullDriveSort" onclick="toggleFullDriveSortOrder()" class="text-[0.6875rem] font-bold text-teal-600 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 px-2.5 py-1 rounded-full transition-colors flex items-center gap-1 cursor-pointer tap-bounce" title="切換排序 (由新到舊 / 由舊到新)" data-i18n-title="ui.fullDriveSortTitle">
            <span>⇅</span>
            <span id="txtFullDriveSortOrder">由新到舊</span>
          </button>
          <button type="button" onclick="closeFullDriveLinksModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-base tap-bounce shrink-0 cursor-pointer" title="關閉" data-i18n-title="ui.close">
            ✕
          </button>
        </div>
      </div>

      <!-- 月份連結清單容器 (細實線分隔) -->
      <div id="fullDriveMonthlyLinksList" class="divide-y divide-slate-200/90 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
        <!-- JS 動態插入月份連結標籤 -->
      </div>

      <!-- 底部提示說明 -->
      <div class="text-[0.6875rem] text-slate-500 text-center font-medium pt-1">
        ※ 幼兒園每月活動完整原圖，持續更新收錄中
      </div>
    </div>
  </div>

  <!-- ==================== 唱跳音符 玻璃播放視窗 ==================== -->
  <div id="songPlayerModal" role="dialog" aria-modal="true" aria-labelledby="songPlayerTitle" class="fixed inset-0 z-60 flex items-center justify-center p-2 sm:p-4 select-none hidden" style="background: rgba(15,23,42,0.55); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);" onclick="handleSongPlayerBackdrop(event)">
    <div id="songPlayerPanel" class="song-player-panel rounded-3xl border border-white/30 shadow-2xl p-3 sm:p-5 text-white flex flex-col gap-3" style="background: linear-gradient(135deg, rgba(255,255,255,0.24), rgba(255,255,255,0.08)); backdrop-filter: blur(24px) saturate(160%); -webkit-backdrop-filter: blur(24px) saturate(160%);" onclick="event.stopPropagation()" role="dialog" aria-modal="true" aria-labelledby="songPlayerTitle">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-2 min-w-0 flex-wrap">
          <span id="songPlayerCategory" class="text-[0.6875rem] font-extrabold px-2.5 py-0.5 rounded-full shrink-0"></span>
          <span id="songPlayerDuration" class="text-[0.6875rem] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white shrink-0 hidden"></span>
          <span id="songPlayerQueueBadge" class="text-[0.6875rem] font-bold text-fuchsia-100 bg-fuchsia-900/60 border border-fuchsia-400/40 px-2 py-0.5 rounded-full shrink-0 hidden"></span>
          <h3 id="songPlayerTitle" class="text-base sm:text-lg font-black truncate"></h3>
        </div>
        <button type="button" onclick="closeSongPlayer()" class="w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center font-bold text-lg tap-bounce shrink-0 cursor-pointer" title="關閉 (Esc)" data-i18n-title="ui.closeEsc" aria-label="關閉" data-i18n-aria="ui.close">✕</button>
      </div>

      <div class="relative">
        <div id="songPlayerHolder" class="w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-lg"></div>
        <div id="songPlayerError" class="hidden absolute inset-0 rounded-2xl bg-slate-900/90 flex flex-col items-center justify-center gap-2 text-center p-4">
          <div class="text-3xl">😢</div>
          <div class="text-sm font-bold" data-i18n="ui.playerError">這支影片無法在這裡播放</div>
          <a id="songPlayerOpenYoutube" href="#" target="_blank" rel="noopener noreferrer" class="px-4 py-1.5 rounded-full bg-white text-fuchsia-700 text-xs font-black tap-bounce" data-i18n="ui.playerOpenYoutube">到 YouTube 觀看 ↗</a>
        </div>
      </div>

      <!-- 播放器底部控制列 (包含隊列上一首/下一首、隨機、循環與下載) -->
      <div class="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 px-1 pt-1">
        <!-- 播放控制：上一首 / 下一首 -->
        <div id="songPlayerNavControls" class="flex items-center gap-1.5 sm:gap-2">
          <button type="button" id="btnPlayerPrev" onclick="playPrevSongInQueue()" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1 tap-bounce cursor-pointer" title="上一首" data-i18n-title="ui.playerPrev">
            <span>⏮</span> <span class="hidden sm:inline" data-i18n="ui.playerPrev">上一首</span>
          </button>
          <button type="button" id="btnPlayerNext" onclick="playNextSongInQueue()" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1 tap-bounce cursor-pointer" title="下一首" data-i18n-title="ui.playerNext">
            <span class="hidden sm:inline" data-i18n="ui.playerNext">下一首</span> <span>⏭</span>
          </button>
        </div>

        <!-- 模式開關：隨機與循環（可單獨或合併啟用） -->
        <div class="flex items-center gap-2">
          <button type="button" id="songModalShuffleBtn" onclick="toggleSongShuffle()" class="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer bg-white/15 hover:bg-white/25 text-white" title="隨機播放開關" data-i18n-title="ui.playerShuffleTitle">
            <span>🔀</span> <span class="hidden sm:inline" data-i18n="ui.playerShuffle">隨機</span>
          </button>
          <button type="button" id="songModalRepeatBtn" onclick="toggleSongRepeatList()" class="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer bg-white/15 hover:bg-white/25 text-white" title="循環播放開關" data-i18n-title="ui.playerRepeatTitle">
            <span>🔁</span> <span class="hidden sm:inline" data-i18n="ui.playerRepeat">循環</span>
          </button>
        </div>

        <!-- 右側：全螢幕（瀏覽器不支援對網頁元素全螢幕時隱藏，例如 iPhone Safari；影片內建的 YouTube 全螢幕鈕仍可用） -->
        <button type="button" id="songPlayerFullscreen" onclick="toggleSongPlayerFullscreen()" class="hidden w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center tap-bounce transition-colors ml-auto sm:ml-0 cursor-pointer" title="全螢幕" aria-label="全螢幕" data-i18n-title="ui.playerFullscreen" data-i18n-aria="ui.playerFullscreen">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/></svg>
        </button>
      </div>
    </div>
  </div>

  <!-- ==================== 單張照片大圖檢視 (PHOTO VIEWER) ==================== -->
  <div id="photoViewerModal" role="dialog" aria-modal="true" aria-label="照片檢視" class="fixed inset-0 z-70 bg-black/95 flex flex-col items-center justify-between p-3 sm:p-5 select-none hidden" onclick="handlePhotoViewerBackdropClick(event)">
    <!-- 頂部工具列 -->
    <div class="w-full max-w-5xl flex items-center justify-between z-20 text-white shrink-0">
      <div class="flex items-center gap-2 sm:gap-3">
        <button id="photoAutoPlayBtn" onclick="togglePhotoAutoPlay()" class="text-white text-xs font-bold px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 flex items-center gap-1.5 backdrop-blur-md tap-bounce transition-all" title="自動播放幻燈片 (每 3 秒自動換張)" data-i18n-title="ui.viewerAutoPlayTitle">
          <span id="photoAutoPlayIcon">▶</span>
          <span id="photoAutoPlayText">Auto Play</span>
        </button>
        <span id="photoViewerCounter" class="text-xs sm:text-sm font-bold text-white/80 bg-white/10 px-3 py-1 rounded-full backdrop-blur-md">1 / 1</span>
      </div>
      <button onclick="closePhotoViewer()" class="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center font-bold text-lg backdrop-blur-md tap-bounce transition-colors" title="關閉 (Esc)" data-i18n-title="ui.closeEsc">
        ✕
      </button>
    </div>

    <!-- 中間大圖與左右導覽 -->
    <div class="relative w-full flex-1 min-h-0 flex items-center justify-center p-1 sm:p-4 overflow-hidden">
      <!-- 載入中動畫 -->
      <div id="photoViewerSpinner" class="absolute inset-0 flex flex-col items-center justify-center gap-2 pointer-events-none z-10 hidden">
        <div class="w-10 h-10 border-4 border-white/20 border-t-teal-400 rounded-full animate-spin"></div>
        <span class="text-xs font-bold text-white/80 tracking-wider" data-i18n="ui.viewerLoading">載入高畫質相片中...</span>
      </div>

      <!-- 上一張按鈕 -->
      <button id="photoViewerPrevBtn" onclick="navigatePhoto(-1)" class="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-white/20 hover:bg-white/35 active:scale-95 text-white flex items-center justify-center font-black text-xl sm:text-2xl backdrop-blur-md transition-all z-20 shadow-lg tap-bounce" title="上一張 (鍵盤 ← 鍵)" data-i18n-title="ui.viewerPrev">
        ❮
      </button>

      <!-- 核心大圖 -->
      <img id="photoViewerImg" src="" alt="相簿照片" class="max-w-full max-h-full object-contain rounded-2xl shadow-2xl transition-opacity duration-200" data-i18n-alt="ui.viewerAlt">
      <!-- 影片：Google 雲端硬碟內建播放器（內嵌預覽）；一般相片時隱藏 -->
      <iframe id="photoViewerVideo" src="about:blank" class="hidden w-full max-w-5xl h-full max-h-full rounded-2xl bg-black border-0 shadow-2xl" allow="autoplay; fullscreen" allowfullscreen title="影片"></iframe>

      <!-- 下一張按鈕 -->
      <button id="photoViewerNextBtn" onclick="navigatePhoto(1)" class="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-white/20 hover:bg-white/35 active:scale-95 text-white flex items-center justify-center font-black text-xl sm:text-2xl backdrop-blur-md transition-all z-20 shadow-lg tap-bounce" title="下一張 (鍵盤 → 鍵)" data-i18n-title="ui.viewerNext">
        ❯
      </button>
    </div>

    <!-- 底部照片標題列 -->
    <div class="w-full max-w-2xl text-center z-20 shrink-0 pt-2 pb-1">
      <div id="photoViewerTitle" class="text-xs sm:text-sm font-medium text-white/80 truncate px-4"></div>
      <a id="photoViewerDriveLink" href="#" target="_blank" rel="noopener noreferrer" class="hidden inline-block mt-1 text-[0.6875rem] font-bold text-teal-300 hover:text-teal-200 underline underline-offset-2" data-i18n="ui.viewerOpenDrive">影片無法播放？在 Google 雲端硬碟開啟 ↗</a>
    </div>
  </div>

  <!-- ==================== 編輯相簿 Modal (ALBUM MODAL) ==================== -->
  <div id="editAlbumModal" role="dialog" aria-modal="true" aria-label="編輯活動相簿資訊" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-3 sm:p-5 hidden">
    <div class="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 relative border border-slate-200">
      <button onclick="closeEditAlbumModal()" class="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-base tap-bounce">
        ✕
      </button>
      <div class="flex items-center gap-2">
        <span class="text-xl">✏️</span>
        <h3 class="font-black text-slate-800 text-base sm:text-lg">編輯活動相簿資訊</h3>
      </div>

      <form id="editAlbumForm" onsubmit="event.preventDefault(); handleSaveAlbumInfo(event)" class="space-y-3.5">
        <input type="hidden" id="editAlbum-id">


        <div>
          <label for="editAlbum-category" class="block text-xs font-bold text-slate-700 mb-1">活動類別 *</label>
          <select id="editAlbum-category" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold focus:border-teal-500 focus:outline-none">
            <!-- JS 動態載入 AlbumCategories -->
          </select>
        </div>

        <div>
          <label for="editAlbum-title" class="block text-xs font-bold text-slate-700 mb-1">活動主題名稱 *</label>
          <input type="text" id="editAlbum-title" required class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:border-teal-500 focus:outline-none" placeholder="如：牙齒塗氟日口腔檢查">
        </div>

        <div class="bg-teal-50/60 p-3 rounded-2xl border border-teal-200/80 text-[0.6875rem] text-teal-800">
          💡 儲存後將同步更新 Google Sheets《Albums》試算表與 Google Drive 資料夾名稱。
        </div>

        <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="closeEditAlbumModal()" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold tap-bounce">
            取消
          </button>
          <button type="submit" id="btnSaveAlbumInfo" class="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm tap-bounce flex items-center gap-1.5">
            <span>💾</span> 儲存相簿資訊
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- ==================== 全域提示訊息 TOAST ==================== -->
  <div id="toast" role="status" aria-live="polite" aria-atomic="true" class="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-6 left-1/2 -translate-x-1/2 z-70 bg-slate-800 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 transition-all opacity-0 pointer-events-none transform translate-y-3">
    <span id="toastIcon">✨</span>
    <span id="toastMsg"></span>
  </div>

  <!-- ==================== 頁尾 FOOTER ==================== -->
  <footer class="bg-white border-t border-rose-100/80 py-6 px-4 mt-12 text-center text-xs text-slate-500 space-y-1">
    <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
      <!-- LINE 連結（後台「介面標題」填了 https 網址才顯示；圖示是內建 SVG，不載入外部圖片） -->
      <span id="footerLineWrap" class="hidden">
        <a id="footerLine" href="#" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 font-bold text-sm text-emerald-600 hover:underline tap-bounce">
          <svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#06C755"/><ellipse cx="12" cy="11" rx="7.4" ry="5.8" fill="#FFFFFF"/><path d="M9.5 15.5L8.2 19L12.2 16.3Z" fill="#FFFFFF"/><rect x="7.6" y="9.9" width="8.8" height="2.2" rx="1.1" fill="#06C755"/></svg>
          <span>Line@</span>
        </a>
      </span>
      <p id="footerContact" data-site-title="footerContact" class="font-bold text-sm text-rose-600 tracking-wide wrap-any">TEL：02-2668-8249｜FAX：02-2668-8245</p>
    </div>
    <p id="footerMotto" data-site-title="footerMotto" class="wrap-any">用愛陪伴孩子成長的每一步</p>
  </footer>

  <!-- 列印本週菜單用的容器（螢幕隱藏；列印時只輸出這一塊） -->
  <!-- 手機底部導覽列（< 768px）：4 個常用頁面＋「更多」；項目由後台「密碼與設定」決定（Settings!MOBILE_NAV_TABS） -->
  <nav id="mobileBottomNav" class="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-rose-100 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]" style="padding-bottom: env(safe-area-inset-bottom)" aria-label="主要頁面" data-i18n-aria="nav.bottomAria">
    <div id="mobileBottomNavItems" class="grid grid-cols-5"></div>
  </nav>
  <div id="mobileMoreSheet" class="hidden md:hidden fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-labelledby="mobileMoreTitle">
    <div class="absolute inset-0 bg-slate-900/40" onclick="closeMobileMore()"></div>
    <div class="absolute bottom-0 inset-x-0 bg-white rounded-t-3xl shadow-2xl p-4 space-y-3" style="padding-bottom: calc(1rem + env(safe-area-inset-bottom))">
      <div class="flex items-center justify-between">
        <h3 id="mobileMoreTitle" class="text-base font-black text-slate-800" data-i18n="nav.more">更多</h3>
        <button type="button" onclick="closeMobileMore()" class="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold tap-bounce" aria-label="關閉" data-i18n-aria="ui.close">✕</button>
      </div>
      <div id="mobileMorePages" class="grid grid-cols-3 gap-2"></div>
      <div id="mobileMoreTools" class="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100"></div>
    </div>
  </div>
  <div id="printMenuArea" aria-hidden="true"></div>
  <div id="printTransitionArea" aria-hidden="true"></div>

  <!-- ==================== 前端邏輯 JS SCRIPT ==================== -->
  <script>
    // ==================== 多語系 i18n 字典系統 ====================
    const I18N = {
      'zh-TW': {
        nav: {
          menu: '選單導覽',
          pin: '釘選選單',
          daily: '班級日常',
          themes: '主題活動',
          tasks: '學期任務',
          transition: '幼小銜接',
          albums: '影像記錄',
          songs: '唱跳音符',
          docs: '常用文件',
          admin: '管理後台',
          bigText: '大字',
          more: '更多',
          hasNew: '有新內容',
          bottomAria: '主要頁面',
          collapse: '收合選單',
          toggleTitle: '展開／收合選單',
          bigTextTitle: '放大／還原文字大小',
          langToggle: 'English',
          langTitle: '切換為英文 / Switch to English'
        },
        header: {
          foundation: '三之三生命教育基金會',
          school: '新北市桃子腳非營利幼兒園',
          class: '諾貝爾 A 班',
          adminActive: '管理員已登入',
          logout: '登出',
          syncing: '雲端資料同步中...'
        },
        cert: {
          title: '桃子獎狀',
          section: '我的獎狀',
          empty: '一個月集滿 20 枚圖章，或完成這學期全部任務，就能領桃子獎狀！',
          nameLabel: '孩子的名字（只存在這台手機或電腦）',
          namePlaceholder: '例如：小桃',
          defaultName: '桃子森林小探險家',
          monthLine1: '在 {m}',
          monthLine2: '集滿了 {n} 枚森林圖章！',
          monthCheer: '每天都來森林探險，真了不起！',
          semLine1: '在 {s}',
          semLine2: '完成了全部 {n} 個學期任務！',
          semCheer: '和家人一起努力，真棒！',
          monthItem: '{m}獎狀',
          semItem: '{s}獎狀',
          download: '存成圖片',
          newMonth: '集滿 20 枚了！到下面「我的獎狀」領桃子獎狀',
          semToast: '全部完成！到圖章冊領學期桃子獎狀',
          getCert: '領桃子獎狀',
          issued: '{d} 頒發',
          saveFail: '圖片做不出來，請換個瀏覽器再試',
          photoLabel: '孩子的照片（選填，只用在獎狀上，不會上傳）',
          photoPick: '拍照或選照片',
          photoRemove: '不用照片',
          photoFail: '讀不到這張照片，請換一張試試',
          print: '列印'
        },
        stamp: {
          todayTitle: '今日圖章',
          todayOpen: '點一下拆開',
          todayMany: '可以拆 {n} 個！',
          todayGot: '今天拿到：{name}',
          bookTitle: '我的圖章冊',
          bookBtn: '我的圖章冊',
          newTitle: '今天拿到的圖章',
          monthTitle: '{m}：{n} / {goal} 枚',
          full: '集滿了！',
          special: '特別圖章',
          specialEmpty: '節日和特殊活動的時候來看看，會有限定圖章喔！',
          past: '以前的月份',
          pastEmpty: '這是第一個月，加油！',
          pastItem: '{m}：{n} 枚',
          event: '活動章',
          task: '任務章',
          unit: '枚',
          note: '圖章只存在這台手機或電腦，換裝置會重新開始。'
        },
        story: {
          title: '故事屋',
          open: '聽故事、英文小耳朵、更多好故事',
          zhTitle: '華語故事（直接播放）',
          enTitle: '英文小耳朵：伊索寓言',
          enNote: '英文朗讀，每段約 4～7 分鐘，有好幾則寓言',
          moreTitle: '更多好故事：文化部兒童文化館',
          mocNote: '點了會另開新分頁，到文化部「兒童文化館」網站聽故事（免費、免註冊）。',
          play: '播放',
          nowPlaying: '正在播放',
          changed: '標題改為繁體字',
          by: '文：',
          illus: '圖：',
          trans: '譯：',
          read: '朗讀：',
          source: '來源：',
          license: '授權：',
          aesopRead: 'LibriVox 志工朗讀',
          pd: '公共領域',
          gotStamp: '聽完一個故事，拿到今天的故事章！'
        },
        game: {
          title: '小遊戲',
          memory: '翻牌記憶',
          timer: '刷牙洗手',
          pickLevel: '選一個難度',
          easy: '簡單（3 對）',
          normal: '普通（6 對）',
          hard: '困難（8 對）',
          cardHidden: '第 {n} 張，蓋著',
          moves: '翻了 {n} 次',
          matched: '找到一對了！',
          win: '過關了！一共翻了 {n} 次',
          gotStamp: '拿到今天的遊戲章，收進圖章冊囉！',
          again: '再玩一次',
          back: '換一個',
          restTitle: '玩了 5 局囉！',
          restBody: '讓眼睛休息一下，看看遠方、喝口水吧！',
          restOk: '好，休息一下',
          parentAsk: '家長同意再玩，請回答：{a} + {b} = ?',
          parentWrong: '答案不對喔，請家長再試一次',
          pickTimer: '現在要做什麼？',
          brush: '刷牙 2 分鐘',
          wash: '洗手 30 秒',
          start: '開始',
          pause: '暫停',
          resume: '繼續',
          stop: '結束',
          done: '完成了！好棒！',
          stepOf: '第 {i} / {n} 步',
          name_memory: '翻牌記憶',
          name_brush: '刷牙',
          name_wash: '洗手',
          name_story: '聽故事',
          b1: '刷上排牙齒的外面',
          b2: '刷上排牙齒的裡面',
          b3: '刷下排牙齒的外面',
          b4: '刷下排牙齒的裡面',
          b5: '刷咬東西的那一面',
          b6: '輕輕刷刷舌頭',
          w1: '內：手心對手心搓一搓',
          w2: '外：手心搓手背',
          w3: '夾：手指交叉搓一搓',
          w4: '弓：手指彎起來搓',
          w5: '大：握住大拇指轉一轉',
          w6: '立：指尖在手心搓一搓',
          w7: '腕：搓一搓手腕'
        },
        speak: {
          read: '唸給我聽',
          stop: '停止',
          events: '活動有',
          noMenu: '菜單還沒公布'
        },
        sound: {
          on: '音效：開',
          off: '音效：關',
          tile: '音效',
          tileOn: '（開）',
          tileOff: '（關）'
        },
        forest: {
          title: '桃子森林',
          simple: '簡潔模式',
          restore: '回到森林首頁',
          morning: '早安！',
          afternoon: '午安！',
          evening: '晚安！',
          newN: '今天森林裡有 {n} 則新消息，一起去看看吧！',
          noNew: '消息都看過囉，去森林小路逛逛吧！',
          boardTitle: '森林公告板',
          boardEmpty: '目前沒有新消息',
          newBadge: '新',
          spot: '焦點',
          mapLabel: '森林小路地圖',
          stopCalendar: '冒險日曆',
          stopMenu: '今日菜單',
          stopAlbums: '回憶寶箱',
          stopSongs: '音樂島',
          stopTasks: '學期任務'
        },
        today: {
          today: '今天',
          tomorrow: '明天',
          nextSchool: '下一個上課日',
          weekdays: ['日', '一', '二', '三', '四', '五', '六'],
          dateFmt: '{m}/{d}（{w}）',
          noEvent: '常態在園作息',
          holiday: '放假在家，好好休息',
          lunch: '午餐',
          snack: '點心',
          snackMorning: '早點',
          snackFruit: '水果',
          snackAfternoon: '午點',
          noMenu: '菜單尚未公布',
          expand: '展開完整內容',
          collapse: '收合',
          menuStaple: '主食',
          menuMain: '主菜',
          menuSide: '副菜',
          menuSoup: '湯品',
          menuNote: '備註',
          kitchen: '幸福廚房',
          birthday: '慶生'
        },
        cal: {
          prevWeek: '上一週',
          nextWeek: '下一週',
          prevMonth: '上個月',
          nextMonth: '下個月',
          todayBtn: '今天',
          dayView: '單日點選',
          weekView: '查看本週',
          monthView: '本月總覽',
          weekdays: ['週日', '週一', '週二', '週三', '週四', '週五', '週六'],
          legendNobel: '諾貝爾 A 班',
          legendAllSchool: '全園活動',
          legendTheme: '班級主題',
          legendImportant: '重要活動',
          legendSnack: '每日點心／餐點',
          legendKitchen: '幸福廚房日',
          legendBirthday: '當月慶生日',
          spotlightTag: '焦點活動',
          spotlightEnlarge: '放大查看',
          spotlightSlideInterval: '⏱️ 5s 輪播',
          spotlightPause: '暫停輪播',
          spotlightResume: '繼續輪播',
          todayEventsTitle: '當日活動與行程',
          todayEventsSub: '依全園及諾A班行事曆安排',
          semesterThemePrefix: '本期學期主題：',
          todayMenuTitle: '每日營養美味菜單',
          todayMenuSub: '用心烹調・均衡健康守護',
          foodSafetyPass: '食安檢核合格',
          nutriCheckTitle: '營養類別檢核：',
          nutriGrain: '🌾 全穀雜糧',
          nutriProtein: '🥩 豆魚蛋肉',
          nutriVeg: '🥦 有機蔬菜',
          nutriFruit: '🍎 當季水果',
          menuNote: '註：本園餐點未使用主管機關公告之不合格油品。配合當令食材適時調整。',
          weekOverviewTitle: '本週生活與餐點總覽',
          weekNoData: '本週沒有供餐，也沒有行事曆活動。',
          backToDayView: '返回單日點選',
          printWeekMenu: '列印本週菜單',
          subscribeBtn: '訂閱行事曆',
          subscribeTitle: '訂閱諾貝爾 A 班行事曆',
          subscribeIntro: '訂閱後，園內活動會自動出現在您手機的行事曆，有更新時自動同步。只包含諾貝爾 A 班、全園與親職活動。',
          subscribeApple: '加入 iPhone／iPad／Mac 行事曆',
          subscribeGoogleTitle: 'Google 行事曆（Android／電腦）',
          subscribeStep1: '複製下方訂閱網址',
          subscribeStep2: '電腦開啟 calendar.google.com，左側「其他日曆」旁按「＋」→「透過網址」',
          subscribeStep3: '貼上網址並按「新增日曆」',
          subscribeUrlLabel: '訂閱網址',
          subscribeCopy: '複製網址',
          subscribeCopied: '已複製訂閱網址',
          subscribeCopyFail: '無法自動複製，請長按網址欄位手動複製',
          subscribeNote: '活動以「全天事件」顯示，時間與地點請看活動備註。Apple 行事曆約數小時內同步；Google 行事曆的更新可能需要 12～24 小時才會出現。',
          printNoMenu: '本週尚無菜單資料可列印',
          printTitle: '本週菜單',
          fileMenu: '本週菜單（{range}）',
          printColDate: '日期',
          printColMorning: '早點',
          printColFruit: '水果',
          printColLunch: '午餐',
          printColAfternoon: '午點',
          printColNote: '備註'
        },
        themes: {
          title: '主題活動成果',
          subtitle: '記錄每週主題探索與學習成長的軌跡',
          allSemesters: '全部學期',
          expandAll: '全部展開',
          collapseAll: '全部折疊',
          viewKid: '小朋友看',
          viewParent: '家長看',
          viewLabel: '主題活動的看法',
          kidHint: '現在是「小朋友看」：只有照片和一句話。想看課程目標，請按「家長看」。',
          empty: '目前還沒有主題活動紀錄喔',
          activityGoal: '活動目標',
          courseGoal: '課程目標',
          overviewTitle: '{semester} 主題架構圖'
        },
        tasks: {
          title: '學期任務',
          subtitle: '這學期，我們和孩子一起努力的小目標',
          empty: '這學期的任務還在準備中，請稍後再來看看',
          overviewTitle: '{semester} 學期任務總覽',
          groupClass: '班級小任務',
          groupParent: '家長配合事項',
          groupClassSub: '孩子在班上一起練習的 {n} 件事',
          groupParentSub: '在家一起做的 {n} 件事',
          semesterLabel: '學期',
          doneBtn: '我們完成了',
          doneOn: '完成了！已蓋任務章',
          doneToast: '太棒了！任務章蓋好了，收進圖章冊囉',
          progress: '這學期完成 {n} / {m} 個任務'
        },
        transition: {
          title: '幼小銜接',
          subtitle: '陪孩子從幼兒園，穩穩走進小學一年級',
          yearLabel: '學年度',
          viewPlan: '銜接計畫',
          viewArticle: '為什麼重要',
          planIntro: '這是園方今年為大班孩子安排的銜接計畫。標示「在家」和「一起」的項目可以勾選，勾選只記在這台手機或電腦上，也能列印成 PDF 貼在家裡。',
          filterAll: '全部',
          filterHome: '在家陪伴',
          filterSchool: '在園練習',
          kindSchool: '在園',
          kindHome: '在家',
          kindBoth: '一起',
          kindSchoolTitle: '幼兒園安排的練習',
          kindHomeTitle: '家長可以在家陪伴的事',
          kindBothTitle: '園所與家庭一起陪孩子培養的能力',
          progressLabel: '我們家的進度',
          habitTitle: '我的好習慣打卡表',
          habitSub: '連續 4 週，做到就在格子裡打勾 ✓；灰色格子不用打卡。',
          printOpen: '列印…',
          printPanelTitle: '列印',
          printPanelIntro: '選一份來列印，也可以在列印視窗存成 PDF。',
          printDescCheck: '全部項目，已勾選的會印成 ☑',
          printDescBlank: '全部項目，方框都是空的',
          printDescHabit4: '5 個好習慣 × 4 週，附小獎勵欄',
          printDescHabit1: '5 個好習慣 × 1 週，格子較大',
          orientPortrait: 'A4 直式',
          orientLandscape: 'A4 橫式',
          printTipSafari: '用 Safari 列印橫式（打卡表）時，請在列印視窗把方向選成「橫向」；Chrome、Edge 會自動選好。',
          printTipFile: '存成 PDF 時，檔名會自動是項目名稱，不會互相覆蓋。',
          fileCheck: '幼小銜接計畫（含勾選）',
          fileBlank: '幼小銜接計畫（空白）',
          fileHabit4: '好習慣打卡表（四週）',
          fileHabit1: '好習慣打卡表（單週）',
          habitTitle1: '我的好習慣打卡表（單週）',
          habitSub1: '這一週，做到就在格子裡打勾 ✓；灰色格子不用打卡。',
          habitName: '姓名',
          habitStart: '開始日期',
          habitDate: '______ 年 ____ 月 ____ 日',
          habitColumn: '好習慣',
          habitWeek: '第 {n} 週',
          habitDays: '一,二,三,四,五,六,日',
          habitRewardTitle: '🎁 小獎勵',
          habitRewardLine: '集滿 ______ 個勾，我想要：',
          clearChecks: '清除勾選',
          clearConfirm: '要清除這台裝置上的所有勾選嗎？',
          cleared: '已清除勾選',
          checkAria: '完成：{text}',
          planEmpty: '銜接計畫還在準備中，請稍後再來看看',
          articleEmpty: '文章整理中，請稍後再來看看',
          printTitle: '幼小銜接計畫',
          printSub: '方框可打勾（✓＝已完成）；「在園」為幼兒園安排的練習，僅供參考。',
          printNote: '新北市桃子腳非營利幼兒園・諾貝爾 A 班',
          printEmpty: '目前沒有可以列印的計畫項目',
          source: '出處',
          readOriginal: '閱讀原文',
          pointsTitle: '文章重點',
          bubblesTitle: '孩子心裡的聲音'
        },
        albums: {
          title: '影像記錄',
          subtitle: '紀錄寶貝在幼兒園成長探索的點滴歡笑！',
          browseDrive: '開啟 Google Drive 相簿',
          refreshBtn: '重新整理',
          searchPlaceholder: '搜尋相簿主題名稱或關鍵字...',
          resetBtn: '重設',
          loading: '正在讀取雲端相簿資料夾...',
          driveLinkBtn: '桃子腳幼兒園 完整 Google Drive 照片連結',
          allCats: '全部'
        },
        songs: {
          title: '唱跳音符',
          subtitle: '跟著旋律一起唱唱跳跳，在家也能複習幼兒園的歌曲與律動！',
          browseDrive: '開啟 Google Drive 音樂資料夾',
          refreshBtn: '重新整理',
          searchPlaceholder: '搜尋歌名或關鍵字...',
          selectAll: '全選目前歌曲',
          resetBtn: '重設',
          selectAllTitle: '全選/取消全選',
          playBtnTitle: '播放歌曲'
        },
        docs: {
          title: '常用文件',
          subtitle: '提供請假單、用藥委託單、學期行事曆與幼兒園作息手冊，方便家長線上預覽與列印。',
          clickToPreview: '點擊可立即下載或直接預覽',
          allDocs: '全部文件',
          downloadBtn: '下載文件'
        },
        admin: {
          loginTitle: '管理員身分驗證',
          pwdPlaceholder: '請輸入管理員密碼...',
          loginBtn: '確認進入管理後台',
          title: '諾貝爾 A 班 內容管理中心',
          authenticated: '已認證',
          tabEvents: '📅 行事曆活動管理',
          tabMenu: '🍱 每日菜單管理',
          tabUploadPhoto: '📸 相簿批次上傳',
          tabSongs: '🎵 唱跳音符管理',
          tabUploadDoc: '📂 常用文件管理',
          tabThemes: '📚 主題活動',
          tabTasks: '🎯 學期任務',
          tabTransition: '🎒 幼小銜接',
          tabSpotlight: '🌟 焦點活動管理',
          tabTranslations: '🌐 英文對照',
          tabSettings: '⚙️ 密碼與設定',
          groupDaily: '📅 日常更新',
          groupMedia: '🖼️ 影音與文件',
          groupSemester: '📚 學期課程',
          groupSystem: '⚙️ 系統'
        },
        footer: {
          motto: '用愛陪伴孩子成長的每一步'
        },
        ui: {
          spotlightDefaultTitle: "桃子腳幼兒園 焦點活動",
          spotlightToday: "本日焦點",
          spotlightUpcoming: "即將到來",
          spotlightEnded: "活動結束",
          spotlightDuration: "⏱️ {n}s 輪播",
          spotlightPlayMedia: "🎬 播放影音",
          spotlightModalTitle: "焦點活動攻略圖",
          spotlightModalDesc: "請務必留意焦點活動提醒與須知！",
          spotlightDotTitle: "切換至第 {n} 個焦點活動",
          spotlightPrev: "上一個焦點活動 (鍵盤 ← 鍵)",
          spotlightNext: "下一個焦點活動 (鍵盤 → 鍵)",
          spotlightImgAlt: "焦點活動",
          spotHistBtn: "歷史焦點",
          spotNone: "目前沒有焦點活動",
          spotHistTitle: "歷史焦點",
          spotHistSub: "最近一季已結束的焦點活動",
          spotHistSearch: "搜尋標題、標籤或內容…",
          spotHistEmpty: "目前還沒有歷史焦點",
          spotHistNoMatch: "沒有符合的活動",
          spotHistBack: "‹ 返回列表",
          spotHistPrev: "上一則（較新，鍵盤 ← 鍵）",
          spotHistNext: "下一則（較舊，鍵盤 → 鍵）",
          spotHistPrevAria: "上一則（較新）",
          spotHistNextAria: "下一則（較舊）",
          spotHistMonth: "{y} 年 {m} 月",
          spotHistVideo: "🎬 影片",
          slidePrev: "上一張 (鍵盤 ← 鍵)",
          slideNext: "下一張 (鍵盤 → 鍵)",
          guideAlt: "活動攻略",
          close: "關閉",
          closeEsc: "關閉 (Esc)",
          loading: "正在連線至雲端讀取最新資料庫，請稍候...",
          logoAlt: "三之三生命教育基金會",
          linkedSubtitle: "生活動態與餐點資訊",
          skipToMain: '跳到主要內容',
          calDotNobel: "諾貝爾 A 班活動",
          calDotSchool: "全園活動",
          calDotClass: "班級主題",
          calDotImportant: "重要活動",
          albumPhotoCount: "{n} 張",
          albumVideoCount: "{n} 部",
          albumRecounting: "正在重新計算相簿張數與影片數（{i}/{n}）…",
          albumRecountDone: "已重新計算 {n} 本相簿的張數與影片數（{c} 本有變動）",
          albumRecountFail: "，{f} 本失敗",
          albumPhotosTotal: "（共 {n} 張）",
          albumPhotosTotalMixed: "（共 {n} 張・{m} 部影片）",
          viewerOpenDrive: "影片無法播放？在 Google 雲端硬碟開啟 ↗",
          albumModalDefault: "相簿照片",
          albumDefaultTitle: "活動相簿",
          albumDefaultCategory: "活動記錄",
          albumNoPhotos: "此相簿目前無照片檔案。",
          albumLoadingPhotos: "讀取相簿照片中...",
          skelLoading: "正在載入最新資料…",
          loadFailTitle: "暫時連不上雲端資料",
          loadFailBody: "可能是網路不穩或伺服器忙碌，所以還看不到班級的活動、菜單與相簿。請稍後再試一次。",
          loadRetry: "🔄 重新載入",
          waitElapsed: "已等待 {s} 秒",
          newBadge: "NEW",
          newBadgeTitle: "近 7 天內新增或更新",
          appRefresh: "重新整理",
          waitRetry: "網路較慢，正在重試（{n}/{max}）",
          waitBigAlbum: "大型相簿第一次開啟會比較久，請稍候",
          thumbProgress: "縮圖載入 {i} / {n}",
          photoAlt: "照片",
          viewerAlt: "相簿照片",
          viewerLoading: "載入高畫質相片中...",
          viewerPrev: "上一張 (鍵盤 ← 鍵)",
          viewerNext: "下一張 (鍵盤 → 鍵)",
          viewerAutoPlayTitle: "自動播放幻燈片 (每 3 秒自動換張)",
          autoPlay: "自動播放",
          autoStop: "停止",
          drivePhotosTitle: "查看桃子腳幼兒園各月份完整 Google Drive 照片",
          fullDriveSortTitle: "切換排序 (由新到舊 / 由舊到新)",
          resultPhotoAlt: "成果照片",
          songDownloadTitle: "下載音樂檔",
          songDownloadAria: "下載 {title} 音樂檔",
          songSelectTitle: "勾選此歌曲加入播放清單",
          songPlayAria: "播放 {title}",
          songUncategorized: "未分類",
          songUntitled: "未命名歌曲",
          songNoMatch: "目前沒有符合篩選條件的歌曲",
          songAutoSelected: "已為您選取目前全部 {n} 首歌曲！",
          songQueueBadge: "第 {i} / {n} 首",
          playerPrev: "上一首",
          playerNext: "下一首",
          playerFullscreen: "全螢幕",
          playerShuffle: "隨機",
          playerRepeat: "循環",
          playerShuffleTitle: "隨機播放開關",
          playerRepeatTitle: "循環播放開關",
          playerError: "這支影片無法在這裡播放",
          playerOpenYoutube: "到 YouTube 觀看 ↗",
          songShuffleOn: "🔀 已開啟隨機播放模式",
          songShuffleOff: "➡️ 已切換為循序播放模式",
          songRepeatOn: "🔁 已開啟清單循環播放",
          songRepeatOff: "⏹️ 已設定播完全部後停止",
          songRefreshing: "重新讀取歌曲清單中...",
          songLoopRestart: "🔁 循環播放：重新從第 1 首開始",
          songLastInList: "已是清單中最後一首歌曲",
          songFirstInList: "已是清單中第一首歌曲",
          songAllPlayed: "✅ 清單內歌曲已全數播放完畢！",
          opFailed: "執行失敗: ",
          albumLoadFailed: "無法載入相簿照片，請檢查網路後再試。",
        },
        toasts: {
          langSwitched: '已切換為繁體中文'
        }
      },
      'en': {
        nav: {
          menu: 'Menu',
          pin: 'Pin Menu',
          daily: 'Daily',
          themes: 'Themes',
          tasks: 'Term Tasks',
          transition: 'Off to Grade 1',
          albums: 'Albums',
          songs: 'Songs',
          docs: 'Docs',
          admin: 'Admin',
          bigText: 'Large text',
          more: 'More',
          hasNew: 'new content',
          bottomAria: 'Main pages',
          collapse: 'Collapse menu',
          toggleTitle: 'Expand / collapse menu',
          bigTextTitle: 'Toggle large text',
          langToggle: '繁體中文',
          langTitle: 'Switch to Traditional Chinese / 切換為繁體中文'
        },
        header: {
          foundation: '3&3 Life Education',
          school: 'Taozihjiao Kindergarten',
          class: 'Nobel A Class',
          adminActive: 'Admin Active',
          logout: 'Logout',
          syncing: 'Syncing...'
        },
        cert: {
          title: 'Peach Certificate',
          section: 'My certificates',
          empty: 'Collect 20 stamps in a month, or finish all tasks this semester, to get a Peach Certificate!',
          nameLabel: 'Name of your child (saved only on this phone or computer)',
          namePlaceholder: 'e.g. Momo',
          defaultName: 'Little Peach Forest Explorer',
          monthLine1: 'in {m}',
          monthLine2: 'collected {n} forest stamps!',
          monthCheer: 'Exploring the forest every day. Amazing!',
          semLine1: 'in {s}',
          semLine2: 'finished all {n} semester tasks!',
          semCheer: 'Working hard together with family. Great job!',
          monthItem: '{m} certificate',
          semItem: '{s} certificate',
          download: 'Save image',
          newMonth: '20 stamps collected! Get your Peach Certificate under My certificates below',
          semToast: 'All done! Get your semester Peach Certificate in the stamp book',
          getCert: 'Get Peach Certificate',
          issued: 'Issued {d}',
          saveFail: 'Could not make the image. Please try another browser.',
          photoLabel: 'Photo of your child (optional, used only on the certificate, never uploaded)',
          photoPick: 'Take or choose a photo',
          photoRemove: 'No photo',
          photoFail: 'Could not read this photo. Please try another one.',
          print: 'Print'
        },
        stamp: {
          todayTitle: 'Daily stamp',
          todayOpen: 'Tap to open',
          todayMany: '{n} stamps to open!',
          todayGot: 'Got today: {name}',
          bookTitle: 'My stamp book',
          bookBtn: 'My stamp book',
          newTitle: 'New stamps today',
          monthTitle: '{m}: {n} / {goal}',
          full: 'Full!',
          special: 'Special stamps',
          specialEmpty: 'Come back on holidays and special events for limited stamps!',
          past: 'Earlier months',
          pastEmpty: 'This is your first month. Keep going!',
          pastItem: '{m}: {n}',
          event: 'Event stamp',
          task: 'Mission stamp',
          unit: 'stamps',
          note: 'Stamps are saved only on this phone or computer. A new device starts over.'
        },
        story: {
          title: 'Story house',
          open: 'Stories, English fables and more',
          zhTitle: 'Mandarin stories (play here)',
          enTitle: 'English ears: Aesop for Children',
          enNote: 'Read in English, about 4 to 7 minutes each, with several fables',
          moreTitle: 'More stories: Children Culture Hall (Ministry of Culture)',
          mocNote: 'Opens the Ministry of Culture Children Culture Hall site in a new tab (free, no sign-up).',
          play: 'Play',
          nowPlaying: 'Now playing',
          changed: 'Title shown in Traditional Chinese',
          by: 'Text: ',
          illus: 'Art: ',
          trans: 'Translation: ',
          read: 'Read by: ',
          source: 'Source: ',
          license: 'License: ',
          aesopRead: 'Read by LibriVox volunteers',
          pd: 'Public domain',
          gotStamp: 'You finished a story and got a story stamp!'
        },
        game: {
          title: 'Mini games',
          memory: 'Memory cards',
          timer: 'Brush and wash',
          pickLevel: 'Pick a level',
          easy: 'Easy (3 pairs)',
          normal: 'Normal (6 pairs)',
          hard: 'Hard (8 pairs)',
          cardHidden: 'Card {n}, face down',
          moves: 'Moves: {n}',
          matched: 'You found a pair!',
          win: 'You did it! {n} moves in all',
          gotStamp: 'You got a game stamp for today!',
          again: 'Play again',
          back: 'Choose another',
          restTitle: 'You played 5 rounds!',
          restBody: 'Rest your eyes. Look far away and have some water!',
          restOk: 'OK, time to rest',
          parentAsk: 'Parents, to keep playing please answer: {a} + {b} = ?',
          parentWrong: 'Not quite. Parents, please try again',
          pickTimer: 'What do you want to do?',
          brush: 'Brush teeth, 2 minutes',
          wash: 'Wash hands, 30 seconds',
          start: 'Start',
          pause: 'Pause',
          resume: 'Resume',
          stop: 'Stop',
          done: 'All done! Great job!',
          stepOf: 'Step {i} of {n}',
          name_memory: 'Memory cards',
          name_brush: 'Brushing',
          name_wash: 'Hand washing',
          name_story: 'Story time',
          b1: 'Brush the outside of your top teeth',
          b2: 'Brush the inside of your top teeth',
          b3: 'Brush the outside of your bottom teeth',
          b4: 'Brush the inside of your bottom teeth',
          b5: 'Brush the chewing side',
          b6: 'Gently brush your tongue',
          w1: 'Rub palm to palm',
          w2: 'Rub the back of each hand',
          w3: 'Rub between your fingers',
          w4: 'Rub with bent fingers',
          w5: 'Twist each thumb',
          w6: 'Rub fingertips on your palm',
          w7: 'Rub your wrists'
        },
        speak: {
          read: 'Read to me',
          stop: 'Stop',
          events: 'Events',
          noMenu: 'The menu is not out yet'
        },
        sound: {
          on: 'Sound: on',
          off: 'Sound: off',
          tile: 'Sound',
          tileOn: ' (on)',
          tileOff: ' (off)'
        },
        forest: {
          title: 'Peach Forest',
          simple: 'Simple view',
          restore: 'Back to Peach Forest',
          morning: 'Good morning!',
          afternoon: 'Good afternoon!',
          evening: 'Good evening!',
          newN: 'There are {n} new notices in the forest today. Let\\'s take a look!',
          noNew: 'You have read everything. Take a walk along the forest path!',
          boardTitle: 'Forest notice board',
          boardEmpty: 'No new notices right now',
          newBadge: 'New',
          spot: 'Spotlight',
          mapLabel: 'Forest path map',
          stopCalendar: 'Calendar',
          stopMenu: 'Menu',
          stopAlbums: 'Photo box',
          stopSongs: 'Music isle',
          stopTasks: 'Missions'
        },
        today: {
          today: 'Today',
          tomorrow: 'Tomorrow',
          nextSchool: 'Next school day',
          weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
          dateFmt: '{w} {m}/{d}',
          noEvent: 'Regular class routine',
          holiday: 'No school today. Rest well at home',
          lunch: 'Lunch',
          snack: 'Snacks',
          snackMorning: 'Morning',
          snackFruit: 'Fruit',
          snackAfternoon: 'Afternoon',
          noMenu: 'Menu not posted yet',
          expand: 'Show full details',
          collapse: 'Hide',
          menuStaple: 'Main grain',
          menuMain: 'Main dish',
          menuSide: 'Side dish',
          menuSoup: 'Soup',
          menuNote: 'Note',
          kitchen: 'Happy Kitchen',
          birthday: 'Birthday party'
        },
        cal: {
          prevWeek: 'Previous week',
          nextWeek: 'Next week',
          prevMonth: 'Previous Month',
          nextMonth: 'Next Month',
          todayBtn: 'Today',
          dayView: 'Day',
          weekView: 'Week',
          monthView: 'Month',
          weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
          legendNobel: 'Nobel A',
          legendAllSchool: 'School Events',
          legendTheme: 'Themes',
          legendImportant: 'Important',
          legendSnack: 'Daily Meals',
          legendKitchen: 'Happy Kitchen',
          legendBirthday: 'Birthdays',
          spotlightTag: 'HIGHLIGHT',
          spotlightEnlarge: 'Enlarge',
          spotlightSlideInterval: '⏱️ 5s Auto',
          spotlightPause: 'Pause',
          spotlightResume: 'Play',
          todayEventsTitle: 'Daily Schedule & Events',
          todayEventsSub: 'Kindergarten & Nobel A Calendar',
          semesterThemePrefix: 'Semester Theme: ',
          todayMenuTitle: 'Daily Nutritious Menu',
          todayMenuSub: 'Carefully Prepared & Balanced',
          foodSafetyPass: 'Safety Verified',
          nutriCheckTitle: 'Nutritional Categories: ',
          nutriGrain: '🌾 Whole Grains',
          nutriProtein: '🥩 Meat / Eggs / Tofu',
          nutriVeg: '🥦 Organic Veggies',
          nutriFruit: '🍎 Seasonal Fruits',
          menuNote: 'Note: Ingredients are prepared strictly following food safety regulations.',
          weekOverviewTitle: 'Weekly Routine & Meals Overview',
          weekNoData: 'No meals or calendar events this week.',
          backToDayView: 'Back to Day View',
          printWeekMenu: 'Print weekly menu',
          subscribeBtn: 'Subscribe to calendar',
          subscribeTitle: 'Subscribe to the Nobel A calendar',
          subscribeIntro: 'Once subscribed, school events appear in your phone calendar and stay in sync. Includes Nobel A, whole-school and parent events only.',
          subscribeApple: 'Add to iPhone / iPad / Mac calendar',
          subscribeGoogleTitle: 'Google Calendar (Android / computer)',
          subscribeStep1: 'Copy the subscription URL below',
          subscribeStep2: 'On a computer, open calendar.google.com, press the plus next to Other calendars, then From URL',
          subscribeStep3: 'Paste the URL and press Add calendar',
          subscribeUrlLabel: 'Subscription URL',
          subscribeCopy: 'Copy URL',
          subscribeCopied: 'Subscription URL copied',
          subscribeCopyFail: 'Could not copy automatically. Long-press the URL field to copy it manually.',
          subscribeNote: 'Events appear as all-day events; see the event notes for time and place. Apple Calendar syncs within hours; Google Calendar can take 12 to 24 hours to show changes.',
          printNoMenu: 'No menu data to print for this week',
          printTitle: 'Weekly Menu',
          fileMenu: 'Weekly menu ({range})',
          printColDate: 'Date',
          printColMorning: 'Morning snack',
          printColFruit: 'Fruit',
          printColLunch: 'Lunch',
          printColAfternoon: 'Afternoon snack',
          printColNote: 'Note'
        },
        themes: {
          title: 'Weekly Themes',
          subtitle: 'Weekly learning milestones and exploration activities',
          allSemesters: 'All Semesters',
          expandAll: 'Expand All',
          collapseAll: 'Collapse All',
          viewKid: 'For kids',
          viewParent: 'For parents',
          viewLabel: 'How to view themes',
          kidHint: 'Kids view shows photos and one sentence. Tap For parents to see the learning goals.',
          empty: 'No theme records found yet',
          activityGoal: 'Activity Goals',
          courseGoal: 'Curriculum Goals',
          overviewTitle: '{semester} Theme Overview'
        },
        tasks: {
          title: 'Term Tasks',
          subtitle: 'Our little goals for this semester, working on them together with your child',
          empty: 'The tasks for this semester are still being prepared. Please check back soon.',
          overviewTitle: '{semester} Term Tasks Overview',
          groupClass: 'Class Mini Missions',
          groupParent: 'How Parents Can Help',
          groupClassSub: '{n} things the children practice together in class',
          groupParentSub: '{n} things to do together at home',
          semesterLabel: 'Semester',
          doneBtn: 'We did it',
          doneOn: 'Done! Stamp added',
          doneToast: 'Great job! A mission stamp went into your stamp book',
          progress: 'Done this semester: {n} / {m} tasks'
        },
        transition: {
          title: 'Off to Grade 1',
          subtitle: 'Helping your child step confidently from kindergarten into first grade',
          yearLabel: 'School year',
          viewPlan: 'Transition plan',
          viewArticle: 'Why it matters',
          planIntro: 'This is this year\u2019s transition plan for our senior class. Items marked Home or Together can be checked off. Your checks are saved only on this phone or computer, and you can print the list as a PDF to keep at home.',
          filterAll: 'All',
          filterHome: 'At home',
          filterSchool: 'At school',
          kindSchool: 'School',
          kindHome: 'Home',
          kindBoth: 'Together',
          kindSchoolTitle: 'Practice arranged by the kindergarten',
          kindHomeTitle: 'Things parents can do at home',
          kindBothTitle: 'Skills school and family build together',
          progressLabel: 'Our progress',
          habitTitle: 'My Good Habits Chart',
          habitSub: 'For 4 weeks in a row, tick the box each time you do it ✓. Grey boxes need no tick.',
          printOpen: 'Print…',
          printPanelTitle: 'Print',
          printPanelIntro: 'Pick one to print, or save it as a PDF from the print window.',
          printDescCheck: 'All items; ticked ones print as ☑',
          printDescBlank: 'All items with empty boxes',
          printDescHabit4: '5 good habits × 4 weeks, with a little reward box',
          printDescHabit1: '5 good habits × 1 week, bigger boxes',
          orientPortrait: 'A4 portrait',
          orientLandscape: 'A4 landscape',
          printTipSafari: 'In Safari, please set the print window to "Landscape" for the habit charts. Chrome and Edge pick it automatically.',
          printTipFile: 'When saving as PDF, the file name is the item name, so files never overwrite each other.',
          fileCheck: 'Transition plan (with my checks)',
          fileBlank: 'Transition plan (blank)',
          fileHabit4: 'Habit chart (4 weeks)',
          fileHabit1: 'Habit chart (1 week)',
          habitTitle1: 'My Good Habits Chart (1 week)',
          habitSub1: 'This week, tick the box each time you do it ✓. Grey boxes need no tick.',
          habitName: 'Name',
          habitStart: 'Start date',
          habitDate: '____ / ____ / ________',
          habitColumn: 'Good habit',
          habitWeek: 'Week {n}',
          habitDays: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
          habitRewardTitle: '🎁 Little reward',
          habitRewardLine: 'When I get ______ ticks, I want:',
          clearChecks: 'Clear checks',
          clearConfirm: 'Clear all checks saved on this device?',
          cleared: 'Checks cleared',
          checkAria: 'Done: {text}',
          planEmpty: 'The transition plan is still being prepared. Please check back soon.',
          articleEmpty: 'Articles are being prepared. Please check back soon.',
          printTitle: 'Transition plan',
          printSub: 'Tick the boxes (✓ = done). School items are practice arranged by the kindergarten, for reference.',
          printNote: 'Taozijiao Public Kindergarten · Nobel A Class',
          printEmpty: 'There are no plan items to print yet',
          source: 'Source',
          readOriginal: 'Read the original',
          pointsTitle: 'Key points',
          bubblesTitle: 'What children are wondering'
        },
        albums: {
          title: 'Albums',
          subtitle: 'Capturing precious moments and class growth',
          browseDrive: 'Open Google Drive Albums',
          refreshBtn: 'Refresh',
          searchPlaceholder: 'Search albums or keywords...',
          resetBtn: 'Reset',
          loading: 'Loading albums from Google Drive...',
          driveLinkBtn: 'Complete Google Drive Photo Links',
          allCats: 'All'
        },
        songs: {
          title: 'Music & Songs',
          subtitle: 'Fun and energetic children songs & dances for school and home!',
          browseDrive: 'Open Google Drive Songs',
          refreshBtn: 'Refresh',
          searchPlaceholder: 'Search song title or keywords...',
          selectAll: 'Select All Filtered',
          resetBtn: 'Reset',
          selectAllTitle: 'Select All / Deselect All',
          playBtnTitle: 'Play Songs'
        },
        docs: {
          title: 'Documents',
          subtitle: 'Leave requests, medication forms, calendar, and parent handbooks.',
          clickToPreview: 'Click to download or preview directly',
          allDocs: 'All Docs',
          downloadBtn: 'Download'
        },
        admin: {
          loginTitle: 'Admin Authentication',
          pwdPlaceholder: 'Enter admin password...',
          loginBtn: 'Enter Admin Dashboard',
          title: 'Nobel A Content Management',
          authenticated: 'Verified',
          tabEvents: '📅 Events',
          tabMenu: '🍱 Daily Menus',
          tabUploadPhoto: '📸 Upload Photos',
          tabSongs: '🎵 Manage Songs',
          tabUploadDoc: '📂 Manage Docs',
          tabThemes: '📚 Weekly Themes',
          tabTasks: '🎯 Term Tasks',
          tabTransition: '🎒 Off to Grade 1',
          tabSpotlight: '🌟 Highlights',
          tabTranslations: '🌐 Translations',
          tabSettings: '⚙️ Settings',
          groupDaily: '📅 Daily',
          groupMedia: '🖼️ Media & Docs',
          groupSemester: '📚 Term',
          groupSystem: '⚙️ System'
        },
        footer: {
          motto: "Accompanying children's growth with love"
        },
        ui: {
          spotlightDefaultTitle: "Taozihjiao Kindergarten Highlight",
          spotlightToday: "Today",
          spotlightUpcoming: "Coming Up",
          spotlightEnded: "Ended",
          spotlightDuration: "⏱️ {n}s Auto",
          spotlightPlayMedia: "🎬 Play Video",
          spotlightModalTitle: "Highlight Guide",
          spotlightModalDesc: "Please read the highlight reminders and notes carefully!",
          spotlightDotTitle: "Go to highlight {n}",
          spotlightPrev: "Previous highlight (← key)",
          spotlightNext: "Next highlight (→ key)",
          spotlightImgAlt: "Highlight",
          spotHistBtn: "Past Highlights",
          spotNone: "No highlights right now",
          spotHistTitle: "Past Highlights",
          spotHistSub: "Highlights that ended in the past quarter",
          spotHistSearch: "Search title, tags or details…",
          spotHistEmpty: "No past highlights yet",
          spotHistNoMatch: "No matching activities",
          spotHistBack: "‹ Back to list",
          spotHistPrev: "Previous (newer, ← key)",
          spotHistNext: "Next (older, → key)",
          spotHistPrevAria: "Previous (newer)",
          spotHistNextAria: "Next (older)",
          spotHistMonth: "{mn} {y}",
          spotHistVideo: "🎬 Video",
          slidePrev: "Previous (← key)",
          slideNext: "Next (→ key)",
          guideAlt: "Highlight guide",
          close: "Close",
          closeEsc: "Close (Esc)",
          loading: "Connecting to the cloud to load the latest data...",
          logoAlt: "3&3 Life Education Foundation",
          linkedSubtitle: "Daily activities & meal information",
          skipToMain: 'Skip to main content',
          calDotNobel: "Nobel A class event",
          calDotSchool: "School-wide event",
          calDotClass: "Class theme",
          calDotImportant: "Important event",
          albumPhotoCount: "{n} photos",
          albumVideoCount: "{n} videos",
          albumRecounting: "Recounting photos and videos ({i}/{n})…",
          albumRecountDone: "Recounted {n} albums ({c} changed)",
          albumRecountFail: ", {f} failed",
          albumPhotosTotal: "({n} photos)",
          albumPhotosTotalMixed: "({n} photos, {m} videos)",
          viewerOpenDrive: "Video won't play? Open in Google Drive ↗",
          albumModalDefault: "Album Photos",
          albumDefaultTitle: "Photo Album",
          albumDefaultCategory: "Activities",
          albumNoPhotos: "This album has no photos yet.",
          albumLoadingPhotos: "Loading album photos...",
          skelLoading: "Loading the latest content…",
          loadFailTitle: "Can't reach the cloud right now",
          loadFailBody: "The network may be unstable or the server busy, so class events, menus and albums can't be shown yet. Please try again shortly.",
          loadRetry: "🔄 Try again",
          waitElapsed: "Waiting {s}s",
          newBadge: "NEW",
          newBadgeTitle: "Added or updated in the last 7 days",
          appRefresh: "Refresh",
          waitRetry: "Slow connection, retrying ({n}/{max})",
          waitBigAlbum: "Large albums take longer the first time",
          thumbProgress: "Loading thumbnails {i} / {n}",
          photoAlt: "Photo",
          viewerAlt: "Album photo",
          viewerLoading: "Loading high-resolution photo...",
          viewerPrev: "Previous (← key)",
          viewerNext: "Next (→ key)",
          viewerAutoPlayTitle: "Auto-play slideshow (every 3 seconds)",
          autoPlay: "Auto Play",
          autoStop: "Stop",
          drivePhotosTitle: "View full monthly photos on Google Drive",
          fullDriveSortTitle: "Toggle sort order (newest / oldest first)",
          resultPhotoAlt: "Result photo",
          songDownloadTitle: "Download music file",
          songDownloadAria: "Download {title}",
          songSelectTitle: "Select this song for the playlist",
          songPlayAria: "Play {title}",
          songUncategorized: "Uncategorized",
          songUntitled: "Untitled song",
          songNoMatch: "No songs match the current filter",
          songAutoSelected: "Selected all {n} songs in the current view!",
          songQueueBadge: "{i} / {n}",
          playerPrev: "Previous",
          playerNext: "Next",
          playerFullscreen: "Fullscreen",
          playerShuffle: "Shuffle",
          playerRepeat: "Repeat",
          playerShuffleTitle: "Toggle shuffle",
          playerRepeatTitle: "Toggle repeat",
          playerError: "This video can't be played here",
          playerOpenYoutube: "Watch on YouTube ↗",
          songShuffleOn: "🔀 Shuffle on",
          songShuffleOff: "➡️ Playing in order",
          songRepeatOn: "🔁 Repeat playlist on",
          songRepeatOff: "⏹️ Stop after the last song",
          songRefreshing: "Reloading song list...",
          songLoopRestart: "🔁 Repeat: starting again from song 1",
          songLastInList: "This is the last song in the list",
          songFirstInList: "This is the first song in the list",
          songAllPlayed: "✅ All songs in the list have finished playing!",
          opFailed: "Operation failed: ",
          albumLoadFailed: "Unable to load album photos. Please check your connection and try again.",
        },
        toasts: {
          langSwitched: 'Switched to English'
        }
      }
    };

    function t(path, params) {
      const lang = (state && state.lang) ? state.lang : 'zh-TW';
      const dict = I18N[lang] || I18N['zh-TW'];
      const keys = path.split('.');
      let val = dict;
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (val && typeof val === 'object' && k in val) {
          val = val[k];
        } else {
          let fb = I18N['zh-TW'];
          for (let j = 0; j < keys.length; j++) {
            const fk = keys[j];
            if (fb && typeof fb === 'object' && fk in fb) fb = fb[fk];
            else { fb = null; break; }
          }
          val = fb || path;
          break;
        }
      }
      if (typeof val === 'string' && params && typeof params === 'object') {
        Object.keys(params).forEach(function(p) {
          val = val.replace(new RegExp('\\{' + p + '\\}', 'g'), function() { return String(params[p]); });
        });
      }
      return val;
    }

    // ==================== 介面標題（頁首、頁尾文字；後台「系統 → 介面標題」設定）====================
    // 自訂的值存在 state.settings（後端 getAppData 的 settings）；空白＝使用內建預設（中英文各一份）。
    // 英文介面：沒自訂 → 內建英文；有自訂 → 名稱類查「英文對照→名稱」、內容類查「英文對照→內容」，查不到暫時顯示中文。
    const SITE_TITLE_DEFS = [
      { prop: 'headerFoundation', area: '頁首', label: '基金會名稱', kind: 'name', max: 30, zh: '三之三生命教育基金會', i18n: 'header.foundation', hint: '頁首最上面粉紅色圓角小標籤' },
      { prop: 'headerSchool', area: '頁首', label: '學校名稱', kind: 'name', max: 40, zh: '新北市桃子腳非營利幼兒園', i18n: 'header.school', hint: '小標籤右邊的灰色文字' },
      { prop: 'headerClass', area: '頁首', label: '班級名稱', kind: 'name', max: 20, zh: '諾貝爾 A 班', i18n: 'header.class', hint: '頁首最大的黑色粗體字' },
      { prop: 'headerBadge', area: '頁首', label: '標籤', kind: 'name', max: 20, zh: 'Happy Life', i18n: '', hint: '班級名稱旁邊的紅色圓角標籤' },
      { prop: 'footerLineUrl', area: '頁尾', label: 'LINE 連結', kind: 'url', max: 300, zh: '', i18n: '', placeholder: 'https://lin.ee/…', hint: 'LINE 官方帳號網址（https:// 開頭）。填了，頁尾聯絡資訊前面會出現綠色 LINE 圖示，點了開新分頁；留空就不顯示' },
      { prop: 'footerContact', area: '頁尾', label: '聯絡資訊', kind: 'text', max: 80, zh: 'TEL：02-2668-8249｜FAX：02-2668-8245', i18n: '', hint: '頁尾第一行（紅色粗體）' },
      { prop: 'footerMotto', area: '頁尾', label: '標語', kind: 'text', max: 60, zh: '用愛陪伴孩子成長的每一步', i18n: 'footer.motto', hint: '頁尾第二行（灰色）' }
    ];
    function siteTitleDef(prop) { return SITE_TITLE_DEFS.find(function(d) { return d.prop === prop; }); }
    function siteTitleCustom(prop) {
      const v = state.settings && state.settings[prop];
      return (typeof v === 'string' || typeof v === 'number') ? String(v).trim() : '';
    }
    // 目前語言下這一段該顯示的文字
    function siteTitleText(prop) {
      const d = siteTitleDef(prop);
      if (!d) return '';
      const custom = siteTitleCustom(prop);
      if (!custom || normName(custom) === normName(d.zh)) return d.i18n ? t(d.i18n) : d.zh;
      if (state.lang === 'en') return d.kind === 'name' ? tn(custom) : tx(custom);
      return custom;
    }
    // LINE 連結：必須是 https:// 開頭、不含空白或控制字元、不超過 300 字（和後端的規則相同；公開資料已經過後端驗證，這裡是第二道防線）
    function isSiteLineUrl(u) {
      const x = String(u == null ? '' : u).trim();
      if (x.length > 300 || x.length < 9 || x.toLowerCase().indexOf('https://') !== 0) return false;
      for (let i = 0; i < x.length; i++) { if (x.charCodeAt(i) <= 32) return false; }
      return true;
    }
    function applySiteLine() {
      const wrap = document.getElementById('footerLineWrap'), a = document.getElementById('footerLine');
      if (!wrap || !a) return;
      const url = siteTitleCustom('footerLineUrl');
      const on = isSiteLineUrl(url);
      wrap.classList.toggle('hidden', !on);
      if (on) {
        const label = state.lang === 'en' ? 'Open LINE official account (new tab)' : '開啟 LINE 官方帳號（新分頁）';
        a.setAttribute('href', url);
        a.setAttribute('aria-label', label);
        a.title = label;
      } else {
        a.setAttribute('href', '#');
        a.removeAttribute('aria-label');
        a.removeAttribute('title');
      }
    }
    function applySiteTitles() {
      document.querySelectorAll('[data-site-title]').forEach(function(el) {
        const txt = siteTitleText(el.getAttribute('data-site-title'));
        if (txt && el.textContent !== txt) el.textContent = txt;
      });
      applySiteLine();
    }

    function applyTranslations() {
      // 1. 靜態屬性元素更新
      document.querySelectorAll('[data-i18n]').forEach(function(el) {
        const key = el.getAttribute('data-i18n');
        if (key) {
          el.textContent = t(key);
        }
      });
      document.querySelectorAll('[data-i18n-placeholder]').forEach(function(el) {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key) {
          el.placeholder = t(key);
        }
      });
      document.querySelectorAll('[data-i18n-title]').forEach(function(el) {
        const key = el.getAttribute('data-i18n-title');
        if (key) {
          el.title = t(key);
        }
      });
      document.querySelectorAll('[data-i18n-alt]').forEach(function(el) {
        const key = el.getAttribute('data-i18n-alt');
        if (key) {
          el.alt = t(key);
        }
      });
      document.querySelectorAll('[data-i18n-aria]').forEach(function(el) {
        const key = el.getAttribute('data-i18n-aria');
        if (key) {
          el.setAttribute('aria-label', t(key));
        }
      });

      // 1.5 頁首、頁尾的介面標題（可在後台自訂；沒有 data-i18n，由 applySiteTitles 依語言與自訂內容設定）
      try { applySiteTitles(); } catch (e) {}

      // 2. 側邊欄切換鈕文字與提示
      const langToggleText = document.getElementById('langToggleText');
      if (langToggleText) {
        langToggleText.textContent = state.lang === 'en' ? '繁體中文' : 'English';
      }
      const langToggleBtn = document.getElementById('langToggleBtn');
      if (langToggleBtn) {
        langToggleBtn.title = state.lang === 'en' ? '切換為繁體中文 / Switch to Traditional Chinese' : '切換為英文 / Switch to English';
      }

      // 3. 星期表頭
      const weekdaysHeader = document.getElementById('calendarWeekdaysHeader');
      if (weekdaysHeader && weekdaysHeader.children.length === 7) {
        const wks = t('cal.weekdays');
        for (let i = 0; i < 7; i++) {
          weekdaysHeader.children[i].textContent = wks[i];
        }
      }

      // 4. 動態區域即時更新
      renderCalendar();
      if (state.currentCalView === 'week') {
        renderWeekView();
      } else if (state.currentCalView === 'month') {
        renderMonthView();
      }
      if (state.selectedDateStr) {
        renderSelectedDayDetails(state.selectedDateStr);
      }
      try { renderTodayCard(); } catch (e) {}
      try { renderForestHome(); } catch (e) {}
      try { renderMobileBottomNav(); } catch (e) {}
      initThemeFilters();
      renderThemes();
      try { renderSemesterTasks(); } catch (e) {}
      try { renderTransition(); } catch (e) {}
      renderAlbumCategoriesUI();
      applyAlbumFilters();
      renderSongCategoriesUI();
      applySongFilters();
      renderDocCategoriesUI();
      renderDocsList();
      // 焦點活動、播放佇列、相片檢視器按鈕等動態文字也要即時跟著換語言
      try { if (state.spotlights && state.spotlights.length) renderSpotlightSection(); } catch (e) {}
      try { if (isSpotlightHistoryOpen()) renderSpotlightHistory(); } catch (e) {}
      try { updateQueueBadge(); } catch (e) {}
      try { updateAutoPlayButtonUI(); } catch (e) {}
    }

    function toggleLanguage() {
      state.lang = state.lang === 'en' ? 'zh-TW' : 'en';
      try {
        localStorage.setItem('nobel_a_lang', state.lang);
      } catch (e) {}
      if (state.lang === 'en') primeTextMapFromStorage();
      applyTranslations();
      showToast(t('toasts.langSwitched'), '🌐');
      loadTextMap();
    }

    // 全域應用狀態
    const state = {
      lang: (function() {
        try {
          return localStorage.getItem('nobel_a_lang') || 'zh-TW';
        } catch(e) {
          return 'zh-TW';
        }
      })(),
      currentTab: 'home',
      currentAdminSubtab: 'events',
      currentCalView: 'day', // 'day', 'week', 'month'
      viewYear: 2026,
      viewMonth: 10, // 1~12 (以10月為示範基準)
      selectedDateStr: '2026-10-23', // 預設塗氟日
      events: [],
      menus: [],
      spotlights: [],
      docs: [],
      songs: [],
      songCategories: [],
      selectedSongCategories: new Set(),
      settings: {},
      adminPassword: '',
      selectedAlbumFiles: [],
      cachedAlbums: [],
      albumCategories: ['班級主題', '全園活動', '親職活動', '節慶活動', '幸福廚房', '健康檢查', '戶外踏訪', '日常生活'],
      selectedAlbumCategories: new Set(),
      albumUploadState: {
        isUploading: false,
        albumId: null,
        folderName: '',
        folderUrl: '',
        category: '',
        files: [],
        currentIndex: 0,
        totalFiles: 0,
        startTime: 0,
        timerInterval: null
      }
    };
    window.state = state;

    // 相簿沒有封面時的中性佔位圖（內建 SVG，不依賴外部網站，也不使用任何人物照片）
    const ALBUM_COVER_PLACEHOLDER = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#FFF1EC"/>' +
      '<rect x="190" y="150" width="220" height="150" rx="26" fill="#FBC4B6"/><rect x="240" y="126" width="70" height="34" rx="10" fill="#FBC4B6"/>' +
      '<circle cx="300" cy="225" r="46" fill="#FFF1EC" stroke="#F08A7A" stroke-width="10"/></svg>');

    // ==================== 名稱對照（試算表維護的名稱的英文顯示） ====================
    // 類別、學期、活動對象等名稱由試算表維護；英文對照放在試算表 NameMap，後端以 { 中文: 英文 } 回傳。
    // 顯示時用 tn(名稱)：英文介面且有對照 → 英文；否則顯示原本的中文。
    // 內部的篩選與比對一律仍使用中文原名，不受翻譯影響。
    function normName(s) {
      const str = String(s === undefined || s === null ? '' : s);
      let out = '';
      let pendingSpace = false;
      for (let i = 0; i < str.length; i++) {
        const code = str.charCodeAt(i);
        const isSpace = code === 32 || code === 9 || code === 10 || code === 11 || code === 12 || code === 13 || code === 160 || code === 12288;
        if (isSpace) { pendingSpace = out.length > 0; }
        else { if (pendingSpace) out += ' '; out += str.charAt(i); pendingSpace = false; }
      }
      return out;
    }
    function setNameMap(raw) {
      const m = Object.create(null);
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        Object.keys(raw).forEach(function(k) {
          const v = raw[k];
          const key = normName(k);
          const en = (typeof v === 'string') ? v.trim() : '';
          if (key && en && !(key in m)) m[key] = en.slice(0, 100);
        });
      }
      state.nameMap = m;
    }
    // 該名稱的英文對照（不論目前語言）；沒有則回傳空字串。供搜尋比對使用。
    function nameEn(name) {
      const m = state.nameMap;
      if (!m) return '';
      const key = normName(name);
      return (key && (key in m)) ? m[key] : '';
    }
    // 學年度（例如「115 學年度」，幼小銜接頁的標籤、下拉選單與列印標題）沒有任何字典可以同步進名稱對照表，所以名稱對照表裡查不到。
    // 查不到時的順序：① 老師在「內容」對照表（TextMap）填的英文（後台「英文對照」的「內容」分頁，例如手動新增一筆）② 固定規則：
    // 民國年 + 1911 ＝ 西元年，顯示「The 2026–2027 School Year」（115 學年度 ＝ 2026 年 8 月～2027 年 7 月）。老師在名稱對照表填了就以名稱對照表為準（nameEn 優先）。
    function academicYearEn(n) {
      const m = /^(\\d{2,3})\\s*學年度$/.exec(String(n).trim());
      if (!m) return '';
      const fromText = tx(n);
      if (typeof fromText === 'string' && fromText !== n && fromText.trim()) return fromText;
      const y = Number(m[1]) + 1911;
      return 'The ' + y + '–' + (y + 1) + ' School Year';
    }
    function tn(name) {
      const n = String(name === undefined || name === null ? '' : name);
      if (state.lang !== 'en') return n;
      return nameEn(n) || academicYearEn(n) || n;
    }

    // ---------- 自由文字英文（TextMap）----------
    // 活動、每日菜單、主題活動、焦點活動、相簿標題、常用文件的中文文字 → 老師確認過的英文。
    // 只在英文介面才載入（getTextMap，獨立於 getAppData）；查不到的一律顯示中文原文。多行文字以「行」為單位對照。
    const TEXT_MAP_STORAGE_KEY = 'nobel_a_text_map';

    function textKey(s) {
      return String(s === undefined || s === null ? '' : s).replace(/[\\s\\u3000]+/g, ' ').trim();
    }

    function tx(s) {
      if (state.lang !== 'en' || s === undefined || s === null) return s;
      const map = state.textMap;
      if (!map || typeof map !== 'object') return s;
      const raw = String(s);
      if (raw.indexOf('\\n') === -1) {
        const k = textKey(raw);
        return k && Object.prototype.hasOwnProperty.call(map, k) ? map[k] : s;
      }
      return raw.split(/\\r?\\n/).map(function(line) {
        const k = textKey(line);
        return k && Object.prototype.hasOwnProperty.call(map, k) ? map[k] : line;
      }).join('\\n');
    }

    // 先用上次存在瀏覽器的對照立即顯示（避免切到英文時先閃一下中文），再於背景更新
    function primeTextMapFromStorage() {
      if (state.textMap) return;
      try {
        const saved = JSON.parse(localStorage.getItem(TEXT_MAP_STORAGE_KEY) || 'null');
        if (saved && saved.map && typeof saved.map === 'object') state.textMap = saved.map;
      } catch (e) {}
    }

    function loadTextMap() {
      if (state.lang !== 'en') return;
      callBackend('getTextMap', {}, function(res) {
        if (!res || !res.success || !res.map || typeof res.map !== 'object') return;
        let same = false;
        try { same = !!state.textMap && JSON.stringify(state.textMap) === JSON.stringify(res.map); } catch (e) {}
        state.textMap = res.map;
        try { localStorage.setItem(TEXT_MAP_STORAGE_KEY, JSON.stringify({ map: res.map, at: Date.now() })); } catch (e) {}
        if (!same && state.lang === 'en') { try { applyTranslations(); } catch (e) {} }
      }, function() { /* 失敗就維持現狀（中文或上次的對照），不打擾使用者 */ });
    }

    // 相簿封面「每天固定一張」：依「日期＋相簿編號」決定性地從後端提供的候選清單挑一張。
    // 同一天所有訪客看到相同封面（瀏覽器可快取、不會每次重新整理就閃動），隔天自動換。
    // 候選為空、格式不符或載入失敗時，一律退回固定封面 coverUrl（不會比原本更糟）。
    function fnv1a32(str) {
      let h = 2166136261;
      const s = String(str);
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      return h >>> 0;
    }
    function localDateKey(d) {
      const x = d || new Date();
      return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
    }
    function pickDailyCoverUrl(alb, dateKey) {
      const fixed = (alb && alb.coverUrl) || ALBUM_COVER_PLACEHOLDER;
      const raw = (alb && Array.isArray(alb.coverCandidates)) ? alb.coverCandidates : [];
      const cands = raw.filter(function(id) { return typeof id === 'string' && /^[A-Za-z0-9_-]{10,100}$/.test(id); });
      if (cands.length === 0) return { url: fixed, fallback: '' };
      const idx = fnv1a32((dateKey || localDateKey()) + '|' + String(alb.id)) % cands.length;
      const url = 'https://drive.google.com/thumbnail?id=' + cands[idx] + '&sz=w600';
      return { url: url, fallback: (fixed !== url ? fixed : '') };
    }

    // ==================== 輸出跳脫（XSS 防護） ====================
    // 凡是「來自試算表／使用者輸入」的字串，放進 HTML 之前一律經過下列函式：
    //   esc(s)     → 放進 HTML 文字內容或屬性值（&、<、>、雙引號、單引號都會被轉義）
    //   jsq(s)     → 放進 onclick="fn('...')" 這類「事件屬性內的 JS 字串」（先做 JS 跳脫，再做 HTML 跳脫）
    //   escUrl(u)  → 放進 href／src／action；只允許 http(s)、相對路徑、blob:、data:image/，其餘（如 javascript:）一律清空
    // 注意：本區程式刻意不使用反斜線，避免被 build 的模板字串吃掉（見 Progress 教訓 3）。
    function esc(s) {
      return String(s === undefined || s === null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function jsq(s) {
      const BS = String.fromCharCode(92);
      const j = JSON.stringify(String(s === undefined || s === null ? '' : s)).slice(1, -1);  // 已跳脫 反斜線、雙引號、換行
      return esc(j.split("'").join(BS + 'x27').split('<').join(BS + 'x3c'));
    }
    function safeUrl(u) {
      const raw = String(u === undefined || u === null ? '' : u).trim();
      if (!raw) return '';
      // 先拿掉所有 ASCII 控制字元與空白：瀏覽器解析網址時會吞掉 Tab、換行（也會忽略開頭的控制字元），
      // 「java<Tab>script:」會變回 javascript:，如果先判斷協定再原樣輸出，就繞過了下面的白名單（紅隊檢查 M-1）。
      let v = '';
      for (let i = 0; i < raw.length; i++) { const c = raw.charCodeAt(i); if (c > 32 && c !== 127) v += raw.charAt(i); }
      if (!v) return '';
      if (/^[a-z][a-z0-9+.-]*:/i.test(v)) {
        return (/^https?:/i.test(v) || /^blob:/i.test(v) || /^data:image[/]/i.test(v)) ? v : '';
      }
      return v;   // 沒有 scheme 的相對路徑
    }
    function escUrl(u) { return esc(safeUrl(u)); }

    // 管理員憑證：密碼只在登入時送出一次；之後使用後端發的短效 token，僅存在 sessionStorage（關閉分頁即消失）。
    // 注意：state.adminPassword 欄位沿用舊名，但內容現在是 token，不是密碼。
    var ADMIN_TOKEN_KEY = 'nobel_a_admin_token';
    function readStoredToken() {
      try { return sessionStorage.getItem(ADMIN_TOKEN_KEY) || ''; } catch (e) { return ''; }
    }
    // 裝置金鑰（2026-10-23 紅隊檢查 M-2）：登入成功時後端發給這台裝置的金鑰，存在 localStorage（關閉分頁也保留）。
    // 登入鎖定期間，帶著有效金鑰又輸入正確密碼的裝置仍可登入，所以攻擊者故意輸錯密碼無法把老師鎖在外面。登出不會清除它。
    var ADMIN_DEVICE_KEY = 'nobel_a_device_key';
    function readDeviceKey() {
      try { return localStorage.getItem(ADMIN_DEVICE_KEY) || ''; } catch (e) { return ''; }
    }
    function saveDeviceKey(k) {
      try { if (typeof k === 'string' && k.length >= 32 && k.length <= 200) localStorage.setItem(ADMIN_DEVICE_KEY, k); } catch (e) {}
    }
    // 清除舊版本遺留在瀏覽器裡的明文管理員密碼
    try { localStorage.removeItem('nobel_a_admin_pwd'); sessionStorage.removeItem('nobel_a_admin_pwd'); } catch (e) {}

    function getAdminPassword() {
      let pwd = state.adminPassword;
      if (!pwd) {
        try {
          pwd = readStoredToken() || '';
          if (pwd) state.adminPassword = pwd;
        } catch (e) {}
      }
      return pwd;
    }

    // ---------- 重新整理頁面時停在原本的頁面 ----------
    // 目前所在的頁籤（與後台子面板）記在 sessionStorage：重新整理（含 App 模式的 ↻）會回到原本的頁面；
    // 關掉分頁或 App 後重新開啟則從首頁開始。只接受下列已知的頁籤名稱，其他值一律忽略。
    const SAVED_TAB_KEY = 'nobel_a_current_tab', SAVED_SUBTAB_KEY = 'nobel_a_admin_subtab';
    const VALID_TABS = ['home', 'albums', 'songs', 'themes', 'tasks', 'transition', 'docs', 'admin'];
    const VALID_ADMIN_SUBTABS = ['events', 'menu', 'uploadPhoto', 'songs', 'uploadDoc', 'themes', 'tasks', 'transition', 'spotlight', 'translations', 'mobileNav', 'siteTitles', 'settings'];
    // 後台兩層頁籤：組別（依更新頻率）→ 子頁籤。每個子頁籤只屬於一組，順序即畫面順序；點組別時回到該組上次停留的子頁籤（沒有就第一個）
    const ADMIN_SUBTAB_GROUPS = {
      daily: ['events', 'menu', 'spotlight'],
      media: ['uploadPhoto', 'songs', 'uploadDoc'],
      semester: ['themes', 'tasks', 'transition'],
      system: ['translations', 'mobileNav', 'siteTitles', 'settings']
    };

    function saveUiLocation(key, value) {
      try { sessionStorage.setItem(key, value); } catch (e) {}
    }

    function restoreSavedTab() {
      let tab = '', sub = '';
      try { tab = sessionStorage.getItem(SAVED_TAB_KEY) || ''; sub = sessionStorage.getItem(SAVED_SUBTAB_KEY) || ''; } catch (e) { return; }
      if (VALID_ADMIN_SUBTABS.indexOf(sub) !== -1) state.currentAdminSubtab = sub;
      if (VALID_TABS.indexOf(tab) === -1 || tab === 'home') return;
      try { switchTab(tab); } catch (e) {}
    }

    // 初始化程式
    function initApp() {
      try {
        const savedPwd = readStoredToken();
        if (savedPwd) {
          state.adminPassword = savedPwd;
          showAdminDashboard();
          // 確認 token 是否仍有效；已逾時會由 callBackend 統一處理並回到登入畫面（連線失敗則維持現狀）
          callBackend('checkSession', { password: savedPwd }, function() {}, function() {});
        }
      } catch (e) {}
      updateAdminAuthUI();
      try { renderMobileBottomNav(); } catch (e) {}   // 資料還沒到也先畫出底部導覽（用預設項目）

      // 初始化今天日期（若當前月在2026年10月附近則自動對齊）
      const today = new Date();
      const yr = today.getFullYear();
      const mo = today.getMonth() + 1;
      const dy = ('0' + today.getDate()).slice(-2);
      
      // 一律從真正的今天開始（舊版只在 2026 年 8～12 月用今天，其他時間固定跳到 2026/10/23 的示範日期）
      state.viewYear = yr;
      state.viewMonth = mo;
      state.selectedDateStr = yr + '-' + ('0' + mo).slice(-2) + '-' + dy;

      // 1. 優先嘗試即時載入上次快取的資料（0 秒閃開，絕不讓使用者卡在空白讀取畫面）
      let hasCachedData = false;
      try {
        const cachedStr = localStorage.getItem('nobel_a_cached_app_data');
        if (cachedStr) {
          const cached = JSON.parse(cachedStr);
          if (cached && typeof cached === 'object' && cached.events && cached.events.length > 0) {
            handleDataLoaded(cached);
            hasCachedData = true;
          }
        }
      } catch (e) {}

      // 若完全無快取（首次造訪），先載入內建模範資料並立即渲染，保證前台 0 秒可見
      if (!hasCachedData) {
        renderFallbackLocalData();
      }
      // 沒有快取：顯示載入骨架（空的備援內容藏起來），資料到了才顯示；有快取就直接顯示
      setAppLoadState(hasCachedData ? 'ready' : 'loading');

      // 確保 loadingOverlay 隱藏，主要畫面立即呈現
      showLoading(false);

      // 套用當前語系文字
      primeTextMapFromStorage();
      applyTranslations();
      syncBigTextButton();
      initStandaloneSupport();

      // 回到重新整理前所在的頁面（例如相簿、後台）
      restoreSavedTab();

      // 2. 靜默在背景連線至雲端讀取最新資料庫並自動無縫更新（Stale-While-Revalidate）
      loadAppData(true);
      loadTextMap();
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initApp);
    } else {
      initApp();
    }

    

    // 從 GAS 後端載入全站資料
    
    const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbx5JGeiSH2J1vkOu4rh9NPwFBWNSkn5PkHfY5o25t-K4WcOK8b3VQjXi-TqUOzS8TvdJg/exec';

    // 跨環境後端通訊橋樑 (支援 GAS 內部環境與 GitHub Pages 外部環境)
    // 冪等編號：同一次「使用者操作」的所有重送（fetch → iframe 備援、上傳區塊自動重試）共用同一個編號，
    // 後端據此只執行一次，避免逾時重送造成重複寫入。格式需符合後端的 [A-Za-z0-9_-]{16,80}。
    function newIdempotencyKey() {
      let rnd = '';
      try {
        const a = new Uint32Array(3);
        crypto.getRandomValues(a);
        rnd = Array.prototype.map.call(a, function(n) { return n.toString(36); }).join('');
      } catch (e) {
        rnd = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
      }
      return 'k' + Date.now().toString(36) + rnd;
    }

    function callBackend(action, payload, successCb, errorCb, hooks) {
      // 任何呼叫只要被後端判定登入逾時／無效，先讓原本的 callback 處理（還原畫面等），再統一回到登入畫面
      const _origSuccessCb = successCb;
      successCb = function(res) {
        if (_origSuccessCb) _origSuccessCb(res);
        if (res && res.authExpired) handleAuthExpired(res.error);
      };
      if (typeof google !== 'undefined' && google.script && google.script.run) {
        const runner = google.script.run
          .withSuccessHandler(res => { if (successCb) successCb(res); })
          .withFailureHandler(err => { if (errorCb) errorCb(err); else showToast(t('ui.opFailed') + err, '❌'); });

        if (action === 'getAppData') runner.getAppData();
        else if (action === 'getAlbums') runner.getAlbums();
        else if (action === 'getTextMap') runner.getTextMap();
        else if (action === 'mapList') runner.adminMapList(payload.kind, payload.password);
        else if (action === 'mapSave') runner.adminMapSave(payload.kind, payload.changes, payload.password);
        else if (action === 'mapDelete') runner.adminMapDelete(payload.kind, payload.zhList, payload.password);
        else if (action === 'mapSync') runner.adminMapSync(payload.kind, payload.password);
        else if (action === 'textDraft') runner.adminTextDraft(payload.limit, payload.password);
        else if (action === 'textAdopt') runner.adminTextAdopt(payload.zhList, payload.password);
        else if (action === 'mapDraft') runner.adminMapDraft(payload.kind, payload.limit, payload.password);
        else if (action === 'mapAdopt') runner.adminMapAdopt(payload.kind, payload.zhList, payload.password);
        else if (action === 'mapStatus') runner.adminMapStatus(payload.password);
        else if (action === 'getAlbumPhotos') runner.getAlbumPhotos(payload.albumId);
        else if (action === 'clearAlbumListCache') runner.clearAlbumListCache(payload.password);
        else if (action === 'recountAlbum') runner.recountAlbum(payload.albumId, payload.password);
        else if (action === 'verifyPassword') runner.verifyPassword(payload.password, payload.deviceKey);
        else if (action === 'logout') runner.adminLogout(payload.password);
        else if (action === 'checkSession') runner.adminCheckSession(payload.password);
        else if (action === 'initAlbumUpload') runner.initAlbumUpload(payload);
        else if (action === 'uploadPhotosChunk') runner.uploadPhotosChunk(payload);
        else if (action === 'uploadPhotosToAlbum') runner.uploadPhotosToAlbum(payload.year || payload.date, payload.month || payload.title, payload.category, payload.title, payload.files, payload.password);
        else if (action === 'saveEvent') runner.saveEvent(payload.data, payload.password);
        else if (action === 'deleteEvent') runner.deleteEvent(payload.id, payload.password);
        else if (action === 'saveMenu') runner.saveMenu(payload.data, payload.password);
        else if (action === 'deleteMenu') runner.deleteMenu(payload.date, payload.password);
        else if (action === 'saveSpotlight') runner.saveSpotlight(payload.data, payload.password);
        else if (action === 'saveAlbum') runner.saveAlbum(payload.data, payload.password);
        else if (action === 'deleteAlbum') runner.deleteAlbum(payload.id, payload.password);
        else if (action === 'uploadDocument') runner.uploadDocument(payload.meta, payload.file, payload.password);
        else if (action === 'uploadSpotlightImage') runner.uploadSpotlightImage(payload.file, payload.password);
        else if (action === 'getActivityImages') runner.getActivityImages(payload.password);
        else if (action === 'deleteDoc') runner.deleteDoc(payload.id, payload.password);
        else if (action === 'updateSettings') runner.updateSettings(payload.settings, payload.password);
        else if (action === 'uploadSong') runner.uploadSong(payload.meta, payload.file, payload.password);
        else if (action === 'saveSong') runner.saveSong(payload.songData, payload.password);
        else if (action === 'deleteSong') runner.deleteSong(payload.id, payload.password);
      } else {
        // 外部環境模式 (Netlify / GitHub Pages)
        
        if (action === 'getAppData' || action === 'getAlbums' || action === 'getAlbumPhotos' || action === 'getTextMap') {
          let url = GAS_API_URL + '?action=' + encodeURIComponent(action);
          if (payload && payload.albumId) url += '&albumId=' + encodeURIComponent(payload.albumId);
          
          // 失敗（逾時、HTTP 錯誤、回傳不是 JSON）自動重試：後端即使這次來不及回應，仍會把結果存進快取，
          // 重試通常就命中快取。getAppData 最多 3 次、其他讀取 2 次，全部失敗才通知呼叫端。
          const maxAttempts = (action === 'getAppData') ? 3 : 2;
          const attemptOnce = (n) => {
            if (hooks && typeof hooks.onAttempt === 'function') { try { hooks.onAttempt(n, maxAttempts); } catch (e) {} }
            let isDone = false;
            const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
            let timeoutTimer = null;
            const fail = (err) => {
              if (isDone) return;
              isDone = true;
              clearTimeout(timeoutTimer);
              if (n < maxAttempts) {
                console.warn('GAS 讀取失敗，重試 ' + n + '/' + (maxAttempts - 1) + '：', err);
                setTimeout(() => attemptOnce(n + 1), 1500);
              } else if (errorCb) {
                errorCb(err);
              }
            };
            timeoutTimer = setTimeout(() => {
              if (controller) controller.abort();
              fail(new Error('伺服器連線逾時'));
            }, 30000); // 後端快取未命中時讀整份試算表約 7～12 秒，手機網路更慢；10 秒太短會誤判為同步失敗

            fetch(url, { redirect: 'follow', signal: controller ? controller.signal : undefined })
              .then(r => {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.json();
              })
              .then(res => {
                if (isDone) return;
                isDone = true;
                clearTimeout(timeoutTimer);
                if (res && successCb) successCb(res);
              })
              .catch(fail);
          };
          attemptOnce(1);
        } else {
          // 寫入類動作附上冪等編號；之後 gasPostViaFetch 失敗降級為 iframe 重送時沿用同一個 payload（同一個編號）
          if (payload && !payload.idempotencyKey && action !== 'verifyPassword' && action !== 'logout' && action !== 'checkSession' && action !== 'getActivityImages') {
            payload = Object.assign({}, payload, { idempotencyKey: newIdempotencyKey() });
          }
          // 外部環境 POST 呼叫：優先使用標準 fetch POST (CORS 相容且無跨網域 iframe 阻擋問題)，失敗時自動降級至 iframe form POST
          gasPostViaFetch(action, payload, successCb, errorCb);
        }
      }
    }

    // ==================== 標準 fetch POST（跨域 GAS API 優先通訊機制）====================
    function gasPostViaFetch(action, payload, successCb, errorCb) {
      let isDone = false;
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutTimer = setTimeout(() => {
        if (!isDone) {
          isDone = true;
          if (controller) controller.abort();
          console.warn('gasPostViaFetch timed out, falling back to gasPostViaIframe');
          gasPostViaIframe(action, payload, successCb, errorCb);
        }
      }, 25000);

      const bodyStr = JSON.stringify(Object.assign({ action: action }, payload || {}));

      fetch(GAS_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: bodyStr,
        redirect: 'follow',
        signal: controller ? controller.signal : undefined
      })
      .then(r => {
        if (isDone) return;
        return r.json();
      })
      .then(res => {
        if (isDone) return;
        isDone = true;
        clearTimeout(timeoutTimer);
        if (successCb) successCb(res);
      })
      .catch(err => {
        if (isDone) return;
        isDone = true;
        clearTimeout(timeoutTimer);
        console.warn('gasPostViaFetch network error, falling back to gasPostViaIframe:', err);
        gasPostViaIframe(action, payload, successCb, errorCb);
      });
    }

    // ==================== 隱藏 iframe + form POST（跨域 GAS 通訊核心機制）====================
    let gasIframeCounter = 0;

    function gasPostViaIframe(action, payload, successCb, errorCb) {
      const requestId = 'req_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      const bodyStr = JSON.stringify({ action, requestId, origin: location.origin, ...payload });   // origin：後端只把結果送給正式網站（紅隊檢查 L-2）
      const frameId = 'gasPostFrame_' + (++gasIframeCounter);

      // 建立隱藏 iframe
      const iframe = document.createElement('iframe');
      iframe.id = frameId;
      iframe.name = frameId;
      iframe.style.display = 'none';
      document.body.appendChild(iframe);

      // 監聽 postMessage 回傳結果
      let responded = false;
      const timeoutMs = 120000; // 2 分鐘逾時

      const messageHandler = (event) => {
        // 安全性（紅隊檢查 L-2）：只接受來自 Google 網域的回傳，且 requestId 必須與這次請求相符（requestId 只有本頁與後端知道）
        if (responded) return;
        if (!/^https:\\/\\/([a-z0-9-]+\\.googleusercontent\\.com|script\\.google\\.com)$/.test(String(event.origin))) return;
        if (event.data && typeof event.data === 'object' && ('success' in event.data || 'error' in event.data)) {
          if (event.data.requestId !== requestId) {
            return;
          }
          responded = true;
          window.removeEventListener('message', messageHandler);
          clearTimeout(timeoutTimer);
          cleanupIframe();
          if (successCb) successCb(event.data);
        }
      };
      window.addEventListener('message', messageHandler);

      // 逾時處理
      const timeoutTimer = setTimeout(() => {
        if (!responded) {
          responded = true;
          window.removeEventListener('message', messageHandler);
          cleanupIframe();
          if (errorCb) errorCb(new Error('伺服器回應逾時（超過 2 分鐘），請檢查網路連線後重試'));
        }
      }, timeoutMs);

      // 清理 iframe
      function cleanupIframe() {
        setTimeout(() => {
          const el = document.getElementById(frameId);
          if (el) el.remove();
        }, 2000);
      }

      // 建立 form 並提交（form 提交不受 CORS 限制！）
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = GAS_API_URL;
      form.target = frameId;
      form.style.display = 'none';

      // 將 JSON payload 放入隱藏欄位
      const input = document.createElement('textarea');
      input.name = 'payload';
      input.value = bodyStr;
      form.appendChild(input);

      document.body.appendChild(form);
      form.submit();

      // 提交後立即清除 form DOM
      setTimeout(() => { form.remove(); }, 100);
    }

    // ---------- 訂閱行事曆（.ics）----------
    // 後端唯讀動作 getCalendarIcs 回傳 iCalendar。Apple 用 webcal://（一鍵加入）；Google 行事曆要貼網址。
    function calendarSubscribeUrl() { return GAS_API_URL + '?action=getCalendarIcs'; }

    function openCalendarSubscribe() {
      const url = calendarSubscribeUrl();
      const input = document.getElementById('calSubUrl');
      if (input) input.value = url;
      const apple = document.getElementById('calSubAppleLink');
      if (apple) apple.href = 'webcal://' + url.replace(/^https?:\\/\\//, '');
      const m = document.getElementById('calendarSubscribeModal');
      if (m) m.classList.remove('hidden');
    }

    function closeCalendarSubscribe() {
      const m = document.getElementById('calendarSubscribeModal');
      if (m) m.classList.add('hidden');
    }

    function copyCalendarSubscribeUrl() {
      const input = document.getElementById('calSubUrl');
      const url = input ? input.value : calendarSubscribeUrl();
      const fallback = function() {
        try {
          if (input) { input.focus(); input.select(); input.setSelectionRange(0, url.length); }
          if (document.execCommand && document.execCommand('copy')) { showToast(t('cal.subscribeCopied'), '✅'); return; }
        } catch (e) {}
        showToast(t('cal.subscribeCopyFail'), 'ℹ️');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function() { showToast(t('cal.subscribeCopied'), '✅'); }).catch(fallback);
      } else {
        fallback();
      }
    }

    // ---------- 列印本週菜單 ----------
    // 以目前選定日期所在的那一週（週日起）為準，輸出一頁 A4 橫式表格：日期、早點、水果、午餐、午點、備註。
    // 週一～週五一定列出（沒有資料顯示「—」）；週末只在有菜單資料時才列出；整週都沒有菜單就提示、不列印。
    function getWeekDateStrs() {
      const baseDate = new Date(state.selectedDateStr);
      const sundayDate = new Date(baseDate);
      sundayDate.setDate(baseDate.getDate() - baseDate.getDay());
      const out = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(sundayDate);
        d.setDate(sundayDate.getDate() + i);
        out.push(d.toISOString().split('T')[0]);
      }
      return out;
    }

    function buildWeekMenuPrintHtml() {
      const isEn = state.lang === 'en';
      const dayNames = isEn ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
      const dates = getWeekDateStrs();
      const rows = [];
      dates.forEach(function(dStr, i) {
        const menu = getMenuForDate(dStr);
        const weekday = i >= 1 && i <= 5;
        if (!menu && !weekday) return;
        const dash = '—';
        const lunch = menu ? [menu.lunchStaple, menu.lunchMain, menu.lunchSide1, menu.lunchSide2, menu.lunchSoup].map(function(x) { return String(tx(String(x || '').trim()) || ''); }).filter(Boolean).join(isEn ? ', ' : '、') : '';
        rows.push('<tr><td>' + esc(dStr.slice(5).replace('-', '/')) + ' (' + dayNames[i] + ')</td>' +
          '<td>' + (esc(tx(menu && menu.morningSnack)) || dash) + '</td>' +
          '<td>' + (esc(tx(menu && menu.fruit)) || dash) + '</td>' +
          '<td>' + (esc(lunch) || dash) + '</td>' +
          '<td>' + (esc(tx(menu && menu.afternoonSnack)) || dash) + '</td>' +
          '<td>' + (esc(tx(menu && menu.note)) || dash) + '</td></tr>');
      });
      const title = esc((isEn ? 'Taozihjiao Kindergarten · Nobel A · ' : '桃子腳幼兒園 諾貝爾 A 班　') + t('cal.printTitle'));
      const range = esc(dates[0].replace(/-/g, '/') + ' – ' + dates[6].replace(/-/g, '/'));
      return '<h1>' + title + '</h1><div class="print-sub">' + range + '</div>' +
        '<table><thead><tr><th style="width:13%">' + esc(t('cal.printColDate')) + '</th><th style="width:17%">' + esc(t('cal.printColMorning')) + '</th><th style="width:13%">' + esc(t('cal.printColFruit')) + '</th><th style="width:30%">' + esc(t('cal.printColLunch')) + '</th><th style="width:15%">' + esc(t('cal.printColAfternoon')) + '</th><th style="width:12%">' + esc(t('cal.printColNote')) + '</th></tr></thead><tbody>' + rows.join('') + '</tbody></table>' +
        '<div class="print-note">' + esc(t('cal.menuNote')) + '</div>';
    }

    function printWeekMenu() {
      const hasMenu = getWeekDateStrs().some(function(d) { return !!getMenuForDate(d); });
      if (!hasMenu) { showToast(t('cal.printNoMenu'), 'ℹ️'); return; }
      const area = document.getElementById('printMenuArea');
      if (!area) return;
      area.innerHTML = buildWeekMenuPrintHtml();
      const wk = getWeekDateStrs();
      setPrintTitle(t('cal.fileMenu').replace('{range}', wk[0].slice(5) + '～' + wk[6].slice(5)));   // 日期用「10-18」不用斜線（檔名裡的 / 會被換成別的字元）
      window.print();
    }

    // ---------- 「大字」開關：根字級 19px ↔ 22px，偏好存在 localStorage ----------
    function isBigText() { return document.documentElement.classList.contains('big-text'); }

    function syncBigTextButton() {
      const btn = document.getElementById('bigTextToggleBtn');
      if (!btn) return;
      const on = isBigText();
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.classList.toggle('bg-amber-100', on);
      btn.classList.toggle('text-amber-800', on);
    }

    function toggleBigText() {
      const on = !isBigText();
      document.documentElement.classList.toggle('big-text', on);
      try { localStorage.setItem('nobel_a_big_text', on ? '1' : '0'); } catch (e) {}
      syncBigTextButton();
    }

    // ---------- 後台：英文對照（NameMap 名稱／TextMap 自由文字）網頁編輯 ----------
    // 資料仍存在試算表，網頁與試算表編輯並存。英文欄只在「儲存變更」時才批次寫入；機器草稿只放 draft 欄，不會公開。
    const MAP_ADMIN_SAVE_CHUNK = 500;
    const MAP_ADMIN_DELETE_CHUNK = 100;
    const mapAdmin = {
      kind: 'text', data: { text: null, name: null }, dirty: { text: {}, name: {} }, extra: { text: [], name: [] },
      sel: {}, filter: 'all', simGroup: null, query: '', status: null, busy: false, drafting: false, cancelDraft: false
    };

    function mapAdminKinds() { return ['text', 'name']; }
    // 這一類有沒有「機器草稿」欄：內容一定有；名稱從 2026-10-18 起也有（後端回傳 hasDraft；後端還沒更新時是 false，維持舊畫面）
    function mapAdminKindHasDraft(k) { return k === 'text' || !!(mapAdmin.data[k] && mapAdmin.data[k].hasDraft); }
    function mapAdminHasDirty() {
      return mapAdminKinds().some(function(k) { return Object.keys(mapAdmin.dirty[k]).length > 0; });
    }
    const MAP_ADMIN_MANUAL_LABEL = '（手動新增）';   // 與後端 MAP_ADMIN_MANUAL 相同：管理員自己加的列，出處在下次同步前都是這個
    function mapAdminUnusedLabel() { return (mapAdmin.data[mapAdmin.kind] && mapAdmin.data[mapAdmin.kind].unusedLabel) || '（目前沒有使用）'; }

    // ---------- 相似文字（只差 1～2 個字的列）----------
    // 例如「…遵守生活規範和活動規則」與「…遵守生活規範與活動規則」：中文不是逐字相同，所以是兩筆、各自翻譯、英文也不一樣。
    // 比對：去掉標點與空白後，長度相差 ≤ 2、數字完全相同（避免把「社-2-3」與「社-2-4」當成同一句）、
    // 編輯距離 ≤ 門檻（8～13 字最多差 1 字，14 字以上最多差 2 字）。只比對目前有使用的列；只提示，不會自動改任何資料。
    const MAP_SIM_MIN_LEN = 8;
    function mapSimKey(zh) { return String(zh === undefined || zh === null ? '' : zh).replace(/[^\\p{L}\\p{N}]/gu, ''); }
    function mapSimDigits(key) { return key.replace(/[^\\p{N}]/gu, ''); }
    function mapSimMaxDiff(len) { return Math.min(2, Math.max(1, Math.floor(len * 0.15))); }
    // 編輯距離是否 ≤ max（逐列計算，整列都超過 max 就提早結束）
    function mapSimWithin(a, b, max) {
      const la = a.length, lb = b.length;
      if (Math.abs(la - lb) > max) return false;
      let prev = [], cur = [];
      for (let j = 0; j <= lb; j++) prev[j] = j;
      for (let i = 1; i <= la; i++) {
        cur[0] = i;
        let rowMin = i;
        for (let j = 1; j <= lb; j++) {
          const c = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
          cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + c);
          if (cur[j] < rowMin) rowMin = cur[j];
        }
        if (rowMin > max) return false;
        const tmp = prev; prev = cur; cur = tmp;
      }
      return prev[lb] <= max;
    }
    // zhList：中文原文陣列。回傳 { of: { 中文: 組別編號 }, members: { 組別編號: [中文…] }, groupCount, rowCount }，只含成員 ≥ 2 的組；組別編號依中文在 zhList 出現的順序。
    function mapSimGroups(zhList) {
      const items = [];
      (zhList || []).forEach(function(zh, i) {
        const key = mapSimKey(zh);
        if (key.length >= MAP_SIM_MIN_LEN) items.push({ zh: zh, key: key, dig: mapSimDigits(key), order: i });
      });
      items.sort(function(x, y) { return x.key.length - y.key.length || x.order - y.order; });
      const parent = items.map(function(_, i) { return i; });
      const find = function(i) { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length && items[j].key.length - items[i].key.length <= 2; j++) {
          if (items[i].dig !== items[j].dig) continue;
          if (find(i) === find(j)) continue;
          if (mapSimWithin(items[i].key, items[j].key, mapSimMaxDiff(items[i].key.length))) parent[find(i)] = find(j);
        }
      }
      const comp = Object.create(null);
      items.forEach(function(it, i) { const r = find(i); (comp[r] = comp[r] || []).push(it); });
      const groups = Object.keys(comp).map(function(r) { return comp[r].sort(function(x, y) { return x.order - y.order; }); })
        .filter(function(g) { return g.length >= 2; })
        .sort(function(x, y) { return x[0].order - y[0].order; });
      const out = { of: Object.create(null), members: Object.create(null), groupCount: groups.length, rowCount: 0 };
      groups.forEach(function(g, gid) {
        out.members[gid] = g.map(function(it) { return it.zh; });
        g.forEach(function(it) { out.of[it.zh] = gid; });
        out.rowCount += g.length;
      });
      return out;
    }
    // 目前種類的相似組（只有「內容」種類有；結果快取在該次載入的資料上，重新載入就自動失效）
    function mapAdminSimInfo() {
      const d = mapAdmin.data[mapAdmin.kind];
      if (mapAdmin.kind !== 'text' || !d || !Array.isArray(d.rows)) return null;
      if (!d.sim) {
        const unused = mapAdminUnusedLabel();
        d.sim = mapSimGroups(d.rows.filter(function(r) { return String(r.used_in || '').trim() !== unused; }).map(function(r) { return r.zh; }));
      }
      return d.sim;
    }

    // 目前種類的所有列（含本機新增、尚未儲存的列）；每列附上「有效英文」（有未儲存修改就用修改後的）
    function mapAdminAllRows() {
      const k = mapAdmin.kind;
      const base = (mapAdmin.data[k] && mapAdmin.data[k].rows) || [];
      const dirty = mapAdmin.dirty[k];
      const sim = mapAdminSimInfo();
      const out = base.map(function(r) {
        const has = Object.prototype.hasOwnProperty.call(dirty, r.zh);
        return { zh: r.zh, en: r.en, draft: r.draft, used_in: r.used_in, note: r.note, cur: has ? dirty[r.zh] : r.en, changed: has, isNew: false, sim: sim ? sim.of[r.zh] : undefined };
      });
      mapAdmin.extra[k].forEach(function(r) {
        out.push({ zh: r.zh, en: '', draft: '', used_in: '（手動新增，尚未儲存）', note: '', cur: Object.prototype.hasOwnProperty.call(dirty, r.zh) ? dirty[r.zh] : '', changed: true, isNew: true });
      });
      return out;
    }

    function mapAdminMatchFilter(r) {
      const unused = mapAdminUnusedLabel();
      const f = mapAdmin.filter;
      const isUnused = String(r.used_in || '').trim() === unused;
      const cur = String(r.cur || '').trim();
      if (f === 'missing') return !isUnused && !cur;
      if (f === 'draft') return !isUnused && !cur && !!String(r.draft || '').trim();
      if (f === 'done') return !!cur;
      if (f === 'unused') return isUnused;
      if (f === 'dirty') return r.changed;
      if (f === 'similar') return r.sim !== undefined && (mapAdmin.simGroup === null || mapAdmin.simGroup === r.sim);
      return true;
    }

    function mapAdminFilteredRows() {
      const q = String(mapAdmin.query || '').trim().toLowerCase();
      const out = mapAdminAllRows().filter(function(r) {
        if (!mapAdminMatchFilter(r)) return false;
        if (!q) return true;
        return (r.zh + ' ' + r.cur + ' ' + r.draft + ' ' + r.used_in).toLowerCase().indexOf(q) !== -1;
      });
      // 「有相似文字」：同一組的列排在一起（組內維持原順序）
      if (mapAdmin.filter === 'similar') {
        const idx = new Map(); out.forEach(function(r, i) { idx.set(r, i); });
        out.sort(function(a, b) { return (a.sim - b.sim) || (idx.get(a) - idx.get(b)); });
      }
      return out;
    }

    function mapAdminSetBusy(on) {
      mapAdmin.busy = !!on;
      mapAdminUpdateControls();
    }

    function mapAdminUpdateControls() {
      const k = mapAdmin.kind;
      const nDirty = Object.keys(mapAdmin.dirty[k]).length;
      const save = document.getElementById('mapAdminSaveBtn');
      if (save) {
        save.textContent = '💾 儲存變更' + (nDirty ? '（' + nDirty + '）' : '');
        save.disabled = mapAdmin.busy || nDirty === 0;
      }
      const showDraft = mapAdminKindHasDraft(k);
      ['mapAdminDraftBtn', 'mapAdminAdoptAllBtn'].forEach(function(id) {
        const b = document.getElementById(id);
        if (!b) return;
        b.classList.toggle('hidden', !showDraft);
        b.disabled = mapAdmin.busy;
      });
      const sync = document.getElementById('mapAdminSyncBtn'); if (sync) sync.disabled = mapAdmin.busy;
      const del = document.getElementById('mapAdminDeleteBtn');
      if (del) {
        const nSel = Object.keys(mapAdmin.sel).length;
        del.textContent = '🗑️ 刪除選取' + (nSel ? '（' + nSel + '）' : '');
        del.disabled = mapAdmin.busy || nSel === 0;
      }
      mapAdminKinds().forEach(function(kk) {
        const b = document.getElementById('mapAdminKind-' + kk);
        if (b) { b.className = 'px-3 py-1 rounded-xl text-xs font-bold ' + (kk === k ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600'); b.setAttribute('aria-pressed', kk === k ? 'true' : 'false'); }
      });
    }

    function mapAdminRenderSummary() {
      const el = document.getElementById('mapAdminSummary');
      if (!el) return;
      const k = mapAdmin.kind;
      const st = mapAdmin.status && mapAdmin.status[k];
      if (!mapAdmin.data[k]) { el.textContent = '載入中…'; return; }
      const parts = ['共 ' + mapAdmin.data[k].rows.length + ' 筆'];
      if (st) {
        parts.push('尚未翻譯 ' + st.missingEn + ' 筆' + (mapAdminKindHasDraft(k) ? '（其中有草稿 ' + st.withDraft + ' 筆）' : ''));
        if (st.pendingNew > 0) parts.push('⚠️ 有 ' + st.pendingNew + (k === 'name' ? ' 筆新名稱' : ' 筆新文字') + '尚未加入，請按「同步新文字」');
        if (st.unused > 0) parts.push('目前沒有使用 ' + st.unused + ' 筆');
      }
      const sim = mapAdminSimInfo();
      if (sim && sim.groupCount > 0) parts.push('🔗 相似文字 ' + sim.groupCount + ' 組（' + sim.rowCount + ' 筆，可統一英文）');
      el.textContent = parts.join('　｜　');
    }

    function mapAdminRenderRows() {
      const box = document.getElementById('mapAdminRows');
      const empty = document.getElementById('mapAdminEmpty');
      if (!box) return;
      const rows = mapAdminFilteredRows();
      // 分頁與其他後台列表共用（預設每頁 10 筆，可選 20／50／全部，圖示按鈕）
      const info = adminListSlice(rows, adminLists.translations);
      adminLists.translations.page = info.page;
      const slice = info.rows;
      box.textContent = '';
      const unused = mapAdminUnusedLabel();
      const isText = mapAdmin.kind === 'text';
      const hasDraft = mapAdminKindHasDraft(mapAdmin.kind);
      const simInfo = mapAdminSimInfo();
      slice.forEach(function(r) {
        const row = document.createElement('div');
        row.className = 'map-admin-row grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-2 px-3 py-2 items-start' + (r.changed ? ' bg-amber-50/60' : '');
        row.setAttribute('data-zh', r.zh);
        const c1 = document.createElement('div'); c1.className = 'sm:col-span-4 min-w-0 flex items-start gap-1.5';
        const isUnused = String(r.used_in || '').trim() === unused;
        const isManual = String(r.used_in || '').trim() === MAP_ADMIN_MANUAL_LABEL;
        if ((isUnused || isManual) && !r.isNew) {
          const cb = document.createElement('input'); cb.type = 'checkbox'; cb.className = 'w-6 h-6 shrink-0'; cb.setAttribute('aria-label', '選取「' + r.zh + '」以刪除'); cb.title = isManual ? '選取以刪除（手動新增的項目，可能仍在網站上使用）' : '選取以刪除（目前沒有使用）';
          cb.checked = !!mapAdmin.sel[r.zh];
          cb.addEventListener('change', function() { if (cb.checked) mapAdmin.sel[r.zh] = true; else delete mapAdmin.sel[r.zh]; mapAdminUpdateControls(); });
          c1.appendChild(cb);
        }
        const zhBox = document.createElement('div'); zhBox.className = 'min-w-0';
        const zh = document.createElement('div'); zh.className = 'text-xs font-bold text-slate-800 whitespace-pre-wrap break-words'; zh.textContent = r.zh;
        const src = document.createElement('div'); src.className = 'text-[0.6875rem] text-slate-600 break-words'; src.textContent = r.used_in || '';
        zhBox.appendChild(zh); zhBox.appendChild(src);
        if (r.sim !== undefined && simInfo) {
          const sb = document.createElement('button'); sb.type = 'button'; sb.className = 'map-sim-badge mt-1 px-2 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 text-[0.6875rem] font-bold text-indigo-700 cursor-pointer';
          sb.textContent = '🔗 相似文字共 ' + simInfo.members[r.sim].length + ' 筆' + (mapAdmin.simGroup === r.sim ? '（顯示中）' : '，只看這組');
          sb.addEventListener('click', function() { mapAdminFocusSimilar(r.sim); });
          zhBox.appendChild(sb);
        }
        c1.appendChild(zhBox);
        row.appendChild(c1);
        const c2 = document.createElement('div'); c2.className = 'sm:col-span-3 min-w-0 flex items-start gap-1.5';
        if (hasDraft) {
          const dr = document.createElement('div'); dr.className = 'text-xs text-slate-500 italic break-words flex-1 min-w-0'; dr.textContent = r.draft || '';
          c2.appendChild(dr);
          if (r.draft && !String(r.cur || '').trim()) {
            const ad = document.createElement('button'); ad.type = 'button'; ad.textContent = '採用';
            ad.className = 'shrink-0 px-2 py-0.5 rounded-lg bg-white border border-slate-300 text-[0.6875rem] font-bold text-slate-700 cursor-pointer';
            ad.addEventListener('click', function() { mapAdminSetValue(r.zh, r.draft); mapAdminRenderRows(); });
            c2.appendChild(ad);
          }
        }
        row.appendChild(c2);
        const c3 = document.createElement('div'); c3.className = hasDraft ? 'sm:col-span-5' : 'sm:col-span-8';
        const inp = document.createElement('input'); inp.type = 'text'; inp.value = r.cur || ''; inp.maxLength = isText ? 600 : 100;
        inp.placeholder = '尚未翻譯（英文介面會顯示中文）';
        inp.setAttribute('aria-label', '「' + r.zh + '」的英文');
        inp.className = 'w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs';
        inp.addEventListener('input', function() { mapAdminSetValue(r.zh, inp.value); row.classList.toggle('bg-amber-50/60', mapAdminIsChanged(r.zh)); });
        c3.appendChild(inp);
        if (r.sim !== undefined && simInfo) {
          const ab = document.createElement('button'); ab.type = 'button'; ab.className = 'map-sim-apply mt-1 px-2 py-0.5 rounded-lg bg-white border border-indigo-300 text-[0.6875rem] font-bold text-indigo-700 cursor-pointer';
          ab.textContent = '↔ 把這筆英文套用到相似列';
          ab.addEventListener('click', function() { mapAdminApplyToSimilar(r.zh); });
          c3.appendChild(ab);
        }
        row.appendChild(c3);
        box.appendChild(row);
      });
      if (empty) {
        empty.classList.toggle('hidden', slice.length > 0);
        empty.textContent = !mapAdmin.data[mapAdmin.kind] ? '載入中…' : (rows.length === 0 && !mapAdmin.query && mapAdmin.filter === 'all' ? '還沒有資料，請先按「同步新文字」' : '沒有符合條件的項目');
      }
      adminListRenderPager('translations', info, mapAdminAllRows().length);
      mapAdminRenderSummary();
      mapAdminUpdateControls();
    }

    function mapAdminIsChanged(zh) { return Object.prototype.hasOwnProperty.call(mapAdmin.dirty[mapAdmin.kind], zh); }

    // 記錄一格修改：與伺服器上的值相同就不算修改
    function mapAdminSetValue(zh, value) {
      const k = mapAdmin.kind;
      const base = ((mapAdmin.data[k] && mapAdmin.data[k].rows) || []).filter(function(r) { return r.zh === zh; })[0];
      const orig = base ? String(base.en || '').trim() : '';
      const v = String(value === undefined || value === null ? '' : value).replace(/[\\r\\n]+/g, ' ').trim();
      if (base && v === orig) delete mapAdmin.dirty[k][zh]; else mapAdmin.dirty[k][zh] = v;
      mapAdminUpdateControls();
    }

    function mapAdminOnQuery(v) { mapAdmin.query = v; adminLists.translations.page = 0; mapAdminRenderRows(); }
    function mapAdminOnFilter(v) { mapAdmin.filter = v; mapAdmin.simGroup = null; adminLists.translations.page = 0; mapAdminRenderRows(); }

    // 只看某一組相似文字（清空搜尋，方便並排比對）
    function mapAdminFocusSimilar(gid) {
      mapAdmin.filter = 'similar'; mapAdmin.simGroup = gid; mapAdmin.query = ''; adminLists.translations.page = 0;
      const f = document.getElementById('mapAdminFilter'); if (f) f.value = 'similar';
      const q = document.getElementById('mapAdminSearch'); if (q) q.value = '';
      mapAdminRenderRows();
    }

    // 把某一筆的英文套用到同組其他列：先列出來源與目標讓使用者確認；只填入畫面（標為已修改），按「儲存變更」才寫入試算表
    function mapAdminApplyToSimilar(zh) {
      const info = mapAdminSimInfo();
      const gid = info ? info.of[zh] : undefined;
      if (gid === undefined) return;
      const byZh = Object.create(null);
      mapAdminAllRows().forEach(function(r) { byZh[r.zh] = r; });
      const src = byZh[zh];
      const en = src ? String(src.cur || '').trim() : '';
      if (!en) { showToast('這一筆還沒有英文：請先填寫（或採用草稿）再套用', '⚠️'); return; }
      const targets = info.members[gid].filter(function(z) { return z !== zh && byZh[z] && String(byZh[z].cur || '').trim() !== en; });
      if (targets.length === 0) { showToast('同組相似文字的英文已經一樣', 'ℹ️'); return; }
      const shown = targets.slice(0, 8).map(function(z, i) {
        const cur = String(byZh[z].cur || '').trim();
        return (i + 1) + '. ' + z + '\\n   目前：' + (cur || '（尚未翻譯）');
      }).join('\\n');
      const msg ='要把這一筆的英文，套用到下面 ' + targets.length + ' 筆相似的列嗎？\\n\\n來源：' + zh + '\\n英文：' + en + '\\n\\n會被改成同樣英文的列：\\n' + shown + (targets.length > 8 ? '\\n…還有 ' + (targets.length - 8) + ' 筆' : '') + '\\n\\n只會先填入畫面，按「儲存變更」後才會寫入。';
      if (!confirm(msg)) return;
      targets.forEach(function(z) { mapAdminSetValue(z, en); });
      mapAdminRenderRows();
      showToast('已套用到 ' + targets.length + ' 筆，記得按「儲存變更」', '✅');
    }

    function mapAdminLoad(kind, done) {
      mapAdminSetBusy(true);
      callBackend('mapList', { kind: kind, password: state.adminPassword }, function(res) {
        mapAdminSetBusy(false);
        if (res && res.success && Array.isArray(res.rows)) {
          mapAdmin.data[kind] = { rows: res.rows, hasDraft: !!res.hasDraft, unusedLabel: res.unusedLabel };
          mapAdmin.extra[kind] = mapAdmin.extra[kind].filter(function(x) { return !res.rows.some(function(r) { return r.zh === x.zh; }); });
          if (kind === mapAdmin.kind) mapAdminRenderRows();
          if (done) done();
        } else if (!(res && res.authExpired)) {
          showToast('載入失敗：' + friendlyErr(res && res.error), '❌');
        }
      }, function(err) {
        mapAdminSetBusy(false);
        showToast('載入失敗：' + friendlyErr(err, '連線逾時'), '❌');
      });
    }

    function mapAdminRefreshStatus(done) {
      callBackend('mapStatus', { password: state.adminPassword }, function(res) {
        if (res && res.success) { mapAdmin.status = res; mapAdminRenderSummary(); mapAdminUpdateBadge(); try { renderAdminReminders(); } catch (e) {} }
        if (done) done();
      }, function() { if (done) done(); });
    }

    function mapAdminUpdateBadge() {
      const b = document.getElementById('mapAdminTabBadge');
      if (!b) return;
      const st = mapAdmin.status;
      const n = st ? ((st.text && st.text.pendingNew) || 0) + ((st.name && st.name.pendingNew) || 0) : 0;
      b.textContent = n > 99 ? '99+' : String(n);
      b.classList.toggle('hidden', n <= 0);
      const nText = st ? ((st.text && st.text.pendingNew) || 0) : 0, nName = st ? ((st.name && st.name.pendingNew) || 0) : 0;
      b.title = n > 0 ? '有 ' + n + ' 筆新文字尚未加入對照表（內容 ' + nText + ' 筆、名稱 ' + nName + ' 筆）' : '';
      // 內容／名稱切換鈕上各自的紅點：一眼看出新文字是哪一類
      [['text', nText, '內容'], ['name', nName, '名稱']].forEach(function(x) {
        const kb = document.getElementById('mapAdminKindBadge-' + x[0]), kbtn = document.getElementById('mapAdminKind-' + x[0]);
        if (kb) { kb.textContent = x[1] > 99 ? '99+' : String(x[1]); kb.classList.toggle('hidden', x[1] <= 0); }
        if (kbtn) { if (x[1] > 0) kbtn.setAttribute('aria-label', x[2] + '，有 ' + x[1] + ' 筆新文字尚未加入'); else kbtn.removeAttribute('aria-label'); }
      });
      const g = document.getElementById('adminGroupBadge-system');   // 「系統」組別上的紅點：英文對照頁籤收在組內時也看得到
      if (g) { g.classList.toggle('hidden', n <= 0); g.title = b.title; }
    }

    // 登入後在背景取得統計，讓頁籤顯示「有新文字待處理」的紅點（失敗就不顯示，不打擾）
    function mapAdminRefreshBadge() {
      if (!state.adminPassword) return;
      mapAdminRefreshStatus();
    }

    function mapAdminOpen() {
      if (!mapAdminHasDirty()) { mapAdmin.data = { text: null, name: null }; }
      mapAdminRenderRows();
      if (!mapAdmin.data[mapAdmin.kind]) mapAdminLoad(mapAdmin.kind);
      mapAdminRefreshStatus();
    }

    function mapAdminSetKind(kind) {
      if (kind === mapAdmin.kind) return;
      mapAdmin.kind = kind; adminLists.translations.page = 0; mapAdmin.sel = {}; if (mapAdmin.filter === 'similar') { mapAdmin.filter = 'all'; const ff = document.getElementById('mapAdminFilter'); if (ff) ff.value = 'all'; } mapAdmin.simGroup = null;
      mapAdminRenderRows();
      if (!mapAdmin.data[kind]) mapAdminLoad(kind);
    }

    function mapAdminSave() {
      const k = mapAdmin.kind;
      const keys = Object.keys(mapAdmin.dirty[k]);
      if (keys.length === 0) return;
      const changes = keys.map(function(zh) { return { zh: zh, en: mapAdmin.dirty[k][zh] }; });
      mapAdminSetBusy(true);
      let idx = 0, updated = 0, added = 0, errors = [];
      const next = function() {
        if (idx >= changes.length) {
          mapAdminSetBusy(false);
          showToast('已儲存：更新 ' + updated + ' 筆、新增 ' + added + ' 筆' + (errors.length ? '（' + errors.length + ' 筆有問題）' : ''), errors.length ? '⚠️' : '✅');
          mapAdminLoad(k, function() { mapAdminRefreshStatus(); });
          return;
        }
        const chunk = changes.slice(idx, idx + MAP_ADMIN_SAVE_CHUNK);
        callBackend('mapSave', { kind: k, changes: chunk, password: state.adminPassword }, function(res) {
          if (res && res.success) {
            idx += chunk.length; updated += res.updated || 0; added += res.added || 0;
            chunk.forEach(function(c) { delete mapAdmin.dirty[k][c.zh]; });
            (res.errors || []).forEach(function(m) { errors.push(m); });
            next();
          } else {
            mapAdminSetBusy(false);
            if (!(res && res.authExpired)) showToast('儲存失敗：' + friendlyErr(res && res.error) + '（尚未儲存的修改仍保留在畫面上）', '❌');
          }
        }, function(err) {
          mapAdminSetBusy(false);
          showToast('儲存失敗：' + friendlyErr(err, '連線逾時') + '（尚未儲存的修改仍保留在畫面上）', '❌');
        });
      };
      next();
    }

    function mapAdminSync() {
      const k = mapAdmin.kind;
      mapAdminSetBusy(true);
      callBackend('mapSync', { kind: k, password: state.adminPassword }, function(res) {
        mapAdminSetBusy(false);
        if (res && res.success) {
          const r = res.report || {};
          showToast('同步完成：新增 ' + (r.added || 0) + ' 筆' + (r.capped ? '（已達列數上限）' : ''), '✅');
          mapAdminLoad(k, function() { mapAdminRefreshStatus(); });
        } else if (!(res && res.authExpired)) {
          showToast('同步失敗：' + friendlyErr(res && res.error), '❌');
        }
      }, function(err) {
        mapAdminSetBusy(false);
        showToast('同步失敗：' + friendlyErr(err, '連線逾時'), '❌');
      });
    }

    function mapAdminCancelDraft() { mapAdmin.cancelDraft = true; }

    function mapAdminProgress(text, pct) {
      const box = document.getElementById('mapAdminProgress');
      if (!box) return;
      if (text === null) { box.classList.add('hidden'); return; }
      box.classList.remove('hidden');
      const t1 = document.getElementById('mapAdminProgressText'); if (t1) t1.textContent = text;
      const bar = document.getElementById('mapAdminProgressBar'); if (bar) bar.style.width = Math.max(0, Math.min(100, pct || 0)) + '%';
    }

    // 連續產生機器草稿：每次 20 筆，直到完成、按停止、額度用盡或出錯；顯示進度
    function mapAdminDraftRun() {
      if (mapAdmin.drafting) return;
      const k = mapAdmin.kind;
      const st = mapAdmin.status && mapAdmin.status[k];
      const what = k === 'name' ? '名稱' : '文字';
      const total = st ? st.missingEn - st.withDraft : 0;
      if (st && total <= 0) { showToast('沒有需要產生草稿的項目（請先按「同步新文字」）', 'ℹ️'); return; }
      if (!confirm('要用機器翻譯為尚未翻譯的' + what + '產生英文草稿嗎？\\n草稿只會顯示在「機器草稿」欄，不會公開，需要您核對後才會上線。')) return;
      mapAdmin.drafting = true; mapAdmin.cancelDraft = false;
      mapAdminSetBusy(true);
      let done = 0;
      const finish = function(msg, icon) {
        mapAdmin.drafting = false; mapAdminSetBusy(false); mapAdminProgress(null);
        showToast(msg, icon || '✅');
        mapAdminLoad(k, function() { mapAdminRefreshStatus(); });
      };
      const step = function() {
        if (mapAdmin.cancelDraft) { finish('已停止，共產生 ' + done + ' 筆草稿', 'ℹ️'); return; }
        callBackend('mapDraft', { kind: k, limit: 20, password: state.adminPassword }, function(res) {
          if (!(res && res.success && res.result)) {
            mapAdmin.drafting = false; mapAdminSetBusy(false); mapAdminProgress(null);
            if (!(res && res.authExpired)) showToast('產生草稿失敗：' + friendlyErr(res && res.error), '❌');
            return;
          }
          const r = res.result;
          done += r.drafted || 0;
          const remaining = r.remaining || 0;
          mapAdminProgress('已產生 ' + done + ' 筆草稿，還剩 ' + remaining + ' 筆…', (done + remaining) > 0 ? done * 100 / (done + remaining) : 100);
          if (r.stoppedByQuota) { finish('已達 Google 翻譯的每日額度，共產生 ' + done + ' 筆；請明天再繼續', '⚠️'); return; }
          if (remaining <= 0 || (r.drafted || 0) === 0) { finish('草稿完成：共產生 ' + done + ' 筆（請核對後再採用）', '✅'); return; }
          step();
        }, function(err) {
          mapAdmin.drafting = false; mapAdminSetBusy(false); mapAdminProgress(null);
          showToast('產生草稿中斷：' + friendlyErr(err, '連線逾時') + '（已產生 ' + done + ' 筆）', '❌');
        });
      };
      mapAdminProgress('準備中…', 0);
      step();
    }

    function mapAdminAdoptAll() {
      const k = mapAdmin.kind;
      const st = mapAdmin.status && mapAdmin.status[k];
      if (st && st.withDraft <= 0) { showToast('目前沒有可採用的草稿', 'ℹ️'); return; }
      if (!confirm('把所有「英文空白、有草稿」的項目一次採用為正式英文？\\n採用後英文介面就會公開顯示，請確認您已核對過草稿。')) return;
      mapAdminSetBusy(true);
      callBackend('mapAdopt', { kind: k, zhList: null, password: state.adminPassword }, function(res) {
        mapAdminSetBusy(false);
        if (res && res.success) {
          showToast('已採用 ' + (res.adopted || 0) + ' 筆草稿為正式英文', '✅');
          mapAdminLoad(k, function() { mapAdminRefreshStatus(); });
        } else if (!(res && res.authExpired)) {
          showToast('採用失敗：' + friendlyErr(res && res.error), '❌');
        }
      }, function(err) {
        mapAdminSetBusy(false);
        showToast('採用失敗：' + friendlyErr(err, '連線逾時'), '❌');
      });
    }

    function mapAdminDeleteSelected() {
      const k = mapAdmin.kind;
      const list = Object.keys(mapAdmin.sel);
      if (list.length === 0) return;
      const manualN = list.filter(function(z) { const rw = ((mapAdmin.data[k] && mapAdmin.data[k].rows) || []).filter(function(r) { return r.zh === z; })[0]; return !!rw && String(rw.used_in || '').trim() === MAP_ADMIN_MANUAL_LABEL; }).length;
      const delMsg = manualN > 0
        ? '確定刪除選取的 ' + list.length + ' 筆嗎？\\n其中 ' + manualN + ' 筆是「手動新增」的：它們可能仍在網站上使用，刪除後那些地方的英文介面會改顯示中文（或預設規則）。\\n（網站上還在使用、而且不是手動新增的項目不會被刪除）'
        : '確定刪除選取的 ' + list.length + ' 筆「目前沒有使用」的項目嗎？\\n（網站上還在使用的項目不會被刪除）';
      if (!confirm(delMsg)) return;
      mapAdminSetBusy(true);
      let idx = 0, deleted = 0, skipped = 0;
      const next = function() {
        if (idx >= list.length) {
          mapAdminSetBusy(false); mapAdmin.sel = {};
          showToast('已刪除 ' + deleted + ' 筆' + (skipped ? '，略過 ' + skipped + ' 筆（仍在使用）' : ''), '🗑️');
          mapAdminLoad(k, function() { mapAdminRefreshStatus(); });
          return;
        }
        const chunk = list.slice(idx, idx + MAP_ADMIN_DELETE_CHUNK);
        callBackend('mapDelete', { kind: k, zhList: chunk, password: state.adminPassword }, function(res) {
          if (res && res.success) { idx += chunk.length; deleted += res.deleted || 0; skipped += res.skipped || 0; next(); }
          else { mapAdminSetBusy(false); if (!(res && res.authExpired)) showToast('刪除失敗：' + friendlyErr(res && res.error), '❌'); }
        }, function(err) { mapAdminSetBusy(false); showToast('刪除失敗：' + friendlyErr(err, '連線逾時'), '❌'); });
      };
      next();
    }

    function mapAdminAddRow() {
      const zhEl = document.getElementById('mapAdminAddZh'), enEl = document.getElementById('mapAdminAddEn');
      const zh = String(zhEl.value || '').replace(/[\\s　]+/g, ' ').trim();
      const en = String(enEl.value || '').replace(/[\\r\\n]+/g, ' ').trim();
      if (!zh || !en) { showToast('請輸入中文原文與英文', '⚠️'); return; }
      const k = mapAdmin.kind;
      const exists = ((mapAdmin.data[k] && mapAdmin.data[k].rows) || []).some(function(r) { return r.zh === zh; });
      if (exists) { showToast('這個中文已經在表中，請直接修改該列的英文', 'ℹ️'); return; }
      if (!mapAdmin.extra[k].some(function(r) { return r.zh === zh; })) mapAdmin.extra[k].push({ zh: zh });
      mapAdmin.dirty[k][zh] = en;
      zhEl.value = ''; enEl.value = '';
      mapAdmin.filter = 'dirty'; const f = document.getElementById('mapAdminFilter'); if (f) f.value = 'dirty';
      mapAdminRenderRows();
      showToast('已加入，按「儲存變更」後生效', '✅');
    }

    // ---------- 以「加到主畫面」App 模式開啟時的支援 ----------
    // App 模式（standalone）沒有網址列與重新整理鈕：顯示標頭的 ↻，並在回到前景超過 5 分鐘時自動同步資料。
    const FOREGROUND_SYNC_MS = 5 * 60 * 1000;
    let lastHiddenAt = 0;

    function isStandaloneApp() {
      try {
        return !!((window.navigator && window.navigator.standalone) || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches));
      } catch (e) { return false; }
    }

    function appRefresh() { location.reload(); } // 整頁重新載入：資料與新版程式都會更新

    // 有彈窗開著（播放器、相簿、後台編輯…）或管理員已登入時不自動同步，避免打斷操作
    function isUserBusy() {
      try {
        if (state.adminPassword || readStoredToken()) return true;
      } catch (e) {}
      return !!document.querySelector('[id$="Modal"]:not(.hidden)');
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'hidden') { lastHiddenAt = Date.now(); return; }
      if (!lastHiddenAt) return;
      const away = Date.now() - lastHiddenAt;
      lastHiddenAt = 0;
      if (away >= FOREGROUND_SYNC_MS && isStandaloneApp() && !isUserBusy()) loadAppData(true);
    }

    function initStandaloneSupport() {
      const btn = document.getElementById('appRefreshBtn');
      if (btn && isStandaloneApp()) { btn.classList.remove('hidden'); btn.classList.add('flex'); const row = btn.parentElement && btn.parentElement.parentElement; if (row) row.classList.add('pr-10', 'md:pr-4'); }   // 手機上 ↻ 浮在標頭右上角：讓出位置，基金會標籤才不會被蓋住
      document.addEventListener('visibilitychange', onVisibilityChange);
    }

    // 等待提示：讀取超過 3 秒才出現「已等待 N 秒」，重試時再附上重試次數。
    // 誠實原則：伺服器處理期間沒有進度資訊可用，所以只顯示「已等多久、第幾次嘗試」，不假裝知道還要等多久。
    // container：提示會附加在這個元素裡（元件自己建立一個 .wait-hint 子元素）；回傳 { attempt(n,max), stop() }。
    function startWaitHint(container, opts) {
      opts = opts || {};
      if (!container) return { attempt: function() {}, stop: function() {} };
      let el = container.querySelector(':scope > .wait-hint');
      if (!el) {
        el = document.createElement(opts.inline ? 'span' : 'div');
        el.className = 'wait-hint ' + (opts.inline ? 'ml-1' : 'block text-xs font-semibold mt-1');
        container.appendChild(el);
      }
      el.textContent = '';
      el.style.display = 'none';
      const t0 = Date.now();
      let n = 1, max = 1, stopped = false;
      function paint() {
        if (stopped) return;
        const sec = Math.floor((Date.now() - t0) / 1000);
        if (sec < 3 && n <= 1) { el.style.display = 'none'; return; }
        let txt = (opts.inline ? '· ' : '') + t('ui.waitElapsed', { s: sec });
        if (n > 1) txt += ' · ' + t('ui.waitRetry', { n: n, max: max });
        if (opts.slowNoteKey && sec >= 8) txt += ' · ' + t(opts.slowNoteKey);
        el.textContent = txt;
        el.style.display = '';
      }
      const timer = setInterval(paint, 1000);
      return {
        attempt: function(i, m) { n = i; max = m; paint(); },
        stop: function() { stopped = true; clearInterval(timer); el.style.display = 'none'; el.textContent = ''; }
      };
    }

    // 雲端同步失敗時明確告知：目前畫面可能是舊資料（避免老師、家長被過期內容誤導）
    function notifySyncFailed(err) {
      // 附上簡短原因（錯誤名稱與訊息），方便在手機上直接回報；只取純文字、限制長度
      let why = '';
      try {
        if (err) why = String((err && (err.name ? err.name + ': ' : '') + (err.message || err)) || '').slice(0, 80);
      } catch (e) {}
      const app = isStandaloneApp(); // App 模式沒有瀏覽器的重新整理鈕，改指向標頭的 ↻
      showToast((state.lang === 'en'
        ? (app ? 'Cloud sync failed. The content shown may be outdated. Tap ↻ at the top right to reload.' : 'Cloud sync failed. The content shown may be outdated. Please reload.')
        : (app ? '雲端資料同步失敗，目前顯示的可能是舊資料，請點右上角「↻」重新整理。' : '雲端資料同步失敗，目前顯示的可能是舊資料，請重新整理頁面。')) + (why ? ' [' + why + ']' : ''), '⚠️');
    }

    // 季節主題色：依月份決定（純函式；<head> 的程式用同一套規則先設定一次，避免閃動）
    function seasonOf(month) {
      const m = Number(month);
      if (m >= 3 && m <= 5) return 'spring';
      if (m >= 6 && m <= 8) return 'summer';
      if (m >= 9 && m <= 11) return 'autumn';
      return 'winter';
    }
    function applySeason(date) {
      const d = date instanceof Date ? date : new Date();
      document.documentElement.setAttribute('data-season', seasonOf(d.getMonth() + 1));
    }
    document.addEventListener('visibilitychange', function() { if (!document.hidden) { try { applySeason(); applyFestival(); } catch (e) {} } });

    // 第一次開啟的載入狀態：'loading'＝顯示骨架、'ready'＝顯示內容、'failed'＝手上沒有資料又連線失敗（顯示「重新載入」）
    function setAppLoadState(st) {
      const c = document.documentElement.classList;
      c.toggle('app-loading', st === 'loading');
      c.toggle('app-load-failed', st === 'failed');
    }
    function appLoadPending() {
      return document.documentElement.classList.contains('app-loading');
    }
    function retryAppLoad() {
      setAppLoadState('loading');
      loadAppData(true);
    }
    // 載入失敗：第一次開啟（還在骨架）就換成「連線失敗」面板，不顯示「目前顯示的可能是舊資料」的提示；否則照舊跳提示
    function handleAppLoadFailure(err) {
      if (appLoadPending()) {
        setAppLoadState('failed');
        const why = document.getElementById('appLoadFailWhy');
        if (why) { try { why.textContent = String((err && (err.name ? err.name + ': ' : '') + (err.message || err)) || '').slice(0, 80); } catch (e) {} }
      } else {
        notifySyncFailed(err);
      }
    }

    function loadAppData(isSilent = true) {
      const syncBadge = document.getElementById('bgSyncBadge');
      if (isSilent) {
        if (syncBadge) syncBadge.classList.remove('hidden');
      } else {
        showLoading(true);
      }
      const wait = startWaitHint(isSilent ? document.getElementById('headerSyncText') : document.getElementById('loadingOverlayText'), { inline: isSilent });

      callBackend('getAppData', {}, res => {
        wait.stop();
        if (syncBadge) syncBadge.classList.add('hidden');
        showLoading(false);
        if (res && res.success && res.data) {
          try {
            localStorage.setItem('nobel_a_cached_app_data', JSON.stringify(res.data));
          } catch (e) {}
          handleDataLoaded(res.data);
        } else {
          handleAppLoadFailure(new Error('bad response: ' + (res && res.error ? res.error : 'no data')));
          if (!state.events || state.events.length === 0) {
            renderFallbackLocalData();
          }
        }
      }, err => {
        wait.stop();
        if (syncBadge) syncBadge.classList.add('hidden');
        showLoading(false);
        console.warn('GAS 連線失敗或逾時，已保持目前最新資料:', err);
        handleAppLoadFailure(err);
        if (!state.events || state.events.length === 0) {
          renderFallbackLocalData();
        }
      }, { onAttempt: wait.attempt });
    }

    
    function setSelectValueSafely(selectEl, val) {
      if (!selectEl) return;
      const trimmed = (val !== undefined && val !== null) ? String(val).trim() : '';
      if (!trimmed) {
        selectEl.value = '';
        return;
      }
      let matched = false;
      for (let i = 0; i < selectEl.options.length; i++) {
        if (selectEl.options[i].value.trim() === trimmed || selectEl.options[i].textContent.trim() === trimmed) {
          selectEl.selectedIndex = i;
          matched = true;
          break;
        }
      }
      if (!matched) {
        const opt = document.createElement('option');
        opt.value = trimmed;
        opt.textContent = trimmed;
        selectEl.appendChild(opt);
        selectEl.value = trimmed;
      }
    }

    function renderEventOptionsUI() {
      const targetSelect = document.getElementById('eventForm-target');
      if (targetSelect && state.eventTargets) {
        const prevOrder = getCheckedValues('eventForm-target');
        targetSelect.innerHTML = '';
        state.eventTargets.forEach((t, i) => {
          let label = t.displayName || t.targetName;
          const isNobelA = t.targetName.includes('諾貝爾A') || t.targetName.includes('諾貝爾 A') || t.targetName.includes('諾A');
          const isAll = t.targetName.includes('全園');
          const isParent = t.targetName.includes('親職') || t.targetName.includes('親師') || t.targetName.includes('家長');
          let icon = '';
          if (isNobelA) icon = '❤️ ';
          else if (isAll) icon = '🏫 ';
          else if (isParent) icon = '👨‍👩‍👧 ';
          else if (!t.targetName.includes('其他')) icon = '💛 ';

          // Clean any duplicate leading emoji if already present in displayName
          label = label.replace(/^[🌟🌱❤️💛🏫👨‍👩‍👧]\s*/, '');
          targetSelect.innerHTML += '<label class="flex items-center gap-1 cursor-pointer hover:bg-slate-50 px-1 rounded"><input type="checkbox" value="' + esc(t.targetName.trim()) + '" class="accent-peach-500 w-3 h-3"><span class="text-[0.6875rem] text-slate-700 font-medium">' + icon + esc(label) + '</span></label>';
        });
        initOrderedCheckboxes('eventForm-target');
        if (prevOrder) {
          setCheckedValues('eventForm-target', prevOrder);
        } else {
          updateTargetOrderPreview('eventForm-target');
        }
      }

      // 彙整並去重大項類別（結合系統設定、既有活動已使用類別與標準大項，絕不遺失）
      const catMajorSelect = document.getElementById('eventForm-categoryMajor');
      if (catMajorSelect) {
        const currentSelectedMajor = catMajorSelect.value;
        const majorSet = new Set((state.eventCategoriesMajor || []).map(c => String(c).trim()).filter(Boolean));
        ['重要活動', '班級主題', '全園活動', '休園'].forEach(c => majorSet.add(c));
        (state.events || []).forEach(ev => {
          const m = (ev.categoryMajor || ev['活動類別 (大項)'] || ev['大項'] || ev.category || '').trim();
          if (m) majorSet.add(m);
        });

        catMajorSelect.innerHTML = '<option value="">請選擇大項...</option>';
        majorSet.forEach(cat => {
          catMajorSelect.innerHTML += '<option value="' + esc(cat) + '">' + esc(cat) + '</option>';
        });
        if (currentSelectedMajor) {
          setSelectValueSafely(catMajorSelect, currentSelectedMajor);
        }
      }

      // 彙整並去重細項類別（結合系統設定、既有活動已使用細項如「親職活動」，絕不被重設或遺失）
      const catMinorSelect = document.getElementById('eventForm-categoryMinor');
      if (catMinorSelect) {
        const currentSelectedMinor = catMinorSelect.value;
        const minorSet = new Set((state.eventCategoriesMinor || []).map(c => String(c).trim()).filter(Boolean));
        ['幸福廚房', '親職講座', '親師座談', '親職活動', '慶生活動', '戶外踏訪', '高峰活動', '歲末活動', '闖關活動', '節慶放假', '園務消毒', '開學活動', '健康檢查'].forEach(c => minorSet.add(c));
        (state.events || []).forEach(ev => {
          const m = (ev.categoryMinor || ev['活動類別 (細項)'] || ev['細項'] || ev.category_minor || '').trim();
          if (m) minorSet.add(m);
        });

        catMinorSelect.innerHTML = '<option value="">無 / 請選擇細項...</option>';
        minorSet.forEach(cat => {
          catMinorSelect.innerHTML += '<option value="' + esc(cat) + '">' + esc(cat) + '</option>';
        });
        if (currentSelectedMinor) {
          setSelectValueSafely(catMinorSelect, currentSelectedMinor);
        }
      }
    }
    
    function initOrderedCheckboxes(containerId) {
      const container = document.getElementById(containerId);
      if (!container || container._hasOrderListener) return;
      container._hasOrderListener = true;
      container._selectedOrder = container._selectedOrder || [];

      container.addEventListener('change', (e) => {
        if (e.target && e.target.type === 'checkbox') {
          const val = (e.target.value || '').trim();
          container._selectedOrder = container._selectedOrder || [];
          if (e.target.checked) {
            if (!container._selectedOrder.includes(val)) {
              container._selectedOrder.push(val);
            }
          } else {
            container._selectedOrder = container._selectedOrder.filter(v => v !== val);
          }
          updateTargetOrderPreview(containerId);
        }
      });
    }

    function updateTargetOrderPreview(containerId) {
      const container = document.getElementById(containerId);
      if (!container) return;
      const previewEl = document.getElementById(containerId + '-preview');
      const badgesEl = document.getElementById(containerId + '-badges');
      if (!previewEl || !badgesEl) return;

      const orderedStr = getCheckedValues(containerId);
      if (!orderedStr) {
        previewEl.style.display = 'none';
        badgesEl.innerHTML = '';
      } else {
        previewEl.style.display = 'flex';
        badgesEl.innerHTML = renderTargetBadges(orderedStr, 'admin');
      }
    }

    function getCheckedValues(containerId) {
      const container = document.getElementById(containerId);
      if (!container) return '';
      initOrderedCheckboxes(containerId);

      const checkedBoxes = Array.from(container.querySelectorAll('input[type="checkbox"]:checked'));
      const checkedVals = checkedBoxes.map(cb => (cb.value || '').trim()).filter(Boolean);
      const checkedSet = new Set(checkedVals);

      // 依選取順序保留仍被勾選的項目
      let ordered = (container._selectedOrder || []).map(v => v.trim()).filter(v => checkedSet.has(v));
      checkedVals.forEach(v => {
        if (!ordered.includes(v)) {
          ordered.push(v);
        }
      });

      container._selectedOrder = ordered;
      return ordered.join(', ');
    }
    
    function setCheckedValues(containerId, valuesStr) {
      const container = document.getElementById(containerId);
      if (!container) return;
      initOrderedCheckboxes(containerId);

      const rawValues = (valuesStr || '').split(/[,，]+/).map(v => v.trim()).filter(Boolean);
      container._selectedOrder = [...rawValues];

      container.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        const val = (cb.value || '').trim();
        cb.checked = rawValues.includes(val);
      });

      const checkedBoxes = Array.from(container.querySelectorAll('input[type="checkbox"]:checked'));
      const checkedVals = checkedBoxes.map(cb => (cb.value || '').trim()).filter(Boolean);
      const checkedSet = new Set(checkedVals);

      container._selectedOrder = container._selectedOrder.filter(v => checkedSet.has(v));
      checkedVals.forEach(v => {
        if (!container._selectedOrder.includes(v)) {
          container._selectedOrder.push(v);
        }
      });

      updateTargetOrderPreview(containerId);
    }

    /**
     * 將複選的適用對象拆分為獨立的氣泡標籤 / 按鈕
     */
    // 活動「細項」小標籤（例如：慶生活動、親師座談、幸福廚房）。只顯示細項，不顯示大項
    // （大項如「全園活動」「班級主題」與適用對象標籤資訊重複）。細項走名稱對照表（英文介面顯示英文；查不到顯示中文原名）。
    function eventMinorBadgeHtml(ev) {
      const minor = String((ev && (ev.categoryMinor || ev['活動類別 (細項)'])) || '').trim();
      if (!minor) return '';
      return '<span class="event-minor shrink-0 text-[0.625rem] font-bold px-1.5 py-0.5 rounded-full bg-white/80 border border-slate-300/80 text-slate-600 leading-none">' + esc(tn(minor)) + '</span>';
    }

    function renderTargetBadges(targetStr, size = 'md') {
      if (!targetStr || !targetStr.trim()) {
        targetStr = '全園';
      }
      const targets = targetStr.split(/[,，]+/).map(t => t.trim()).filter(Boolean);
      if (targets.length === 0) targets.push('全園');

      const isSm = size !== 'md';
      const sizeClasses = size === 'admin' ? 'text-[0.6875rem] px-2 py-0.5' : isSm ? 'text-[0.625rem] px-2 py-0.5' : 'text-xs px-2.5 py-0.5';

      return targets.map(t => {
        const isNobelA = t.includes('諾貝爾A') || t.includes('諾貝爾 A') || t.includes('諾A');
        const isAllEvent = t.includes('全園活動');
        const isAllApply = t.includes('全園適用') || t === '全園';
        const isParent = t.includes('親職') || t.includes('親師') || t.includes('家長');

        let colorClasses = 'bg-slate-100 text-slate-700 border border-slate-200/90 font-medium';
        let icon = '';

        if (isNobelA) {
          colorClasses = 'bg-peach-500 text-white shadow-2xs font-extrabold';
          icon = '<span class="mr-0.5">❤️</span>';
        } else if (isAllEvent) {
          colorClasses = 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold';
          icon = '<span class="mr-0.5">🏫</span>';
        } else if (isAllApply) {
          colorClasses = 'bg-sky-50 text-sky-700 border border-sky-200 font-bold';
          icon = '<span class="mr-0.5">🏫</span>';
        } else if (t.includes('全園')) {
          colorClasses = 'bg-sky-50 text-sky-700 border border-sky-200 font-bold';
          icon = '<span class="mr-0.5">🏫</span>';
        } else if (isParent) {
          colorClasses = 'bg-amber-50 text-amber-700 border border-amber-200 font-bold';
          icon = '<span class="mr-0.5">👨‍👩‍👧</span>';
        } else if (t.includes('其他') || t.includes('備註')) {
          colorClasses = 'bg-slate-100 text-slate-700 border border-slate-200/90 font-medium';
          icon = '';
        } else {
          // 所有其他幼兒園班級（諾貝爾 B、諾貝爾 C、諾奧、奧斯卡、雨奧、米羅 A、米羅 B、雨果等）
          colorClasses = 'bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold';
          icon = '<span class="mr-0.5">💛</span>';
        }

        return \`<span class="inline-flex items-center rounded-full font-bold shadow-2xs whitespace-nowrap transition-transform hover:scale-105 \${sizeClasses} \${colorClasses}">\${icon}\${esc(tn(t))}</span>\`;
      }).join('');
    }

    function renderDocCategoriesUI() {
      const categories = state.docCategories || ['全部文件', '保健用藥', '學期行事曆', '餐飲菜單', '親師手冊'];
      
      const pillsContainer = document.getElementById('docCategoryPills');
      if (pillsContainer) {
        pillsContainer.innerHTML = '';
        categories.forEach(cat => {
          if (cat === '全部文件' || cat === '全部') {
            pillsContainer.innerHTML += '<button onclick="filterDocs(\\'全部\\')" class="doc-cat-btn px-3 py-1 rounded-xl text-xs font-bold bg-indigo-600 text-white shadow-xs">' + (state.lang === 'en' ? 'All Docs' : '全部文件') + '</button>';
          } else {
            pillsContainer.innerHTML += '<button onclick="filterDocs(\\'' + jsq(cat) + '\\')" class="doc-cat-btn px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">' + esc(tn(cat)) + '</button>';
          }
        });
      }

      const editCat = document.getElementById('docModal-category');
      if (editCat) {
        editCat.innerHTML = '';
        categories.forEach(cat => {
          if (cat !== '全部文件' && cat !== '全部') {
            editCat.innerHTML += '<option value="' + esc(cat) + '">' + esc(cat) + '</option>';
          }
        });
      }
    }

    function parseSpotlightPriority(val) {
      if (typeof val === 'number') return val;
      const str = String(val || '').trim();
      if (!str) return 999;
      const num = Number(str);
      if (!isNaN(num)) return num;
      if (str.startsWith('1899-12-31')) return 1;
      if (str.startsWith('1900-01-01')) return 2;
      if (str.startsWith('1900-01-02')) return 3;
      if (str.startsWith('1900-01-03')) return 4;
      if (str.startsWith('1900-01-04')) return 5;
      const d = new Date(str);
      if (!isNaN(d.getTime())) {
        const epoch = new Date(1899, 11, 30);
        const days = Math.round((d.getTime() - epoch.getTime()) / (24 * 60 * 60 * 1000));
        return days > 0 ? days : 999;
      }
      return 999;
    }

    // 處理遠端資料
    function handleDataLoaded(data) {
      setAppLoadState('ready');   // 先切換再畫：同一輪同步執行，畫面不會閃
      state.appDataBytes = jsonUtf8Bytes(data);   // 後台待辦提醒用：公開資料太大時提醒
      state.events = data.events || [];
      state.menus = data.menus || [];
      state.spotlights = data.spotlights || [];
      state.spotlights.forEach(sp => {
        sp.priority = parseSpotlightPriority(sp.priority);
      });
      state.spotlights.sort(spotlightOrderCompare);   // 順位小的在前；沒有順位的排最後；相同則新編號在前
      spotlightOrderChecked = false;                 // 公開資料已更新：管理員下次畫焦點列表前再整理一次順位
      state.docs = data.docs || [];
      state.themes = (data.themes || []).sort(sortThemesDesc);
      state.themeSemesters = data.themeSemesters || [];
      state.themeOverviews = (data.themeOverviews && typeof data.themeOverviews === 'object') ? data.themeOverviews : {};
      state.semesterTasks = Array.isArray(data.semesterTasks) ? data.semesterTasks : [];
      state.taskOverviews = (data.taskOverviews && typeof data.taskOverviews === 'object') ? data.taskOverviews : {};
      initThemeFilters();
      renderThemes();
      renderAdminThemesList();
      try { renderSemesterTasks(); renderAdminTasksList(); } catch (e) {}
      state.transitionPlan = Array.isArray(data.transitionPlan) ? data.transitionPlan : [];
      state.transitionArticles = Array.isArray(data.transitionArticles) ? data.transitionArticles : [];
      try { renderTransition(); renderAdminTransition(); } catch (e) {}
      state.settings = data.settings || {};

      

            setNameMap(data.nameMap);
      try { applySiteTitles(); } catch (e) {}
            state.docCategories = data.docCategories || ['全部文件', '保健用藥', '學期行事曆', '餐飲菜單', '親師手冊'];
      state.eventTargets = data.eventTargets || [
        {targetName: '全園活動', displayName: '🏫 全園活動'},
        {targetName: '全園適用', displayName: '🏫 全園適用'},
        {targetName: '親職活動', displayName: '👨‍👩‍👧 親職活動'},
        {targetName: '親師座談', displayName: '👨‍👩‍👧 親師座談'},
        {targetName: '諾貝爾 A ', displayName: '❤️ 諾貝爾 A'},
        {targetName: '諾貝爾 B', displayName: '💛 諾貝爾 B'},
        {targetName: '諾貝爾 C', displayName: '💛 諾貝爾 C'},
        {targetName: '諾奧', displayName: '💛 諾奧'},
        {targetName: '奧斯卡', displayName: '💛 奧斯卡'},
        {targetName: '雨奧', displayName: '💛 雨奧'},
        {targetName: '米羅 A', displayName: '💛 米羅 A'},
        {targetName: '米羅 B', displayName: '💛 米羅 B'},
        {targetName: '雨果', displayName: '💛 雨果'}
      ];
      state.eventCategoriesMajor = data.eventCategoriesMajor || []; state.eventCategoriesMinor = data.eventCategoriesMinor || [];
      state.albumCategories = data.albumCategories || ['班級主題', '全園活動', '親職活動', '節慶活動', '幸福廚房', '健康檢查', '戶外踏訪', '日常生活'];
      state.songs = data.songs || [];
      adminSongInfo.loaded = false;   // 公開資料已更新：下次畫後台列表時重新取完整歌單
      state.songCategories = data.songCategories || [];
      renderDocCategoriesUI();
      renderAlbumCategoriesUI();
      renderSongCategoriesUI();
      applySongFilters();
      renderAdminSongsTable();
      renderEventOptionsUI();
      
      // 渲染 Spotlight
      renderSpotlightSection();
      // 渲染行事曆
      renderCalendar();
      // 渲染選取日期的生活與菜單
      renderSelectedDayDetails(state.selectedDateStr);
      // 首頁「今天／明天」小卡；已登入時一併更新後台待辦提醒
      try { renderTodayCard(); } catch (e) {}
      try { renderForestHome(); } catch (e) {}
      try { renderMobileBottomNav(); } catch (e) {}
      try { applyCalDefaultMode(); } catch (e) {}
      if (state.adminPassword) { try { renderAdminReminders(); } catch (e) {} }
      // 渲染文件列表
      renderDocsList();
      // 渲染相簿
      if (data.albums && data.albums.length > 0) {
        state.cachedAlbums = data.albums;
        updateAlbumFilterYearOptions(state.cachedAlbums);
        applyAlbumFilters();
        renderAdminAlbumsTable();
      } else if (!state.cachedAlbums || state.cachedAlbums.length === 0) {
        renderFallbackAlbums();
      }

      // 嚴格依據目前頁籤 (state.currentTab) 保持顯示狀態，絕不私自開啟或混雜 home 內容
      const current = state.currentTab || 'home';
      ['home', 'themes', 'tasks', 'transition', 'albums', 'songs', 'docs', 'admin'].forEach(tab => {
        const contentEl = document.getElementById('tabContent-' + tab);
        if (contentEl) {
          if (tab === current) {
            contentEl.classList.remove('hidden');
          } else {
            contentEl.classList.add('hidden');
          }
        }
      });

      try { updateNewSince(data); } catch (e) {}   // 「上次來之後有什麼新的」導覽列紅點

      // 管理員已登入：行事曆活動列表一律用新資料重畫。原因：重新整理頁面時 initApp() 先用還沒載入的空資料畫過一次，
      // 之後雲端資料才到；若當時使用者不在後台頁籤（例如在首頁），舊的「目前沒有活動紀錄」就會留著，第一次點進後台看到空清單。
      if (state.adminPassword) { try { renderAdminEventsTable(); } catch (e) {} }

      // 若目前在管理後台，同步刷新當前子面板列表
      if (state.currentTab === 'admin') {
        const subtab = state.currentAdminSubtab || 'events';
        if (subtab === 'events') renderAdminEventsTable();
      if (subtab === 'themes') renderAdminThemesList();
        if (subtab === 'spotlight') renderAdminSpotlightsList();
        if (subtab === 'tasks') renderAdminTasksList();
        if (subtab === 'transition') renderAdminTransition();
        if (subtab === 'uploadPhoto') renderAdminAlbumsTable();
        // 設定類頁面：重新整理後先還原到這個子頁籤、資料稍後才到，要用新資料重畫（使用者改到一半的不覆蓋）
        if (subtab === 'siteTitles') refreshSiteTitlesForm();
        if (subtab === 'mobileNav') refreshMobileNavSettings();
        if (subtab === 'settings') refreshSettingsForm();
      }
    }

    // 本地備援示範資料 (保證預覽時完全不空白)
    function renderFallbackLocalData() {
      state.albumCategories = ['班級主題', '全園活動', '親職活動', '節慶活動', '幸福廚房', '健康檢查', '戶外踏訪', '日常生活'];
      renderAlbumCategoriesUI();
      state.eventCategoriesMajor = ['重要活動', '班級主題', '全園活動', '休園', '節慶放假'];
      state.eventCategoriesMinor = [
        '幸福廚房', '親職講座', '親師座談', '親職活動', '慶生活動',
        '戶外踏訪', '高峰活動', '歲末活動', '闖關活動', '節慶放假',
        '園務消毒', '開學活動', '健康檢查'
      ];
      state.eventTargets = state.eventTargets || [
        {targetName: '全園活動', displayName: '🏫 全園活動'},
        {targetName: '全園適用', displayName: '🏫 全園適用'},
        {targetName: '親職活動', displayName: '👨‍👩‍👧 親職活動'},
        {targetName: '親師座談', displayName: '👨‍👩‍👧 親師座談'},
        {targetName: '諾貝爾 A', displayName: '❤️ 諾貝爾 A'},
        {targetName: '諾貝爾 B', displayName: '💛 諾貝爾 B'},
        {targetName: '諾貝爾 C', displayName: '💛 諾貝爾 C'},
        {targetName: '諾奧', displayName: '💛 諾奧'},
        {targetName: '奧斯卡', displayName: '💛 奧斯卡'},
        {targetName: '雨奧', displayName: '💛 雨奧'},
        {targetName: '米羅 A', displayName: '💛 米羅 A'},
        {targetName: '米羅 B', displayName: '💛 米羅 B'},
        {targetName: '雨果', displayName: '💛 雨果'}
      ];

      state.events = [];  // 內建示範資料已移除：備援時寧可空白，也不顯示不存在的假內容

      state.menus = [];  // 內建示範資料已移除：備援時寧可空白，也不顯示不存在的假內容

      state.spotlights = [];  // 內建示範資料已移除：備援時寧可空白，也不顯示不存在的假內容

      // 內建備援不再附帶示範文件：假文件會讓家長下載到不存在的檔案，也讓管理員刪不掉。
      state.docs = [];

      // 優先載入本地已自訂儲存的資料，確保重新整理依然永久生效
      try {
        const localSp = localStorage.getItem('nobel_a_spotlights_list') || localStorage.getItem('nobel_a_spotlight_custom');
        if (localSp) {
          const parsed = JSON.parse(localSp);
          state.spotlights = Array.isArray(parsed) ? parsed : [parsed];
        }
        const localEvents = localStorage.getItem('nobel_a_events_custom');
        if (localEvents) state.events = JSON.parse(localEvents);
        const localMenus = localStorage.getItem('nobel_a_menus_custom');
        if (localMenus) state.menus = JSON.parse(localMenus);
        const localSettings = localStorage.getItem('nobel_a_settings_custom');
        if (localSettings) {
          state.settings = JSON.parse(localSettings);
        }
      } catch (e) {}

      renderEventOptionsUI();
      renderSpotlightSection();
      renderCalendar();
      renderSelectedDayDetails(state.selectedDateStr);
      renderDocsList();
      renderFallbackAlbums();

      if (!state.currentTab || state.currentTab === 'home') {
        const homeEl = document.getElementById('tabContent-home');
        if (homeEl) homeEl.classList.remove('hidden');
      }
    }

    
    let isSidebarPinned = false;

    function expandSidebar() {
      const sb = document.getElementById('desktopSidebar');
      const texts = document.querySelectorAll('.sidebar-text');
      if (sb) {
        sb.classList.remove('md:w-12');
        sb.classList.add('md:w-[8.5rem]');
      }
      texts.forEach(el => {
        el.classList.remove('opacity-0');
        el.classList.add('opacity-100');
      });
    }

    function collapseSidebar() {
      if (isSidebarPinned) return;
      const sb = document.getElementById('desktopSidebar');
      const texts = document.querySelectorAll('.sidebar-text');
      if (sb) {
        sb.classList.add('md:w-12');
        sb.classList.remove('md:w-[8.5rem]');
      }
      texts.forEach(el => {
        el.classList.add('opacity-0');
        el.classList.remove('opacity-100');
      });
    }

    // 觸控裝置（例如 iPad）沒有 hover：用明確的「»」鈕展開、「«」收合；點選單以外的地方或選了頁籤就自動收合。
    let sidebarTouchExpanded = false;

    function setSidebarTouchUI() {
      const icon = document.getElementById('sidebarTouchIcon');
      const btn = document.getElementById('sidebarTouchToggle');
      if (icon) icon.textContent = sidebarTouchExpanded ? '«' : '»';
      if (btn) btn.setAttribute('aria-expanded', sidebarTouchExpanded ? 'true' : 'false');
    }

    function toggleSidebarTouch() {
      if (window.innerWidth < 768) return; // 手機用漢堡選單
      if (sidebarTouchExpanded) {
        sidebarTouchExpanded = false;
        collapseSidebar();
      } else {
        sidebarTouchExpanded = true;
        expandSidebar();
      }
      setSidebarTouchUI();
    }

    function closeSidebarTouch() {
      if (!sidebarTouchExpanded) return;
      sidebarTouchExpanded = false;
      collapseSidebar();
      setSidebarTouchUI();
    }

    document.addEventListener('pointerdown', function(e) {
      if (!sidebarTouchExpanded) return;
      const sb = document.getElementById('desktopSidebar');
      if (sb && !sb.contains(e.target)) closeSidebarTouch();
    });

    function togglePinSidebar() {
      isSidebarPinned = !isSidebarPinned;
      const wrap = document.getElementById('sidebarWrapper');
      const pinBtn = document.getElementById('pinSidebarBtn');
      if (isSidebarPinned) {
        wrap.classList.remove('w-12');
        wrap.classList.add('w-[8.5rem]');
        pinBtn.classList.add('text-peach-500', 'bg-peach-100', 'opacity-100');
        pinBtn.classList.remove('text-slate-400', 'opacity-0');
        expandSidebar(); // Ensure it's expanded
      } else {
        wrap.classList.add('w-12');
        wrap.classList.remove('w-[8.5rem]');
        pinBtn.classList.remove('text-peach-500', 'bg-peach-100', 'opacity-100');
        pinBtn.classList.add('text-slate-400');
        collapseSidebar();
      }
    }

    // ==================== 手機版「更多功能」面板互動邏輯 ====================
    function openMobileMoreSheet() {
      const modal = document.getElementById('mobileMoreModal');
      const backdrop = document.getElementById('mobileMoreBackdrop');
      const sheet = document.getElementById('mobileMoreSheet');
      if (!modal || !sheet) return;

      modal.classList.remove('pointer-events-none');
      if (backdrop) {
        backdrop.classList.remove('pointer-events-none');
        backdrop.classList.remove('opacity-0');
        backdrop.classList.add('opacity-100');
      }
      sheet.classList.remove('translate-y-full');
      sheet.classList.add('translate-y-0');
      updateMobileSheetAuthUI();
    }

    function closeMobileMoreSheet() {
      const modal = document.getElementById('mobileMoreModal');
      const backdrop = document.getElementById('mobileMoreBackdrop');
      const sheet = document.getElementById('mobileMoreSheet');
      if (!modal || !sheet) return;

      if (backdrop) {
        backdrop.classList.remove('opacity-100');
        backdrop.classList.add('opacity-0');
        backdrop.classList.add('pointer-events-none');
      }
      sheet.classList.remove('translate-y-0');
      sheet.classList.add('translate-y-full');
      setTimeout(() => {
        modal.classList.add('pointer-events-none');
      }, 300);
    }

    function toggleMobileMoreSheet() {
      const sheet = document.getElementById('mobileMoreSheet');
      if (sheet && sheet.classList.contains('translate-y-0')) {
        closeMobileMoreSheet();
      } else {
        openMobileMoreSheet();
      }
    }

    function updateMobileSheetAuthUI() {
      let pwd = state.adminPassword;
      if (!pwd) {
        try {
          pwd = readStoredToken() || '';
          if (pwd) state.adminPassword = pwd;
        } catch (e) {}
      }
      const isAdmin = !!pwd;
      const dot = document.getElementById('mobileAdminDot');
      const text = document.getElementById('mobileAdminText');
      const logoutWrap = document.getElementById('mobileAdminLogoutWrapper');

      if (dot && text && logoutWrap) {
        if (isAdmin) {
          dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse';
          text.textContent = '系統管理員已登入';
          text.className = 'text-xs font-bold text-emerald-700';
          logoutWrap.classList.remove('hidden');
        } else {
          dot.className = 'w-2.5 h-2.5 rounded-full bg-slate-300';
          text.textContent = '一般訪客瀏覽模式';
          text.className = 'text-xs font-bold text-slate-500';
          logoutWrap.classList.add('hidden');
        }
      }
    }

    // ==================== 頁籤切換邏輯 ====================
    let mobileSidebarOpen = false;
    function toggleMobileSidebar() {
      mobileSidebarOpen = !mobileSidebarOpen;
      const sidebar = document.getElementById('desktopSidebar');
      const backdrop = document.getElementById('mobileSidebarBackdrop');
      if (mobileSidebarOpen) {
        sidebar.classList.remove('-translate-x-full');
        backdrop.classList.remove('opacity-0', 'pointer-events-none');
        backdrop.classList.add('opacity-100', 'pointer-events-auto');
        sidebar.classList.add('w-[8.5rem]');
        expandSidebar();
      } else {
        sidebar.classList.add('-translate-x-full');
        backdrop.classList.remove('opacity-100', 'pointer-events-auto');
        backdrop.classList.add('opacity-0', 'pointer-events-none');
        sidebar.classList.remove('w-[8.5rem]');
        if (!window.isSidebarPinned) {
          collapseSidebar();
        }
      }
    }

    function switchTab(tabName) {
      if (tabName === 'daily') tabName = 'home';
      try { speechStop(); } catch (e) {}
      if (state.currentTab && state.currentTab !== tabName) { try { newSinceMarkSeen(state.currentTab); } catch (e) {} }
      if (window.innerWidth < 768 && mobileSidebarOpen) {
        toggleMobileSidebar();
      }
      if (window.innerWidth >= 768) closeSidebarTouch();
      if (tabName === 'admin') { try { mapAdminRefreshBadge(); } catch (e) {} }
      state.currentTab = tabName;
      if (VALID_TABS.indexOf(tabName) !== -1) saveUiLocation(SAVED_TAB_KEY, tabName);
      ['home', 'albums', 'songs', 'themes', 'tasks', 'transition', 'docs', 'admin'].forEach(tab => {
        const contentEl = document.getElementById(\`tabContent-\${tab}\`);
        const btnEl = document.getElementById(\`tabBtn-\${tab}\`);
        const mBtnEl = document.getElementById(\`mTabBtn-\${tab}\`);

        if (tab === tabName) {
          if (contentEl) contentEl.classList.remove('hidden');
          if (btnEl) {
            btnEl.className = 'tab-btn flex items-center px-1.5 py-1.5 rounded-xl transition-all group/btn bg-peach-50 text-peach-600 shadow-sm relative before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:bg-peach-500 before:rounded-r-full';
          }
          if (mBtnEl) {
            mBtnEl.className = 'm-tab-btn flex-1 py-1.5 flex flex-col items-center justify-center text-xs font-bold rounded-xl transition-all text-peach-600 bg-peach-50';
          }
        } else {
          if (contentEl) contentEl.classList.add('hidden');
          if (btnEl) {
            btnEl.className = 'tab-btn flex items-center px-1.5 py-1.5 rounded-xl transition-all group/btn text-slate-500 hover:bg-slate-100 hover:text-slate-800';
          }
          if (mBtnEl) {
            mBtnEl.className = 'm-tab-btn flex-1 py-1.5 flex flex-col items-center justify-center text-xs font-bold rounded-xl transition-all text-slate-500 hover:text-slate-800';
          }
        }
      });

      // 手機底部「更多」按鈕狀態連動
      const mMoreBtn = document.getElementById('mTabBtn-more');
      const mMoreIcon = document.getElementById('mTabBtnMoreIcon');
      const mMoreText = document.getElementById('mTabBtnMoreText');
      if (mMoreBtn) {
        if (tabName === 'admin') {
          mMoreBtn.className = 'm-tab-btn flex-1 py-1.5 flex flex-col items-center justify-center text-xs font-bold rounded-xl transition-all text-peach-600 bg-peach-50';
          if (mMoreIcon) mMoreIcon.textContent = '⚙️';
          if (mMoreText) mMoreText.textContent = '管理設定';
        } else {
          mMoreBtn.className = 'm-tab-btn flex-1 py-1.5 flex flex-col items-center justify-center text-xs font-bold rounded-xl transition-all text-slate-500 hover:text-slate-800';
          if (mMoreIcon) mMoreIcon.textContent = '⋯';
          if (mMoreText) mMoreText.textContent = '更多';
        }
      }

      // 更多面板中的管理設定卡片狀態連動
      const sheetAdminBtn = document.getElementById('sheetBtn-admin');
      if (sheetAdminBtn) {
        if (tabName === 'admin') {
          sheetAdminBtn.classList.add('bg-peach-50', 'border-peach-300', 'ring-2', 'ring-peach-200');
          sheetAdminBtn.classList.remove('bg-slate-50/70', 'border-slate-200/90');
        } else {
          sheetAdminBtn.classList.remove('bg-peach-50', 'border-peach-300', 'ring-2', 'ring-peach-200');
          sheetAdminBtn.classList.add('bg-slate-50/70', 'border-slate-200/90');
        }
      }

      if (tabName === 'themes') {
        renderThemes();
      }
      if (tabName === 'tasks') {
        renderSemesterTasks();
      }
      if (tabName === 'transition') {
        renderTransition();
      }
      if (tabName === 'albums') {
        renderAlbumCategoriesUI();
        if (state.cachedAlbums.length === 0) refreshAlbumsNow();
        else applyAlbumFilters();
      }
      if (tabName === 'docs') {
        renderDocCategoriesUI();
        renderDocsList();
      }
      if (tabName === 'songs') {
        renderSongCategoriesUI();
        applySongFilters();
      }
      updateAdminAuthUI();
      renderMobileBottomNav();
      // 進入後台頁籤：依目前的子面板重畫列表（避免顯示先前用空資料畫的舊清單）
      if (tabName === 'admin' && state.adminPassword) { try { switchAdminSubtab(state.currentAdminSubtab || 'events'); } catch (e) {} }
      window.scrollTo({ top: 0, behavior: smoothBehavior() });
    }

    // ==================== 焦點活動媒體與輪播輔助函式 ====================
    function detectMediaKind(url, explicitType) {
      if (explicitType === 'video') return 'video';
      if (!url) return 'image';
      const str = url.trim().toLowerCase();
      if (str.includes('youtube.com') || str.includes('youtu.be')) return 'video';
      if (['.mp4', '.webm', '.ogg', '.mov'].some(ext => str.includes(ext))) return 'video';
      if (str.includes('/preview')) return 'video';
      return explicitType || 'image';
    }

    function getEmbedVideoInfo(url, hideControls = false) {
      if (!url) return { type: 'none', src: '' };
      const str = url.trim();
      // YouTube 網址解析
      if (str.includes('youtu.be/')) {
        const id = str.split('youtu.be/')[1].split(/[?&#]/)[0];
        if (id) return { type: 'iframe', src: 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0&modestbranding=1&autoplay=1&mute=1&loop=1&playlist=' + id + (hideControls ? '&controls=0' : '&controls=1') };
      }
      if (str.includes('youtube.com/')) {
        let id = '';
        if (str.includes('watch?v=')) id = str.split('watch?v=')[1].split('&')[0];
        else if (str.includes('embed/')) id = str.split('embed/')[1].split(/[?&#]/)[0];
        else if (str.includes('shorts/')) id = str.split('shorts/')[1].split(/[?&#]/)[0];
        if (id) return { type: 'iframe', src: 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0&modestbranding=1&autoplay=1&mute=1&loop=1&playlist=' + id + (hideControls ? '&controls=0' : '&controls=1') };
      }
      // Google Drive 雲端預覽影片
      let driveId = '';
      if (str.includes('/file/d/')) {
        driveId = str.split('/file/d/')[1].split('/')[0].split('?')[0];
      } else if (str.includes('id=')) {
        try {
          const qPart = str.split('?')[1] || '';
          const sp = new URLSearchParams(qPart);
          driveId = sp.get('id') || '';
        } catch (e) {}
      }
      if (driveId) {
        return { type: 'iframe', src: 'https://drive.google.com/file/d/' + driveId + '/preview' };
      }
      // 原生 HTML5 影片檔
      const lower = str.toLowerCase();
      if (['.mp4', '.webm', '.ogg', '.mov'].some(ext => lower.includes(ext))) {
        const vs = safeUrl(str);   // 只收 http(s)／blob／相對路徑（網址裡的 javascript: 之類即使含有 .mp4 也不放行）
        return vs ? { type: 'video', src: vs } : { type: 'none', src: '' };
      }
      return { type: 'none', src: '' };
    }

    function getTodayDateStr() {
      const d = new Date();
      const y = d.getFullYear();
      const m = ('0' + (d.getMonth() + 1)).slice(-2);
      const day = ('0' + d.getDate()).slice(-2);
      return y + '-' + m + '-' + day;
    }

    function filterActiveSpotlights(list) {
      if (!list || list.length === 0) return [];
      const todayStr = getTodayDateStr();
      // 只回傳播映中的；全部過期時回傳空清單（2026-12-25 起不再退回顯示過期公告，家長由「歷史焦點」查看）
      return list.filter(function(sp) {
        if (sp.status === '停用') return false;
        if (sp.startDate && sp.startDate > todayStr) return false;
        if (sp.endDate && sp.endDate < todayStr) return false;
        return true;
      });
    }

    let currentSpotlightIndex = 0;
    let spotlightTimer = null;
    let isSpotlightHovered = false;
    // 輪播暫停的其他原因：鍵盤焦點在輪播區裡、使用者按了「暫停輪播」。系統設定「減少動態效果」時一開始就是暫停（可按「繼續輪播」）
    let spotlightFocusInside = false;
    let spotlightUserPaused = prefersReducedMotion();

    // ==================== SPOTLIGHT 區塊渲染 (支援多筆輪播與排程) ====================
    function renderSpotlightSection() {
      const activeList = filterActiveSpotlights(state.spotlights);
      const container = document.getElementById('spotlightContainer');
      if (!container) return;

      const emptyRow = document.getElementById('spotlightEmptyRow');
      if (activeList.length === 0) {
        clearTimeout(spotlightTimer);
        currentSpotlightIndex = 0;
        container.classList.add('hidden');
        if (emptyRow) emptyRow.classList.toggle('hidden', getHistorySpotlights(state.spotlights).length === 0);
        return;
      }
      container.classList.remove('hidden');
      if (emptyRow) emptyRow.classList.add('hidden');

      if (currentSpotlightIndex >= activeList.length) {
        currentSpotlightIndex = 0;
      }
      const sp = activeList[currentSpotlightIndex];

      const titleEl = document.getElementById('spotlightTitle');
      if (titleEl) titleEl.textContent = tx(sp.title) || t('ui.spotlightDefaultTitle');
      
      const statusBadge = document.getElementById('spotlightStatusBadge');
      if (statusBadge) {
        // try to parse date from sp.subtitle
        let dateStr = '';
        if (sp.subtitle) {
          const match = sp.subtitle.match(/\\d{4}\\/\\d{1,2}\\/\\d{1,2}/);
          if (match) dateStr = match[0];
        }
        if (!dateStr && sp.date) {
           dateStr = sp.date;
        }
        
        if (dateStr) {
          statusBadge.classList.remove('hidden');
          const evDate = new Date(dateStr);
          const now = new Date();
          // Normalize to midnight for accurate day comparison
          evDate.setHours(0,0,0,0);
          now.setHours(0,0,0,0);
          
          if (evDate.getTime() === now.getTime()) {
            statusBadge.textContent = t('ui.spotlightToday');
            statusBadge.className = 'text-xs font-bold px-2 py-0.5 rounded-md mt-1 shrink-0 whitespace-nowrap bg-amber-100 text-amber-700 border border-amber-200';
          } else if (evDate > now) {
            statusBadge.textContent = t('ui.spotlightUpcoming');
            statusBadge.className = 'text-xs font-bold px-2 py-0.5 rounded-md mt-1 shrink-0 whitespace-nowrap bg-emerald-100 text-emerald-700 border border-emerald-200';
          } else {
            statusBadge.textContent = t('ui.spotlightEnded');
            statusBadge.className = 'text-xs font-bold px-2 py-0.5 rounded-md mt-1 shrink-0 whitespace-nowrap bg-slate-100 text-slate-500 border border-slate-200';
          }
        } else {
          statusBadge.classList.add('hidden');
        }
      }

      const subEl = document.getElementById('spotlightSubtitle');
      if (subEl) subEl.textContent = tx(sp.subtitle) || '';

      const durBadge = document.getElementById('spotlightDurationBadge');
      if (durBadge) {
        durBadge.textContent = t('ui.spotlightDuration', { n: (sp.duration || 5) });
      }

      const counterEl = document.getElementById('spotlightSlideCounter');
      if (counterEl) {
        counterEl.textContent = (currentSpotlightIndex + 1) + ' / ' + activeList.length;
      }

      const navControls = document.getElementById('spotlightNavControls');
      if (navControls) {
        if (activeList.length <= 1) {
          navControls.classList.add('hidden');
        } else {
          navControls.classList.remove('hidden');
        }
      }
      
      const overPrev = document.getElementById('spotlightOverlayPrevBtn');
      const overNext = document.getElementById('spotlightOverlayNextBtn');
      if (activeList.length <= 1) {
         if (overPrev) overPrev.classList.add('hidden');
         if (overNext) overNext.classList.add('hidden');
      } else {
         if (overPrev) overPrev.classList.remove('hidden');
         if (overNext) overNext.classList.remove('hidden');
      }

      renderSpotlightMedia(sp);
      renderSpotlightPoints(tx(sp.bulletPoints));
      renderSpotlightDots(activeList.length, currentSpotlightIndex);
      syncSpotlightPauseBtn();
      startSpotlightTimer(sp.duration || 5, activeList.length);
    }

    // Drive 影片的封面網址：只用通過檢查的檔案編號組（編號只含英數、底線、連字號），其他一律回傳空字串
    function drivePosterUrl(embedSrc) {
      const m = /^https:\\/\\/drive\\.google\\.com\\/file\\/d\\/([A-Za-z0-9_-]+)\\/preview$/.exec(typeof embedSrc === 'string' ? embedSrc : '');
      return m ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1600' : '';
    }

    function renderSpotlightMedia(sp) {
      const imgEl = document.getElementById('spotlightImg');
      const videoBox = document.getElementById('spotlightVideoBox');
      const iframeEl = document.getElementById('spotlightIframe');
      const html5Video = document.getElementById('spotlightHtml5Video');
      const mediaHint = document.getElementById('spotlightMediaHint');
      const badgeEl = document.getElementById('spotlightPlayBadge');
      const frameEl = document.getElementById('spotlightMediaFrame');

      // 每次先還原「Drive 影片封面」的狀態，輪播切到別的類型時不會留下隱藏的圖、▶ 或深色底
      if (imgEl) { imgEl.onerror = null; imgEl.classList.remove('invisible'); }
      if (badgeEl) badgeEl.classList.add('hidden');
      if (frameEl) { frameEl.classList.remove('bg-slate-800'); frameEl.classList.add('bg-rose-50'); }

      const mediaKind = detectMediaKind(sp.imageUrl, sp.mediaType);

      if (mediaKind === 'video') {
        const vInfo = getEmbedVideoInfo(sp.imageUrl, true); // true for homepage
        const poster = vInfo.type === 'iframe' ? drivePosterUrl(vInfo.src) : '';
        if (poster) {
          // Drive 影片：首頁顯示影片封面＋▶（封面還沒產生或載入失敗時，隱藏破圖，留深色底與 ▶）
          if (videoBox) videoBox.classList.add('hidden');
          if (iframeEl) iframeEl.src = '';
          if (html5Video) {
            try { if (typeof html5Video.pause === 'function') html5Video.pause(); } catch (e) {}
            html5Video.classList.add('hidden');
          }
          if (frameEl) { frameEl.classList.remove('bg-rose-50'); frameEl.classList.add('bg-slate-800'); }
          if (badgeEl) badgeEl.classList.remove('hidden');
          if (imgEl) {
            imgEl.classList.remove('hidden');
            imgEl.onerror = function () { imgEl.classList.add('invisible'); };
            imgEl.src = poster;
          }
          if (mediaHint) mediaHint.textContent = t('ui.spotlightPlayMedia');
          return;
        }
        if (imgEl) imgEl.classList.add('hidden');
        if (videoBox) videoBox.classList.remove('hidden');

        if (vInfo.type === 'iframe') {
          if (iframeEl) {
            iframeEl.classList.remove('hidden');
            iframeEl.src = vInfo.src;
          }
          if (html5Video) {
            html5Video.classList.add('hidden');
            try { if (typeof html5Video.pause === 'function') html5Video.pause(); } catch (e) {}
          }
        } else if (vInfo.type === 'video') {
          if (html5Video) {
            html5Video.classList.remove('hidden');
            html5Video.src = vInfo.src;
            try { html5Video.play().catch(e=>{}); } catch(e){}
          }
          if (iframeEl) {
            iframeEl.classList.add('hidden');
            iframeEl.src = '';
          }
        }
        if (mediaHint) mediaHint.textContent = t('ui.spotlightPlayMedia');
      } else {
        if (videoBox) videoBox.classList.add('hidden');
        if (iframeEl) iframeEl.src = '';
        if (html5Video) {
          try { if (typeof html5Video.pause === 'function') html5Video.pause(); } catch (e) {}
          html5Video.classList.add('hidden');
        }
        if (imgEl) {
          imgEl.classList.remove('hidden');
          imgEl.src = safeUrl(sp.imageUrl) || './spotlight-fluoride.jpg';
        }
        if (mediaHint) mediaHint.textContent = '🔍 ' + t('cal.spotlightEnlarge');
      }
    }

    function renderSpotlightPoints(bulletPoints, targetEl) {
      const ptsContainer = targetEl || document.getElementById('spotlightPoints');
      if (!ptsContainer) return;
      ptsContainer.innerHTML = '';

      if (!bulletPoints) return;
      const newlineChar = String.fromCharCode(10);
      const lines = bulletPoints.split(newlineChar).map(function(l) { return l.trim(); }).filter(Boolean);
      if (lines.length === 0) return;

      lines.forEach(function(line) {
        var tag = '';
        var content = line;
        if (line.indexOf('【') === 0 && line.indexOf('】') > 0) {
          var closeIdx = line.indexOf('】');
          tag = line.substring(1, closeIdx).trim();
          content = line.substring(closeIdx + 1).trim();
        }

        const item = document.createElement('div');
        if (tag) {
          const isWarning = tag.indexOf('注意') >= 0 || tag.indexOf('重要') >= 0 || tag.indexOf('卡') >= 0;
          const isTeal = tag.indexOf('檢查') >= 0 || tag.indexOf('塗氟') >= 0 || tag.indexOf('時間') >= 0;
          const isEnd = tag.indexOf('尾聲') >= 0 || tag.indexOf('禮物') >= 0 || tag.indexOf('結束') >= 0;
          
          const borderClass = isWarning ? 'border-amber-200 bg-amber-50/80 col-span-1 sm:col-span-2' : isTeal ? 'border-teal-100 bg-teal-50/50' : isEnd ? 'border-indigo-100 bg-indigo-50/50' : 'border-rose-100 bg-white/80';
          const textClass = isWarning ? 'text-amber-700 font-bold' : isTeal ? 'text-teal-700 font-bold' : isEnd ? 'text-indigo-700 font-bold' : 'text-rose-600 font-bold';
          // 圖示只留給「重要／注意」類警示；其他標題不放圖示（原本固定放 🦷／🩺／🎁，與活動內容常常不符，2026-10-27 使用者要求拿掉）
          const icon = isWarning ? '<span>⚠️</span> ' : '';

          item.className = 'p-2.5 rounded-xl border ' + borderClass + ' shadow-2xs';
          item.innerHTML = '<div class="' + textClass + ' flex items-center gap-1 mb-0.5 text-xs">' +
            icon + '【' + esc(tag) + '】' +
            '</div>' +
            '<div class="text-slate-700 text-xs leading-relaxed font-medium">' + esc(content) + '</div>';
        } else {
          item.className = 'p-2.5 rounded-xl border border-rose-100 bg-white/80 shadow-2xs flex items-start gap-1.5 text-xs text-slate-700 font-medium';
          item.innerHTML = '<span class="text-peach-500 font-bold shrink-0">✨</span>' +
            '<span class="leading-relaxed">' + esc(line) + '</span>';
        }
        ptsContainer.appendChild(item);
      });
    }

    function renderSpotlightDots(total, activeIdx) {
      const dotsContainer = document.getElementById('spotlightDots');
      if (!dotsContainer) return;
      if (total <= 1) {
        dotsContainer.innerHTML = '';
        dotsContainer.classList.add('hidden');
        return;
      }
      dotsContainer.classList.remove('hidden');
      dotsContainer.innerHTML = '';

      for (let i = 0; i < total; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        // 點擊範圍至少 24×24（RWD 檢查：窄螢幕上 13 顆圓點原本被擠到 5px 寬）；看得到的圓點是裡面的小圓
        dot.className = 'shrink-0 inline-flex items-center justify-center min-w-[24px] h-6 px-0.5 cursor-pointer group/dot';
        dot.innerHTML = i === activeIdx
          ? '<span class="block rounded-full h-3 w-8 bg-peach-500 shadow-2xs transition-all duration-300" aria-hidden="true"></span>'
          : '<span class="block rounded-full h-3 w-3 bg-rose-200 group-hover/dot:bg-rose-300 transition-all duration-200" aria-hidden="true"></span>';
        dot.title = t('ui.spotlightDotTitle', { n: (i + 1) });
        dot.setAttribute('aria-label', t('ui.spotlightDotTitle', { n: (i + 1) }));
        if (i === activeIdx) dot.setAttribute('aria-current', 'true');
        dot.onclick = (function(slideIdx) {
          return function(ev) {
            if (ev && ev.stopPropagation) ev.stopPropagation();
            goToSpotlightSlide(slideIdx);
          };
        })(i);
        dotsContainer.appendChild(dot);
      }
    }

    function startSpotlightTimer(durationSec, totalSlides) {
      clearTimeout(spotlightTimer);
      if (totalSlides <= 1) return;
      const sec = Math.max(2, Number(durationSec) || 5);
      spotlightTimer = setTimeout(function() {
        if (!spotlightShouldWait()) {
          nextSpotlightSlide();
        } else {
          startSpotlightTimer(sec, totalSlides);
        }
      }, sec * 1000);
    }

    function nextSpotlightSlide(e) {
      if (e && e.stopPropagation) e.stopPropagation();
      const activeList = filterActiveSpotlights(state.spotlights);
      if (activeList.length <= 1) return;
      currentSpotlightIndex = (currentSpotlightIndex + 1) % activeList.length;
      renderSpotlightSection();
    }

    function prevSpotlightSlide(e) {
      if (e && e.stopPropagation) e.stopPropagation();
      const activeList = filterActiveSpotlights(state.spotlights);
      if (activeList.length <= 1) return;
      currentSpotlightIndex = (currentSpotlightIndex - 1 + activeList.length) % activeList.length;
      renderSpotlightSection();
    }

    function goToSpotlightSlide(idx) {
      const activeList = filterActiveSpotlights(state.spotlights);
      if (idx >= 0 && idx < activeList.length) {
        currentSpotlightIndex = idx;
        renderSpotlightSection();
      }
    }

    // ---------- 焦點輪播：鍵盤 ← → 與手機左右滑動 ----------
    // 有任何彈窗（含相簿檢視器、歌曲播放器、主題選擇）開著時，首頁輪播不回應；
    // 焦點放大彈窗開著時，← → 切換彈窗內的上一張／下一張。輪播沿用按鈕的行為：頭尾繞回。
    // 彈窗清單：所有 .modal-backdrop 加上相簿檢視器、歌曲播放器、主題選擇（手機側邊選單的遮罩常駐存在，不算彈窗）
    function isAnyOverlayOpen() {
      const els = document.querySelectorAll('.modal-backdrop, #photoViewerModal, #songPlayerModal, #themeModal');
      for (let i = 0; i < els.length; i++) { if (!els[i].classList.contains('hidden')) return true; }
      return false;
    }

    function isSpotlightModalOpen() {
      const m = document.getElementById('spotlightModal');
      return !!m && !m.classList.contains('hidden');
    }

    // 首頁輪播目前可用鍵盤／滑動操作：在首頁分頁、沒有彈窗、有多張，且輪播卡片至少有一部分在畫面內（看不到時按 ← → 不該默默換圖）
    function isHomeSpotlightControllable() {
      const home = document.getElementById('tabContent-home'), box = document.getElementById('spotlightContainer');
      if (!home || !box || home.classList.contains('hidden') || isAnyOverlayOpen()) return false;
      if (filterActiveSpotlights(state.spotlights).length <= 1) return false;
      const r = box.getBoundingClientRect();
      return r.bottom > 0 && r.top < (window.innerHeight || document.documentElement.clientHeight);
    }

    window.addEventListener('keydown', function(e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const tg = e.target && e.target.tagName;
      if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (e.target && e.target.isContentEditable)) return;
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      if (isSpotlightModalOpen()) {
        if (filterActiveSpotlights(state.spotlights).length <= 1) return;
        if (dir > 0) nextSpotlightModal(); else prevSpotlightModal();
        return;
      }
      if (!isHomeSpotlightControllable()) return;
      if (dir > 0) nextSpotlightSlide(); else prevSpotlightSlide();
    });

    function prefersReducedMotion() {
      try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
    }

    // 捲動方式：使用者設定「減少動態效果」就不要平滑捲動
    function smoothBehavior() { return prefersReducedMotion() ? 'auto' : 'smooth'; }

    function spotlightShouldWait() {
      return isSpotlightHovered || spotlightFocusInside || spotlightUserPaused;
    }

    // 只算「鍵盤」焦點（:focus-visible）：滑鼠點了輪播裡的按鈕不會因此停住
    function spotlightFocusChanged(inside, ev) {
      if (!inside) { spotlightFocusInside = false; return; }
      const el = ev && ev.target;
      let kb = true;
      try { kb = !!(el && el.matches && el.matches(':focus-visible')); } catch (e) { kb = true; }
      spotlightFocusInside = kb;
    }

    function syncSpotlightPauseBtn() {
      const btn = document.getElementById('spotlightPauseBtn');
      const label = document.getElementById('spotlightPauseLabel');
      if (btn) btn.setAttribute('aria-pressed', spotlightUserPaused ? 'true' : 'false');
      if (label) {
        const key = spotlightUserPaused ? 'cal.spotlightResume' : 'cal.spotlightPause';
        label.setAttribute('data-i18n', key);
        label.textContent = t(key);
      }
    }

    function toggleSpotlightPause() {
      spotlightUserPaused = !spotlightUserPaused;
      if (!spotlightUserPaused) spotlightFocusInside = false;   // 明確按了「繼續輪播」：即使焦點還在按鈕上也恢復
      syncSpotlightPauseBtn();
    }

    function pauseSpotlightTimer() {
      isSpotlightHovered = true;
    }

    function resumeSpotlightTimer() {
      isSpotlightHovered = false;
    }


    function nextSpotlightModal() {
      const activeList = filterActiveSpotlights(state.spotlights);
      if(activeList.length <= 1) return;
      currentSpotlightIndex = (currentSpotlightIndex + 1) % activeList.length;
      openSpotlightModal();
      renderSpotlightSection();
    }
    function prevSpotlightModal() {
      const activeList = filterActiveSpotlights(state.spotlights);
      if(activeList.length <= 1) return;
      currentSpotlightIndex = (currentSpotlightIndex - 1 + activeList.length) % activeList.length;
      openSpotlightModal();
      renderSpotlightSection();
    }

    function openSpotlightModal() {
      const activeList = filterActiveSpotlights(state.spotlights);
      const sp = activeList[currentSpotlightIndex] || state.spotlights[0] || {};
      document.getElementById('modalSpotlightTitle').textContent = tx(sp.title) || t('ui.spotlightModalTitle');

      const prevBtn = document.getElementById('modalSpotlightPrevBtn');
      const nextBtn = document.getElementById('modalSpotlightNextBtn');
      if (activeList.length > 1) {
        if(prevBtn) prevBtn.classList.remove('hidden');
        if(nextBtn) nextBtn.classList.remove('hidden');
      } else {
        if(prevBtn) prevBtn.classList.add('hidden');
        if(nextBtn) nextBtn.classList.add('hidden');
      }


      const modalImg = document.getElementById('modalSpotlightImg');
      const modalVideoBox = document.getElementById('modalSpotlightVideoContainer');
      const modalIframe = document.getElementById('modalSpotlightIframe');
      const modalVideo = document.getElementById('modalSpotlightVideo');

      const mediaKind = detectMediaKind(sp.imageUrl, sp.mediaType);
      if (mediaKind === 'video') {
        const vInfo = getEmbedVideoInfo(sp.imageUrl, false); // true for homepage
        if (modalImg) modalImg.classList.add('hidden');
        if (modalVideoBox) modalVideoBox.classList.remove('hidden');

        if (vInfo.type === 'iframe') {
          if (modalIframe) {
            modalIframe.classList.remove('hidden');
            modalIframe.src = vInfo.src;
          }
          if (modalVideo) {
            modalVideo.classList.add('hidden');
            modalVideo.pause();
          }
        } else if (vInfo.type === 'video') {
          if (modalVideo) {
            modalVideo.classList.remove('hidden');
            modalVideo.src = vInfo.src;
            modalVideo.volume = 0.3;
            modalVideo.muted = false; // 取消靜音，維持 30% 音量
            try { modalVideo.play().catch(e=>{}); } catch(e){}
          }
          if (modalIframe) {
            modalIframe.classList.add('hidden');
            modalIframe.src = '';
          }
        }
      } else {
        if (modalVideoBox) modalVideoBox.classList.add('hidden');
        if (modalIframe) modalIframe.src = '';
        if (modalVideo) {
          modalVideo.pause();
          modalVideo.classList.add('hidden');
        }
        if (modalImg) {
          modalImg.classList.remove('hidden');
          modalImg.src = safeUrl(sp.imageUrl) || './spotlight-fluoride.jpg';
        }
      }

      document.getElementById('modalSpotlightDesc').textContent = tx(sp.bulletPoints) || t('ui.spotlightModalDesc');
      document.getElementById('spotlightModal').classList.remove('hidden');
    }

    function closeSpotlightModal() {
      const modalIframe = document.getElementById('modalSpotlightIframe');
      if (modalIframe) modalIframe.src = '';
      const modalVideo = document.getElementById('modalSpotlightVideo');
      if (modalVideo) modalVideo.pause();
      document.getElementById('spotlightModal').classList.add('hidden');
    }

    // ==================== 歷史焦點（只列最近一季內已結束的焦點活動）====================
    // 條件：狀態不是「停用」、結束日（endDate）早於今天且不早於「三個月前的今天」、目前沒有在輪播中顯示。
    // 超過一季的活動不再顯示（資料仍留在試算表，不會被刪除）。依結束日由新到舊，並以年月分段。
    const SPOTLIGHT_HISTORY_MONTHS = 3;
    const SPOT_HIST_MONTH_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const spotHist = { query: '', openId: null };

    // todayStr（YYYY-MM-DD）往前推 months 個月；該月沒有那一天就取當月最後一天（例如 5/31 的三個月前是 2/28 或 2/29）
    function spotHistCutoff(todayStr, months) {
      const p = String(todayStr).split('-');
      let y = Number(p[0]), m = Number(p[1]) - months, d = Number(p[2]);
      while (m < 1) { m += 12; y--; }
      const last = new Date(y, m, 0).getDate();
      if (d > last) d = last;
      return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
    }

    function getHistorySpotlights(list, todayStr) {
      const today = todayStr || getTodayDateStr();
      const cutoff = spotHistCutoff(today, SPOTLIGHT_HISTORY_MONTHS);
      const showing = filterActiveSpotlights(list);
      return (list || []).filter(function(sp) {
        if (!sp || sp.status === '停用' || showing.indexOf(sp) !== -1) return false;
        const end = String(sp.endDate || '').slice(0, 10);
        return !!end && end < today && end >= cutoff;
      }).sort(function(a, b) {
        const ea = String(a.endDate || '').slice(0, 10), eb = String(b.endDate || '').slice(0, 10);
        if (ea !== eb) return ea < eb ? 1 : -1;
        const sa = String(a.startDate || '').slice(0, 10), sb = String(b.startDate || '').slice(0, 10);
        return sa < sb ? 1 : (sa > sb ? -1 : 0);
      });
    }

    function isSpotlightHistoryOpen() {
      const m = document.getElementById('spotlightHistoryModal');
      return !!m && !m.classList.contains('hidden');
    }

    function spotHistTagList(sp) {
      return String(tx(sp.tags) || '').split(/[,，、]/).map(function(x) { return x.trim(); }).filter(Boolean);
    }

    function spotHistChip(text) {
      const c = document.createElement('span');
      c.className = 'text-[0.625rem] font-bold text-rose-600 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full';
      c.textContent = text;
      return c;
    }

    function spotHistStopMedia() {
      const f = document.getElementById('spotHistDetailIframe'); if (f) f.src = '';
      const v = document.getElementById('spotHistDetailVideo'); if (v) { try { v.pause(); } catch (e) {} }
    }

    function openSpotlightHistory() {
      spotHist.query = ''; spotHist.openId = null;
      const q = document.getElementById('spotHistSearch'); if (q) q.value = '';
      document.getElementById('spotlightHistoryModal').classList.remove('hidden');
      renderSpotlightHistory();
      const pane = document.getElementById('spotHistListPane'); if (pane) pane.scrollTop = 0;
    }

    function closeSpotlightHistory() {
      spotHistStopMedia();
      spotHist.openId = null;
      document.getElementById('spotlightHistoryModal').classList.add('hidden');
    }

    function spotHistOnQuery(v) { spotHist.query = v; renderSpotlightHistory(); }
    function spotHistOpen(id) { spotHist.openId = id; renderSpotlightHistory(); const d = document.getElementById('spotHistDetailPane'); if (d) d.scrollTop = 0; }
    function spotHistBack() { spotHistStopMedia(); spotHist.openId = null; renderSpotlightHistory(); }

    // 依目前搜尋條件篩出的歷史焦點（列表與上一則／下一則共用，順序＝結束日由新到舊）
    function spotHistRows() {
      const q = String(spotHist.query || '').trim().toLowerCase();
      return getHistorySpotlights(state.spotlights).filter(function(sp) {
        if (!q) return true;
        const hay = [sp.title, sp.subtitle, sp.tags, sp.bulletPoints, tx(sp.title), tx(sp.subtitle), tx(sp.tags), tx(sp.bulletPoints)].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      });
    }

    function spotHistIndex(rows) {
      for (let i = 0; i < rows.length; i++) { if (rows[i].id === spotHist.openId) return i; }
      return -1;
    }

    // delta：-1＝上一則（較新）、+1＝下一則（較舊）；到頭就不動（不繞回）
    function spotHistStep(delta) {
      if (spotHist.openId === null) return;
      const rows = spotHistRows(), i = spotHistIndex(rows), n = i + delta;
      if (i < 0 || n < 0 || n >= rows.length) return;
      spotHistOpen(rows[n].id);
    }

    function updateSpotHistNav() {
      const rows = spotHistRows(), i = spotHistIndex(rows);
      const pos = document.getElementById('spotHistDetailPos');
      if (pos) pos.textContent = i < 0 ? '' : (i + 1) + ' / ' + rows.length;
      const pb = document.getElementById('spotHistPrevBtn'), nb = document.getElementById('spotHistNextBtn');
      if (pb) pb.disabled = i <= 0;
      if (nb) nb.disabled = i < 0 || i >= rows.length - 1;
    }

    // 手機左右滑動共用：shouldTrack(目標元素) 回傳 true 才開始追蹤；往左滑＝+1（下一個）、往右滑＝-1（上一個）。
    // 水平位移 ≥ 50px 且明顯大於垂直位移（避免與上下捲動衝突）才算；多指（縮放）不算。
    function bindSwipeNav(shouldTrack, onSwipe) {
      let sx = 0, sy = 0, tracking = false;
      document.addEventListener('touchstart', function(e) {
        tracking = false;
        if (e.touches.length !== 1 || !shouldTrack(e.target)) return;
        sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
      }, { passive: true });
      document.addEventListener('touchend', function(e) {
        if (!tracking) return;
        tracking = false;
        const t0 = e.changedTouches[0];
        const dx = t0.clientX - sx, dy = t0.clientY - sy;
        if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        onSwipe(dx < 0 ? 1 : -1);
      }, { passive: true });
    }

    // 歷史焦點詳情：影片區不攔截（避免干擾播放器操作）
    bindSwipeNav(function(target) {
      const pane = document.getElementById('spotHistDetailPane');
      if (!pane || pane.classList.contains('hidden') || !pane.contains(target)) return false;
      return !(target.closest && target.closest('#spotHistDetailVideoBox'));
    }, spotHistStep);

    // 首頁焦點輪播：整張卡片都可左右滑（按鈕與歷史焦點鈕上起手不算）
    bindSwipeNav(function(target) {
      const box = document.getElementById('spotlightContainer');
      if (!box || !box.contains(target) || !isHomeSpotlightControllable()) return false;
      return !(target.closest && target.closest('button'));
    }, function(dir) { if (dir > 0) nextSpotlightSlide(); else prevSpotlightSlide(); });

    // 焦點放大彈窗：媒體區左右滑（影片區的觸控由播放器處理，不會傳到這裡）
    bindSwipeNav(function(target) {
      const w = document.getElementById('modalSpotlightMediaWrapper');
      if (!w || !isSpotlightModalOpen() || !w.contains(target)) return false;
      if (filterActiveSpotlights(state.spotlights).length <= 1) return false;
      return !(target.closest && target.closest('button'));
    }, function(dir) { if (dir > 0) nextSpotlightModal(); else prevSpotlightModal(); });

    function renderSpotlightHistory() {
      const listPane = document.getElementById('spotHistListPane'), detailPane = document.getElementById('spotHistDetailPane');
      if (!listPane || !detailPane) return;
      const all = getHistorySpotlights(state.spotlights);
      let openSp = null;
      if (spotHist.openId !== null) openSp = all.filter(function(sp) { return sp.id === spotHist.openId; })[0] || null;
      if (!openSp) spotHist.openId = null;
      listPane.classList.toggle('hidden', !!openSp);
      detailPane.classList.toggle('hidden', !openSp);
      if (openSp) { renderSpotHistDetail(openSp); return; }
      spotHistStopMedia();

      const rows = spotHistRows();
      const box = document.getElementById('spotHistCards'), empty = document.getElementById('spotHistEmpty');
      box.textContent = '';
      let lastMonth = '', grid = null;
      rows.forEach(function(sp) {
        const ym = String(sp.endDate || '').slice(0, 7);
        if (ym !== lastMonth || !grid) {
          lastMonth = ym;
          const y = ym.slice(0, 4), mm = Number(ym.slice(5, 7));
          const h = document.createElement('h4');
          h.className = 'text-xs font-black text-slate-500 border-b border-slate-100 pb-1';
          h.setAttribute('data-month', ym);
          h.textContent = t('ui.spotHistMonth', { y: y, m: mm, mn: SPOT_HIST_MONTH_EN[mm - 1] || mm });
          box.appendChild(h);
          grid = document.createElement('div');
          grid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3';
          box.appendChild(grid);
        }
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'spot-hist-card text-left bg-white rounded-2xl border border-rose-100 shadow-sm hover:shadow-md overflow-hidden flex flex-col tap-bounce cursor-pointer';
        card.setAttribute('data-id', sp.id === undefined ? '' : String(sp.id));
        const thumb = document.createElement('div');
        thumb.className = 'w-full aspect-[16/10] bg-rose-50 flex items-center justify-center overflow-hidden';
        if (detectMediaKind(sp.imageUrl, sp.mediaType) === 'video') {
          const v = document.createElement('span'); v.className = 'text-sm font-bold text-rose-400'; v.textContent = t('ui.spotHistVideo'); thumb.appendChild(v);
        } else {
          const im = document.createElement('img'); im.className = 'w-full h-full object-cover'; im.loading = 'lazy'; im.alt = '';
          im.src = safeUrl(sp.imageUrl) || './spotlight-fluoride.jpg'; thumb.appendChild(im);
        }
        card.appendChild(thumb);
        const body = document.createElement('div'); body.className = 'p-3 space-y-1.5 min-w-0';
        const ti = document.createElement('div'); ti.className = 'text-sm font-black text-slate-800 leading-snug line-clamp-2 break-words'; ti.textContent = tx(sp.title) || t('ui.spotlightDefaultTitle');
        body.appendChild(ti);
        if (sp.subtitle) { const su = document.createElement('div'); su.className = 'text-[0.6875rem] font-semibold text-slate-500 break-words'; su.textContent = tx(sp.subtitle); body.appendChild(su); }
        const tags = spotHistTagList(sp).slice(0, 2);
        if (tags.length) { const tw = document.createElement('div'); tw.className = 'flex flex-wrap gap-1'; tags.forEach(function(x) { tw.appendChild(spotHistChip(x)); }); body.appendChild(tw); }
        card.appendChild(body);
        card.addEventListener('click', function() { spotHistOpen(sp.id); });
        grid.appendChild(card);
      });
      if (empty) {
        empty.classList.toggle('hidden', rows.length > 0);
        empty.textContent = all.length === 0 ? t('ui.spotHistEmpty') : t('ui.spotHistNoMatch');
      }
    }

    function renderSpotHistDetail(sp) {
      document.getElementById('spotHistDetailTitle').textContent = tx(sp.title) || t('ui.spotlightDefaultTitle');
      document.getElementById('spotHistDetailSub').textContent = tx(sp.subtitle) || '';
      const img = document.getElementById('spotHistDetailImg'), vbox = document.getElementById('spotHistDetailVideoBox');
      const ifr = document.getElementById('spotHistDetailIframe'), vid = document.getElementById('spotHistDetailVideo');
      spotHistStopMedia();
      if (detectMediaKind(sp.imageUrl, sp.mediaType) === 'video') {
        const info = getEmbedVideoInfo(sp.imageUrl, false);
        img.classList.add('hidden'); vbox.classList.remove('hidden');
        if (info.type === 'iframe') { ifr.classList.remove('hidden'); vid.classList.add('hidden'); ifr.src = info.src; }
        else if (info.type === 'video') { vid.classList.remove('hidden'); ifr.classList.add('hidden'); vid.src = info.src; }
        else { vbox.classList.add('hidden'); }
      } else {
        vbox.classList.add('hidden'); img.classList.remove('hidden');
        img.src = safeUrl(sp.imageUrl) || './spotlight-fluoride.jpg';
      }
      const tw = document.getElementById('spotHistDetailTags'); tw.textContent = '';
      spotHistTagList(sp).forEach(function(x) { tw.appendChild(spotHistChip(x)); });
      renderSpotlightPoints(tx(sp.bulletPoints), document.getElementById('spotHistDetailPoints'));
      updateSpotHistNav();
    }

    // ==================== 行事曆邏輯 (週日為第一天) ====================
    function changeMonth(delta) {
      // 手機在「單日點選／查看本週」時月曆只顯示一週：‹ › 改成一次移一週（選取日期跟著移，月份標題跟著換）
      if (calShowsWeekOnly()) {
        const key = ymdAdd(state.selectedDateStr, 7 * delta);
        state.selectedDateStr = key;
        state.viewYear = Number(key.slice(0, 4));
        state.viewMonth = Number(key.slice(5, 7));
        renderCalendar();
        if (state.currentCalView === 'week') renderWeekView(); else renderSelectedDayDetails(key);
        return;
      }
      state.viewMonth += delta;
      if (state.viewMonth > 12) {
        state.viewMonth = 1;
        state.viewYear++;
      } else if (state.viewMonth < 1) {
        state.viewMonth = 12;
        state.viewYear--;
      }
      renderCalendar();
      if (state.currentCalView === 'week') {
        renderWeekView();
      } else if (state.currentCalView === 'month') {
        renderMonthView();
      }
    }

    function goToToday() {
      const now = new Date();
      state.viewYear = now.getFullYear();
      state.viewMonth = now.getMonth() + 1;
      state.selectedDateStr = getTodayDateStr();
      renderCalendar();
      renderSelectedDayDetails(state.selectedDateStr);
      setCalViewMode(window.innerWidth < 768 ? 'week' : 'day');   // 手機回到預設的「查看本週」
    }

    function setCalViewMode(mode) {
      state.currentCalView = mode;
      ['day', 'week', 'month'].forEach(m => {
        const btn = document.getElementById(\`viewModeBtn-\${m}\`);
        if (m === mode) {
          btn.className = 'cal-view-btn flex-auto sm:flex-none px-1.5 sm:px-3 py-1 min-w-0 truncate max-[359px]:text-[13px] rounded-xl text-xs font-bold transition-all bg-white text-slate-800 shadow-xs';
        } else {
          btn.className = 'cal-view-btn flex-auto sm:flex-none px-1.5 sm:px-3 py-1 min-w-0 truncate max-[359px]:text-[13px] rounded-xl text-xs font-bold transition-all text-slate-600 hover:text-slate-900';
        }
      });

      const daySec = document.getElementById('linkedContentSection');
      const weekSec = document.getElementById('weekViewContainer');
      const monthSec = document.getElementById('monthViewContainer');

      applyCalWeekCollapse();   // 手機：本月總覽顯示整月，單日／本週只顯示那一週
      if (mode === 'day') {
        daySec.classList.remove('hidden');
        weekSec.classList.add('hidden');
        monthSec.classList.add('hidden');
      } else if (mode === 'week') {
        daySec.classList.add('hidden');
        weekSec.classList.remove('hidden');
        monthSec.classList.add('hidden');
        renderWeekView();
      } else if (mode === 'month') {
        daySec.classList.add('hidden');
        weekSec.classList.add('hidden');
        monthSec.classList.remove('hidden');
        renderMonthView();
      }
    }

    // 自己畫的貼紙圖示（與建置時同一份，見 build_index.js 開頭的 STICKERS）
    const STICKER_SVG = ${JSON.stringify(STICKERS)};
    function stickerSvg(name, cls) {
      if (!Object.prototype.hasOwnProperty.call(STICKER_SVG, name)) return '';
      return '<svg class="sticker ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="#6B4A44" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + STICKER_SVG[name] + '</svg>';
    }
    // 圖示名稱（例如 'home'）→ 放 SVG 的 span；不是圖示名稱（例如 '🔠'）→ 照舊當文字
    function iconNode(icon, cls) {
      const s = document.createElement('span');
      s.setAttribute('aria-hidden', 'true');
      const svg = stickerSvg(icon, 'sticker-sm ' + cls);
      if (svg) { s.className = 'inline-flex'; s.innerHTML = svg; } else { s.textContent = icon; }
      return s;
    }
    // ---------- 文字裡的 Emoji → 貼紙圖示（執行時處理）----------
    // 按鈕、表單標題、提示訊息等 150 多處動態文字都是「Emoji＋文字」，逐一改寫容易漏、也會讓之後新增的文字又冒出 Emoji。
    // 所以頁面載入時掃過整個畫面，並用 MutationObserver 監看之後新增或改變的文字，把對照表裡的 Emoji 換成圖示（SVG）。
    // 字串、字典、試算表資料都不變；不處理 select／option、textarea、input、script、style、title 裡的文字，也不處理標了 data-no-sticker 的區塊。
    // 只換「文字節點」裡的 Emoji；用 createTextNode 放文字，所以文字裡的 < > 不會變成標籤。
    const EMOJI_TEXT = {'➕': 'add', '➖': 'minus', '💾': 'save', '🔄': 'refresh', '🗑': 'trash', '✏': 'pencil', '📂': 'folderOpen', '📄': 'doc', '🖨': 'print', '🔗': 'link', '🔒': 'lock', '🔓': 'unlock', '🖼': 'image', '🎬': 'play', '🔀': 'shuffle', '🔁': 'repeat', '🏷': 'tag', '📱': 'phone', '🚪': 'door', '🔠': 'textSize', '🍪': 'cookie', '📸': 'camera', '🌐': 'globe', '🔍': 'magnifier', '✅': 'check', '❌': 'cross', '⚠': 'warn', '⏳': 'hourglass', '🎉': 'party', '🎁': 'gift', '🟢': 'dotGreen', '🔴': 'dotRed', '🟡': 'dotYellow', '⚪': 'dotWhite', '💛': 'heartYellow', '👧': 'girl', '👦': 'boy', '👩': 'woman', '👨': 'man', '👨‍👩‍👧': 'together', '❤': 'heart', '🧧': 'envelope', '🏮': 'lantern', '🎈': 'pinwheel', '💐': 'bouquet', '🐲': 'zongzi', '👔': 'tie', '🥮': 'moon', '🎃': 'pumpkin', '🎄': 'tree', '🌸': 'blossom', '🍉': 'watermelon', '🍁': 'maple', '⛄': 'snowman', '🍲': 'stew', '🥣': 'bowl', '🥛': 'milk', '🍛': 'curry', '🍰': 'cakeSlice', '🦷': 'tooth', '🩺': 'stethoscope', '🍑': 'peach', '🍄': 'mushroom', '📡': 'antenna', '🎧': 'headphones', '🏁': 'flag', '🤖': 'robot', '😢': 'sad', '👋': 'wave', '🔑': 'key', '🧽': 'sponge', '🔤': 'abc', '🚦': 'traffic', '🎲': 'dice', '📏': 'ruler', '⚖': 'scale', '👕': 'shirt', '👖': 'pants', '🧸': 'teddy', '🥰': 'loveFace', '🎨': 'palette', '🏃': 'runner', '🧼': 'soap', '📅': 'cal', '📚': 'books', '🎵': 'song', '📋': 'clipboard', '⚙': 'set', '🌟': 'star', '⭐': 'star', '🎯': 'target', '🎒': 'bag', '📖': 'bookOpen', '📁': 'folder', '🍎': 'apple', '🍱': 'meal', '🥐': 'chef', '🎂': 'cake', '🏫': 'school', '🏡': 'home', '🏠': 'home', '🤝': 'together', '🧹': 'broom', '⏰': 'clock', '🕘': 'clock', '💬': 'speech', '🤸': 'jump', '🧩': 'puzzle', '💞': 'hearts', '🌏': 'globe', '✨': 'sparkle', '🌱': 'sprout', '🌾': 'grain', '🥩': 'fish', '🥦': 'broccoli', '📌': 'pin', '💡': 'bulb', '🔔': 'bell', '🗓': 'calMonth', '📆': 'calSub', '📷': 'camera', '⬇': 'download', '⏱': 'timer', '⏮': 'skipPrev', '⏭': 'skipNext', '⏸': 'pause', '⏹': 'stop', '📎': 'clip', '➡': 'arrowRight', 'ℹ': 'info', '🌕': 'fullMoon', '🎊': 'confetti', '📝': 'memo', '🙋': 'hand', '🙋‍♀': 'hand', '🙋‍♂': 'hand', '🤔': 'think', '☎': 'phoneDesk', '📠': 'fax'};
    const EMOJI_TEXT_RE = new RegExp('(' + Object.keys(EMOJI_TEXT).sort(function(a, c) { return c.length - a.length; }).join('|') + ')' + String.fromCharCode(0xFE0F) + '?', 'g');
    const STICKER_SKIP = { 'SCRIPT': 1, 'STYLE': 1, 'TEXTAREA': 1, 'OPTION': 1, 'SELECT': 1, 'TITLE': 1, 'INPUT': 1, 'NOSCRIPT': 1 };
    // 把一段文字切成 [{t: 文字}, {k: 圖示名稱}, ...]；沒有對照表裡的 Emoji 就回傳 null
    function emojiSplit(text) {
      if (typeof text !== 'string' || !text) return null;
      const parts = []; let last = 0, m, hit = false;
      EMOJI_TEXT_RE.lastIndex = 0;
      while ((m = EMOJI_TEXT_RE.exec(text))) {
        hit = true;
        if (m.index > last) parts.push({ t: text.slice(last, m.index) });
        parts.push({ k: EMOJI_TEXT[m[1]] });
        last = m.index + m[0].length;
      }
      if (!hit) return null;
      if (last < text.length) parts.push({ t: text.slice(last) });
      return parts;
    }
    function stickerizeText(node) {
      const par = node.parentNode;
      if (!par || STICKER_SKIP[par.tagName]) return;
      const parts = emojiSplit(node.nodeValue);
      if (!parts) return;
      parts.forEach(function(p) {
        let n;
        if (p.k) { n = document.createElement('span'); n.className = 'sticker-emoji'; n.setAttribute('aria-hidden', 'true'); n.innerHTML = stickerSvg(p.k, 'sticker-sm sticker-inline'); }
        else n = document.createTextNode(p.t);
        par.insertBefore(n, node);
      });
      par.removeChild(node);
    }
    function stickerizeNode(root) {
      if (!root) return;
      if (root.nodeType === 3) { stickerizeText(root); return; }
      if (root.nodeType !== 1 || STICKER_SKIP[root.tagName]) return;
      if (root.getAttribute && root.getAttribute('data-no-sticker') !== null) return;
      Array.prototype.slice.call(root.childNodes).forEach(stickerizeNode);
    }
    function startStickerize() {
      stickerizeNode(document.body);
      if (typeof MutationObserver === 'undefined') return;
      const obs = new MutationObserver(function(records) {
        records.forEach(function(r) {
          if (r.type === 'characterData') stickerizeNode(r.target);
          else Array.prototype.forEach.call(r.addedNodes, stickerizeNode);
        });
        obs.takeRecords();   // 丟掉我們自己換圖示造成的變動，避免重複處理
      });
      obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    }

    // 圖示代號（Emoji 字元，例如日曆的 🍱／🥐／🎂、幼小銜接的 🏫／🏡／🤝）→ 貼紙圖示；不在對照表的（節慶等，之後的批次再換）照舊顯示文字（會跳脫）
    const EMOJI_STICKER = { '🍱': 'meal', '🥐': 'chef', '🎂': 'cake', '🏫': 'school', '🏡': 'home', '🤝': 'together', '🧹': 'broom', '⏰': 'clock', '💬': 'speech', '🤸': 'jump', '🧩': 'puzzle', '🔍': 'magnifier', '💞': 'hearts', '🌏': 'globe' };
    function emojiIconHtml(ic, cls) {
      const key = Object.prototype.hasOwnProperty.call(EMOJI_STICKER, ic) ? EMOJI_STICKER[ic] : '';
      return key ? stickerSvg(key, 'sticker-sm ' + cls) : '<span>' + esc(ic) + '</span>';
    }

    // 回傳某日在日曆格子上要顯示的圖示（依序 🍱、🥐、🎂）。🥐／🎂 由活動（標題、大項、細項）或菜單備註／點心／主餐的文字判定。
    function calendarDayIcons(dayEvents, dayMenu, isWeekend) {
      const evs = dayEvents || [];
      const has = function(word) {
        return evs.some(function(e) { return String(e.title || '').indexOf(word) !== -1 || String(e.categoryMajor || '').indexOf(word) !== -1 || String(e.categoryMinor || '').indexOf(word) !== -1; }) ||
          !!(dayMenu && [dayMenu.note, dayMenu.afternoonSnack, dayMenu.lunchMain].some(function(v) { return String(v || '').indexOf(word) !== -1; }));
      };
      const icons = [];
      if (dayMenu && !isWeekend) icons.push('🍱');
      if (has('幸福廚房')) icons.push('🥐');
      if (has('慶生') || evs.some(function(e) { return String(e.title || '').indexOf('壽星') !== -1; })) icons.push('🎂'); // 原規則：標題含「壽星」也算
      return icons;
    }

    // 日期格給輔助科技唸的名稱，例如「11 月 16 日（一），今天，已選取，2 項活動，有菜單」
    function calendarDayLabel(dayStr, eventCount, hasMenu, isToday, isSelected, kinds) {
      const p = String(dayStr).split('-').map(Number);
      const dow = new Date(p[0], p[1] - 1, p[2]).getDay();
      const en = state.lang === 'en';
      const parts = [];
      const kindText = (kinds && kinds.length) ? kinds.join(en ? ', ' : '、') : '';
      if (en) {
        const mNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        parts.push(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dow] + ', ' + mNames[p[1] - 1] + ' ' + p[2]);
        if (isToday) parts.push('today');
        if (isSelected) parts.push('selected');
        if (eventCount > 0) parts.push(eventCount + (eventCount === 1 ? ' event' : ' events') + (kindText ? ' (' + kindText + ')' : ''));
        else if (kindText) parts.push(kindText);
        if (hasMenu) parts.push('menu');
        return parts.join(', ');
      }
      parts.push(p[1] + ' 月 ' + p[2] + ' 日（' + '日一二三四五六'.charAt(dow) + '）');
      if (isToday) parts.push('今天');
      if (isSelected) parts.push('已選取');
      if (eventCount > 0) parts.push(eventCount + ' 項活動' + (kindText ? '（' + kindText + '）' : ''));
      else if (kindText) parts.push(kindText);
      if (hasMenu) parts.push('有菜單');
      return parts.join('，');
    }

    function renderCalendar() {
      const year = state.viewYear;
      const month = state.viewMonth;
      const monthTitleEl = document.getElementById('calendarCurrentMonthText');
      if (monthTitleEl) {
        if (state.lang === 'en') {
          const mNames = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
          monthTitleEl.textContent = \`\${mNames[month]} \${year}\`;
        } else {
          monthTitleEl.textContent = \`\${year} 年 \${month} 月\`;
        }
      }

      const grid = document.getElementById('calendarGrid');
      grid.innerHTML = '';

      // 計算本月第一天是星期幾 (0 = 週日, 1 = 週一 ... 6 = 週六)
      const firstDayIndex = new Date(year, month - 1, 1).getDay();
      // 計算本月總天數
      const daysInMonth = new Date(year, month, 0).getDate();
      // 上個月總天數
      const daysInPrevMonth = new Date(year, month - 1, 0).getDate();

      // 1. 填補上個月的尾端格子
      for (let i = firstDayIndex - 1; i >= 0; i--) {
        const d = daysInPrevMonth - i;
        const cell = document.createElement('div');
        cell.className = 'min-h-[58px] sm:min-h-[68px] p-1 rounded-xl bg-slate-50/50 text-slate-300 font-medium text-xs flex flex-col justify-between select-none opacity-40';
        cell.setAttribute('aria-hidden', 'true');   // 補位格子（上個月／下個月）不可選，對輔助科技隱藏
        cell.innerHTML = \`<span>\${d}</span>\`;
        grid.appendChild(cell);
      }

      // 2. 本月天數格子
      for (let day = 1; day <= daysInMonth; day++) {
        const dayStr = \`\${year}-\${('0' + month).slice(-2)}-\${('0' + day).slice(-2)}\`;
        const dateObj = new Date(year, month - 1, day);
        const dayOfWeek = dateObj.getDay(); // 0 is Sunday, 6 is Saturday

        const isSunday = (dayOfWeek === 0);
        const isSaturday = (dayOfWeek === 6);
        const isWeekend = isSunday || isSaturday;
        const isSelected = (dayStr === state.selectedDateStr);

        // 查找該日活動與菜單
        const dayEvents = getEventsForDate(dayStr);
        const dayMenu = getMenuForDate(dayStr);

        const cell = document.createElement('div');
        cell.onclick = () => onDateClicked(dayStr);
        // 鍵盤可選：Tab 走到、Enter／空白鍵選取（kbdActivate）；名稱唸出日期、星期與當天有什麼
        cell.tabIndex = 0;
        cell.setAttribute('role', 'button');
        cell.setAttribute('data-date', dayStr);
        cell.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

        // 基本外觀 class
        let cellClasses = 'min-h-[58px] sm:min-h-[68px] p-1 sm:p-1.5 rounded-2xl font-bold text-xs flex flex-col justify-between transition-all cursor-pointer tap-bounce border ';
        
        if (isSelected) {
          cellClasses += 'bg-gradient-to-b from-peach-100 to-rose-50 border-peach-500 shadow-md ring-2 ring-peach-300 ';
        } else if (isWeekend) {
          cellClasses += 'bg-slate-50/80 border-slate-100 text-slate-400 hover:bg-slate-100 ';
        } else {
          cellClasses += 'bg-white border-slate-100/90 text-slate-700 hover:border-peach-200 hover:shadow-xs ';
        }

        cell.className = cellClasses;

        // 格子上方：日期數字與特色小徽章
        let dayNumColor = isSunday ? 'text-rose-500' : isSaturday ? 'text-teal-600' : 'text-slate-700';
        if (isSelected) dayNumColor = 'text-peach-700 font-black';

        // 標記小圓點或圖示（僅全園活動、班級主題、重要活動標示圓點；諾貝爾 A 標示❤️；不標示菜單綠點）
        let badgesHtml = '<div class="flex items-center gap-1 flex-wrap justify-end">';

        const hasNobelA = dayEvents.some(e => (e.target || '').includes('諾貝爾A') || (e.target || '').includes('諾貝爾 A') || (e.target || '').includes('諾A') || (e.title || '').includes('諾A'));
        
        // 只有全園活動、班級主題以及重要活動，才會以不同顏色的圓點顯示（「全園適用」不顯示圓點）
        const isWholeSchool = dayEvents.some(e => {
          const cat = (e.categoryMajor || e.category || '');
          const target = (e.target || '');
          // 嚴格比對「全園活動」，排除「全園適用」
          return cat.includes('全園活動') || target.includes('全園活動');
        });
        const isClassTheme = dayEvents.some(e => {
          const cat = (e.categoryMajor || e.category || '');
          return cat.includes('班級') || cat.includes('主題') || cat.includes('幸福廚房') || (e.title || '').includes('幸福廚房');
        });
        const isImportant = dayEvents.some(e => {
          const cat = (e.categoryMajor || e.category || '');
          return cat.includes('重要') || cat.includes('塗氟') || cat.includes('檢查') || (e.title || '').includes('塗氟');
        });

        // 1. 諾貝爾 A 班愛心標示
        if (hasNobelA) {
          badgesHtml += '<span class="inline-flex leading-none select-none" aria-hidden="true" title="' + esc(t('ui.calDotNobel')) + '">' + stickerSvg('heart', 'sticker-sm w-3 h-3') + '</span>';
        }

        // 2. 三大活動類別專屬圓點
        // 全園活動：🟢 活力青綠 (bg-emerald-500)
        if (isWholeSchool) {
          badgesHtml += '<span class="w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" aria-hidden="true" title="' + esc(t('ui.calDotSchool')) + '"></span>';
        }
        // 班級主題：💛 金黃暖陽
        if (isClassTheme) {
          badgesHtml += '<span class="w-2 h-2 rounded-sm bg-amber-400 ring-1 ring-white" aria-hidden="true" title="' + esc(t('ui.calDotClass')) + '"></span>';
        }
        // 重要活動：🔥 珊瑚櫻紅
        if (isImportant) {
          badgesHtml += '<span class="w-2 h-2 rotate-45 bg-rose-500 ring-1 ring-white" aria-hidden="true" title="' + esc(t('ui.calDotImportant')) + '"></span>';
        }

        const kinds = [];
        if (hasNobelA) kinds.push(t('ui.calDotNobel'));
        if (isWholeSchool) kinds.push(t('ui.calDotSchool'));
        if (isClassTheme) kinds.push(t('ui.calDotClass'));
        if (isImportant) kinds.push(t('ui.calDotImportant'));
        cell.setAttribute('aria-label', calendarDayLabel(dayStr, dayEvents.length, !!dayMenu && !isWeekend, dayStr === getTodayDateStr(), isSelected, kinds));

        badgesHtml += '</div>';

        // 日曆格子的圖示：🍱 每日菜單（有菜單、非週末才有）、🥐 幸福廚房日、🎂 當月慶生日。
        // 🥐、🎂 只看當天活動與菜單備註，不依賴有沒有菜單（菜單常晚於活動才填；否則活動排好了日曆卻看不到）。
        let menuIcons = '';
        const calIcons = calendarDayIcons(dayEvents, dayMenu, isWeekend);
        const festDay = festivalDayOf(dayStr);   // 節日當天加節慶圖示（例如中秋 🥮）
        if (festDay) calIcons.push(festDay.icon);
        if (calIcons.length) {
          menuIcons = \`<span class="inline-flex items-center gap-1.5">\${calIcons.map(ic => emojiIconHtml(ic, 'w-4 h-4')).join('')}</span>\`;
        }

        // 格子下方：若有填寫「行事曆提示」則顯示提示標籤；未填寫則不顯示（不另外顯示 [十月壽星..]、[幸福廚房..] 等常用標籤）
        // 餐點圖示：🍱，若為幸福廚房日旁加🥐，慶生日旁加🎂
        let bannerHtml = '';
        const promptEvents = dayEvents.filter(e => (e.calendarPrompt || e['行事曆提示'] || '').trim());
        if (promptEvents.length > 0) {
          const banners = promptEvents.map(pe => {
            const promptText = tx((pe.calendarPrompt || pe['行事曆提示']).trim());
            const isHighlight = (pe.target || '').includes('諾貝爾A') || (pe.target || '').includes('諾貝爾 A') || (pe.target || '').includes('諾A');
            return \`<div class="text-[0.625rem] tracking-tight leading-tight px-1.5 py-0.5 rounded break-words \${isHighlight ? 'bg-peach-500 text-white font-black' : 'bg-rose-100/80 text-rose-700 font-medium'}" title="\${esc(promptText)}">\${esc(promptText)}</div>\`;
          });
          bannerHtml = banners.slice(0, 2).join('');
        }

        let eventBrief = '';
        if (bannerHtml && menuIcons) {
          eventBrief = \`
            <div class="space-y-0.5">
              \${bannerHtml}
              <div class="text-[0.6875rem] text-slate-500 font-normal leading-none px-0.5 pt-0.5">\${menuIcons}</div>
            </div>
          \`;
        } else if (bannerHtml) {
          eventBrief = bannerHtml;
        } else if (menuIcons) {
          eventBrief = \`<div class="text-[0.6875rem] text-slate-500 font-normal leading-none px-0.5 py-0.5">\${menuIcons}</div>\`;
        }

        cell.innerHTML = \`
          <div class="flex items-center justify-between w-full">
            <span class="\${dayNumColor}">\${day}</span>
            \${badgesHtml}
          </div>
          <div class="w-full">
            \${eventBrief}
          </div>
        \`;

        grid.appendChild(cell);
      }

      // 3. 填補下個月開頭格子保持整齊
      const totalCells = firstDayIndex + daysInMonth;
      const nextMonthCells = (7 - (totalCells % 7)) % 7;
      for (let d = 1; d <= nextMonthCells; d++) {
        const cell = document.createElement('div');
        cell.className = 'min-h-[58px] sm:min-h-[68px] p-1 rounded-xl bg-slate-50/50 text-slate-300 font-medium text-xs flex flex-col justify-between select-none opacity-40';
        cell.setAttribute('aria-hidden', 'true');   // 補位格子（上個月／下個月）不可選，對輔助科技隱藏
        cell.innerHTML = \`<span>\${d}</span>\`;
        grid.appendChild(cell);
      }
      applyCalWeekCollapse();
    }

    // 點選行事曆日期
    function onDateClicked(dateStr) {
      // 用鍵盤選日期時，重畫日曆會把原本的格子換掉、焦點掉回頁首；記下來，畫完把焦點放回同一天的格子
      const ae = document.activeElement;
      const hadFocus = !!(ae && ae !== document.body && ae.matches && ae.matches(':focus-visible'));
      state.selectedDateStr = dateStr;
      renderCalendar();
      renderSelectedDayDetails(dateStr);
      if (state.currentCalView !== 'day') {
        setCalViewMode('day');
      }
      // 平滑滑動至連動區段
      const el = document.getElementById('linkedContentSection');
      if (el && window.innerWidth < 768) {
        el.scrollIntoView({ behavior: smoothBehavior(), block: 'start' });
      }
      if (hadFocus) {
        const cell = document.querySelector('#calendarGrid [data-date="' + dateStr + '"]');
        if (cell && cell.offsetParent) { try { cell.focus({ preventScroll: true }); } catch (e) { cell.focus(); } }
      }
    }

    // 查詢特定日期的活動清單 (支援單日與跨日連假)
    function getEventsForDate(dateStr) {
      return state.events.filter(e => {
        if (!e.date) return false;
        const start = normalizeDate(e.date);
        const end = e.endDate ? normalizeDate(e.endDate) : start;
        return dateStr >= start && dateStr <= end;
      });
    }

    // 查詢特定日期的菜單
    function getMenuForDate(dateStr) {
      return state.menus.find(m => normalizeDate(m.date) === dateStr);
    }

    function normalizeDate(d) {
      if (!d) return '';
      if (d instanceof Date) {
        return d.toISOString().split('T')[0];
      }
      const s = String(d).trim().replace(/\\//g, '-');
      if (/^\\d{1,2}$/.test(s)) {
        return \`2026-10-\${('0' + s).slice(-2)}\`;
      }
      return s;
    }

    // ==================== 渲染選定日期的生活與菜單連動區段 ====================
    function renderSelectedDayDetails(dateStr) {
      const dateParts = dateStr.split('-');
      const y = dateParts[0];
      const m = parseInt(dateParts[1], 10);
      const d = parseInt(dateParts[2], 10);
      const dateObj = new Date(y, m - 1, d);
      const isEn = state.lang === 'en';
      const daysArr = isEn
        ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
        : ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
      const dayName = daysArr[dateObj.getDay()];

      // 更新頂部抬頭
      const headerDateEl = document.getElementById('selectedDateHeader');
      if (headerDateEl) {
        if (isEn) {
          const mNamesShort = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          headerDateEl.textContent = \`\${mNamesShort[m]} \${d}, \${y} (\${dayName})\`;
        } else {
          headerDateEl.textContent = \`\${y} 年 \${m} 月 \${d} 日（\${dayName}）\`;
        }
      }

      const dayEvents = getEventsForDate(dateStr);
      const dayMenu = getMenuForDate(dateStr);

      // 更新標籤
      const badgesContainer = document.getElementById('selectedDayBadges');
      badgesContainer.innerHTML = '';
      if (dayEvents.length > 0) {
        dayEvents.forEach(ev => {
          const isNobel = (ev.target || '').includes('諾貝爾A') || (ev.target || '').includes('諾貝爾 A') || (ev.target || '').includes('諾A');
          badgesContainer.innerHTML += \`<span class="px-2.5 py-0.5 rounded-full text-xs font-bold \${isNobel ? 'bg-peach-500 text-white' : 'bg-berry-100 text-berry-700'}">\${esc(ev.title)}</span>\`;
        });
      }

      // 1. 渲染活動卡片
      const eventCountEl = document.getElementById('activeEventCount');
      if (eventCountEl) {
        eventCountEl.textContent = isEn ? \`\${dayEvents.length} Event(s)\` : \`\${dayEvents.length} 項活動\`;
      }
      const eventsListEl = document.getElementById('selectedDayEventsList');
      eventsListEl.innerHTML = '';

      if (dayEvents.length === 0) {
        const isWeekend = (dateObj.getDay() === 0 || dateObj.getDay() === 6);
        eventsListEl.innerHTML = \`
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center space-y-1">
            <div class="text-2xl">\${isWeekend ? '🏡' : '🎈'}</div>
            <div class="text-xs font-bold text-slate-600">\${isWeekend ? (isEn ? 'Weekend Family Time' : '週末溫馨放假日') : (isEn ? 'Regular Class Routine' : '今日常態在園學習作息')}</div>
            <div class="text-xs text-slate-500">\${isWeekend ? (isEn ? 'Rest well at home and enjoy quality family time!' : '在家好好休息充電，享受美好的家庭時光！') : (isEn ? 'Growing happily through learning routines and group interactions.' : '寶貝在班級常規學習、角落探索與同儕互動中快樂成長～')}</div>
          </div>
        \`;
      } else {
        dayEvents.forEach(ev => {
          const isNobelA = (ev.target || '').includes('諾貝爾A班') || (ev.target || '').includes('諾貝爾 A') || (ev.target || '').includes('諾A');
          const isHoliday = (ev.categoryMajor || ev.category || '').includes('放假');
          const cardBg = isNobelA ? 'bg-peach-50/70 border-peach-200' : isHoliday ? 'bg-amber-50/70 border-amber-200' : 'bg-slate-50 border-slate-200';
          
          eventsListEl.innerHTML += \`
            <div class="p-3.5 rounded-2xl border \${cardBg} space-y-1.5 shadow-2xs">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="flex items-center gap-1.5 flex-wrap">
                  \${renderTargetBadges(ev.target)}
                </div>
                <span class="text-xs font-bold text-slate-500">\${esc(tx(ev.timeLocation || ''))}</span>
              </div>
              <h5 class="text-sm font-black text-slate-800 flex items-center gap-1.5 flex-wrap">
                \${esc(tx(ev.title))}
                \${eventMinorBadgeHtml(ev)}
              </h5>
              \${ev.description ? \`<p class="text-xs text-slate-600 leading-relaxed font-medium bg-white/70 p-2.5 rounded-xl whitespace-pre-line">\${esc(tx(ev.description))}</p>\` : ''}
            </div>
          \`;
        });
      }

      // 學期主題名稱
      const firstEvent = dayEvents[0];
      const themeText = (firstEvent && firstEvent.theme) ? tx(firstEvent.theme) : tx('主題活動：人與自己／人與他人概念');
      document.getElementById('themeNameText').textContent = themeText;

      // 2. 渲染菜單卡片
      const menuListEl = document.getElementById('selectedDayMenuList');
      menuListEl.innerHTML = '';

      const isWeekend = (dateObj.getDay() === 0 || dateObj.getDay() === 6);

      if (!dayMenu && isWeekend) {
        menuListEl.innerHTML = \`
          <div class="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 text-center space-y-1">
            <div class="text-2xl">🍲</div>
            <div class="text-xs font-bold text-amber-800">\${isEn ? 'Weekend Family Meals' : '週末家庭美味日'}</div>
            <div class="text-xs text-amber-600">\${isEn ? 'No meals served on weekends. Enjoy warm homemade food with parents!' : '週末幼兒園不供餐，讓爸爸媽媽陪伴孩子品嚐美味家庭料理！'}</div>
          </div>
        \`;
      } else if (!dayMenu) {
        menuListEl.innerHTML = \`
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center space-y-1">
            <div class="text-2xl">🥣</div>
            <div class="text-xs font-bold text-slate-600">\${isEn ? 'No Specific Menu Today' : '尚無當日特定菜單資料'}</div>
            <div class="text-xs text-slate-500">\${isEn ? 'The kitchen prepares balanced seasonal meals and snacks daily.' : '廚房將依營養師規律調配三餐點心與當季蔬果。'}</div>
          </div>
        \`;
      } else {
        // 午餐內容整合
        const lunchItems = [
          dayMenu.lunchStaple ? (isEn ? \`Staple: \${esc(tx(dayMenu.lunchStaple))}\` : \`主食：\${esc(tx(dayMenu.lunchStaple))}\`) : '',
          dayMenu.lunchMain ? (isEn ? \`Main: \${esc(tx(dayMenu.lunchMain))}\` : \`主菜：\${esc(tx(dayMenu.lunchMain))}\`) : '',
          dayMenu.lunchSide1 ? (isEn ? \`Side: \${esc(tx(dayMenu.lunchSide1))}\` : \`副菜一：\${esc(tx(dayMenu.lunchSide1))}\`) : '',
          dayMenu.lunchSide2 ? (isEn ? \`Side: \${esc(tx(dayMenu.lunchSide2))}\` : \`副菜二：\${esc(tx(dayMenu.lunchSide2))}\`) : '',
          dayMenu.lunchSoup ? (isEn ? \`Soup: \${esc(tx(dayMenu.lunchSoup))}\` : \`湯品：\${esc(tx(dayMenu.lunchSoup))}\`) : ''
        ].filter(Boolean).join(isEn ? ', ' : '、');

        menuListEl.innerHTML = \`
          <div class="grid grid-cols-1 gap-2">
            <!-- 早點 -->
            <div class="flex items-start gap-2.5 p-2 rounded-xl bg-orange-50/60 border border-orange-100">
              <span class="text-base">🥛</span>
              <div class="flex-1">
                <span class="font-bold text-orange-900 text-xs">\${isEn ? 'Morning Snack (08:30): ' : '早點（08:30）：'}</span>
                <span class="text-slate-700 font-medium">\${esc(tx(dayMenu.morningSnack)) || (isEn ? 'Nutritious Snack' : '營養早點')}</span>
              </div>
            </div>
            <!-- 當季水果 -->
            <div class="flex items-start gap-2.5 p-2 rounded-xl bg-rose-50/60 border border-rose-100">
              <span class="text-base">🍎</span>
              <div class="flex-1">
                <span class="font-bold text-rose-900 text-xs">\${isEn ? 'Seasonal Fruit: ' : '當季水果：'}</span>
                <span class="text-slate-700 font-medium">\${esc(tx(dayMenu.fruit)) || (isEn ? 'Fresh Seasonal Fruit' : '新鮮當季水果')}</span>
              </div>
            </div>
            <!-- 午餐五菜一湯 -->
            <div class="flex items-start gap-2.5 p-2.5 rounded-xl bg-amber-50/80 border border-amber-200">
              <span class="text-base">🍛</span>
              <div class="flex-1">
                <div class="font-bold text-amber-900 text-xs mb-0.5">\${isEn ? 'Lunch (11:30): ' : '營養午餐（11:30）：'}</div>
                <div class="text-slate-800 font-bold text-xs sm:text-sm leading-relaxed">\${lunchItems || (isEn ? 'Delicious Daily Lunch' : '當日特製美味午餐')}</div>
              </div>
            </div>
            <!-- 午點 -->
            <div class="flex items-start gap-2.5 p-2 rounded-xl bg-teal-50/60 border border-teal-100">
              <span class="text-base">🍰</span>
              <div class="flex-1">
                <span class="font-bold text-teal-900 text-xs">\${isEn ? 'Afternoon Snack (14:30): ' : '午後點心（14:30）：'}</span>
                <span class="text-slate-700 font-medium">\${esc(tx(dayMenu.afternoonSnack)) || (isEn ? 'Energizing Snack' : '自製活力點心')}</span>
              </div>
            </div>
          </div>
          \${dayMenu.note ? \`<div class="text-xs font-bold text-amber-700 bg-amber-50 p-2 rounded-xl border border-amber-200 flex items-center gap-1">📌 \${isEn ? 'Note: ' : '備註：'}\${esc(tx(dayMenu.note))}</div>\` : ''}
        \`;
      }
    }

    // ==================== 查看本週檢視 (WEEK VIEW) ====================
    function renderWeekView() {
      const container = document.getElementById('weekDaysList');
      container.innerHTML = '';

      // 以選定日期為基準，找出該週的週日 (週日為第一天)
      const baseDate = new Date(state.selectedDateStr);
      const dayOfWeek = baseDate.getDay(); // 0 is Sunday
      const sundayDate = new Date(baseDate);
      sundayDate.setDate(baseDate.getDate() - dayOfWeek);

      const isEn = (state.lang === 'en');
      const daysArr = isEn ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];

      let listed = 0;
      for (let i = 0; i < 7; i++) {
        const d = new Date(sundayDate);
        d.setDate(sundayDate.getDate() + i);
        const dStr = d.toISOString().split('T')[0];
        const dayEvents = getEventsForDate(dStr);
        const dayMenu = getMenuForDate(dStr);

        const isToday = (dStr === state.selectedDateStr);
        // 只列「有供餐」的日子；沒供餐但有活動的日子（連假、幸福廚房…）精簡成一行；兩者都沒有就不列
        if (!dayMenu && dayEvents.length === 0) continue;
        listed++;
        if (!dayMenu) {
          container.innerHTML += \`
          <div class="px-3.5 py-2 rounded-2xl border \${isToday ? 'bg-peach-50/80 border-peach-300' : 'bg-slate-50 border-slate-100'} flex items-center gap-2 flex-wrap cursor-pointer hover:bg-peach-50 transition-colors" tabindex="0" role="button" onclick="onDateClicked('\${dStr}')">
            <span class="font-bold text-xs text-slate-700 shrink-0">\${dStr} (\${daysArr[i]})</span>
            <span>\${dayEvents.map(e => \`<span class="px-2 py-0.5 rounded text-[0.6875rem] font-bold bg-peach-100 text-peach-700 mr-1">\${esc(tx(e.title))}</span>\`).join('')}</span>
          </div>
        \`;
          continue;
        }

        let eventsSummary = dayEvents.map(e => \`<span class="px-2 py-0.5 rounded text-[0.6875rem] font-bold bg-peach-100 text-peach-700 mr-1">\${esc(tx(e.title))}</span>\`).join('') || ('<span class="text-slate-500 text-xs">' + (isEn ? 'Regular Routine' : '常態作息') + '</span>');
        let lunchSummary = isEn ? \`Staple:\${esc(tx(dayMenu.lunchStaple))} / Main:\${esc(tx(dayMenu.lunchMain))} / Snack:\${esc(tx(dayMenu.afternoonSnack))}\` : \`主食:\${esc(tx(dayMenu.lunchStaple))} / 主菜:\${esc(tx(dayMenu.lunchMain))} / 午點:\${esc(tx(dayMenu.afternoonSnack))}\`;

        container.innerHTML += \`
          <div class="p-3.5 rounded-2xl border \${isToday ? 'bg-peach-50/80 border-peach-300' : 'bg-slate-50 border-slate-100'} flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 cursor-pointer hover:bg-peach-50 transition-colors" tabindex="0" role="button" onclick="onDateClicked('\${dStr}')">
            <div class="flex items-center gap-2">
              <span class="w-10 h-10 rounded-xl bg-white border border-slate-200 flex flex-col items-center justify-center font-bold text-xs shrink-0">
                <span class="text-[0.625rem] text-slate-400">\${daysArr[i]}</span>
                <span class="text-slate-800 font-black">\${d.getDate()}</span>
              </span>
              <div>
                <div class="font-bold text-xs text-slate-700">\${dStr} (\${daysArr[i]})</div>
                <div class="mt-0.5">\${eventsSummary}</div>
              </div>
            </div>
            <div class="text-xs text-slate-500 font-medium bg-white/80 px-3 py-1.5 rounded-xl border border-slate-100 w-full sm:w-auto">
              🍱 \${lunchSummary}
            </div>
          </div>
        \`;
      }
      if (!listed) container.innerHTML = '<div class="py-6 text-center text-xs text-slate-500">' + esc(t('cal.weekNoData')) + '</div>';
    }

    // ==================== 查看本月總覽 (MONTH VIEW) ====================
    function renderMonthView() {
      const year = state.viewYear;
      const month = state.viewMonth;
      const isEn = (state.lang === 'en');
      const monthNames = [
        '', 'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      document.getElementById('monthViewTitle').textContent = isEn
        ? \`\${monthNames[month]} \${year} Schedule Overview\`
        : \`\${year} 年 \${month} 月份 全月行程總覽\`;
      const timeline = document.getElementById('monthEventsTimeline');
      timeline.innerHTML = '';

      // 篩選出該月份的所有活動
      const monthPrefix = \`\${year}-\${('0' + month).slice(-2)}\`;
      const monthEvents = state.events.filter(e => {
        const start = normalizeDate(e.date);
        return start.startsWith(monthPrefix);
      });

      if (monthEvents.length === 0) {
        timeline.innerHTML = '<div class="py-6 text-center text-xs text-slate-500">' + (isEn ? 'No special major events scheduled for this month.' : '本月份暫無特殊大行事曆活動安排。') + '</div>';
        return;
      }

      // 依日期排序
      monthEvents.sort((a, b) => normalizeDate(a.date).localeCompare(normalizeDate(b.date)));

      monthEvents.forEach(ev => {
        const isNobelA = (ev.target || '').includes('諾貝爾A班') || (ev.target || '').includes('諾貝爾 A') || (ev.target || '').includes('諾A');
        timeline.innerHTML += \`
          <div class="p-3 rounded-2xl bg-slate-50 hover:bg-peach-50 border border-slate-100 transition-colors flex items-center justify-between gap-3 cursor-pointer" tabindex="0" role="button" onclick="onDateClicked('\${jsq(normalizeDate(ev.date))}')">
            <div class="flex items-center gap-3">
              <div class="w-14 text-center shrink-0">
                <div class="text-xs font-mono font-bold text-peach-600">\${esc(normalizeDate(ev.date).slice(5))}</div>
                \${ev.endDate ? \`<div class="text-[0.6875rem] text-slate-500">\${isEn ? 'To ' : '至'}\${esc(normalizeDate(ev.endDate).slice(5))}</div>\` : ''}
              </div>
              <div>
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-xs font-bold \${isNobelA ? 'text-peach-600' : 'text-slate-800'}">\${esc(tx(ev.title))}</span>
                  \${eventMinorBadgeHtml(ev)}
                  <div class="inline-flex items-center gap-1 flex-wrap">
                    \${renderTargetBadges(ev.target, 'sm')}
                  </div>
                </div>
                <div class="text-xs text-slate-500 mt-0.5">\${esc(tx(ev.description || ev.timeLocation)) || (isEn ? 'Wonderful Learning Experience' : '精彩生活體驗')}</div>
              </div>
            </div>
            <span class="text-xs font-bold text-slate-500">\${isEn ? 'View ➔' : '點此查看 ➔'}</span>
          </div>
        \`;
      });
    }

    // ==================== 活動相簿頁面 (ALBUMS) 與分類管理 ====================

    function renderAlbumCategoriesUI() {
      const cats = state.albumCategories || ['班級主題', '全園活動', '親職活動', '節慶活動', '幸福廚房', '健康檢查', '戶外踏訪', '日常生活'];

      // 1. 前台相簿多條件篩選類別下拉選單
      const filterCat = document.getElementById('albumFilter-category');
      if (filterCat) {
        const curVal = filterCat.value;
        filterCat.innerHTML = '<option value="">' + (state.lang === 'en' ? 'All Categories' : '全部類別') + '</option>';
        cats.forEach(c => {
          const opt = document.createElement('option');
          opt.value = c;
          opt.textContent = tn(c);
          if (curVal === c) opt.selected = true;
          filterCat.appendChild(opt);
        });
      }

      // 1. 渲染前台相簿活動類別氣泡按鈕標籤（支援複選，預設全部）
      renderAlbumCategoryPills();

      // 2. 後台建立相簿類別下拉選單
      const uploadCat = document.getElementById('albumUpload-category');
      if (uploadCat) {
        const curVal = uploadCat.value;
        uploadCat.innerHTML = '';
        cats.forEach(c => {
          const opt = document.createElement('option');
          opt.value = c;
          opt.textContent = c;
          if (curVal === c) opt.selected = true;
          uploadCat.appendChild(opt);
        });
      }

      // 3. 後台編輯相簿類別下拉選單
      const editCat = document.getElementById('editAlbum-category');
      if (editCat) {
        const curVal = editCat.value;
        editCat.innerHTML = '';
        cats.forEach(c => {
          const opt = document.createElement('option');
          opt.value = c;
          opt.textContent = c;
          if (curVal === c) opt.selected = true;
          editCat.appendChild(opt);
        });
      }
    }

    function renderAlbumCategoryPills() {
      const container = document.getElementById('albumCategoryPills');
      if (!container) return;
      container.innerHTML = '';

      const cats = state.albumCategories || ['班級主題', '全園活動', '親職活動', '節慶活動', '幸福廚房', '健康檢查', '戶外踏訪', '日常生活'];
      if (!state.selectedAlbumCategories) state.selectedAlbumCategories = new Set();
      const isAll = state.selectedAlbumCategories.size === 0;

      // 全部 氣泡按鈕
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.onclick = function() { toggleAlbumCategoryFilter(''); };
      const allText = (state.lang === 'en' ? 'All' : '全部');
      if (isAll) {
        allBtn.className = 'px-3.5 py-1.5 rounded-full text-xs font-black shadow-xs bg-teal-600 text-white ring-2 ring-teal-500/40 cursor-pointer tap-bounce transition-all inline-flex items-center justify-center';
        allBtn.textContent = allText;
      } else {
        allBtn.className = 'px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200/80 cursor-pointer tap-bounce transition-all inline-flex items-center justify-center';
        allBtn.textContent = allText;
      }
      container.appendChild(allBtn);

      // 各活動類別氣泡按鈕（支援複選）
      cats.forEach(c => {
        const isSelected = !isAll && state.selectedAlbumCategories.has(c);
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.onclick = function() { toggleAlbumCategoryFilter(c); };
        if (isSelected) {
          pill.className = 'px-3.5 py-1.5 rounded-full text-xs font-black shadow-xs bg-teal-600 text-white ring-2 ring-teal-500/40 cursor-pointer tap-bounce transition-all inline-flex items-center justify-center scale-102';
          pill.textContent = tn(c);
        } else {
          pill.className = 'px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 cursor-pointer tap-bounce transition-all inline-flex items-center justify-center';
          pill.textContent = tn(c);
        }
        container.appendChild(pill);
      });
    }

    function toggleAlbumCategoryFilter(cat) {
      if (!state.selectedAlbumCategories) state.selectedAlbumCategories = new Set();
      if (!cat) {
        // 點選全部：清空所有選取的分類
        state.selectedAlbumCategories.clear();
      } else {
        if (state.selectedAlbumCategories.has(cat)) {
          state.selectedAlbumCategories.delete(cat);
        } else {
          state.selectedAlbumCategories.add(cat);
        }
      }
      renderAlbumCategoryPills();
      applyAlbumFilters();
    }

    function clearAlbumFilterKeyword() {
      const kw = document.getElementById('albumFilter-keyword');
      if (kw) kw.value = '';
      const clearBtn = document.getElementById('albumFilter-clearKeyword');
      if (clearBtn) clearBtn.classList.add('hidden');
      applyAlbumFilters();
    }

    function updateAlbumFilterYearOptions(albums) {
      // 保持向下相容之空函式（年度篩選已移除）
    }

    function formatAlbumYearMonth(alb) {
      return '';
    }

    function getAlbumCategoryBadgeClass(category) {
      const cat = String(category || '').trim();
      switch (cat) {
        case '班級主題':
          return 'bg-amber-100 text-amber-900 border border-amber-300/80';
        case '全園活動':
          return 'bg-emerald-100 text-emerald-900 border border-emerald-300/80';
        case '幸福廚房':
          return 'bg-orange-100 text-orange-900 border border-orange-300/80';
        case '健康檢查':
          return 'bg-sky-100 text-sky-900 border border-sky-300/80';
        case '親職活動':
          return 'bg-purple-100 text-purple-900 border border-purple-300/80';
        case '節慶活動':
          return 'bg-rose-100 text-rose-900 border border-rose-300/80';
        case '戶外踏訪':
          return 'bg-teal-100 text-teal-900 border border-teal-300/80';
        case '日常生活':
          return 'bg-indigo-100 text-indigo-900 border border-indigo-300/80';
        default:
          return 'bg-slate-100 text-slate-800 border border-slate-300/80';
      }
    }

    // 管理員登入時，「重新整理」先清掉相簿照片清單的快取：老師直接把照片或影片放進 Drive 資料夾後，立即在相簿裡看到
    // （後端為了速度會快取各相簿清單 1 小時；經網站上傳或刪除時會自動清，直接放進 Drive 則不會）。失敗不影響重新整理。
    function refreshAlbums() {
      if (state.adminPassword && !refreshAlbums._clearing) {
        refreshAlbums._clearing = true;
        const go = function() { refreshAlbums._clearing = false; refreshAlbumsNow(recountAlbumsInBackground); };
        callBackend('clearAlbumListCache', { password: state.adminPassword }, go, go);
        return;
      }
      refreshAlbumsNow();
    }

    // 管理員按「重新整理」之後，在背景逐本重新計算相簿的照片數與影片數（封面的數字存在試算表，直接放進 Drive 的檔案不會自動更新）。
    // 畫面照常使用、不必等；每本單獨呼叫（一次全部會逾時）；完成後再讀一次相簿清單讓封面數字更新。登入逾時就停止。
    const albumRecount = { running: false };

    function setAlbumRecountStatus(text) {
      const el = document.getElementById('albumRecountStatus');
      if (!el) return;
      el.textContent = text || '';
      el.classList.toggle('hidden', !text);
    }

    function recountAlbumsInBackground(albums) {
      if (!state.adminPassword || albumRecount.running) return;
      const ids = (Array.isArray(albums) ? albums : []).map(function(a) { return a && a.id; }).filter(function(id) { return typeof id === 'string' && /^[A-Za-z0-9_-]{10,100}$/.test(id); });
      if (!ids.length) return;
      albumRecount.running = true;
      let i = 0, failed = 0, changed = 0, aborted = false;
      const finish = function() {
        albumRecount.running = false;
        setAlbumRecountStatus('');
        if (aborted) return;
        showToast(t('ui.albumRecountDone', { n: ids.length - failed, c: changed }) + (failed ? t('ui.albumRecountFail', { f: failed }) : ''), failed ? '⚠️' : '✅');
        refreshAlbumsNow();
      };
      const step = function() {
        if (i >= ids.length) { finish(); return; }
        setAlbumRecountStatus(t('ui.albumRecounting', { i: i + 1, n: ids.length }));
        callBackend('recountAlbum', { albumId: ids[i], password: state.adminPassword }, function(res) {
          if (res && res.authExpired) { aborted = true; finish(); return; }
          if (!res || !res.success) failed++; else if (res.changed) changed++;
          i++; step();
        }, function() { failed++; i++; step(); });
      };
      step();
    }

    function refreshAlbumsNow(onLoaded) {
      const loading = document.getElementById('albumsLoading');
      const grid = document.getElementById('albumsGrid');
      if (loading) loading.classList.remove('hidden');
      if (grid) grid.innerHTML = '';
      const wait = startWaitHint(loading);

      callBackend('getAlbums', {}, res => {
        wait.stop();
        if (loading) loading.classList.add('hidden');
        if (res && res.success && res.albums && res.albums.length > 0) {
          state.cachedAlbums = res.albums;
          applyAlbumFilters();
          renderAdminAlbumsTable();
          if (typeof onLoaded === 'function') onLoaded(res.albums);
        } else {
          renderFallbackAlbums();
        }
      }, err => {
        wait.stop();
        if (loading) loading.classList.add('hidden');
        renderFallbackAlbums();
      }, { onAttempt: wait.attempt });
    }

    function renderFallbackAlbums() {
      const loading = document.getElementById('albumsLoading');
      if (loading) loading.classList.add('hidden');
      state.cachedAlbums = [];  // 內建示範相簿已移除
      applyAlbumFilters();
      renderAdminAlbumsTable();
    }

    function applyAlbumFilters() {
      const kwInput = document.getElementById('albumFilter-keyword');
      const kw = (kwInput?.value || '').trim().toLowerCase();
      const clearBtn = document.getElementById('albumFilter-clearKeyword');
      if (clearBtn) {
        if (kw) clearBtn.classList.remove('hidden');
        else clearBtn.classList.add('hidden');
      }

      if (!state.selectedAlbumCategories) state.selectedAlbumCategories = new Set();
      const selectedCats = state.selectedAlbumCategories;
      const allAlbums = state.cachedAlbums || [];

      const filtered = allAlbums.filter(alb => {
        // 1. 關鍵字比對 (主題、類別、資料夾名稱)
        if (kw) {
          const matchTitle = (String(alb.title || '') + ' ' + String(tx(alb.title || '') || '')).toLowerCase().includes(kw);
          const matchCat = (alb.category || '').toLowerCase().includes(kw) || nameEn(alb.category).toLowerCase().includes(kw);
          const matchFolder = (alb.folderName || '').toLowerCase().includes(kw);
          if (!matchTitle && !matchCat && !matchFolder) return false;
        }
        // 2. 活動類別複選比對 (若有選取特定類別，需符合其中之一)
        if (selectedCats.size > 0) {
          const albCat = String(alb.category || '').trim();
          if (!selectedCats.has(albCat)) return false;
        }
        return true;
      });

      // 更新計數
      const countText = document.getElementById('albumFilterCountText');
      const isFiltering = !!(kw || selectedCats.size > 0);

      if (countText) {
        if (isFiltering) {
          countText.textContent = state.lang === 'en' ? (filtered.length + ' Albums Filtered') : ('已篩選 ' + filtered.length + ' 本相簿');
        } else {
          countText.textContent = state.lang === 'en' ? ('Total ' + allAlbums.length + ' Albums') : ('共 ' + allAlbums.length + ' 本相簿');
        }
      }

      renderAlbumsList(filtered);
    }

    function resetAlbumFilters() {
      const kwInput = document.getElementById('albumFilter-keyword');
      if (kwInput) kwInput.value = '';
      const clearBtn = document.getElementById('albumFilter-clearKeyword');
      if (clearBtn) clearBtn.classList.add('hidden');
      if (state.selectedAlbumCategories) state.selectedAlbumCategories.clear();
      renderAlbumCategoryPills();
      applyAlbumFilters();
    }

    // ---------- 「NEW」標籤：相簿／文件／主題活動在最近 7 天內新增或更新（依各資料表的 updatedAt）----------
    // 注意：updatedAt 是「最後修改時間」，不是建立時間；修改舊資料也會重新標示 NEW（使用者已決定接受）。
    const NEW_BADGE_DAYS = 7;

    function taipeiYmd(d) {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
    }

    // 轉成台北時區的 YYYY-MM-DD；無法解析回傳 null
    function parseUpdatedYmd(v) {
      if (v === null || v === undefined) return null;
      const str = String(v).trim();
      if (!str) return null;
      const m = str.match(/^(\\d{4})[-\\/](\\d{1,2})[-\\/](\\d{1,2})$/);
      if (m) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
      const d = new Date(str);
      if (isNaN(d.getTime())) return null;
      return taipeiYmd(d);
    }

    // 今天（含）起往前 NEW_BADGE_DAYS 個日曆日內為「新」；未來日期或無法解析一律不算（避免資料錯誤時全部亂標）
    function isNewItem(updatedAt, now) {
      const ymd = parseUpdatedYmd(updatedAt);
      if (!ymd) return false;
      const today = taipeiYmd(now || new Date());
      const a = ymd.split('-'), b = today.split('-');
      const age = Math.round((Date.UTC(+b[0], +b[1] - 1, +b[2]) - Date.UTC(+a[0], +a[1] - 1, +a[2])) / 86400000);
      return age >= 0 && age < NEW_BADGE_DAYS;
    }

    function newBadgeHtml(updatedAt) {
      if (!isNewItem(updatedAt)) return '';
      return '<span class="new-badge shrink-0 text-[0.625rem] font-extrabold tracking-wide text-white bg-rose-500 px-1.5 py-0.5 rounded-full leading-none shadow-xs" title="' + esc(t('ui.newBadgeTitle')) + '">' + esc(t('ui.newBadge')) + '</span>';
    }

    function renderAlbumsList(albums) {
      const loading = document.getElementById('albumsLoading');
      if (loading) loading.classList.add('hidden');
      const grid = document.getElementById('albumsGrid');
      if (!grid) return;
      grid.innerHTML = '';

      if (!albums || albums.length === 0) {
        grid.innerHTML = peachEmptyHtml(state.lang === 'en' ? 'No matching albums' : '沒有符合條件的活動相簿', state.lang === 'en' ? 'Try other keywords or tags, or tap Reset.' : '換個關鍵字或類別試試，或點「重設」喔！', 'col-span-full');
        return;
      }

      albums.forEach(alb => {
        const coverPick = pickDailyCoverUrl(alb);
        const cover = coverPick.url;
        const badgeClass = getAlbumCategoryBadgeClass(alb.category);
        const safeTitle = jsq(alb.title || t('ui.albumDefaultTitle'));

        grid.innerHTML += \`
          <div class="bg-white rounded-3xl p-3 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group cursor-pointer tap-bounce" tabindex="0" role="button" aria-label="\${esc((state.lang === 'en' ? 'Open album: ' : '開啟相簿：') + tx(alb.title))}" onclick="openAlbumPhotos('\${jsq(alb.id)}', '\${safeTitle}')">
            <div class="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 relative">
              <img src="\${escUrl(cover)}" data-fb="\${escUrl(coverPick.fallback)}" onerror="if(this.dataset.fb &amp;&amp; this.src !== this.dataset.fb){this.src = this.dataset.fb;}" alt="\${esc(tx(alb.title))}" class="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300">
              
              <!-- 右上角：照片數量 -->
              <div class="absolute top-2 right-2 bg-black/60 text-white text-[0.6875rem] font-bold px-2 py-0.5 rounded-full backdrop-blur-xs flex items-center gap-1 shadow-xs">
                <span>📷</span> \${esc(t('ui.albumPhotoCount', { n: (alb.photoCount || 0) }))}\${(Number(alb.videoCount) || 0) > 0 ? '<span class="opacity-70">・</span><span>🎬</span> ' + esc(t('ui.albumVideoCount', { n: Number(alb.videoCount) })) : ''}
              </div>

              <!-- 左上角：活動類別徽章 -->
              <div class="absolute top-2 left-2 \${badgeClass} text-[0.6875rem] font-extrabold px-2.5 py-0.5 rounded-full shadow-xs backdrop-blur-xs">
                \${esc(tn(alb.category) || t('ui.albumDefaultCategory'))}
              </div>
            </div>

            <div class="pt-2.5 pb-0.5 px-1">
              <div class="flex items-center gap-1.5 min-w-0">
                <h3 class="font-black text-slate-800 text-sm line-clamp-2 break-words" title="\${esc(tx(alb.title))}">\${esc(tx(alb.title))}</h3>
                \${newBadgeHtml(alb.updatedAt)}
              </div>
            </div>
          </div>
        \`;
      });
    }

    let currentAlbumPhotosList = [];
    let currentAlbumPhotoIndex = 0;
    let photoAutoPlayTimer = null;
    let isPhotoAutoPlaying = false;
    const PHOTO_AUTO_PLAY_DELAY = 3000;

    function openAlbumPhotos(albumId, albumTitle) {
      document.getElementById('modalAlbumTitle').textContent = tx(albumTitle) || t('ui.albumModalDefault');
      const countBadge = document.getElementById('modalAlbumCount');
      if (countBadge) countBadge.textContent = '';
      const grid = document.getElementById('albumPhotosGrid');
      grid.innerHTML = '<div class="col-span-full py-16 text-center text-slate-400 font-bold flex flex-col items-center gap-3"><div class="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin"></div><span id="albumLoadingText">' + esc(t('ui.albumLoadingPhotos')) + '</span></div>';
      document.getElementById('albumPhotosModal').classList.remove('hidden');
      hideAlbumThumbProgress();
      const wait = startWaitHint(document.getElementById('albumLoadingText'), { slowNoteKey: 'ui.waitBigAlbum' });

      callBackend('getAlbumPhotos', { albumId: albumId }, res => {
        wait.stop();
        if (res && res.success) {
          renderAlbumPhotosGrid(expandAlbumPhotos(res.photos));   // 空相簿會顯示「此相簿目前無照片檔案」
        } else {
          showAlbumPhotosError();
        }
      }, err => {
        wait.stop();
        showAlbumPhotosError();
      }, { onAttempt: wait.attempt });
    }

    // 後端只回傳 {id, name, size}（縮小回應、才能快取）；網址在前端由 id 組出。
    // 舊版後端若已帶完整網址則原樣保留。id 只允許 Drive 檔案 ID 字元，其餘的相片直接略過。
    function expandAlbumPhotos(list) {
      return (Array.isArray(list) ? list : []).filter(function(p) {
        return p && typeof p.id === 'string' && /^[A-Za-z0-9_-]{10,100}$/.test(p.id);
      }).map(function(p) {
        const id = p.id;
        return Object.assign({}, p, {
          isVideo: p.v === 1,
          embedUrl: 'https://drive.google.com/file/d/' + id + '/preview',
          thumbnailUrl: p.thumbnailUrl || ('https://drive.google.com/thumbnail?id=' + id + '&sz=' + THUMB_WIDTH),
          viewUrl: p.viewUrl || ('https://drive.google.com/thumbnail?id=' + id + '&sz=w2048'),
          driveViewUrl: p.driveViewUrl || ('https://drive.google.com/file/d/' + id + '/view'),
          downloadUrl: p.downloadUrl || ('https://drive.google.com/uc?export=download&id=' + id)
        });
      });
    }

    // 相片載入失敗：顯示明確訊息，絕不顯示假照片
    function showAlbumPhotosError() {
      currentAlbumPhotosList = [];
      const countBadge = document.getElementById('modalAlbumCount');
      if (countBadge) countBadge.textContent = '';
      const grid = document.getElementById('albumPhotosGrid');
      if (grid) grid.innerHTML = '<div class="col-span-full py-16 text-center text-slate-400 font-bold">' + esc(t('ui.albumLoadFailed')) + '</div>';
    }

    // 相簿／主題的格狀縮圖寬度。實測 8 張代表性相片平均每張：w800=181KB、w600=116KB、w480≈80KB、w400=60KB；
    // 手機每格約 160 CSS 像素、iPhone 為 3 倍螢幕，約需 480 像素才清楚。大圖檢視（w2048）不受影響。
    const THUMB_WIDTH = 'w480';

    function getPhotoDisplayUrl(p, highRes = true) {
      if (!p) return '';
      // 0. If p is a string URL
      if (typeof p === 'string') {
        const raw = p.trim();
        if (!raw) return '';
        const matchId = raw.match(new RegExp('/d/([a-zA-Z0-9_-]+)')) || raw.match(new RegExp('[?&]id=([a-zA-Z0-9_-]+)'));
        if (matchId && matchId[1]) {
          return \`https://drive.google.com/thumbnail?id=\${matchId[1]}&sz=\${highRes ? 'w2048' : THUMB_WIDTH}\`;
        }
        return raw;
      }
      // 1. If photo object has direct file id
      if (p.id) {
        return \`https://drive.google.com/thumbnail?id=\${p.id}&sz=\${highRes ? 'w2048' : THUMB_WIDTH}\`;
      }
      // 2. If viewUrl or thumbnailUrl contains /d/{id} or id={id}
      const rawUrl = p.viewUrl || p.thumbnailUrl || '';
      const matchId = rawUrl.match(new RegExp('/d/([a-zA-Z0-9_-]+)')) || rawUrl.match(new RegExp('[?&]id=([a-zA-Z0-9_-]+)'));
      if (matchId && matchId[1]) {
        return \`https://drive.google.com/thumbnail?id=\${matchId[1]}&sz=\${highRes ? 'w2048' : THUMB_WIDTH}\`;
      }
      // 3. Fallback: if viewUrl is a direct image URL (not a Drive view webpage)
      if (p.viewUrl && !p.viewUrl.includes('/file/d/')) {
        return p.viewUrl;
      }
      return p.thumbnailUrl || p.viewUrl || '';
    }

    function renderAlbumPhotosGrid(photos) {
      currentAlbumPhotosList = photos || [];
      const grid = document.getElementById('albumPhotosGrid');
      grid.innerHTML = '';
      if (!photos || photos.length === 0) {
        grid.innerHTML = '<div class="col-span-full py-16 text-center text-slate-400 font-bold">' + esc(t('ui.albumNoPhotos')) + '</div>';
        return;
      }

      const countBadge = document.getElementById('modalAlbumCount');
      if (countBadge) {
        const vids = photos.filter(function(p) { return p.isVideo; }).length;
        countBadge.textContent = vids > 0 ? t('ui.albumPhotosTotalMixed', { n: photos.length - vids, m: vids }) : t('ui.albumPhotosTotal', { n: photos.length });
      }

      const ALBUM_FIRST_BATCH = 18; // 第一批縮圖（約第一個畫面）立即載入並顯示真實進度，其餘隨捲動才載入
      const cells = [];
      photos.forEach((p, idx) => {
        const thumbUrl = getPhotoDisplayUrl(p, false);
        cells.push(\`
          <div class="aspect-square rounded-2xl overflow-hidden bg-slate-100 group relative cursor-pointer tap-bounce border border-slate-200/80 shadow-xs" style="aspect-ratio: 1 / 1;" onclick="openPhotoViewerByIndex(\${idx})">
            \${p.isVideo ? '<div class="absolute inset-0 flex items-center justify-center text-3xl text-slate-400 select-none">🎬</div>' : ''}
            <img src="\${escUrl(thumbUrl)}" alt="\${esc(p.name || t('ui.photoAlt'))}" loading="\${idx < ALBUM_FIRST_BATCH ? 'eager' : 'lazy'}" class="relative w-full h-full object-cover transition-transform group-hover:scale-105 duration-200"\${p.isVideo ? ' onerror="this.style.visibility=\\'hidden\\'"' : ''}>
            \${p.isVideo ? '<div class="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-full bg-black/60 text-white text-[0.625rem] flex items-center justify-center pointer-events-none shadow">▶</div>' : ''}
          </div>
        \`);
      });
      grid.innerHTML = cells.join('');
      trackAlbumThumbProgress(Array.prototype.slice.call(grid.querySelectorAll('img')).slice(0, ALBUM_FIRST_BATCH));
    }

    let albumThumbTimer = null;
    function hideAlbumThumbProgress() {
      clearTimeout(albumThumbTimer);
      const box = document.getElementById('albumThumbProgress');
      if (box) box.classList.add('hidden');
    }

    // 追蹤一批縮圖的真實載入進度（load／error 都算「處理完」，避免壞圖讓進度永遠卡住）；25 秒後無論如何收起
    function trackAlbumThumbProgress(imgs) {
      hideAlbumThumbProgress();
      const total = imgs.length;
      const box = document.getElementById('albumThumbProgress');
      const txt = document.getElementById('albumThumbProgressText');
      const bar = document.getElementById('albumThumbProgressBar');
      if (!box || !txt || !bar || total === 0) return;
      let done = 0;
      function paint() {
        txt.textContent = t('ui.thumbProgress', { i: done, n: total });
        bar.style.width = Math.round(done * 100 / total) + '%';
        box.classList.remove('hidden');
      }
      function finishOne() {
        done++;
        paint();
        if (done >= total) { clearTimeout(albumThumbTimer); albumThumbTimer = setTimeout(function() { box.classList.add('hidden'); }, 600); }
      }
      paint();
      imgs.forEach(function(img) {
        if (img.complete && img.naturalWidth > 0) { finishOne(); return; }
        img.addEventListener('load', finishOne, { once: true });
        img.addEventListener('error', finishOne, { once: true });
      });
      albumThumbTimer = setTimeout(function() { box.classList.add('hidden'); }, 25000);
    }

    function closeAlbumModal() {
      hideAlbumThumbProgress();
      stopPhotoAutoPlay();
      document.getElementById('albumPhotosModal').classList.add('hidden');
    }

    function openPhotoViewerByIndex(index) {
      if (!currentAlbumPhotosList || currentAlbumPhotosList.length === 0) return;
      if (index < 0) index = currentAlbumPhotosList.length - 1;
      if (index >= currentAlbumPhotosList.length) index = 0;
      currentAlbumPhotoIndex = index;
      const p = currentAlbumPhotosList[currentAlbumPhotoIndex];

      const highResUrl = getPhotoDisplayUrl(p, true);
      const fallbackUrl = getPhotoDisplayUrl(p, false);

      const spinnerEl = document.getElementById('photoViewerSpinner');
      if (spinnerEl) spinnerEl.classList.remove('hidden');

      setPhotoViewerVideoMode(p);

      const imgEl = document.getElementById('photoViewerImg');
      if (imgEl && p.isVideo) {
        imgEl.onload = null; imgEl.onerror = null;
      } else if (imgEl) {
        imgEl.style.opacity = '0';
        imgEl.onload = () => {
          if (spinnerEl) spinnerEl.classList.add('hidden');
          imgEl.style.opacity = '1';
        };
        imgEl.onerror = () => {
          if (imgEl.src !== fallbackUrl && fallbackUrl) {
            imgEl.src = fallbackUrl;
          } else {
            if (spinnerEl) spinnerEl.classList.add('hidden');
            imgEl.style.opacity = '1';
          }
        };
        imgEl.src = highResUrl;
      }

      const titleEl = document.getElementById('photoViewerTitle');
      if (titleEl) titleEl.textContent = p.name || '';

      const counterEl = document.getElementById('photoViewerCounter');
      if (counterEl) counterEl.textContent = \`\${currentAlbumPhotoIndex + 1} / \${currentAlbumPhotosList.length}\`;

      const prevBtn = document.getElementById('photoViewerPrevBtn');
      const nextBtn = document.getElementById('photoViewerNextBtn');
      const hasMultiple = currentAlbumPhotosList.length > 1;
      if (prevBtn) prevBtn.style.visibility = hasMultiple ? 'visible' : 'hidden';
      if (nextBtn) nextBtn.style.visibility = hasMultiple ? 'visible' : 'hidden';

      updateAutoPlayButtonUI();
      document.getElementById('photoViewerModal').classList.remove('hidden');
    }

    // 影片：顯示 Drive 內建播放器、隱藏相片、顯示備用連結、停止幻燈片自動播放（無法得知影片長度）；相片：還原
    function setPhotoViewerVideoMode(p) {
      const isVideo = !!(p && p.isVideo);
      const imgEl = document.getElementById('photoViewerImg'), frame = document.getElementById('photoViewerVideo');
      const link = document.getElementById('photoViewerDriveLink'), auto = document.getElementById('photoAutoPlayBtn');
      const spinnerEl = document.getElementById('photoViewerSpinner');
      if (isVideo) stopPhotoAutoPlay();
      if (imgEl) imgEl.classList.toggle('hidden', isVideo);
      if (auto) auto.classList.toggle('hidden', isVideo);
      if (link) {
        link.classList.toggle('hidden', !isVideo);
        if (isVideo) link.href = p.driveViewUrl || ('https://drive.google.com/file/d/' + p.id + '/view');
      }
      if (frame) {
        frame.classList.toggle('hidden', !isVideo);
        if (isVideo) {
          frame.onload = function() { if (spinnerEl) spinnerEl.classList.add('hidden'); };
          frame.src = p.embedUrl || ('https://drive.google.com/file/d/' + p.id + '/preview');
        } else {
          frame.onload = null;
          frame.src = 'about:blank';
        }
      }
    }

    function togglePhotoAutoPlay() {
      if (isPhotoAutoPlaying) {
        stopPhotoAutoPlay();
      } else {
        startPhotoAutoPlay();
      }
    }

    function startPhotoAutoPlay() {
      if (!currentAlbumPhotosList || currentAlbumPhotosList.length === 0) return;
      if ((currentAlbumPhotosList[currentAlbumPhotoIndex] || {}).isVideo) return; // 正在看影片時不啟動
      isPhotoAutoPlaying = true;
      updateAutoPlayButtonUI();
      scheduleNextAutoPlay();
    }

    function stopPhotoAutoPlay() {
      isPhotoAutoPlaying = false;
      if (photoAutoPlayTimer) {
        clearTimeout(photoAutoPlayTimer);
        photoAutoPlayTimer = null;
      }
      updateAutoPlayButtonUI();
    }

    function scheduleNextAutoPlay() {
      if (photoAutoPlayTimer) {
        clearTimeout(photoAutoPlayTimer);
        photoAutoPlayTimer = null;
      }
      if (!isPhotoAutoPlaying) return;

      photoAutoPlayTimer = setTimeout(() => {
        if (!isPhotoAutoPlaying) return;
        const modal = document.getElementById('photoViewerModal');
        if (!modal || modal.classList.contains('hidden')) {
          stopPhotoAutoPlay();
          return;
        }

        // 下一張（循環）；影片不自動播放，直接跳過；整本都是影片就停止
        const n = currentAlbumPhotosList.length;
        let nextIndex = -1;
        for (let k = 1; k <= n; k++) {
          const cand = (currentAlbumPhotoIndex + k) % n;
          if (!currentAlbumPhotosList[cand].isVideo) { nextIndex = cand; break; }
        }
        if (nextIndex < 0) { stopPhotoAutoPlay(); return; }
        openPhotoViewerByIndex(nextIndex);
        scheduleNextAutoPlay();
      }, PHOTO_AUTO_PLAY_DELAY);
    }

    function updateAutoPlayButtonUI() {
      const btn = document.getElementById('photoAutoPlayBtn');
      const icon = document.getElementById('photoAutoPlayIcon');
      const text = document.getElementById('photoAutoPlayText');
      if (!btn || !icon || !text) return;

      if (isPhotoAutoPlaying) {
        icon.textContent = '⏸';
        text.textContent = t('ui.autoStop');
        btn.className = 'text-white text-xs font-bold px-3.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 flex items-center gap-1.5 backdrop-blur-md tap-bounce transition-all shadow-lg shadow-emerald-500/30';
      } else {
        icon.textContent = '▶';
        text.textContent = t('ui.autoPlay');
        btn.className = 'text-white text-xs font-bold px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 flex items-center gap-1.5 backdrop-blur-md tap-bounce transition-all';
      }
      // 類別整段重設會洗掉「隱藏」：正在看影片時幻燈片鈕要維持隱藏
      btn.classList.toggle('hidden', !!(currentAlbumPhotosList && (currentAlbumPhotosList[currentAlbumPhotoIndex] || {}).isVideo));
    }

    function navigatePhoto(direction) {
      if (!currentAlbumPhotosList || currentAlbumPhotosList.length === 0) return;
      let newIndex = currentAlbumPhotoIndex + direction;
      if (newIndex < 0) {
        newIndex = currentAlbumPhotosList.length - 1;
      } else if (newIndex >= currentAlbumPhotosList.length) {
        newIndex = 0;
      }
      openPhotoViewerByIndex(newIndex);
      if (isPhotoAutoPlaying) {
        scheduleNextAutoPlay(); // 手動切換時重新倒數 3 秒
      }
    }

    // 照片檢視器手機左右滑動：往左滑＝下一張、往右滑＝上一張（按鈕上起手不算）
    bindSwipeNav(function(target) {
      const m = document.getElementById('photoViewerModal');
      if (!m || m.classList.contains('hidden') || !m.contains(target)) return false;
      return !(target.closest && target.closest('button'));
    }, navigatePhoto);

    function openPhotoViewer(url, downloadUrl) {
      const idx = currentAlbumPhotosList.findIndex(p => (p.viewUrl === url || p.thumbnailUrl === url));
      if (idx !== -1) {
        openPhotoViewerByIndex(idx);
      } else {
        const dummy = { viewUrl: url, thumbnailUrl: url };
        setPhotoViewerVideoMode(null);
        const directUrl = getPhotoDisplayUrl(dummy, true);
        const spinnerEl = document.getElementById('photoViewerSpinner');
        if (spinnerEl) spinnerEl.classList.remove('hidden');
        const imgEl = document.getElementById('photoViewerImg');
        if (imgEl) {
          imgEl.style.opacity = '0';
          imgEl.onload = () => {
            if (spinnerEl) spinnerEl.classList.add('hidden');
            imgEl.style.opacity = '1';
          };
          imgEl.onerror = () => {
            if (spinnerEl) spinnerEl.classList.add('hidden');
            imgEl.style.opacity = '1';
          };
          imgEl.src = directUrl;
        }
        const counterEl = document.getElementById('photoViewerCounter');
        if (counterEl) counterEl.textContent = '';
        const titleEl = document.getElementById('photoViewerTitle');
        if (titleEl) titleEl.textContent = '';
        const prevBtn = document.getElementById('photoViewerPrevBtn');
        const nextBtn = document.getElementById('photoViewerNextBtn');
        if (prevBtn) prevBtn.style.visibility = 'hidden';
        if (nextBtn) nextBtn.style.visibility = 'hidden';
        updateAutoPlayButtonUI();
        document.getElementById('photoViewerModal').classList.remove('hidden');
      }
    }

    function closePhotoViewer() {
      stopPhotoAutoPlay();
      setPhotoViewerVideoMode(null);
      document.getElementById('photoViewerModal').classList.add('hidden');
    }

    function handlePhotoViewerBackdropClick(e) {
      if (e.target.id === 'photoViewerModal') {
        closePhotoViewer();
      }
    }

    // 鍵盤左右鍵切換相片 & ESC 鍵關閉
    window.addEventListener('keydown', function(e) {
      const pvModal = document.getElementById('photoViewerModal');
      if (pvModal && !pvModal.classList.contains('hidden')) {
        if (e.key === 'ArrowLeft') {
          navigatePhoto(-1);
        } else if (e.key === 'ArrowRight') {
          navigatePhoto(1);
        } else if (e.key === 'Escape') {
          closePhotoViewer();
        }
      } else {
        const fdModal = document.getElementById('fullDriveLinksModal');
        if (fdModal && !fdModal.classList.contains('hidden') && e.key === 'Escape') {
          closeFullDriveLinksModal();
          return;
        }
        const apModal = document.getElementById('albumPhotosModal');
        if (apModal && !apModal.classList.contains('hidden') && e.key === 'Escape') {
          closeAlbumModal();
          return;
        }
        if (isSpotlightHistoryOpen()) {
          if (e.key === 'Escape') closeSpotlightHistory();
          else if (spotHist.openId !== null && !e.altKey && !e.ctrlKey && !e.metaKey) {
            const tg = e.target && e.target.tagName;
            if (tg !== 'INPUT' && tg !== 'TEXTAREA' && tg !== 'SELECT') {
              if (e.key === 'ArrowLeft') spotHistStep(-1);
              else if (e.key === 'ArrowRight') spotHistStep(1);
            }
          }
        }
      }
    });

    // ==================== 桃子腳幼兒園 完整 Google Drive 照片連結 ====================
    // ※ 之後每月新增時，只需在下方陣列新增當月項目即可（可直接在開頭新增）：
    let fullDriveMonthlyLinks = [
      { label: '2026.10', url: 'https://drive.google.com/drive/folders/10zgzXcBtUGOJXn230xZA9wdRs45LHH1H' },
      { label: '2026.09', url: 'https://drive.google.com/drive/folders/1Wo6-HKTLyaxFCcvJ5A4SGaffLFLipPvE' },
      { label: '2026.08', url: 'https://drive.google.com/drive/folders/1sj6-ZfE6GF4Qj0BnyBlcdgFWf9OlW_nR' }
    ];
    let fullDriveSortOrder = 'desc'; // 'desc': 由新到舊, 'asc': 由舊到新

    function openFullDriveLinksModal() {
      renderFullDriveMonthlyLinks();
      const modal = document.getElementById('fullDriveLinksModal');
      if (modal) modal.classList.remove('hidden');
    }

    function closeFullDriveLinksModal() {
      const modal = document.getElementById('fullDriveLinksModal');
      if (modal) modal.classList.add('hidden');
    }

    function handleFullDriveModalBackdrop(e) {
      if (e.target && e.target.id === 'fullDriveLinksModal') {
        closeFullDriveLinksModal();
      }
    }

    function toggleFullDriveSortOrder() {
      fullDriveSortOrder = fullDriveSortOrder === 'desc' ? 'asc' : 'desc';
      const txtEl = document.getElementById('txtFullDriveSortOrder');
      if (txtEl) txtEl.textContent = fullDriveSortOrder === 'desc' ? '由新到舊' : '由舊到新';
      renderFullDriveMonthlyLinks();
    }

    function renderFullDriveMonthlyLinks() {
      const container = document.getElementById('fullDriveMonthlyLinksList');
      if (!container) return;
      container.innerHTML = '';

      let list = [...fullDriveMonthlyLinks];
      if (fullDriveSortOrder === 'asc') {
        list.sort((a, b) => a.label.localeCompare(b.label));
      } else {
        list.sort((a, b) => b.label.localeCompare(a.label));
      }

      list.forEach((item, index) => {
        const isLatest = fullDriveSortOrder === 'desc' && index === 0;
        const row = document.createElement('a');
        row.href = safeUrl(item.url) || '#';
        row.target = '_blank';
        row.rel = 'noopener noreferrer';
        row.className = 'flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 hover:bg-teal-50/70 transition-colors group cursor-pointer text-decoration-none';

        const leftDiv = document.createElement('div');
        leftDiv.className = 'flex items-center gap-3 min-w-0';
        leftDiv.innerHTML = '<span class="w-8 h-8 rounded-full bg-teal-50 text-teal-600 border border-teal-200/70 flex items-center justify-center text-sm font-bold shrink-0 group-hover:bg-teal-100 group-hover:scale-105 transition-all">📅</span>' +
          '<div class="flex items-center gap-2">' +
            '<span class="font-black text-slate-800 text-sm sm:text-base group-hover:text-teal-700 transition-colors tracking-wide">' + esc(item.label) + '</span>' +
            (isLatest ? '<span class="text-[0.625rem] font-black bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full shrink-0">最新</span>' : '') +
          '</div>';

        const rightDiv = document.createElement('div');
        rightDiv.className = 'flex items-center text-slate-400 group-hover:text-teal-600 transition-colors shrink-0';
        rightDiv.innerHTML = '<span class="text-base sm:text-lg group-hover:scale-110 transition-transform" title="開啟雲端資料夾">📁</span>';

        row.appendChild(leftDiv);
        row.appendChild(rightDiv);
        container.appendChild(row);
      });
    }

    // ==================== 常用文件專區 (DOCS) ====================
    // 表單裡的檔案清單（一份文件可有多個檔案，最多 DOC_FILES_MAX 個）。每一項：
    //   待上傳＝有 file（File 物件）；已在雲端或連結＝有 downloadUrl（driveFileId 有值代表傳到我們的 Drive 資料夾）
    let docModalFiles = [];
    let docModalKeySeq = 0;
    let docModalUploading = false;
    const DOC_FILES_MAX = 10;

    // 可上傳的檔案類型與大小（2026-10-19 起加入壓縮檔 zip／rar／7z）。選檔視窗的 accept 與這份清單要一致（測試會比對）；
    // 後端不限副檔名，限制只在前端（選檔當下就擋，不用等上傳到一半才失敗）。
    const DOC_MAX_FILE_BYTES = 25 * 1024 * 1024;
    const DOC_ALLOWED_EXT = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'csv', 'txt', 'jpg', 'jpeg', 'png', 'zip', 'rar', '7z'];
    const DOC_MIME_BY_EXT = {
      pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      csv: 'text/csv', txt: 'text/plain', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png',
      zip: 'application/zip', rar: 'application/vnd.rar', '7z': 'application/x-7z-compressed'
    };
    // 文件圖示用的副檔名：「選單選的」優先 → 這次上傳的檔名 → 文件名稱結尾的「.xxx」→ 舊資料的副檔名（要是認得的）→ pdf。
    // 副檔名必須含英文字母（「版本 2.0」的「0」、「口訣）v2」的 v2 都不是副檔名；v2 前面沒有點）。
    const DOC_KNOWN_EXT = DOC_ALLOWED_EXT.concat(['tar', 'gz', 'webp', 'gif', 'svg', 'md']);
    function docExtFromName(name) {
      const e = docFileExt(name);
      return /^(?=.*[a-z])[a-z0-9]{1,10}$/.test(e) ? e : '';
    }
    function docResolveExt(chosen, newFileName, fileName, existingExt) {
      if (chosen) return String(chosen).toLowerCase();
      const a = docExtFromName(newFileName); if (a) return a;
      const b = docExtFromName(fileName); if (b) return b;
      let ex = String(existingExt || '').toLowerCase().trim();
      while (ex.charAt(0) === '.') ex = ex.slice(1);
      return DOC_KNOWN_EXT.indexOf(ex) !== -1 ? ex : 'pdf';
    }
    // 下拉選單只有 DOC_ALLOWED_EXT 這幾種；舊資料的副檔名不在清單內就顯示「自動判斷」
    function docTypeOptionFor(ext) {
      let e = String(ext || '').toLowerCase().trim();
      while (e.charAt(0) === '.') e = e.slice(1);
      return DOC_ALLOWED_EXT.indexOf(e) !== -1 ? e : '';
    }
    // 一份文件的檔案清單（公開資料的 files；沒有或舊快取沒這欄就是空陣列＝舊式單檔文件）
    function docFilesOf(doc) {
      return doc && Array.isArray(doc.files) ? doc.files.filter(function(f) { return f && f.downloadUrl; }) : [];
    }
    function docFormatSize(n) {
      n = Number(n) || 0;
      if (n <= 0) return '';
      return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
    }
    function docIsHttpUrl(u) {
      const x = String(u == null ? '' : u).trim().toLowerCase();
      return (x.indexOf('http://') === 0 || x.indexOf('https://') === 0) && x.length > 8 && x.indexOf(' ') === -1;
    }
    function docFileExt(name) {
      const s = String(name || '');
      const i = s.lastIndexOf('.');
      return (i > -1 && i < s.length - 1) ? s.slice(i + 1).toLowerCase() : '';
    }
    // 瀏覽器有時不給 .rar／.7z 的類型（空字串）；沒有類型就用副檔名對照，再沒有才用通用二進位（以前一律當成 PDF，會讓 Drive 把壓縮檔標成 PDF）
    function docUploadMime(file) {
      return (file && file.type) || DOC_MIME_BY_EXT[docFileExt(file && file.name)] || 'application/octet-stream';
    }
    // 回傳空字串表示可以上傳；否則是要告訴使用者的原因
    function docFileProblem(file) {
      if (!file) return '沒有選到檔案';
      if (DOC_ALLOWED_EXT.indexOf(docFileExt(file.name)) === -1) return '不支援這種檔案格式（可傳 PDF、Word、Excel、PowerPoint、文字、圖片、ZIP／RAR／7Z）';
      if (file.size > DOC_MAX_FILE_BYTES) return '檔案太大（' + (file.size / 1048576).toFixed(1) + ' MB），單檔最大 25 MB';
      return '';
    }

    function getDocFileExtension(doc) {
      if (!doc) return 'pdf';
      if (doc.fileExtension) {
        let fe = String(doc.fileExtension).toLowerCase().trim();
        while (fe.startsWith('.')) fe = fe.slice(1);
        if (fe) return fe;
      }
      const fname = String(doc.fileName || '').trim();
      const dotIdx = fname.lastIndexOf('.');
      if (dotIdx > -1 && dotIdx < fname.length - 1) {
        const extCandidate = fname.slice(dotIdx + 1).split(/[?#]/)[0].toLowerCase().trim();
        if (/^[a-zA-Z0-9]{1,10}$/.test(extCandidate)) {
          return extCandidate;
        }
      }
      const durl = String(doc.downloadUrl || '').trim();
      const urlClean = durl.split(/[?#]/)[0];
      const urlDotIdx = urlClean.lastIndexOf('.');
      if (urlDotIdx > -1 && urlDotIdx < urlClean.length - 1) {
        const urlExt = urlClean.slice(urlDotIdx + 1).toLowerCase().trim();
        if (/^[a-zA-Z0-9]{1,10}$/.test(urlExt)) {
          return urlExt;
        }
      }
      return 'pdf';
    }

    function getDocFileIconHtml(doc, small) {
      const ext = getDocFileExtension(doc).toUpperCase();
      let pageColor = '#64748B';
      let foldColor = '#CBD5E1';
      let badgeTextColor = '#475569';
      let bgClass = 'bg-slate-50 border-slate-200';
      let displayExt = ext;

      if (ext === 'PDF') {
        pageColor = '#EF4444';
        foldColor = '#FCA5A5';
        badgeTextColor = '#DC2626';
        bgClass = 'bg-rose-50/90 border-rose-100';
        displayExt = 'PDF';
      } else if (ext === 'DOC' || ext === 'DOCX') {
        pageColor = '#2563EB';
        foldColor = '#93C5FD';
        badgeTextColor = '#1D4ED8';
        bgClass = 'bg-blue-50/90 border-blue-100';
        displayExt = (ext === 'DOC') ? 'DOC' : 'DOCX';
      } else if (ext === 'XLS' || ext === 'XLSX' || ext === 'CSV') {
        pageColor = '#059669';
        foldColor = '#6EE7B7';
        badgeTextColor = '#047857';
        bgClass = 'bg-emerald-50/90 border-emerald-100';
        displayExt = (ext === 'CSV') ? 'CSV' : ((ext === 'XLS') ? 'XLS' : 'XLSX');
      } else if (ext === 'PPT' || ext === 'PPTX') {
        pageColor = '#EA580C';
        foldColor = '#FDBA74';
        badgeTextColor = '#C2410C';
        bgClass = 'bg-orange-50/90 border-orange-100';
        displayExt = (ext === 'PPT') ? 'PPT' : 'PPTX';
      } else if (['JPG', 'JPEG', 'PNG', 'WEBP', 'GIF', 'SVG'].indexOf(ext) !== -1) {
        pageColor = '#7C3AED';
        foldColor = '#C4B5FD';
        badgeTextColor = '#6D28D9';
        bgClass = 'bg-purple-50/90 border-purple-100';
        displayExt = (ext === 'JPG' || ext === 'JPEG') ? 'JPG' : ((ext === 'PNG') ? 'PNG' : 'IMG');
      } else if (['ZIP', 'RAR', '7Z', 'TAR', 'GZ'].indexOf(ext) !== -1) {
        pageColor = '#D97706';
        foldColor = '#FDE68A';
        badgeTextColor = '#B45309';
        bgClass = 'bg-amber-50/90 border-amber-100';
        displayExt = ext;   // 壓縮檔：徽章顯示真正的副檔名（ZIP／RAR／7Z…），不再一律寫 ZIP
      } else if (ext === 'TXT' || ext === 'MD') {
        pageColor = '#475569';
        foldColor = '#94A3B8';
        badgeTextColor = '#334155';
        bgClass = 'bg-slate-100/90 border-slate-200';
        displayExt = 'TXT';
      }

      const fontSize = (displayExt.length >= 4) ? '5.8' : '7';

      return '<div class="' + (small ? 'w-10 h-10 rounded-xl' : 'w-12 h-12 rounded-2xl') + ' ' + bgClass + ' border flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform select-none">' +
        '<svg class="w-7 h-7 drop-shadow-2xs" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M6 3.5C4.89543 3.5 4 4.39543 4 5.5V26.5C4 27.6046 4.89543 28.5 6 28.5H26C27.1046 28.5 28 27.6046 28 26.5V11.5L20 3.5H6Z" fill="' + pageColor + '" />' +
        '<path d="M20 3.5L28 11.5H21C20.4477 11.5 20 11.0523 20 10.5V3.5Z" fill="' + foldColor + '" />' +
        '<rect x="7.5" y="7" width="8" height="1.8" rx="0.9" fill="#FFFFFF" fill-opacity="0.85"/>' +
        '<rect x="7.5" y="10.5" width="10" height="1.8" rx="0.9" fill="#FFFFFF" fill-opacity="0.85"/>' +
        '<rect x="5.5" y="16.5" width="21" height="9.5" rx="2" fill="#FFFFFF" />' +
        '<text x="16" y="23.8" font-size="' + fontSize + '" font-weight="900" font-family="system-ui, sans-serif" text-anchor="middle" fill="' + badgeTextColor + '" letter-spacing="-0.2">' + esc(displayExt) + '</text>' +
        '</svg>' +
        '</div>';
    }

    // 多檔文件的圖示：三頁疊起來，最上面寫「×N」
    function getDocMultiIconHtml(count) {
      const label = '×' + count;
      return '<div class="w-12 h-12 rounded-2xl bg-indigo-50/90 border border-indigo-100 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform select-none" data-doc-multi-icon="1">' +
        '<svg class="w-7 h-7 drop-shadow-2xs" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M9 2.5H21L26 7.5V21.5C26 22.6 25.1 23.5 24 23.5H9C7.9 23.5 7 22.6 7 21.5V4.5C7 3.4 7.9 2.5 9 2.5Z" fill="#CBD5E1"/>' +
        '<path d="M6 5.5H18L23 10.5V24.5C23 25.6 22.1 26.5 21 26.5H6C4.9 26.5 4 25.6 4 24.5V7.5C4 6.4 4.9 5.5 6 5.5Z" fill="#94A3B8"/>' +
        '<path d="M3 8.5H15L20 13.5V27.5C20 28.6 19.1 29.5 18 29.5H3C1.9 29.5 1 28.6 1 27.5V10.5C1 9.4 1.9 8.5 3 8.5Z" fill="#6366F1"/>' +
        '<text x="10.5" y="24.3" font-size="8" font-weight="900" font-family="system-ui, sans-serif" text-anchor="middle" fill="#FFFFFF">' + esc(label) + '</text>' +
        '</svg></div>';
    }

    // 釘選置頂的標示（前台、後台列表共用）
    function pinBadgeHtml(doc) {
      if (!isDocPinned(doc)) return '';
      return '<span class="text-xs px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800 whitespace-nowrap" data-doc-pinned="1">📌 ' + (state.lang === 'en' ? 'Pinned' : '置頂') + '</span>';
    }

    function renderDocsList(filterCat = '全部') {
      const container = document.getElementById('docsListContainer');
      if (!container) return;
      container.innerHTML = '';

      let pwd = state.adminPassword;
      if (!pwd) {
        try {
          pwd = readStoredToken() || '';
          if (pwd) state.adminPassword = pwd;
        } catch (e) {}
      }
      const isAdmin = !!pwd;

      // 常用文件的新增、編輯、複製、刪除都在「後台 → 常用文件管理」；這裡（前台）只有下載。順手重畫後台列表，讓兩邊永遠一致。
      try { renderAdminDocsList(); } catch (e) {}

      const browseAlbumsBtn = document.getElementById('btnBrowseCloudAlbums');
      if (browseAlbumsBtn) {
        if (isAdmin) { browseAlbumsBtn.classList.remove('hidden'); browseAlbumsBtn.removeAttribute('hidden'); }
        else { browseAlbumsBtn.classList.add('hidden'); browseAlbumsBtn.setAttribute('hidden', ''); }
      }

      const filtered = sortDocsForDisplay((filterCat === '全部') 
        ? state.docs 
        : state.docs.filter(d => (d.category || '') === filterCat));

      if (filtered.length === 0) {
        container.innerHTML = '<div class="py-12 text-center text-xs text-slate-500">' + (state.lang === 'en' ? 'No documents found in this category.' : '目前無符合分類之文件。') + '</div>';
        return;
      }

      filtered.forEach(doc => {
        const docFiles = docFilesOf(doc);
        if (docFiles.length >= 2) {
          // 一份文件多個檔案：標題列＋下方直接展開每個檔案（各自的圖示、檔名、下載鈕）
          const mcard = document.createElement('div');
          mcard.className = 'p-4 rounded-3xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md transition-all group';
          mcard.setAttribute('data-doc-multi', '1');
          const en = state.lang === 'en';
          mcard.innerHTML = '<div class="flex items-start gap-3">' +
            getDocMultiIconHtml(docFiles.length) +
            '<div class="min-w-0">' +
            '<div class="flex items-center gap-2 flex-wrap">' +
            '<h3 class="font-black text-slate-800 text-sm sm:text-base">' + (esc(tx(doc.fileName)) || (en ? 'Untitled Document' : '未命名文件')) + '</h3>' +
            '<span class="text-xs px-2.5 py-0.5 rounded-full font-bold bg-indigo-100 text-indigo-800">' + (esc(tn(doc.category)) || (en ? 'General' : '一般')) + '</span>' +
            '<span class="text-xs px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-600">' + (en ? docFiles.length + ' files' : docFiles.length + ' 個檔案') + '</span>' +
            pinBadgeHtml(doc) +
            newBadgeHtml(doc.updatedAt) +
            '</div>' +
            '<p class="text-xs text-slate-500 mt-1 leading-relaxed">' + (esc(tx(doc.description)) || (en ? 'Choose a file to download' : '請選擇要下載的檔案')) + '</p>' +
            '<div class="text-[0.6875rem] text-slate-500 mt-1">' + (en ? 'Updated: ' : '更新日期：') + esc(doc.updatedAt || '2026-09-01') + '</div>' +
            '</div></div>' +
            '<ul class="mt-3 space-y-2 sm:pl-[3.75rem]">' +
            docFiles.map(function(f) {
              const size = docFormatSize(f.size);
              return '<li data-doc-file="1" class="flex items-center gap-2.5 p-2 rounded-2xl bg-slate-50 border border-slate-100">' +
                getDocFileIconHtml({ fileName: f.name, fileExtension: f.ext }, true) +
                '<div class="min-w-0 flex-1"><div class="text-xs font-bold text-slate-800 wrap-any">' + esc(tx(f.name)) + '</div>' +
                (size ? '<div class="text-[0.6875rem] text-slate-500">' + esc(size) + '</div>' : '') + '</div>' +
                '<a href="' + (escUrl(f.downloadUrl) || '#') + '" target="_blank" rel="noopener noreferrer" title="' + esc((en ? 'Download ' : '下載 ') + tx(f.name)) + '" aria-label="' + esc((en ? 'Download ' : '下載 ') + tx(f.name)) + '" class="w-10 h-10 rounded-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 flex items-center justify-center shrink-0 tap-bounce">' +
                stickerSvg('download', 'sticker-sm w-6 h-6') + '</a></li>';
            }).join('') +
            '</ul>';
          container.appendChild(mcard);
          return;
        }
        const url = (docFiles[0] && docFiles[0].downloadUrl) || doc.downloadUrl || 'https://drive.google.com/drive/folders/1Ie8medB2JPYdUA9LOryVnPAdko1t5rjR';
        
        const card = document.createElement('div');
        card.className = 'p-4 rounded-3xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group';
        card.innerHTML = '<div class="flex items-start gap-3">' +
          getDocFileIconHtml(doc) +
          '<div>' +
          '<div class="flex items-center gap-2 flex-wrap">' +
          '<h3 class="font-black text-slate-800 text-sm sm:text-base">' + (esc(tx(doc.fileName)) || (state.lang === 'en' ? 'Untitled Document' : '未命名文件')) + '</h3>' +
          '<span class="text-xs px-2.5 py-0.5 rounded-full font-bold bg-indigo-100 text-indigo-800">' + (esc(tn(doc.category)) || (state.lang === 'en' ? 'General' : '一般')) + '</span>' +
          pinBadgeHtml(doc) +
          newBadgeHtml(doc.updatedAt) +
          '</div>' +
          '<p class="text-xs text-slate-500 mt-1 leading-relaxed">' + (esc(tx(doc.description)) || (state.lang === 'en' ? 'Click to preview or download document' : '點擊即可線上下載或預覽文件')) + '</p>' +
          '<div class="text-[0.6875rem] text-slate-500 mt-1">' + (state.lang === 'en' ? 'Updated: ' : '更新日期：') + esc(doc.updatedAt || '2026-09-01') + '</div>' +
          '</div>' +
          '</div>' +
          '<div class="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0 pt-2 sm:pt-0">' +
          '<a href="' + (escUrl(url) || '#') + '" target="_blank" rel="noopener noreferrer" title="' + esc(state.lang === 'en' ? 'Download' : '下載文件') + '" aria-label="' + esc(state.lang === 'en' ? 'Download' : '下載文件') + '" class="w-10 h-10 rounded-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 flex items-center justify-center shrink-0 tap-bounce">' +
          stickerSvg('download', 'sticker-sm w-6 h-6') +
          '</a>' +
          '</div>';

        container.appendChild(card);
      });
    }

    // ==================== 後台「幼小銜接管理」====================
    const TR_DEFAULT_CATEGORIES = ['生活自理能力', '規律生活', '語文能力', '大小肌肉能力', '視覺動作整合能力', '專注力能力', '人際互動情緒管理', '社會能力'];
    const trItemFormState = { mode: 'new', baseId: '', baseTitle: '', baseline: null };
    const TR_ITEM_FIELDS = [['year', '學年度'], ['category', '能力類別'], ['kind', '誰來做'], ['order', '順序'], ['text', '項目內容']];
    const TR_ITEM_CFG = {
      card: 'trItemFormBox', banner: 'trItemFormModeBanner', text: 'trItemFormModeText', save: 'trItemFormSaveBtn', saveLabel: 'trItemFormSaveLabel', asNew: 'trItemFormSaveAsNewBtn',
      texts: {
        new: function() { return '➕ 新增計畫項目：儲存後會建立一筆新的項目'; },
        edit: function(nm) { return '✏️ 正在編輯既有項目「' + nm + '」：按「更新原項目」會修改這筆原本的內容'; },
        copy: function(nm) { return '📄 以「' + nm + '」為範本新增：原項目不會改變，儲存後多一筆新項目'; }
      },
      saveLabels: { new: '新增這個項目', edit: '更新原項目', copy: '新增這個項目' }
    };
    const trArtFormState = { mode: 'new', baseId: '', baseTitle: '', baseline: null };
    const TR_ART_FIELDS = [['title', '標題'], ['order', '順序'], ['source', '出處'], ['url', '原文連結'], ['summary', '摘要', true], ['points', '文章重點', true], ['bubbles', '孩子心裡的聲音', true], ['quote', '金句']];
    const TR_ART_CFG = {
      card: 'trArtFormBox', banner: 'trArtFormModeBanner', text: 'trArtFormModeText', save: 'trArtFormSaveBtn', saveLabel: 'trArtFormSaveLabel', asNew: 'trArtFormSaveAsNewBtn',
      texts: {
        new: function() { return '➕ 新增文章：儲存後會建立一篇新的文章重點'; },
        edit: function(nm) { return '✏️ 正在編輯既有文章「' + nm + '」：按「更新原文章」會修改這篇原本的內容'; },
        copy: function(nm) { return '📄 以「' + nm + '」為範本新增：原文章不會改變，儲存後多一篇新文章'; }
      },
      saveLabels: { new: '新增這篇文章', edit: '更新原文章', copy: '新增這篇文章' }
    };
    const trVal = function(id) { return (document.getElementById(id) || {}).value || ''; };

    function trItemSnapshot() {
      return { year: trVal('trItemForm-year').trim(), category: trVal('trItemForm-category').trim(), kind: trVal('trItemForm-kind'), order: String(trVal('trItemForm-order')).trim(), text: trVal('trItemForm-text').trim() };
    }
    function trArtSnapshot() {
      const o = {};
      ['title', 'order', 'source', 'url', 'summary', 'points', 'bubbles', 'quote'].forEach(function(k) { o[k] = String(trVal('trArtForm-' + k)).trim(); });
      return o;
    }
    function trFormOpen(wrapId) { const w = document.getElementById(wrapId); return !!w && !w.classList.contains('hidden'); }
    function trConfirmDiscard(wrapId, fields, st, snap) {
      if (!trFormOpen(wrapId)) return true;
      if (formFieldDiff(fields, st.baseline || {}, snap()).length === 0) return true;
      return confirm('目前表單有尚未儲存的內容，確定要放棄嗎？');
    }
    function trShowForm(wrapId) {
      const w = document.getElementById(wrapId);
      if (w) { w.classList.remove('hidden'); adminFocusCard(w); }
    }
    function trSetMode(cfg, st, mode, base, titleField, snap) {
      st.mode = mode;
      st.baseId = base && base.id !== undefined ? String(base.id) : '';
      st.baseTitle = base ? String(base[titleField] || '') : '';
      formModeApply(cfg, mode, st.baseTitle);
      st.baseline = snap();
    }
    function trYearsAll() {
      const ys = trYearsNewestFirst(state.transitionPlan || []);
      const now = rocSchoolYearOf(new Date());
      if (ys.indexOf(now) === -1) ys.push(now);
      return ys.sort(function(a, b) { return semesterSortKey(b) - semesterSortKey(a); });
    }
    function trFillDatalists() {
      const yl = document.getElementById('trYearOptions'), cl = document.getElementById('trCategoryOptions');
      const fill = function(el, vals) { if (!el) return; el.innerHTML = ''; vals.forEach(function(v) { const o = document.createElement('option'); o.value = v; el.appendChild(o); }); };
      fill(yl, trYearsAll());
      fill(cl, adminListUnique(TR_DEFAULT_CATEGORIES.concat((state.transitionPlan || []).map(function(it) { return it && it.category; }))));
    }

    // ----- 計畫項目表單 -----
    function fillTrItemForm(it) {
      trFillDatalists();
      document.getElementById('trItemForm-id').value = it && it.id ? it.id : '';
      document.getElementById('trItemForm-year').value = it ? it.year : (adminLists.trItems.year || trYearsNewestFirst(state.transitionPlan || [])[0] || rocSchoolYearOf(new Date()));
      document.getElementById('trItemForm-category').value = it ? it.category : (adminLists.trItems.cat || '');
      document.getElementById('trItemForm-kind').value = it ? it.kind : (adminLists.trItems.kind || '一起');
      document.getElementById('trItemForm-order').value = it && it.order && it.order <= 999 ? it.order : '';
      document.getElementById('trItemForm-text').value = it ? it.text : '';
    }
    function openTrItemForm(id, forCopy) {
      if (!forCopy && !trConfirmDiscard('trItemFormWrap', TR_ITEM_FIELDS, trItemFormState, trItemSnapshot)) return;
      const it = id ? (state.transitionPlan || []).find(function(x) { return String(x.id) === String(id); }) : null;
      if (id && !it) return;
      fillTrItemForm(it);
      document.getElementById('trItemFormTitle').textContent = it ? ('編輯計畫項目：' + it.text) : '新增計畫項目';
      trShowForm('trItemFormWrap');
      if (!forCopy) trSetMode(TR_ITEM_CFG, trItemFormState, it ? 'edit' : 'new', it, 'text', trItemSnapshot);
    }
    function copyTrItemInAdmin(id) {
      const it = (state.transitionPlan || []).find(function(x) { return String(x.id) === String(id); });
      if (!it) return;
      if (!trConfirmDiscard('trItemFormWrap', TR_ITEM_FIELDS, trItemFormState, trItemSnapshot)) return;
      openTrItemForm(id, true);
      document.getElementById('trItemForm-id').value = '';
      document.getElementById('trItemForm-order').value = '';
      document.getElementById('trItemFormTitle').textContent = '複製計畫項目';
      trSetMode(TR_ITEM_CFG, trItemFormState, 'copy', it, 'text', trItemSnapshot);
    }
    function closeTrItemForm() { if (!trConfirmDiscard('trItemFormWrap', TR_ITEM_FIELDS, trItemFormState, trItemSnapshot)) return; closeTrItemFormNow(); }
    function closeTrItemFormNow() { const w = document.getElementById('trItemFormWrap'); if (w) w.classList.add('hidden'); trItemFormState.baseline = null; }

    function trSaving(btnId, labelId) {
      const btn = document.getElementById(btnId), lab = document.getElementById(labelId);
      const idle = lab ? lab.textContent : '';
      if (btn) btn.disabled = true; if (lab) lab.textContent = '儲存中…';
      return function() { if (btn) btn.disabled = false; if (lab) lab.textContent = idle; };
    }

    function handleSaveTrItem(e, forceNew) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      const snap = trItemSnapshot();
      const id = forceNew ? '' : document.getElementById('trItemForm-id').value;
      if (!snap.year) { showToast('請輸入學年度！', '⚠️'); return; }
      if (!snap.category) { showToast('請輸入能力類別！', '⚠️'); return; }
      if (!snap.text) { showToast('請輸入項目內容！', '⚠️'); return; }
      if (snap.order !== '' && !(Number(snap.order) >= 1 && Number(snap.order) <= 999)) { showToast('順序請填 1～999 的整數，或留白', '⚠️'); return; }
      const isUpdate = !forceNew && trItemFormState.mode === 'edit' && !!id;
      if (isUpdate) {
        const diffs = formFieldDiff(TR_ITEM_FIELDS, trItemFormState.baseline, snap);
        if (diffs.length === 0) { showToast('沒有任何變更，原項目維持不變', 'ℹ️'); return; }
        if (!formDiffConfirm('項目', trItemFormState.baseTitle, diffs, '另存為新項目')) return;
      }
      const restore = trSaving('trItemFormSaveBtn', 'trItemFormSaveLabel');
      const data = { id: id, year: snap.year, category: snap.category, kind: snap.kind, order: snap.order === '' ? '' : Number(snap.order), text: snap.text };
      callBackend('saveTransitionItem', { data: data, password: getAdminPassword() }, function(res) {
        restore();
        if (res && res.success) {
          const row = { id: res.itemId || id, year: snap.year, category: snap.category, kind: snap.kind, order: Number(res.order) || 1000, text: snap.text, updatedAt: (typeof getTodayDateStr === 'function') ? getTodayDateStr() : '' };
          const list = state.transitionPlan || (state.transitionPlan = []);
          const idx = list.findIndex(function(x) { return String(x.id) === String(row.id); });
          if (idx >= 0) list[idx] = row; else list.push(row);
          closeTrItemFormNow();
          renderAdminTransition(); renderTransition();
          showToast((isUpdate ? '已更新原項目「' : '已新增項目「') + snap.text + '」', '✅');
          loadAppData();
        } else {
          showToast('儲存失敗：' + friendlyErr(res && res.error), '❌');
        }
      }, function() { restore(); showToast('網路連線逾時，請稍後再試（內容仍保留在表單）', '⚠️'); });
    }

    function trDeleteInAdmin(action, id, label, listKey) {
      if (!confirm('確定要刪除「' + label + '」嗎？\\n（這會從試算表移除該筆資料）')) return;
      callBackend(action, { id: id, password: getAdminPassword() }, function(res) {
        const gone = res && (res.success || (res.error && String(res.error).indexOf('找不到') !== -1));
        if (gone) {
          state[listKey] = (state[listKey] || []).filter(function(x) { return String(x.id) !== String(id); });
          renderAdminTransition(); renderTransition();
          showToast(res.success ? '已刪除' : '這筆已不存在，已更新清單', res.success ? '🗑️' : 'ℹ️');
          loadAppData(true);
        } else {
          showToast('刪除失敗：' + friendlyErr(res && res.error), '❌');
        }
      }, function() { showToast('刪除失敗：連線逾時', '❌'); });
    }
    function deleteTrItemInAdmin(id, text) { trDeleteInAdmin('deleteTransitionItem', id, text, 'transitionPlan'); }

    function copyTrYear() {
      const from = trVal('trCopyFrom'), to = trVal('trCopyTo').trim();
      if (!from || !to) { showToast('請選擇來源學年度並輸入目標學年度', '⚠️'); return; }
      if (from === to) { showToast('來源與目標學年度不能相同', '⚠️'); return; }
      const n = (state.transitionPlan || []).filter(function(x) { return x.year === from; }).length;
      if (n === 0) { showToast('「' + from + '」沒有任何項目可以複製', '⚠️'); return; }
      if ((state.transitionPlan || []).some(function(x) { return x.year === to; })) { showToast('「' + to + '」已經有項目，為避免重複不會覆蓋', '⚠️'); return; }
      if (!confirm('要把「' + from + '」的 ' + n + ' 個項目複製到「' + to + '」嗎？\\n（複製後可再逐項修改；原學年度不會改變）')) return;
      const btn = document.getElementById('trCopyBtn'); if (btn) btn.disabled = true;
      callBackend('copyTransitionYear', { fromYear: from, toYear: to, password: getAdminPassword() }, function(res) {
        if (btn) btn.disabled = false;
        if (res && res.success) { showToast(res.message || '已複製', '✅'); adminLists.trItems.year = to; loadAppData(true); }
        else showToast('複製失敗：' + friendlyErr(res && res.error), '❌');
      }, function() { if (btn) btn.disabled = false; showToast('複製失敗：連線逾時（請重新整理確認是否已複製）', '⚠️'); });
    }

    // ----- 文章表單 -----
    function fillTrArtForm(a) {
      ['title', 'source', 'url', 'summary', 'points', 'bubbles', 'quote'].forEach(function(k) { document.getElementById('trArtForm-' + k).value = a ? (a[k] || '') : ''; });
      document.getElementById('trArtForm-order').value = a && a.order && a.order <= 999 ? a.order : '';
      document.getElementById('trArtForm-id').value = a && a.id ? a.id : '';
    }
    function openTrArtForm(id, forCopy) {
      if (!forCopy && !trConfirmDiscard('trArtFormWrap', TR_ART_FIELDS, trArtFormState, trArtSnapshot)) return;
      const a = id ? (state.transitionArticles || []).find(function(x) { return String(x.id) === String(id); }) : null;
      if (id && !a) return;
      fillTrArtForm(a);
      document.getElementById('trArtFormTitle').textContent = a ? ('編輯銜接文章：' + a.title) : '新增銜接文章';
      trShowForm('trArtFormWrap');
      if (!forCopy) trSetMode(TR_ART_CFG, trArtFormState, a ? 'edit' : 'new', a, 'title', trArtSnapshot);
    }
    function copyTrArtInAdmin(id) {
      const a = (state.transitionArticles || []).find(function(x) { return String(x.id) === String(id); });
      if (!a) return;
      if (!trConfirmDiscard('trArtFormWrap', TR_ART_FIELDS, trArtFormState, trArtSnapshot)) return;
      openTrArtForm(id, true);
      document.getElementById('trArtForm-id').value = '';
      document.getElementById('trArtForm-order').value = '';
      document.getElementById('trArtFormTitle').textContent = '複製銜接文章';
      trSetMode(TR_ART_CFG, trArtFormState, 'copy', a, 'title', trArtSnapshot);
    }
    function closeTrArtForm() { if (!trConfirmDiscard('trArtFormWrap', TR_ART_FIELDS, trArtFormState, trArtSnapshot)) return; closeTrArtFormNow(); }
    function closeTrArtFormNow() { const w = document.getElementById('trArtFormWrap'); if (w) w.classList.add('hidden'); trArtFormState.baseline = null; }

    function handleSaveTrArt(e, forceNew) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      const snap = trArtSnapshot();
      const id = forceNew ? '' : document.getElementById('trArtForm-id').value;
      if (!snap.title) { showToast('請輸入文章標題！', '⚠️'); return; }
      if (snap.url && !/^https?:\\/\\//i.test(snap.url)) { showToast('原文連結請貼 http:// 或 https:// 開頭的網址', '⚠️'); return; }
      if (snap.order !== '' && !(Number(snap.order) >= 1 && Number(snap.order) <= 999)) { showToast('順序請填 1～999 的整數，或留白', '⚠️'); return; }
      const isUpdate = !forceNew && trArtFormState.mode === 'edit' && !!id;
      if (isUpdate) {
        const diffs = formFieldDiff(TR_ART_FIELDS, trArtFormState.baseline, snap);
        if (diffs.length === 0) { showToast('沒有任何變更，原文章維持不變', 'ℹ️'); return; }
        if (!formDiffConfirm('文章', trArtFormState.baseTitle, diffs, '另存為新文章')) return;
      }
      const restore = trSaving('trArtFormSaveBtn', 'trArtFormSaveLabel');
      const data = Object.assign({}, snap, { id: id, order: snap.order === '' ? '' : Number(snap.order) });
      callBackend('saveTransitionArticle', { data: data, password: getAdminPassword() }, function(res) {
        restore();
        if (res && res.success) {
          const row = Object.assign({}, snap, { id: res.articleId || id, order: Number(res.order) || 1000 });
          const list = state.transitionArticles || (state.transitionArticles = []);
          const idx = list.findIndex(function(x) { return String(x.id) === String(row.id); });
          if (idx >= 0) list[idx] = row; else list.push(row);
          list.sort(function(a, b) { return a.order - b.order; });
          closeTrArtFormNow();
          renderAdminTransition(); renderTransition();
          showToast((isUpdate ? '已更新原文章「' : '已新增文章「') + snap.title + '」', '✅');
          loadAppData();
        } else {
          showToast('儲存失敗：' + friendlyErr(res && res.error), '❌');
        }
      }, function() { restore(); showToast('網路連線逾時，請稍後再試（內容仍保留在表單）', '⚠️'); });
    }
    function deleteTrArtInAdmin(id, title) { trDeleteInAdmin('deleteTransitionArticle', id, title, 'transitionArticles'); }

    // ----- 列表 -----
    function renderAdminTransition() {
      const listEl = document.getElementById('trItemListContainer');
      if (!listEl) return;
      const all = state.transitionPlan || [];
      const countEl = document.getElementById('trItemCountBadge'); if (countEl) countEl.textContent = '共 ' + all.length + ' 個項目';
      const st = adminLists.trItems;
      const years = trYearsNewestFirst(all);
      st.year = adminListFillSelect(document.getElementById('adminTrItemsYear'), '全部學年度', years, st.year);
      st.cat = adminListFillSelect(document.getElementById('adminTrItemsCat'), '全部類別', adminListUnique(all.map(function(it) { return it && it.category; })), st.cat);
      st.kind = adminListFillSelect(document.getElementById('adminTrItemsKind'), '在園／在家／一起', ['在園', '在家', '一起'], st.kind);
      trFillDatalists();
      const cf = document.getElementById('trCopyFrom'), ct = document.getElementById('trCopyTo');
      if (cf) {
        const keep = (cf.dataset.touched && years.indexOf(cf.value) !== -1) ? cf.value : (years[0] || '');
        cf.innerHTML = '';
        years.forEach(function(v) { const o = document.createElement('option'); o.value = v; o.textContent = v; cf.appendChild(o); });
        cf.value = keep;
      }
      if (ct && !ct.dataset.touched) {
        const top = years[0] ? semesterSortKey(years[0]) : 0;
        ct.value = top ? (Math.floor(top / 10) + 1) + ' 學年度' : '';
      }
      adminListSyncToolbar('trItems', { search: 'adminTrItemsSearch', cat: 'adminTrItemsCat', year: 'adminTrItemsYear', kind: 'adminTrItemsKind', clear: 'adminTrItemsClear' });
      const info = adminListSlice(adminTransitionView(all, st), st);
      st.page = info.page;
      adminListRenderPager('trItems', info, all.length);
      listEl.innerHTML = '';
      if (info.total === 0) {
        listEl.innerHTML = '<div class="py-8 text-center text-slate-500 text-xs font-bold bg-slate-50 rounded-2xl border border-dashed border-slate-200">' + (all.length === 0 ? '尚無任何計畫項目，請點擊右上角「➕ 新增計畫項目」' : '沒有符合條件的項目') + '</div>';
      } else {
        info.rows.forEach(function(it) {
          const meta = TR_KIND_META[it.kind] || TR_KIND_META['一起'];
          const row = document.createElement('div');
          row.className = 'p-3 rounded-2xl bg-white border border-slate-200 hover:shadow-sm transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3';
          row.innerHTML = '<div class="min-w-0"><div class="flex items-center gap-2 flex-wrap">' +
            '<span class="font-black text-slate-800 text-sm">' + esc(it.text) + '</span>' +
            '<span class="text-xs px-2.5 py-0.5 rounded-full font-bold ' + meta.chip + '">' + esc(meta.icon + ' ' + it.kind) + '</span>' +
            '<span class="text-xs px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-600">' + esc(trCategoryStyle(it.category).icon + ' ' + it.category) + '</span>' +
            '<span class="text-xs px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-600">' + esc(it.year) + '</span>' +
            '<span class="text-[0.6875rem] text-slate-500 font-bold">順序 ' + esc(it.order && it.order <= 999 ? it.order : '—') + '</span>' +
            '</div></div><div class="tr-admin-ops flex items-center gap-1.5 shrink-0 self-end sm:self-center"></div>';
          const ops = row.querySelector('.tr-admin-ops');
          ops.appendChild(actBtnEl('edit', function() { openTrItemForm(it.id); }, { title: '編輯計畫項目' }));
          ops.appendChild(actBtnEl('copy', function() { copyTrItemInAdmin(it.id); }, { title: '複製（帶入這個項目的內容新增一筆，原項目不會改變）' }));
          ops.appendChild(actBtnEl('del', function() { deleteTrItemInAdmin(it.id, it.text); }, { title: '刪除計畫項目' }));
          listEl.appendChild(row);
        });
      }

      const artEl = document.getElementById('trArtListContainer');
      if (!artEl) return;
      const arts = state.transitionArticles || [];
      const ac = document.getElementById('trArtCountBadge'); if (ac) ac.textContent = '共 ' + arts.length + ' 篇';
      artEl.innerHTML = '';
      if (!arts.length) { artEl.innerHTML = '<div class="py-8 text-center text-slate-500 text-xs font-bold bg-slate-50 rounded-2xl border border-dashed border-slate-200">尚無任何文章，請點擊右上角「➕ 新增文章」</div>'; return; }
      arts.forEach(function(a) {
        const row = document.createElement('div');
        row.className = 'p-3 rounded-2xl bg-white border border-slate-200 hover:shadow-sm transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3';
        row.innerHTML = '<div class="min-w-0"><div class="flex items-center gap-2 flex-wrap"><span class="font-black text-slate-800 text-sm">' + esc(a.title) + '</span>' +
          '<span class="text-[0.6875rem] text-slate-500 font-bold">順序 ' + esc(a.order && a.order <= 999 ? a.order : '—') + '</span></div>' +
          (a.source ? '<p class="text-xs text-slate-500 mt-1 line-clamp-1">' + esc(a.source) + '</p>' : '') +
          '</div><div class="tr-admin-ops flex items-center gap-1.5 shrink-0 self-end sm:self-center"></div>';
        const ops = row.querySelector('.tr-admin-ops');
        ops.appendChild(actBtnEl('edit', function() { openTrArtForm(a.id); }, { title: '編輯文章' }));
        ops.appendChild(actBtnEl('copy', function() { copyTrArtInAdmin(a.id); }, { title: '複製（帶入這篇的內容新增一篇，原文章不會改變）' }));
        ops.appendChild(actBtnEl('del', function() { deleteTrArtInAdmin(a.id, a.title); }, { title: '刪除文章' }));
        artEl.appendChild(row);
      });
    }

    // ==================== 後台「學期任務管理」====================
    const TASK_EMOJI_CHOICES = ['📖', '📚', '🔤', '🚦', '🎲', '🧩', '📅', '⏰', '📏', '⚖️', '🎒', '👕', '👖', '🧸', '🥰', '💬', '🎨', '🎵', '🏃', '🍎', '🌱', '🤝', '🧼', '⭐'];
    const TASK_GROUP_LIST = ['班級小任務', '家長配合事項'];
    const taskFormState = { mode: 'new', baseId: '', baseTitle: '', baseline: null };
    const TASK_FORM_FIELDS = [['semester', '學期'], ['group', '類別'], ['order', '順序'], ['icon', '圖示'], ['title', '標題'], ['description', '說明', true]];
    const TASK_FORM_CFG = {
      card: 'taskFormBox', banner: 'taskFormModeBanner', text: 'taskFormModeText', save: 'taskFormSaveBtn', saveLabel: 'taskFormSaveLabel', asNew: 'taskFormSaveAsNewBtn',
      texts: {
        new: function() { return '➕ 新增學期任務：儲存後會建立一筆新的任務'; },
        edit: function(nm) { return '✏️ 正在編輯既有任務「' + nm + '」：按「更新原任務」會修改這筆原本的內容'; },
        copy: function(nm) { return '📄 以「' + nm + '」為範本新增：原任務不會改變，儲存後多一筆新任務（可先改學期、類別或內容）'; }
      },
      saveLabels: { new: '新增這筆任務', edit: '更新原任務', copy: '新增這筆任務' }
    };

    // 學期選項：試算表 ThemeSemesters 的學期＋已有任務用到的學期，新到舊
    function taskSemesterOptions() {
      const out = [];
      (state.themeSemesters || []).concat((state.semesterTasks || []).map(function(tk) { return tk && tk.semester; })).forEach(function(sm) {
        const v = String(sm || '').trim();
        if (v && out.indexOf(v) === -1) out.push(v);
      });
      const idx = {}; out.forEach(function(v, i) { idx[v] = i; });
      out.sort(function(a, b) { return (semesterSortKey(b) - semesterSortKey(a)) || (idx[b] - idx[a]); });
      return out;
    }

    function taskFillSemesterSelect(sel, selected, withAll) {
      if (!sel) return;
      const opts = taskSemesterOptions();
      if (selected && opts.indexOf(selected) === -1) opts.unshift(selected);
      sel.innerHTML = '';
      if (withAll) { const o0 = document.createElement('option'); o0.value = ''; o0.textContent = '全部學期'; sel.appendChild(o0); }
      opts.forEach(function(v) { const o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o); });
      sel.value = selected && (opts.indexOf(selected) !== -1) ? selected : (withAll ? '' : (opts[0] || ''));
    }

    function taskFormSnapshot() {
      const v = function(id) { return (document.getElementById(id) || {}).value || ''; };
      return { semester: v('taskForm-semester'), group: v('taskForm-group'), order: String(v('taskForm-order')).trim(), icon: v('taskForm-icon').trim(), title: v('taskForm-title').trim(), description: v('taskForm-description').trim() };
    }
    function taskFormOpen() { const w = document.getElementById('taskFormWrap'); return !!w && !w.classList.contains('hidden'); }
    function taskFormDirty() {
      if (!taskFormOpen()) return false;
      return formFieldDiff(TASK_FORM_FIELDS, taskFormState.baseline || {}, taskFormSnapshot()).length > 0;
    }
    function confirmDiscardTask() {
      if (!taskFormDirty()) return true;
      return confirm('目前表單有尚未儲存的內容，確定要放棄嗎？');
    }
    function setTaskFormMode(mode, task) {
      taskFormState.mode = mode;
      taskFormState.baseId = task && task.id !== undefined ? String(task.id) : '';
      taskFormState.baseTitle = task ? String(task.title || '') : '';
      formModeApply(TASK_FORM_CFG, mode, taskFormState.baseTitle);
      taskFormState.baseline = taskFormSnapshot();
    }
    function renderTaskEmojiPicks() {
      const box = document.getElementById('taskEmojiPicks');
      if (!box || box.childElementCount) return;
      TASK_EMOJI_CHOICES.forEach(function(em) {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = em; b.title = '使用 ' + em;
        b.className = 'w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-lg flex items-center justify-center tap-bounce';
        b.onclick = function() { const inp = document.getElementById('taskForm-icon'); if (inp) inp.value = em; };
        box.appendChild(b);
      });
    }

    function fillTaskForm(task) {
      renderTaskEmojiPicks();
      const sem = task ? task.semester : (adminLists.tasks.semester || (taskSemesterOptions()[0] || ''));
      taskFillSemesterSelect(document.getElementById('taskForm-semester'), sem, false);
      document.getElementById('taskForm-id').value = task && task.id ? task.id : '';
      document.getElementById('taskForm-group').value = task && task.group ? task.group : (adminLists.tasks.cat || TASK_GROUP_LIST[0]);
      document.getElementById('taskForm-order').value = task && task.order && task.order <= 999 ? task.order : '';
      document.getElementById('taskForm-icon').value = task ? (task.icon || '') : '';
      document.getElementById('taskForm-title').value = task ? (task.title || '') : '';
      document.getElementById('taskForm-description').value = task ? (task.description || '') : '';
    }

    function showTaskForm() {
      const w = document.getElementById('taskFormWrap');
      if (w) { w.classList.remove('hidden'); adminFocusCard(w); }
    }

    function openTaskForm(id, forCopy) {
      if (!forCopy && taskFormOpen() && !confirmDiscardTask()) return;
      const task = id ? (state.semesterTasks || []).find(function(x) { return String(x.id) === String(id); }) : null;
      if (id && !task) return;
      fillTaskForm(task);
      document.getElementById('taskFormTitle').textContent = task ? ('編輯學期任務：' + (task.title || '')) : '新增學期任務';
      showTaskForm();
      if (!forCopy) setTaskFormMode(task ? 'edit' : 'new', task);
    }

    // 以舊任務為範本新增：帶入內容，沒有編號、順序留白（存檔一定是新的一筆，接在同類別最後）
    function copyTaskInAdmin(id) {
      const task = (state.semesterTasks || []).find(function(x) { return String(x.id) === String(id); });
      if (!task) return;
      if (taskFormOpen() && !confirmDiscardTask()) return;
      openTaskForm(id, true);
      document.getElementById('taskForm-id').value = '';
      document.getElementById('taskForm-order').value = '';
      document.getElementById('taskFormTitle').textContent = '複製學期任務';
      setTaskFormMode('copy', task);
    }

    function closeTaskForm() {
      if (!confirmDiscardTask()) return;
      closeTaskFormNow();
    }
    function closeTaskFormNow() {
      const w = document.getElementById('taskFormWrap');
      if (w) w.classList.add('hidden');
      taskFormState.baseline = null;
    }

    // forceNew＝true（「另存為新任務」）：一律建立新的一筆，原任務完全不動
    function handleSaveTask(e, forceNew) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      const snap = taskFormSnapshot();
      const id = forceNew ? '' : document.getElementById('taskForm-id').value;
      if (!snap.semester) { showToast('請選擇學期！', '⚠️'); return; }
      if (!snap.title) { showToast('請輸入標題！', '⚠️'); return; }
      if (snap.order !== '' && !(Number(snap.order) >= 1 && Number(snap.order) <= 999)) { showToast('順序請填 1～999 的整數，或留白', '⚠️'); return; }
      const isUpdate = !forceNew && taskFormState.mode === 'edit' && !!id;
      if (isUpdate) {
        const diffs = formFieldDiff(TASK_FORM_FIELDS, taskFormState.baseline, snap);
        if (diffs.length === 0) { showToast('沒有任何變更，原任務維持不變', 'ℹ️'); return; }
        if (!formDiffConfirm('任務', taskFormState.baseTitle, diffs, '另存為新任務')) return;
      }
      const saveBtn = document.getElementById('taskFormSaveBtn');
      const labelEl = document.getElementById('taskFormSaveLabel');
      const idleLabel = labelEl ? labelEl.textContent : '';
      if (saveBtn) saveBtn.disabled = true;
      if (labelEl) labelEl.textContent = '儲存中…';
      const restore = function() { if (saveBtn) saveBtn.disabled = false; if (labelEl) labelEl.textContent = idleLabel; };
      const data = { id: id, semester: snap.semester, group: snap.group, order: snap.order === '' ? '' : Number(snap.order), icon: snap.icon, title: snap.title, description: snap.description };
      callBackend('saveSemesterTask', { data: data, password: getAdminPassword() }, function(res) {
        restore();
        if (res && res.success) {
          const row = { id: res.taskId || id, semester: snap.semester, group: snap.group, order: Number(res.order) || (snap.order === '' ? 1000 : Number(snap.order)), icon: snap.icon, title: snap.title, description: snap.description, updatedAt: (typeof getTodayDateStr === 'function') ? getTodayDateStr() : '' };
          const list = state.semesterTasks || (state.semesterTasks = []);
          const idx = list.findIndex(function(x) { return String(x.id) === String(row.id); });
          if (idx >= 0) list[idx] = row; else list.push(row);
          list.sort(function(a, b) { return (TASK_GROUP_LIST.indexOf(a.group) - TASK_GROUP_LIST.indexOf(b.group)) || (a.order - b.order); });
          closeTaskFormNow();
          renderAdminTasksList(); renderSemesterTasks();
          showToast((isUpdate ? '已更新原任務「' : '已新增任務「') + snap.title + '」', '✅');
          loadAppData();
        } else {
          showToast('儲存失敗：' + friendlyErr(res && res.error), '❌');
        }
      }, function(err) {
        restore();
        showToast('網路連線逾時，請稍後再試（內容仍保留在表單）', '⚠️');
      });
    }

    function deleteTaskInAdmin(id, title) {
      if (!confirm('確定要刪除任務「' + title + '」嗎？\\n（這會從試算表移除該筆資料）')) return;
      callBackend('deleteSemesterTask', { id: id, password: getAdminPassword() }, function(res) {
        const gone = res && (res.success || (res.error && String(res.error).indexOf('找不到該任務編號') !== -1));
        if (gone) {
          state.semesterTasks = (state.semesterTasks || []).filter(function(x) { return String(x.id) !== String(id); });
          renderAdminTasksList(); renderSemesterTasks();
          showToast(res.success ? '任務已刪除' : '這筆任務已不存在，已更新清單', res.success ? '🗑️' : 'ℹ️');
          loadAppData(true);
        } else {
          showToast('刪除失敗：' + friendlyErr(res && res.error), '❌');
        }
      }, function(err) {
        showToast('刪除失敗：連線逾時', '❌');
      });
    }

    function copyTaskSemester() {
      const from = (document.getElementById('taskCopyFrom') || {}).value || '';
      const to = (document.getElementById('taskCopyTo') || {}).value || '';
      if (!from || !to) { showToast('請選擇要複製的學期與目標學期', '⚠️'); return; }
      if (from === to) { showToast('來源與目標學期不能相同', '⚠️'); return; }
      const n = (state.semesterTasks || []).filter(function(x) { return x.semester === from; }).length;
      if (n === 0) { showToast('「' + from + '」沒有任何任務可以複製', '⚠️'); return; }
      if ((state.semesterTasks || []).some(function(x) { return x.semester === to; })) { showToast('「' + to + '」已經有任務，為避免重複不會覆蓋', '⚠️'); return; }
      if (!confirm('要把「' + from + '」的 ' + n + ' 筆任務複製到「' + to + '」嗎？\\n（複製後可再逐筆修改；原學期不會改變）')) return;
      const btn = document.getElementById('taskCopyBtn'); if (btn) btn.disabled = true;
      callBackend('copySemesterTasks', { fromSemester: from, toSemester: to, password: getAdminPassword() }, function(res) {
        if (btn) btn.disabled = false;
        if (res && res.success) {
          showToast(res.message || '已複製', '✅');
          adminLists.tasks.semester = to;
          loadAppData(true);
        } else {
          showToast('複製失敗：' + friendlyErr(res && res.error), '❌');
        }
      }, function(err) {
        if (btn) btn.disabled = false;
        showToast('複製失敗：連線逾時（請重新整理確認是否已複製）', '⚠️');
      });
    }

    // 總覽圖設定：目前學期的圖（或空）顯示在狀態列與縮圖
    function renderTaskOverviewTool() {
      const sel = document.getElementById('taskOverviewSemester');
      const status = document.getElementById('taskOverviewStatus');
      const img = document.getElementById('taskOverviewPreview');
      if (!sel || !status || !img) return;
      const fid = taskOverviewId(sel.value);
      if (fid) {
        status.textContent = '目前已設定總覽圖（顯示在前台「學期任務」頁最上方）。';
        img.src = 'https://drive.google.com/thumbnail?id=' + fid + '&sz=w400';
        img.classList.remove('hidden');
      } else {
        status.textContent = '這個學期目前沒有總覽圖。';
        img.removeAttribute('src');
        img.classList.add('hidden');
      }
    }

    function saveTaskOverviewLink() {
      const sem = (document.getElementById('taskOverviewSemester') || {}).value || '';
      const link = ((document.getElementById('taskOverviewLink') || {}).value || '').trim();
      if (!sem) { showToast('請選擇學期', '⚠️'); return; }
      if (!link && !taskOverviewId(sem)) { showToast('請貼上圖檔連結', '⚠️'); return; }
      if (!link && !confirm('連結是空白的，要清除「' + sem + '」的總覽圖嗎？')) return;
      const btn = document.getElementById('taskOverviewSaveBtn'); if (btn) btn.disabled = true;
      callBackend('saveTaskOverview', { semester: sem, link: link, password: getAdminPassword() }, function(res) {
        if (btn) btn.disabled = false;
        if (res && res.success) {
          if (!state.taskOverviews) state.taskOverviews = {};
          if (res.fileId) state.taskOverviews[sem] = res.fileId; else delete state.taskOverviews[sem];
          const inp = document.getElementById('taskOverviewLink'); if (inp) inp.value = '';
          renderTaskOverviewTool(); renderSemesterTasks();
          showToast(res.message || '已儲存', '✅');
          loadAppData();
        } else {
          showToast('儲存失敗：' + friendlyErr(res && res.error), '❌');
        }
      }, function(err) {
        if (btn) btn.disabled = false;
        showToast('網路連線逾時，請稍後再試', '⚠️');
      });
    }

    function renderAdminTasksList() {
      const listEl = document.getElementById('taskAdminListContainer');
      if (!listEl) return;
      const all = state.semesterTasks || [];
      const countEl = document.getElementById('taskAdminCountBadge');
      if (countEl) countEl.textContent = '共 ' + all.length + ' 筆任務';

      // 篩選下拉與工具區的選項
      const st = adminLists.tasks;
      const sems = adminListUnique(all.map(function(tk) { return tk && tk.semester; }));
      sems.sort(function(a, b) { return semesterSortKey(b) - semesterSortKey(a); });
      st.semester = adminListFillSelect(document.getElementById('adminTasksSemester'), '全部學期', sems, st.semester);
      st.cat = adminListFillSelect(document.getElementById('adminTasksCat'), '全部類別', TASK_GROUP_LIST, st.cat);
      const copyFrom = document.getElementById('taskCopyFrom'), copyTo = document.getElementById('taskCopyTo'), ovSem = document.getElementById('taskOverviewSemester');
      // 整批複製：來源只列「有任務」的學期（預設最新的）；目標預設是「還沒有任務」的最新學期。使用者自己選過就不再自動改。
      if (copyFrom) {
        const keepFrom = (copyFrom.dataset.touched && sems.indexOf(copyFrom.value) !== -1) ? copyFrom.value : (sems[0] || '');
        copyFrom.innerHTML = '';
        sems.forEach(function(v) { const o = document.createElement('option'); o.value = v; o.textContent = v; copyFrom.appendChild(o); });
        copyFrom.value = keepFrom;
      }
      if (copyTo) {
        const opts = taskSemesterOptions();
        const freshTarget = opts.filter(function(v) { return sems.indexOf(v) === -1; })[0] || opts[0] || '';
        taskFillSemesterSelect(copyTo, (copyTo.dataset.touched && opts.indexOf(copyTo.value) !== -1) ? copyTo.value : freshTarget, false);
      }
      if (ovSem) taskFillSemesterSelect(ovSem, ovSem.value || (taskSemesterOptions()[0] || ''), false);
      renderTaskOverviewTool();
      adminListSyncToolbar('tasks', { search: 'adminTasksSearch', cat: 'adminTasksCat', semester: 'adminTasksSemester', clear: 'adminTasksClear' });

      const info = adminListSlice(adminTasksView(all, st), st);
      st.page = info.page;
      adminListRenderPager('tasks', info, all.length);
      listEl.innerHTML = '';
      if (info.total === 0) {
        listEl.innerHTML = '<div class="py-8 text-center text-slate-500 text-xs font-bold bg-slate-50 rounded-2xl border border-dashed border-slate-200">' + (all.length === 0 ? '尚無任何學期任務，請點擊右上角「➕ 新增學期任務」' : '沒有符合條件的任務') + '</div>';
        return;
      }
      info.rows.forEach(function(tk) {
        const row = document.createElement('div');
        row.className = 'p-3 rounded-2xl bg-white border border-slate-200 hover:shadow-sm transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3';
        const isClass = tk.group === TASK_GROUP_LIST[0];
        row.innerHTML = '<div class="flex items-start gap-3 min-w-0">' +
          '<div class="w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0 ' + (isClass ? 'bg-emerald-100' : 'bg-amber-100') + '" aria-hidden="true">' + esc(tk.icon || '⭐') + '</div>' +
          '<div class="min-w-0">' +
          '<div class="flex items-center gap-2 flex-wrap">' +
          '<span class="font-black text-slate-800 text-sm">' + esc(tk.title) + '</span>' +
          '<span class="text-xs px-2.5 py-0.5 rounded-full font-bold ' + (isClass ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800') + '">' + esc(tk.group) + '</span>' +
          '<span class="text-xs px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-600">' + esc(tk.semester) + '</span>' +
          '<span class="text-[0.6875rem] text-slate-500 font-bold">順序 ' + esc(tk.order && tk.order <= 999 ? tk.order : '—') + '</span>' +
          '</div>' +
          (tk.description ? '<p class="text-xs text-slate-500 mt-1 line-clamp-2">' + esc(tk.description) + '</p>' : '') +
          '</div></div>' +
          '<div class="task-admin-ops flex items-center gap-1.5 shrink-0 self-end sm:self-center"></div>';
        const ops = row.querySelector('.task-admin-ops');
        ops.appendChild(actBtnEl('edit', function() { openTaskForm(tk.id); }, { title: '編輯學期任務' }));
        ops.appendChild(actBtnEl('copy', function() { copyTaskInAdmin(tk.id); }, { title: '複製（帶入這筆的內容新增一筆新任務，原任務不會改變）' }));
        ops.appendChild(actBtnEl('del', function() { deleteTaskInAdmin(tk.id, tk.title); }, { title: '刪除學期任務' }));
        listEl.appendChild(row);
      });
    }

    // ---------- 後台「常用文件管理」列表 ----------
    function adminDocsFillFilters() {
      const cats = adminListUnique((state.docCategories || []).filter(function(c) { return c !== '全部文件' && c !== '全部'; }).concat((state.docs || []).map(function(d) { return d && d.category; })));
      adminLists.docs.cat = adminListFillSelect(document.getElementById('adminDocsCat'), '全部類別', cats, adminLists.docs.cat);
    }

    function renderAdminDocsList() {
      const listEl = document.getElementById('docAdminListContainer');
      if (!listEl) return;
      const all = state.docs || [];
      const countEl = document.getElementById('docAdminCountBadge');
      if (countEl) countEl.textContent = '共 ' + all.length + ' 份文件';
      adminDocsFillFilters();
      adminListSyncToolbar('docs', { search: 'adminDocsSearch', cat: 'adminDocsCat', clear: 'adminDocsClear' });
      const info = adminListSlice(adminDocsView(all, adminLists.docs), adminLists.docs);
      adminLists.docs.page = info.page;
      adminListRenderPager('docs', info, all.length);
      listEl.innerHTML = '';
      if (info.total === 0) {
        listEl.innerHTML = '<div class="py-8 text-center text-slate-500 text-xs font-bold bg-slate-50 rounded-2xl border border-dashed border-slate-200">' + (all.length === 0 ? '尚無任何常用文件，請點擊右上角「➕ 新增常用文件」' : '沒有符合條件的文件') + '</div>';
        return;
      }
      info.rows.forEach(function(doc) {
        const docFiles = docFilesOf(doc);
        const multi = docFiles.length >= 2;
        const url = multi ? '' : ((docFiles[0] && docFiles[0].downloadUrl) || doc.downloadUrl || '');
        const title = esc(doc.fileName || '') || '未命名文件';
        const row = document.createElement('div');
        row.className = 'p-3.5 rounded-2xl bg-white border border-slate-200 hover:shadow-sm transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3';
        if (multi) row.setAttribute('data-doc-multi', '1');
        row.innerHTML = '<div class="flex items-start gap-3 min-w-0">' + (multi ? getDocMultiIconHtml(docFiles.length) : getDocFileIconHtml(doc)) +
          '<div class="min-w-0">' +
          '<div class="flex items-center gap-2 flex-wrap">' +
          (url ? '<a href="' + (escUrl(url) || '#') + '" target="_blank" rel="noopener noreferrer" class="font-black text-slate-800 text-sm hover:underline">' + title + '</a>' : '<span class="font-black text-slate-800 text-sm">' + title + '</span>') +
          '<span class="text-xs px-2.5 py-0.5 rounded-full font-bold bg-indigo-100 text-indigo-800">' + (esc(doc.category) || '一般') + '</span>' +
          pinBadgeHtml(doc) +
          newBadgeHtml(doc.updatedAt) +
          '</div>' +
          (doc.description ? '<p class="text-xs text-slate-500 mt-1 line-clamp-2">' + esc(doc.description) + '</p>' : '') +
          (multi ? '<div class="text-[0.6875rem] text-slate-500 mt-1 wrap-any" data-doc-file-names="1">📎 ' + docFiles.length + ' 個檔案：' + esc(docFiles.map(function(f) { return f.name; }).join('、')) + '</div>' : '') +
          '<div class="text-[0.6875rem] text-slate-500 mt-1">更新日期：' + esc(doc.updatedAt || '') + '</div>' +
          '</div></div>' +
          '<div class="doc-admin-ops flex items-center gap-1.5 shrink-0 self-end sm:self-center"></div>';
        const ops = row.querySelector('.doc-admin-ops');
        ops.appendChild(actBtnEl('edit', function() { openDocEditModal(doc.id); }, { title: '編輯文件資訊' }));
        ops.appendChild(actBtnEl('copy', function() { copyDocInAdmin(doc.id); }, { title: '複製（帶入這份的內容新增一份新文件，原文件不會改變）' }));
        ops.appendChild(actBtnEl('del', function() { handleDeleteDocDirect(doc.id, doc.fileName || ''); }, { title: '刪除文件' }));
        listEl.appendChild(row);
      });
    }

    // ---------- 文件表單的模式（新增／編輯既有／以舊文件為範本新增）----------
    const docFormState = { mode: 'new', baseId: '', baseTitle: '', baseline: null };
    const DOC_FORM_FIELDS = [['fileName', '文件名稱'], ['category', '文件分類'], ['description', '說明描述', true], ['pinned', '釘選置頂'], ['files', '檔案']];
    const DOC_FORM_CFG = {
      card: 'docModalBox', banner: 'docFormModeBanner', text: 'docFormModeText', save: 'docModalSaveBtn', saveLabel: 'docModalSaveLabel', asNew: 'docModalSaveAsNewBtn',
      texts: {
        new: function() { return '➕ 新增文件：儲存後會建立一筆新的常用文件'; },
        edit: function(nm) { return '✏️ 正在編輯既有文件「' + nm + '」：按「更新原文件」會修改這筆原本的內容'; },
        copy: function(nm) { return '📄 以「' + nm + '」為範本新增：原文件不會改變；檔案連結沿用原文件（兩筆會指向同一個雲端檔案，要換檔案請按「重新上傳」）'; }
      },
      saveLabels: { new: '新增這筆文件', edit: '更新原文件', copy: '新增這筆文件' }
    };

    function docSaveBtnHtml() {
      return '<span>' + (docFormState.mode === 'edit' ? '💾' : '➕') + '</span> <span id="docModalSaveLabel">' + (DOC_FORM_CFG.saveLabels[docFormState.mode] || DOC_FORM_CFG.saveLabels.new) + '</span>';
    }

    function docFormSnapshot() {
      const v = function(id) { return (document.getElementById(id) || {}).value || ''; };
      return { fileName: v('docModal-fileName').trim(), category: v('docModal-category'), description: v('docModal-description').trim(), pinned: (document.getElementById('docModal-pinned') || {}).checked ? '是' : '否', files: docModalFiles.map(function(en) { return en.name + (en.file ? '（待上傳）' : ''); }).join('、') };
    }

    function docModalOpen() { const m = document.getElementById('docEditModal'); return !!m && !m.classList.contains('hidden'); }

    function docFormDirty() {
      if (!docModalOpen()) return false;
      return formFieldDiff(DOC_FORM_FIELDS, docFormState.baseline || {}, docFormSnapshot()).length > 0;
    }

    function confirmDiscardDoc() {
      if (!docFormDirty()) return true;
      return confirm('目前表單有尚未儲存的內容，確定要放棄嗎？');
    }

    function setDocFormMode(mode, doc) {
      docFormState.mode = mode;
      docFormState.baseId = doc && doc.id !== undefined ? String(doc.id) : '';
      docFormState.baseTitle = doc ? String(doc.fileName || '') : '';
      formModeApply(DOC_FORM_CFG, mode, docFormState.baseTitle);
      const btn = document.getElementById('docModalSaveBtn'); if (btn && !btn.disabled) btn.innerHTML = docSaveBtnHtml();
      docFormState.baseline = docFormSnapshot();
    }

    // 以舊文件為範本新增：帶入名稱、分類、說明與檔案連結，沒有編號（存檔一定是新的一筆）
    function copyDocInAdmin(id) {
      const doc = state.docs.find(d => String(d.id) === String(id));
      if (!doc) return;
      if (docModalOpen() && !confirmDiscardDoc()) return;
      openDocEditModal(id, true);
      document.getElementById('docModal-id').value = '';
      document.getElementById('docModal-pinned').checked = false;   // 複製出來的新文件預設不釘選
      document.getElementById('docModalTitle').innerHTML = '<span>📄</span> 複製文件';
      setDocFormMode('copy', doc);
    }

    function openDocEditModal(id, forCopy) {
      if (!forCopy && docModalOpen() && !confirmDiscardDoc()) return;
      if (docModalUploading) { showToast('檔案上傳中，請稍候', '⏳'); return; }
      const fileInput = document.getElementById('docModal-fileInput');
      if (fileInput) fileInput.value = '';
      toggleDocLinkForm(false);

      let loadDoc = null;
      if (id) {
        const doc = state.docs.find(d => String(d.id) === String(id));
        if (doc) {
          loadDoc = doc;
          document.getElementById('docModalTitle').innerHTML = '<span>✏️</span> 編輯文件：' + esc(doc.fileName || '');
          document.getElementById('docModal-id').value = doc.id || '';
          document.getElementById('docModal-fileName').value = doc.fileName || '';
          document.getElementById('docModal-category').value = doc.category || '一般文件';
          document.getElementById('docModal-description').value = doc.description || '';
          document.getElementById('docModal-pinned').checked = isDocPinned(doc);
        }
      } else {
        document.getElementById('docModalTitle').innerHTML = '<span>➕</span> 新增常用文件';
        document.getElementById('docModal-id').value = '';
        document.getElementById('docModal-fileName').value = '';
        document.getElementById('docModal-category').value = '保健用藥';
        document.getElementById('docModal-description').value = '';
        document.getElementById('docModal-pinned').checked = false;
      }
      docModalLoadFrom(loadDoc);

      const modal = document.getElementById('docEditModal');
      if (modal) modal.classList.remove('hidden');
      if (!forCopy) {
        const cur = id ? state.docs.find(d => String(d.id) === String(id)) : null;
        setDocFormMode(cur ? 'edit' : 'new', cur);
      }
      adminFocusCard(modal);
    }

    // 使用者按 ✕／取消：有未儲存的內容先確認；程式內部（儲存完成後關閉）改呼叫 closeDocEditModalNow()
    function closeDocEditModal() {
      if (docModalUploading) { showToast('檔案上傳中，請稍候', '⏳'); return; }
      if (!confirmDiscardDoc()) return;
      closeDocEditModalNow();
    }

    function closeDocEditModalNow() {
      const modal = document.getElementById('docEditModal');
      if (modal) modal.classList.add('hidden');
      docFormState.baseline = null;
    }

    // ---------- 表單的檔案清單 ----------
    function docNewEntry(o) {
      return Object.assign({ key: 'f' + (++docModalKeySeq), name: '', ext: 'pdf', size: 0, driveFileId: '', downloadUrl: '', file: null, error: '', busy: false }, o);
    }
    function docModalLoadFrom(doc) {
      docModalFiles = [];
      if (doc) {
        const fs = docFilesOf(doc);
        if (fs.length) {
          fs.forEach(function(f) { docModalFiles.push(docNewEntry({ name: f.name, ext: f.ext, size: f.size || 0, driveFileId: f.driveFileId || '', downloadUrl: f.downloadUrl })); });
        } else if (doc.downloadUrl) {
          // 舊式單檔文件：把原本的連結當成清單裡的第一個檔案
          docModalFiles.push(docNewEntry({ name: doc.fileName || '檔案', ext: getDocFileExtension(doc), driveFileId: doc.driveFileId || '', downloadUrl: doc.downloadUrl }));
        }
      }
      renderDocModalFiles();
    }

    // 選了檔案：逐個檢查（格式、25 MB、重複、上限），通過的加入清單（還沒上傳，按「儲存」才會上傳）
    function docModalAddFiles(list) {
      const problems = [];
      let added = 0;
      Array.prototype.forEach.call(list || [], function(f) {
        const p = docFileProblem(f);
        if (p) { problems.push('「' + f.name + '」' + p); return; }
        if (docModalFiles.some(function(x) { return x.file && x.name === f.name && x.size === f.size; })) { problems.push('「' + f.name + '」已經在清單裡'); return; }
        if (docModalFiles.length >= DOC_FILES_MAX) { problems.push('「' + f.name + '」超過一份文件最多 ' + DOC_FILES_MAX + ' 個檔案的上限'); return; }
        docModalFiles.push(docNewEntry({ name: f.name, ext: docExtFromName(f.name) || 'pdf', size: f.size, file: f }));
        added++;
      });
      renderDocModalFiles();
      const nameInput = document.getElementById('docModal-fileName');
      if (added === 1 && docModalFiles.length === 1 && nameInput && !nameInput.value.trim()) nameInput.value = docModalFiles[0].name;
      if (problems.length) showToast(problems.slice(0, 3).join('；') + (problems.length > 3 ? '…' : ''), '⚠️');
      return { added: added, problems: problems };
    }

    function handleDocModalFileChosen(e) {
      const input = e && e.target;
      if (!input) return;
      if (input.files && input.files.length) docModalAddFiles(input.files);
      input.value = '';   // 清空，之後再選同一個檔案也會觸發
    }

    function toggleDocLinkForm(show) {
      const f = document.getElementById('docModal-linkForm');
      if (!f) return;
      const want = (show === undefined) ? f.classList.contains('hidden') : !!show;
      f.classList.toggle('hidden', !want);
      if (!want) {
        ['docModal-linkName', 'docModal-linkUrl', 'docModal-linkType'].forEach(function(id) { const el = document.getElementById(id); if (el) el.value = ''; });
      }
    }

    // 回傳空字串＝成功；否則是原因
    function docModalAddLink(name, url, type) {
      url = String(url == null ? '' : url).trim();
      name = String(name == null ? '' : name).trim();
      if (!docIsHttpUrl(url)) return '連結請以 https:// 開頭';
      if (url.length > 2000) return '連結太長（最多 2000 字）';
      if (docModalFiles.length >= DOC_FILES_MAX) return '一份文件最多 ' + DOC_FILES_MAX + ' 個檔案';
      if (docModalFiles.some(function(x) { return x.downloadUrl === url; })) return '這個連結已經在清單裡';
      const label = name || ((document.getElementById('docModal-fileName') || {}).value || '').trim() || '連結';
      docModalFiles.push(docNewEntry({ name: label, ext: docResolveExt(type, '', label, ''), downloadUrl: url }));
      renderDocModalFiles();
      return '';
    }

    function handleDocLinkAdd() {
      const v = function(id) { return (document.getElementById(id) || {}).value || ''; };
      const problem = docModalAddLink(v('docModal-linkName'), v('docModal-linkUrl'), v('docModal-linkType'));
      if (problem) { showToast(problem, '⚠️'); return; }
      toggleDocLinkForm(false);
    }

    // 按鈕傳進來的是按鈕本身（避免在 onclick 裡寫引號）；測試可直接傳 key 字串
    function docEntryKeyOf(x) {
      if (x && typeof x === 'object' && typeof x.closest === 'function') { const r = x.closest('[data-doc-entry]'); return r ? r.getAttribute('data-doc-entry') : ''; }
      return String(x == null ? '' : x);
    }
    function docModalRemoveFile(arg) {
      if (docModalUploading) return;
      const key = docEntryKeyOf(arg);
      docModalFiles = docModalFiles.filter(function(x) { return x.key !== key; });
      renderDocModalFiles();
    }
    function docModalMoveFile(arg, dir) {
      if (docModalUploading) return;
      const key = docEntryKeyOf(arg);
      const i = docModalFiles.findIndex(function(x) { return x.key === key; });
      const j = i + dir;
      if (i < 0 || j < 0 || j >= docModalFiles.length) return;
      const t = docModalFiles[i]; docModalFiles[i] = docModalFiles[j]; docModalFiles[j] = t;
      renderDocModalFiles();
    }

    function renderDocModalFiles() {
      const box = document.getElementById('docModal-fileList');
      if (!box) return;
      const cnt = document.getElementById('docModal-fileCount');
      if (cnt) cnt.textContent = docModalFiles.length + ' / ' + DOC_FILES_MAX;
      const addBtn = document.getElementById('docModal-addFilesBtn'), linkBtn = document.getElementById('docModal-addLinkBtn');
      const full = docModalFiles.length >= DOC_FILES_MAX;
      [addBtn, linkBtn].forEach(function(b) { if (b) { b.disabled = full || docModalUploading; b.classList.toggle('opacity-50', full || docModalUploading); } });
      if (docModalFiles.length === 0) {
        box.innerHTML = '<div class="text-[0.6875rem] text-slate-500 text-center py-3" data-doc-file-empty="1">還沒有檔案。請選取檔案上傳，或加入雲端連結。</div>';
        return;
      }
      box.innerHTML = '';
      docModalFiles.forEach(function(en, i) {
        let tag = '';
        if (en.busy) tag = '<span class="text-amber-600">上傳中…</span>';
        else if (en.error) tag = '<span class="text-rose-600 font-bold">' + esc(en.error) + '</span>';
        else if (en.file) tag = '<span class="text-amber-700">待上傳</span>';
        else if (en.driveFileId) tag = '<span class="text-emerald-600">已在雲端</span>';
        else tag = '<span class="text-sky-600">連結</span>';
        const size = docFormatSize(en.size);
        const row = document.createElement('div');
        row.className = 'flex items-center gap-2.5 p-2 rounded-xl bg-white border ' + (en.error ? 'border-rose-300' : 'border-slate-200');
        row.setAttribute('data-doc-entry', en.key);
        row.innerHTML = getDocFileIconHtml({ fileName: en.name, fileExtension: en.ext }, true) +
          '<div class="min-w-0 flex-1"><div class="text-xs font-bold text-slate-800 wrap-any">' + esc(en.name) + '</div>' +
          '<div class="text-[0.6875rem] text-slate-500">' + (size ? esc(size) + ' · ' : '') + tag + '</div></div>' +
          '<div class="flex items-center gap-1 shrink-0">' +
          (i > 0 ? '<button type="button" data-doc-act="up" onclick="docModalMoveFile(this, -1)" title="往前移（第一個檔案決定舊版相容的連結）" class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold tap-bounce">↑</button>' : '') +
          '<button type="button" data-doc-act="remove" onclick="docModalRemoveFile(this)" title="從清單移除（不會刪除雲端上的檔案）" class="w-8 h-8 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold tap-bounce">✕</button>' +
          '</div>';
        box.appendChild(row);
      });
    }

    // 逐個上傳待上傳的檔案；成功的馬上變成「已在雲端」（失敗後再按儲存只會重傳還沒成功的）
    function docModalUploadAll(saveBtn, done) {
      const total = docModalFiles.filter(function(x) { return x.file; }).length + docModalFiles.filter(function(x) { return !x.file && x.uploadedNow; }).length;
      const step = function() {
        const en = docModalFiles.find(function(x) { return x.file; });
        if (!en) { docModalUploading = false; renderDocModalFiles(); done(); return; }
        const nth = docModalFiles.filter(function(x) { return x.uploadedNow; }).length + 1;
        docModalUploading = true; en.busy = true; en.error = '';
        renderDocModalFiles();
        if (saveBtn) { saveBtn.disabled = true; saveBtn.innerHTML = '<span>⏳</span> 上傳檔案中（' + nth + '／' + total + '）...'; }
        const fail = function(msg) {
          docModalUploading = false; en.busy = false; en.error = msg;
          if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = docSaveBtnHtml(); }
          renderDocModalFiles();
          showToast('「' + en.name + '」上傳失敗：' + msg + '（已上傳的檔案會保留，再按一次儲存只會重傳失敗的）', '❌');
        };
        const reader = new FileReader();
        reader.onload = function(evt) {
          const base64Data = String(evt.target.result || '').split(',')[1] || '';
          callBackend('uploadDocFile', { file: { name: en.name, mimeType: docUploadMime(en.file), base64: base64Data }, password: getAdminPassword() }, function(res) {
            if (res && res.success && res.file && res.file.downloadUrl) {
              en.busy = false; en.name = res.file.name || en.name; en.ext = res.file.ext || en.ext; en.size = res.file.size || en.size;
              en.driveFileId = res.file.driveFileId || ''; en.downloadUrl = res.file.downloadUrl; en.file = null; en.uploadedNow = true;
              if (res.warning) showToast(res.warning, '⚠️');
              step();
            } else {
              fail(res && res.error ? res.error : '未知錯誤');
            }
          }, function() { fail('網路連線逾時'); });
        };
        reader.onerror = function() { fail('讀取檔案失敗'); };
        reader.readAsDataURL(en.file);
      };
      step();
    }

    // forceNew＝true（「另存為新文件」）：一律建立新的一筆（新編號），原文件完全不動；檔案清單沿用原文件的雲端檔案
    function handleSaveDocModal(e, forceNew) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      if (docModalUploading) return;
      const saveBtn = document.getElementById('docModalSaveBtn');
      const id = forceNew ? '' : document.getElementById('docModal-id').value;
      const fileName = document.getElementById('docModal-fileName').value.trim();
      const category = document.getElementById('docModal-category').value;
      const description = document.getElementById('docModal-description').value.trim();
      const todayStr = (typeof getTodayDateStr === 'function') ? getTodayDateStr() : new Date().toISOString().split('T')[0];

      if (!fileName) {
        showToast('請輸入文件名稱！', '⚠️');
        return;
      }
      const badLink = docModalFiles.find(function(x) { return !x.file && !docIsHttpUrl(x.downloadUrl); });
      if (badLink) { showToast('「' + badLink.name + '」的連結需以 https:// 開頭，請移除後重新加入', '⚠️'); return; }

      const isUpdate = !forceNew && docFormState.mode === 'edit' && !!id;
      if (isUpdate) {
        const diffs = formFieldDiff(DOC_FORM_FIELDS, docFormState.baseline, docFormSnapshot());
        if (diffs.length === 0) { showToast('沒有任何變更，原文件維持不變', 'ℹ️'); return; }
        if (!formDiffConfirm('文件', docFormState.baseTitle, diffs, '另存為新文件')) return;
      }

      const hadPending = docModalFiles.some(function(x) { return x.file; });
      docModalFiles.forEach(function(x) { x.uploadedNow = false; });
      const finish = function() {
        const files = docModalFiles.map(function(x) { return { name: x.name, ext: x.ext, driveFileId: x.driveFileId || '', downloadUrl: x.downloadUrl, size: x.size || 0 }; });
        const first = files[0];
        const docData = {
          id: id || ('DOC-' + Date.now()),
          fileName: fileName,
          fileExtension: first ? first.ext : 'pdf',   // 舊欄位同步成第一個檔案（後端也會同步）
          category: category,
          description: description,
          pinned: !!(document.getElementById('docModal-pinned') || {}).checked,
          driveFileId: first ? first.driveFileId : '',
          downloadUrl: first ? first.downloadUrl : '',
          files: files,
          updatedAt: todayStr
        };

        updateLocalDocState(docData);
        closeDocEditModalNow();
        showToast((isUpdate ? '已更新原文件「' : '已新增文件「') + fileName + '」' + (hadPending ? '並上傳檔案' : ''), hadPending ? '🎉' : '✅');

        const pwd = getAdminPassword();
        if (saveBtn) { saveBtn.disabled = true; saveBtn.innerHTML = '<span>⏳</span> 同步中...'; }
        callBackend('saveDoc', { docData: docData, password: pwd }, res => {
          if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = docSaveBtnHtml(); }
          if (res && res.success) {
            showToast(res.message || '文件已同步至雲端！', '✅');
            loadAppData();
          } else {
            showToast((res && res.error) ? ('同步失敗: ' + res.error) : '文件已套用於前台！', (res && res.error) ? '❌' : '✅');
          }
        }, err => {
          if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = docSaveBtnHtml(); }
          showToast('網路連線逾時，文件已套用於前台', '⚠️');
        });
      };

      if (hadPending) { showToast('檔案上傳 Google Drive 中...', '⏳'); docModalUploadAll(saveBtn, finish); }
      else finish();
    }

    function updateLocalDocState(docData) {
      const idx = state.docs.findIndex(d => String(d.id) === String(docData.id));
      if (idx > -1) {
        state.docs[idx] = Object.assign({}, state.docs[idx], docData);
      } else {
        state.docs.unshift(docData);   // 最新的在最前面（顯示時還會再依釘選與更新日期排序）
      }
      state.docs = docsSortStable(state.docs);
      try {
        localStorage.setItem('nobel_a_docs_custom', JSON.stringify(state.docs));
      } catch (e) {}
      renderDocsList();
    }

    function handleDeleteDocDirect(id, name) {
      const pwd = getAdminPassword();
      if (!pwd) {
        showToast(state.lang === 'en' ? 'Please log in as admin before deleting!' : '請先以管理員身分登入後再進行刪除！', '⚠️');
        return;
      }

      if (!confirm((state.lang === 'en' ? 'Are you sure you want to delete "' : '確定要自常用清單中刪除「') + name + (state.lang === 'en' ? '"?\\n(This will remove the record from the database)' : '」嗎？\\n（資料庫中的記錄將會被移除）'))) return;

      showToast(state.lang === 'en' ? 'Deleting document from database...' : '正在同步自資料庫刪除文件...', '⏳');
      const prevDocs = state.docs ? [...state.docs] : [];

      callBackend('deleteDoc', { docId: id, id: id, password: pwd }, res => {
        if (res && res.success) {
          state.docs = (state.docs || []).filter(d => String(d.id) !== String(id));
          try {
            localStorage.setItem('nobel_a_docs_custom', JSON.stringify(state.docs));
          } catch (e) {}
          renderDocsList();
          showToast(res.message || (state.lang === 'en' ? 'Document deleted from database!' : '文件已成功自資料庫刪除！'), '🗑️');
          loadAppData(true);
        } else if (res && res.error && String(res.error).indexOf('找不到該文件編號') !== -1) {
          // 資料庫早已沒有這筆（畫面上是過期的快取）：等同刪除完成，移除並重新同步最新清單
          state.docs = (state.docs || []).filter(d => String(d.id) !== String(id));
          try { localStorage.setItem('nobel_a_docs_custom', JSON.stringify(state.docs)); } catch (e) {}
          renderDocsList();
          showToast(state.lang === 'en' ? 'This document was already removed. List refreshed.' : '這筆文件在資料庫中已不存在，已為您更新清單。', 'ℹ️');
          loadAppData(true);
        } else {
          state.docs = prevDocs;
          renderDocsList();
          showToast((state.lang === 'en' ? 'Delete failed: ' : '刪除失敗：') + friendlyErr(res && res.error), '❌');
        }
      }, err => {
        state.docs = prevDocs;
        renderDocsList();
        showToast((state.lang === 'en' ? 'Delete failed: ' : '刪除失敗：') + friendlyErr(err, '連線逾時'), '❌');
      });
    }

    function filterDocs(cat) {
      document.querySelectorAll('.doc-cat-btn').forEach(btn => {
        if (btn.textContent.trim() === cat || (cat === '全部' && btn.textContent.includes('全部'))) {
          btn.className = 'doc-cat-btn px-3 py-1 rounded-xl text-xs font-bold bg-indigo-600 text-white shadow-xs';
        } else {
          btn.className = 'doc-cat-btn px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200';
        }
      });
      renderDocsList(cat);
    }

    // ==================== 唱跳音符 (SONGS) ====================
    var SONG_MAX_FILE_BYTES = 25 * 1024 * 1024;
    var SONG_BADGE_PALETTE = [
      'bg-pink-100 text-pink-900 border border-pink-300/80',
      'bg-violet-100 text-violet-900 border border-violet-300/80',
      'bg-sky-100 text-sky-900 border border-sky-300/80',
      'bg-amber-100 text-amber-900 border border-amber-300/80',
      'bg-emerald-100 text-emerald-900 border border-emerald-300/80',
      'bg-orange-100 text-orange-900 border border-orange-300/80',
      'bg-teal-100 text-teal-900 border border-teal-300/80'
    ];
    var SONG_DOWNLOAD_ICON = stickerSvg('download', 'sticker-sm w-6 h-6');   // 與文件的下載按鈕同一個圖示

    var songFormSelectedFile = null;
    var songTempAudioUrl = '';   // 選檔時讀長度用的暫時網址（讀完就釋放）
    var songFormEditingId = '';
    var songSaving = false;
    var songUploadTimer = null;
    var songPlayer = null;
    var songPlayerToken = 0;
    var songPlayerCurrent = null;
    var songPlayerUsingFallback = false;
    var songPlayerReady = false; // YT.Player 已就緒（onReady 之後才能用 loadVideoById 直接換歌）
    var ytApiPromise = null;
    var songRepeat = false;
    try { songRepeat = localStorage.getItem('nobel_a_song_repeat') === '1'; } catch (e) {}

    // 隨機播放與循環播放設定（可單獨選取或合併選取）
    var songShuffle = false;
    try { songShuffle = localStorage.getItem('nobel_a_song_shuffle') === '1'; } catch (e) {}
    var songRepeatList = true;
    try { songRepeatList = localStorage.getItem('nobel_a_song_repeat_list') !== '0'; } catch (e) {}

    // 選取與連續播放隊列
    if (!state.selectedSongIds) state.selectedSongIds = new Set();
    var songPlayerQueue = [];
    var songPlayerQueueIndex = 0;
    var songPlayerMode = 'single';

    function songEsc(s) {
      return String(s === undefined || s === null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function formatSongBytes(n) {
      n = Number(n) || 0;
      if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(1) + ' MB';
      if (n >= 1024) return Math.round(n / 1024) + ' KB';
      return n + ' B';
    }

    function formatSongDuration(dur) {
      if (!dur) return '';
      const str = String(dur).trim();
      if (str === '1' || str === '00:01' || str === '0:01' || str === '00:00') return '';
      if (/^\\d{1,2}:\\d{2}$/.test(str)) {
        const parts = str.split(':');
        return (parts[0].length === 1 ? '0' + parts[0] : parts[0]) + ':' + parts[1];
      }
      if (/^\\d{1,2}:\\d{2}:\\d{2}$/.test(str)) {
        const parts = str.split(':');
        return (parts[0].length === 1 ? '0' + parts[0] : parts[0]) + ':' + parts[1] + ':' + parts[2];
      }
      const num = Number(str);
      if (!isNaN(num) && num > 1) {
        const sec = Math.round(num);
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        if (h > 0) {
          return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
        }
        return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      }
      return str;
    }

    function shuffleArray(arr) {
      const copy = (arr || []).slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = copy[i];
        copy[i] = copy[j];
        copy[j] = temp;
      }
      return copy;
    }

    function getYouTubeIdFromUrl(url) {
      const str = String(url || '').trim();
      if (!str) return '';
      const isId = function(s) { return /^[A-Za-z0-9_-]{11}$/.test(s || ''); };
      let u;
      try { u = new URL(str.indexOf('://') === -1 ? 'https://' + str : str); } catch (e) { return ''; }
      const host = u.hostname.toLowerCase();
      if (host === 'youtu.be' || host === 'www.youtu.be') {
        const id = u.pathname.split('/')[1];
        return isId(id) ? id : '';
      }
      if (host.indexOf('youtube') !== -1) {
        const v = u.searchParams.get('v');
        if (isId(v)) return v;
        const parts = u.pathname.split('/').filter(Boolean);
        if (['embed', 'shorts', 'live', 'v'].indexOf(parts[0]) !== -1 && isId(parts[1])) return parts[1];
      }
      return '';
    }

    function getSongYoutubeId(song) {
      return getYouTubeIdFromUrl(song && song.youtubeUrl) || String((song && song.youtubeId) || '');
    }

    function getSongThumbUrl(song) {
      const id = getSongYoutubeId(song);
      return id ? 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg' : '';
    }

    function getSongCategoryBadgeClass(cat) {
      const list = state.songCategories || [];
      let idx = list.indexOf(cat);
      if (idx < 0) {
        idx = 0;
        const s = String(cat || '');
        for (let i = 0; i < s.length; i++) idx += s.charCodeAt(i);
      }
      return SONG_BADGE_PALETTE[idx % SONG_BADGE_PALETTE.length];
    }

    // ---------- 前台：類別膠囊、關鍵字與清單 ----------
    function renderSongCategoriesUI() {
      renderSongCategoryPills();

      const sel = document.getElementById('songForm-category');
      if (sel) {
        const curVal = sel.value;
        sel.innerHTML = '';
        (state.songCategories || []).forEach(function(c) {
          const opt = document.createElement('option');
          opt.value = c;
          opt.textContent = c;
          if (curVal === c) opt.selected = true;
          sel.appendChild(opt);
        });
      }
    }

    function renderSongCategoryPills() {
      const container = document.getElementById('songCategoryPills');
      if (!container) return;
      container.innerHTML = '';
      const cats = state.songCategories || [];
      const isAll = state.selectedSongCategories.size === 0;
      const on = 'px-3.5 py-1.5 rounded-full text-xs font-black shadow-xs bg-fuchsia-600 text-white ring-2 ring-fuchsia-500/40 cursor-pointer tap-bounce transition-all inline-flex items-center justify-center';
      const off = 'px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 cursor-pointer tap-bounce transition-all inline-flex items-center justify-center';

      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.textContent = (state.lang === 'en' ? 'All' : '全部');
      allBtn.className = isAll ? on : off;
      allBtn.onclick = function() { toggleSongCategoryFilter(''); };
      container.appendChild(allBtn);

      cats.forEach(function(c) {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.textContent = tn(c);
        pill.className = (!isAll && state.selectedSongCategories.has(c)) ? on : off;
        pill.onclick = function() { toggleSongCategoryFilter(c); };
        container.appendChild(pill);
      });
    }

    function toggleSongCategoryFilter(cat) {
      if (!cat) {
        state.selectedSongCategories.clear();
      } else if (state.selectedSongCategories.has(cat)) {
        state.selectedSongCategories.delete(cat);
      } else {
        state.selectedSongCategories.add(cat);
      }
      renderSongCategoryPills();
      applySongFilters();
    }

    function clearSongFilterKeyword() {
      const kw = document.getElementById('songFilter-keyword');
      if (kw) kw.value = '';
      applySongFilters();
    }

    function resetSongFilters() {
      const kw = document.getElementById('songFilter-keyword');
      if (kw) kw.value = '';
      state.selectedSongCategories.clear();
      renderSongCategoryPills();
      applySongFilters();
    }

    function getFilteredSongs() {
      const kwInput = document.getElementById('songFilter-keyword');
      const kw = ((kwInput && kwInput.value) || '').trim().toLowerCase();
      const selected = state.selectedSongCategories || new Set();
      const all = state.songs || [];
      return all.filter(function(s) {
        if (kw) {
          const hit = String(s.title || '').toLowerCase().indexOf(kw) !== -1 ||
                      String(s.category || '').toLowerCase().indexOf(kw) !== -1 ||
                      nameEn(s.category).toLowerCase().indexOf(kw) !== -1;
          if (!hit) return false;
        }
        if (selected.size > 0 && !selected.has(String(s.category || '').trim())) return false;
        return true;
      });
    }

    function applySongFilters() {
      const kwInput = document.getElementById('songFilter-keyword');
      const kw = ((kwInput && kwInput.value) || '').trim().toLowerCase();
      const clearBtn = document.getElementById('songFilter-clearKeyword');
      if (clearBtn) clearBtn.classList.toggle('hidden', !kw);

      const filtered = getFilteredSongs();
      const all = state.songs || [];
      const selected = state.selectedSongCategories || new Set();

      const countText = document.getElementById('songFilterCountText');
      if (countText) {
        countText.textContent = (kw || selected.size > 0)
          ? (state.lang === 'en' ? (filtered.length + ' Songs Filtered') : ('已篩選 ' + filtered.length + ' 首歌曲'))
          : (state.lang === 'en' ? ('Total ' + all.length + ' Songs') : ('共 ' + all.length + ' 首歌曲'));
      }
      renderSongsList(filtered);
    }

    function renderSongsList(songs) {
      const container = document.getElementById('songsListContainer');
      if (!container) return;
      container.innerHTML = '';

      // 管理員才顯示「開啟雲端資料夾」捷徑
      const browseBtn = document.getElementById('btnBrowseCloudSongs');
      if (browseBtn) {
        const isAdmin = !!(state.adminPassword || (function() { try { return readStoredToken(); } catch (e) { return ''; } })());
        browseBtn.classList.toggle('hidden', !isAdmin);
      }

      if (!songs || songs.length === 0) {
        const emptyTitle = ((state.songs || []).length === 0)
          ? (state.lang === 'en' ? 'No songs available yet' : '目前還沒有歌曲')
          : (state.lang === 'en' ? 'No matching songs found' : '沒有符合條件的歌曲');
        const emptySub = ((state.songs || []).length === 0)
          ? (state.lang === 'en' ? 'Teachers can add songs in the admin panel.' : '請老師於管理後台新增歌曲。')
          : (state.lang === 'en' ? 'Try adjusting keywords or tags, or click Reset.' : '請嘗試調整關鍵字或類別標籤，或點擊「重設」。');
        container.innerHTML = peachEmptyHtml(emptyTitle, emptySub);
        updateSongsBottomBarUI();
        return;
      }

      songs.forEach(function(song) {
        const thumb = getSongThumbUrl(song);
        const isSelected = state.selectedSongIds.has(String(song.id));
        const formattedDur = formatSongDuration(song.duration);

        const row = document.createElement('div');
        row.className = 'p-2.5 sm:p-3 rounded-3xl bg-white border ' +
          (isSelected ? 'border-fuchsia-400 bg-fuchsia-50/30 ring-2 ring-fuchsia-300/40' : 'border-slate-200/90') +
          ' shadow-2xs hover:shadow-md transition-all relative flex items-start sm:items-center gap-3 sm:gap-4 group';

        // 勾選核取方塊
        const checkWrap = document.createElement('label');
        checkWrap.className = 'absolute top-3.5 left-3.5 z-10 w-7 h-7 rounded-full bg-white/90 shadow-sm sm:static sm:w-auto sm:h-auto sm:rounded-none sm:bg-transparent sm:shadow-none shrink-0 p-1 flex items-center justify-center cursor-pointer';
        checkWrap.title = t('ui.songSelectTitle');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'w-5 h-5 rounded-lg text-fuchsia-600 accent-fuchsia-500 cursor-pointer';
        checkbox.setAttribute('aria-label', (state.lang === 'en' ? 'Select song: ' : '選取歌曲：') + (song.title || ''));
        checkbox.checked = isSelected;
        checkbox.onchange = function(e) {
          e.stopPropagation();
          toggleSelectSong(song.id);
        };
        checkWrap.appendChild(checkbox);
        row.appendChild(checkWrap);

        // YouTube 縮圖按鈕 (含時長標籤)
        const thumbBtn = document.createElement('button');
        thumbBtn.type = 'button';
        thumbBtn.className = 'relative shrink-0 w-24 sm:w-40 aspect-video rounded-2xl overflow-hidden bg-slate-100 tap-bounce cursor-pointer';
        thumbBtn.setAttribute('aria-label', t('ui.songPlayAria', { title: (song.title || '') }));
        thumbBtn.innerHTML = (thumb ? '<img src="' + escUrl(thumb) + '" alt="" loading="lazy" class="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300">' : '') +
          '<span class="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/25 transition-colors">' +
          '<span class="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 text-fuchsia-600 flex items-center justify-center shadow-md text-sm sm:text-base pl-0.5">▶</span></span>' +
          (formattedDur ? '<span class="absolute bottom-1.5 right-1.5 bg-black/80 backdrop-blur-xs text-white text-[0.6875rem] sm:text-xs font-bold px-1.5 py-0.5 rounded-md shadow-xs pointer-events-none">' + songEsc(formattedDur) + '</span>' : '');
        thumbBtn.onclick = function() { openSongPlayer(song.id); };
        row.appendChild(thumbBtn);

        // 資訊區：類別徽章 + 歌曲時長 + 歌名
        const info = document.createElement('div');
        info.className = 'flex-1 min-w-0 flex flex-col items-start gap-1.5';
        let metaHtml = '<div class="flex items-center gap-1.5 flex-wrap w-full">' +
          '<span class="' + getSongCategoryBadgeClass(song.category) + ' text-[0.6875rem] font-extrabold px-2.5 py-0.5 rounded-full">' + songEsc(tn(song.category) || t('ui.songUncategorized')) + '</span>';
        if (formattedDur) {
          metaHtml += '<span class="hidden sm:inline-flex items-center gap-1 text-[11px] sm:text-xs text-slate-600 font-semibold bg-slate-100/90 px-2 py-0.5 rounded-full">⏱️ ' + songEsc(formattedDur) + '</span>';
        }
        if (song.downloadUrl) {
          metaHtml += '<a href="' + (escUrl(song.downloadUrl) || '#') + '" target="_blank" rel="noopener noreferrer" title="' + esc(t('ui.songDownloadTitle')) + '" aria-label="' + esc(t('ui.songDownloadAria', { title: (song.title || '') })) + '" ' +
            'class="sm:hidden ml-auto w-9 h-9 rounded-full bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-700 flex items-center justify-center shrink-0 tap-bounce transition-colors">' + SONG_DOWNLOAD_ICON + '</a>';
        }
        metaHtml += '</div>';
        info.innerHTML = metaHtml;

        const titleBtn = document.createElement('button');
        titleBtn.type = 'button';
        titleBtn.className = 'font-black text-slate-800 hover:text-fuchsia-700 text-sm sm:text-base text-left line-clamp-3 sm:line-clamp-2 transition-colors cursor-pointer';
        titleBtn.textContent = song.title || t('ui.songUntitled');
        titleBtn.onclick = function() { openSongPlayer(song.id); };
        info.appendChild(titleBtn);
        row.appendChild(info);

        // 下載按鈕 (純圖示，不要文字)
        if (song.downloadUrl) {
          const dl = document.createElement('a');
          dl.href = safeUrl(song.downloadUrl) || '#';
          dl.target = '_blank';
          dl.rel = 'noopener noreferrer';
          dl.title = t('ui.songDownloadTitle');
          dl.setAttribute('aria-label', t('ui.songDownloadAria', { title: (song.title || '') }));
          dl.className = 'hidden sm:flex w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-700 items-center justify-center shrink-0 tap-bounce transition-colors';
          dl.innerHTML = SONG_DOWNLOAD_ICON;
          row.appendChild(dl);
        }
        container.appendChild(row);
      });

      updateSongsBottomBarUI();
    }

    // 目前篩選範圍內「有勾選」的歌曲：底部計數、按鈕標籤與實際播放都以它為準，三者才會一致。
    // 在其他篩選條件下勾選、目前被隱藏的歌曲會保留（切回去仍打勾），但不計入、也不播放。
    function getVisibleSelectedSongs(filtered) {
      const list = filtered || getFilteredSongs();
      const sel = state.selectedSongIds;
      if (!sel || sel.size === 0) return [];
      return list.filter(function(s) { return sel.has(String(s.id)); });
    }

    function toggleSelectSong(songId) {
      const idStr = String(songId);
      if (state.selectedSongIds.has(idStr)) {
        state.selectedSongIds.delete(idStr);
      } else {
        state.selectedSongIds.add(idStr);
      }
      applySongFilters();
    }

    function toggleSelectAllFilteredSongs() {
      const filtered = getFilteredSongs();
      if (filtered.length === 0) return;
      const allSelected = filtered.every(function(s) { return state.selectedSongIds.has(String(s.id)); });
      if (allSelected) {
        filtered.forEach(function(s) { state.selectedSongIds.delete(String(s.id)); });
      } else {
        filtered.forEach(function(s) { state.selectedSongIds.add(String(s.id)); });
      }
      applySongFilters();
    }

    function handleBottomBarSelectAllChange(e) {
      const filtered = getFilteredSongs();
      if (filtered.length === 0) return;
      const check = !!(e && e.target && e.target.checked);
      if (check) {
        filtered.forEach(function(s) { state.selectedSongIds.add(String(s.id)); });
      } else {
        filtered.forEach(function(s) { state.selectedSongIds.delete(String(s.id)); });
      }
      applySongFilters();
    }

    function updateSongsBottomBarUI() {
      const filtered = getFilteredSongs();
      const countEl = document.getElementById('bottomBarSelectedCount');
      const allCb = document.getElementById('bottomBarSelectAllCheckbox');
      const playBtnLabel = document.getElementById('btnPlaySelectedSongsLabel');
      const selCount = getVisibleSelectedSongs(filtered).length;
      const totalSelected = state.selectedSongIds ? state.selectedSongIds.size : 0;
      const hiddenSelected = Math.max(0, totalSelected - selCount);

      if (countEl) {
        countEl.textContent = state.lang === 'en' ? (selCount + ' Selected') : ('已選取 ' + selCount + ' 首');
        if (hiddenSelected > 0) {
          countEl.title = state.lang === 'en' ? (hiddenSelected + ' more selected under other filters (not counted or played)') : ('另有 ' + hiddenSelected + ' 首在其他篩選條件下勾選（不計入、也不會播放）');
        } else {
          countEl.removeAttribute('title');
        }
      }

      if (allCb) {
        const filteredSelectedCount = filtered.filter(function(s) { return state.selectedSongIds.has(String(s.id)); }).length;
        if (filtered.length > 0 && filteredSelectedCount === filtered.length) {
          allCb.checked = true;
          allCb.indeterminate = false;
        } else if (filteredSelectedCount > 0) {
          allCb.checked = false;
          allCb.indeterminate = true;
        } else {
          allCb.checked = false;
          allCb.indeterminate = false;
        }
      }

      if (playBtnLabel) {
        if (selCount > 0) {
          playBtnLabel.textContent = state.lang === 'en' ? ('Play Selected (' + selCount + ')') : ('播放勾選歌曲 (' + selCount + '首)');
        } else {
          playBtnLabel.textContent = state.lang === 'en' ? ('Play All (' + filtered.length + ')') : ('播放全部歌曲 (' + filtered.length + '首)');
        }
      }

      const playBtn = document.getElementById('btnPlaySelectedSongs');
      if (playBtn) {
        if (selCount > 0) {
          playBtn.setAttribute('title', state.lang === 'en' ? ('Play Selected (' + selCount + ')') : ('播放勾選歌曲 (' + selCount + ' 首)'));
        } else {
          playBtn.setAttribute('title', state.lang === 'en' ? ('Play All (' + filtered.length + ')') : ('播放全部歌曲 (' + filtered.length + ' 首)'));
        }
      }

      // 隨機播放按鈕樣式
      const shufBtn = document.getElementById('btnToggleSongShuffle');
      if (shufBtn) {
        shufBtn.className = 'p-2 sm:px-3 sm:py-1.5 rounded-xl sm:rounded-full text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ' +
          (songShuffle ? 'bg-fuchsia-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200');
      }

      // 循環播放按鈕樣式
      const repBtn = document.getElementById('btnToggleSongRepeatList');
      if (repBtn) {
        repBtn.className = 'p-2 sm:px-3 sm:py-1.5 rounded-xl sm:rounded-full text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ' +
          (songRepeatList ? 'bg-fuchsia-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200');
      }

      updateSongModalModesUI();
    }

    function toggleSongShuffle() {
      songShuffle = !songShuffle;
      try { localStorage.setItem('nobel_a_song_shuffle', songShuffle ? '1' : '0'); } catch (e) {}
      showToast(t(songShuffle ? 'ui.songShuffleOn' : 'ui.songShuffleOff'), '🎵');
      updateSongsBottomBarUI();
      if (songPlayerQueue && songPlayerQueue.length > 1) {
        const curSong = songPlayerQueue[songPlayerQueueIndex];
        if (songShuffle && curSong) {
          const others = songPlayerQueue.filter(function(s) { return String(s.id) !== String(curSong.id); });
          songPlayerQueue = [curSong].concat(shuffleArray(others));
          songPlayerQueueIndex = 0;
          updateQueueBadge();
        }
      }
    }

    function toggleSongRepeatList() {
      songRepeatList = !songRepeatList;
      try { localStorage.setItem('nobel_a_song_repeat_list', songRepeatList ? '1' : '0'); } catch (e) {}
      showToast(t(songRepeatList ? 'ui.songRepeatOn' : 'ui.songRepeatOff'), '🎵');
      updateSongsBottomBarUI();
    }

    function updateSongModalModesUI() {
      const shufModalBtn = document.getElementById('songModalShuffleBtn');
      if (shufModalBtn) {
        shufModalBtn.className = 'px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ' +
          (songShuffle ? 'bg-fuchsia-500 text-white shadow-xs ring-1 ring-white/40' : 'bg-white/15 hover:bg-white/25 text-white/80');
      }
      const repModalBtn = document.getElementById('songModalRepeatBtn');
      if (repModalBtn) {
        repModalBtn.className = 'px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ' +
          (songRepeatList ? 'bg-fuchsia-500 text-white shadow-xs ring-1 ring-white/40' : 'bg-white/15 hover:bg-white/25 text-white/80');
      }
    }

    function refreshSongs() {
      showToast(t('ui.songRefreshing'), '⏳');
      loadAppData(false);
    }

    // ---------- 玻璃視窗播放器與隊列 ----------
    function loadYouTubeApi() {
      if (window.YT && window.YT.Player) return Promise.resolve();
      if (ytApiPromise) return ytApiPromise;
      ytApiPromise = new Promise(function(resolve, reject) {
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = function() {
          if (typeof prev === 'function') { try { prev(); } catch (e) {} }
          resolve();
        };
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.onerror = function() { ytApiPromise = null; reject(new Error('YouTube API 載入失敗')); };
        document.head.appendChild(s);
        setTimeout(function() {
          if (!(window.YT && window.YT.Player)) { ytApiPromise = null; reject(new Error('YouTube API 逾時')); }
        }, 8000);
      });
      return ytApiPromise;
    }

    function playSelectedSongs() {
      const filtered = getFilteredSongs();
      if (filtered.length === 0) {
        showToast(t('ui.songNoMatch'), '⚠️');
        return;
      }
      let selected = getVisibleSelectedSongs(filtered);
      if (selected.length === 0) {
        selected = filtered.slice();
        selected.forEach(function(s) { state.selectedSongIds.add(String(s.id)); });
        applySongFilters();
        showToast(t('ui.songAutoSelected', { n: selected.length }), '🎵');
      }

      let queue = selected.slice();
      if (songShuffle && queue.length > 1) {
        queue = shuffleArray(queue);
      }
      songPlayerQueue = queue;
      songPlayerQueueIndex = 0;
      songPlayerMode = 'queue';
      openSongPlayerFromQueue(0);
    }

    function openSongPlayer(songId) {
      const filtered = getFilteredSongs();
      let targetSong = (state.songs || []).find(function(s) { return String(s.id) === String(songId); });
      if (!targetSong) return;

      let queue = [];
      if (state.selectedSongIds && state.selectedSongIds.has(String(songId))) {
        queue = getVisibleSelectedSongs(filtered);
      } else {
        queue = filtered.length > 0 ? filtered.slice() : [targetSong];
      }

      let idx = queue.findIndex(function(s) { return String(s.id) === String(targetSong.id); });
      if (idx === -1) { queue = [targetSong]; idx = 0; }

      if (songShuffle && queue.length > 1) {
        const others = queue.filter(function(s) { return String(s.id) !== String(targetSong.id); });
        queue = [targetSong].concat(shuffleArray(others));
        idx = 0;
      }

      songPlayerQueue = queue;
      songPlayerQueueIndex = idx;
      songPlayerMode = queue.length > 1 ? 'queue' : 'single';
      openSongPlayerFromQueue(idx);
    }

    function updateQueueBadge() {
      const qBadge = document.getElementById('songPlayerQueueBadge');
      if (qBadge) {
        if (songPlayerQueue && songPlayerQueue.length > 1) {
          qBadge.textContent = t('ui.songQueueBadge', { i: (songPlayerQueueIndex + 1), n: songPlayerQueue.length });
          qBadge.classList.remove('hidden');
        } else {
          qBadge.classList.add('hidden');
        }
      }
      const prevBtn = document.getElementById('btnPlayerPrev');
      const nextBtn = document.getElementById('btnPlayerNext');
      if (prevBtn) prevBtn.disabled = (songPlayerQueueIndex === 0 && !songRepeatList);
      if (nextBtn) nextBtn.disabled = (songPlayerQueueIndex === (songPlayerQueue.length - 1) && !songRepeatList);
    }

    function openSongPlayerFromQueue(idx) {
      if (!songPlayerQueue || idx < 0 || idx >= songPlayerQueue.length) return;
      songPlayerQueueIndex = idx;
      const song = songPlayerQueue[idx];
      songPlayerCurrent = song;

      document.getElementById('songPlayerTitle').textContent = song.title || '';
      const badge = document.getElementById('songPlayerCategory');
      badge.textContent = tn(song.category) || t('ui.songUncategorized');
      badge.className = getSongCategoryBadgeClass(song.category) + ' text-[0.6875rem] font-extrabold px-2.5 py-0.5 rounded-full shrink-0';

      const durEl = document.getElementById('songPlayerDuration');
      if (durEl) {
        const formattedDur = formatSongDuration(song.duration);
        if (formattedDur) {
          durEl.textContent = '⏱️ ' + formattedDur;
          durEl.classList.remove('hidden');
        } else {
          durEl.classList.add('hidden');
        }
      }

      updateQueueBadge();

      const fsBtn = document.getElementById('songPlayerFullscreen');
      if (fsBtn) fsBtn.classList.toggle('hidden', !songFullscreenSupported());
      const yt = document.getElementById('songPlayerOpenYoutube');
      if (yt) yt.href = safeUrl(song.youtubeUrl) || ('https://www.youtube.com/watch?v=' + getSongYoutubeId(song));

      updateSongModalModesUI();
      document.getElementById('songPlayerModal').classList.remove('hidden');
      mountSongPlayer(getSongYoutubeId(song));
    }

    // 全螢幕：只有瀏覽器支援對網頁元素全螢幕時才顯示按鈕（iPhone Safari 不支援，改用影片內建的 YouTube 全螢幕鈕）。
    // 全螢幕的是播放器的 iframe 本身；連續播放換歌時沿用同一個播放器（loadVideoById），所以換歌後仍保持全螢幕。
    function songFullscreenSupported() {
      return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    }

    function getSongPlayerFrame() {
      try { if (songPlayer && typeof songPlayer.getIframe === 'function') return songPlayer.getIframe(); } catch (e) {}
      return document.querySelector('#songPlayerHolder iframe');
    }

    function exitSongFullscreen() {
      const cur = document.fullscreenElement || document.webkitFullscreenElement;
      if (!cur) return;
      try {
        const p = (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        if (p && p.catch) p.catch(function() {});
      } catch (e) {}
    }

    function toggleSongPlayerFullscreen() {
      if (document.fullscreenElement || document.webkitFullscreenElement) { exitSongFullscreen(); return; }
      const f = getSongPlayerFrame();
      if (!f) return;
      const req = f.requestFullscreen || f.webkitRequestFullscreen;
      if (!req) return;
      try {
        const p = req.call(f);
        if (p && p.catch) p.catch(function() {});
      } catch (e) {}
    }

    function playNextSongInQueue() {
      if (!songPlayerQueue || songPlayerQueue.length === 0) return;
      if (songPlayerQueueIndex + 1 < songPlayerQueue.length) {
        openSongPlayerFromQueue(songPlayerQueueIndex + 1);
      } else if (songRepeatList) {
        if (songShuffle && songPlayerQueue.length > 1) {
          songPlayerQueue = shuffleArray(songPlayerQueue.slice());
        }
        openSongPlayerFromQueue(0);
        showToast(t('ui.songLoopRestart'), '🎵');
      } else {
        showToast(t('ui.songLastInList'), 'ℹ️');
      }
    }

    function playPrevSongInQueue() {
      if (!songPlayerQueue || songPlayerQueue.length === 0) return;
      if (songPlayerQueueIndex > 0) {
        openSongPlayerFromQueue(songPlayerQueueIndex - 1);
      } else if (songRepeatList) {
        openSongPlayerFromQueue(songPlayerQueue.length - 1);
      } else {
        showToast(t('ui.songFirstInList'), 'ℹ️');
      }
    }

    function destroySongPlayer() {
      songPlayerToken++;
      if (songPlayer && typeof songPlayer.destroy === 'function') {
        try { songPlayer.destroy(); } catch (e) {}
      }
      songPlayer = null;
      songPlayerReady = false;
      const holder = document.getElementById('songPlayerHolder');
      if (holder) holder.innerHTML = '';
    }

    function showSongPlayerError(show) {
      const box = document.getElementById('songPlayerError');
      if (box) box.classList.toggle('hidden', !show);
    }

    function mountSongPlayerFallback(vid) {
      songPlayerUsingFallback = true;
      const holder = document.getElementById('songPlayerHolder');
      if (!holder) return;
      holder.innerHTML = '';
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + vid + '?autoplay=1&rel=0&playsinline=1' + (songRepeatList ? '&loop=1&playlist=' + vid : '');
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.setAttribute('allowfullscreen', '');
      f.title = 'YouTube 播放器';
      holder.appendChild(f);
    }

    // 若當前歌曲沒有時長，從播放器讀取並更新畫面
    function fillSongDurationFromPlayer(p) {
      try {
        if (songPlayerCurrent && !songPlayerCurrent.duration) {
          const d = p.getDuration();
          if (d && !isNaN(d) && d > 0) {
            const sec = Math.round(d);
            const m = Math.floor(sec / 60);
            const s = sec % 60;
            const formatted = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
            songPlayerCurrent.duration = formatted;
            const durEl = document.getElementById('songPlayerDuration');
            if (durEl) {
              durEl.textContent = '⏱️ ' + formatted;
              durEl.classList.remove('hidden');
            }
          }
        }
      } catch (err) {}
    }

    function mountSongPlayer(vid) {
      // 連續播放：已有就緒的播放器時，直接用同一個播放器載入下一首。
      // iPhone Safari 只允許「使用者點擊過的播放器」自動開始播放；銷毀重建會失去這個許可，
      // 結果換歌後停在第一格、要再手動按播放。
      if (vid && songPlayer && songPlayerReady && !songPlayerUsingFallback && typeof songPlayer.loadVideoById === 'function') {
        showSongPlayerError(false);
        try {
          songPlayer.loadVideoById(vid);
          return;
        } catch (err) {
          // 換歌失敗就退回銷毀重建
        }
      }
      destroySongPlayer();
      songPlayerUsingFallback = false;
      showSongPlayerError(false);
      if (!vid) { showSongPlayerError(true); return; }

      const holder = document.getElementById('songPlayerHolder');
      holder.innerHTML = '<div id="songPlayerTarget"></div>';
      const token = songPlayerToken;

      loadYouTubeApi().then(function() {
        if (token !== songPlayerToken) return;
        songPlayer = new YT.Player('songPlayerTarget', {
          host: 'https://www.youtube-nocookie.com',
          width: '100%',
          height: '100%',
          videoId: vid,
          playerVars: { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1 },
          events: {
            onReady: function(e) {
              songPlayerReady = true;
              try { e.target.playVideo(); } catch (err) {}
              fillSongDurationFromPlayer(e.target);
            },
            onStateChange: function(e) {
              if (e.data === YT.PlayerState.PLAYING) fillSongDurationFromPlayer(e.target);
              if (e.data === YT.PlayerState.ENDED) {
                if (songPlayerQueue.length <= 1) {
                  if (songRepeatList) {
                    try { e.target.seekTo(0, true); e.target.playVideo(); } catch (err) {}
                  }
                  return;
                }
                if (songPlayerQueueIndex + 1 < songPlayerQueue.length || songRepeatList) {
                  playNextSongInQueue();
                } else {
                  showToast(t('ui.songAllPlayed'), '🎉');
                }
              }
            },
            onError: function() { showSongPlayerError(true); }
          }
        });
      }).catch(function() {
        if (token !== songPlayerToken) return;
        mountSongPlayerFallback(vid);
      });
    }

    function closeSongPlayer() {
      exitSongFullscreen();
      destroySongPlayer();
      songPlayerCurrent = null;
      showSongPlayerError(false);
      const modal = document.getElementById('songPlayerModal');
      if (modal) modal.classList.add('hidden');
    }

    function handleSongPlayerBackdrop(e) {
      if (e.target && e.target.id === 'songPlayerModal') closeSongPlayer();
    }

    window.addEventListener('keydown', function(e) {
      const m = document.getElementById('songPlayerModal');
      if (m && !m.classList.contains('hidden') && e.key === 'Escape') closeSongPlayer();
    });

    // ---------- 後台：歌曲管理 ----------
    // ---------- 不開放下載：公開資料不含檔案資訊，後台另以登入後的專用動作取得完整資料 ----------
    // state.songs 是公開資料（不開放的歌曲沒有檔名、大小、檔案 ID、下載網址）；後台列表、編輯、儲存一律用 adminSongFull() 合併完整資料，
    // 否則編輯不開放的歌曲會把檔案連結存成空白。
    const adminSongInfo = { map: {}, loaded: false, loading: false };

    function songPublicView(song) {
      const c = Object.assign({}, song);
      if (c.noDownload) { ['fileName', 'fileSize', 'driveFileId', 'downloadUrl'].forEach(function(k) { delete c[k]; }); c.noDownload = true; }
      else delete c.noDownload;
      return c;
    }

    function adminSongFull(song) {
      if (!song) return song;
      const full = adminSongInfo.map[String(song.id)];
      return full ? Object.assign({}, song, full) : song;
    }

    function resetAdminSongInfo() { adminSongInfo.map = {}; adminSongInfo.loaded = false; adminSongInfo.loading = false; }

    // 登入後向後端取完整歌單（需 token）；取得後重畫後台列表。失敗就維持公開資料（儲存時後端也會保留原本的檔案資訊，不會被清空）
    function ensureAdminSongInfo() {
      if (!state.adminPassword || adminSongInfo.loaded || adminSongInfo.loading) return;
      adminSongInfo.loading = true;
      callBackend('adminSongList', { password: state.adminPassword }, function(res) {
        adminSongInfo.loading = false;
        if (res && res.success && Array.isArray(res.songs)) {
          const m = {};
          res.songs.forEach(function(sg) { m[String(sg.id)] = sg; });
          adminSongInfo.map = m; adminSongInfo.loaded = true;
          renderAdminSongsTable();
        }
      }, function() { adminSongInfo.loading = false; });
    }

    // ---------- 批次設定「不開放下載／開放」 ----------
    // 選取歌曲（可跨頁、可用「全選目前篩選結果」），每 5 首送一次後端（每首要調整 Drive，約 1～2 秒；分批避免逾時並顯示進度）。
    const SONG_BATCH_CHUNK = 5;
    const songBatch = { sel: new Set(), pageIds: [], running: false, cancel: false };

    function songBatchFilteredIds() {
      return adminSongsView(state.songs || [], adminLists.songs).map(function(sg) { return String(sg.id); });
    }
    function songBatchToggle(id, on) { if (on) songBatch.sel.add(id); else songBatch.sel.delete(id); songBatchUpdateUI(); }
    function songBatchSelectFiltered() {
      if (songBatch.running) return;
      songBatchFilteredIds().forEach(function(id) { songBatch.sel.add(id); });
      renderAdminSongsTable();
    }
    function songBatchTogglePage(on) {
      if (songBatch.running) return;
      songBatch.pageIds.forEach(function(id) { if (on) songBatch.sel.add(id); else songBatch.sel.delete(id); });
      renderAdminSongsTable();
    }
    function songBatchClear() { if (songBatch.running) return; songBatch.sel.clear(); renderAdminSongsTable(); }

    function songBatchUpdateUI() {
      const n = songBatch.sel.size;
      const inFilter = new Set(songBatchFilteredIds());
      let outside = 0;
      songBatch.sel.forEach(function(id) { if (!inFilter.has(id)) outside++; });
      const cnt = document.getElementById('songBatchCount');
      if (cnt) cnt.textContent = n === 0 ? '尚未選取歌曲' : ('已選 ' + n + ' 首' + (outside > 0 ? '（其中 ' + outside + ' 首不在目前篩選範圍內）' : ''));
      const selAll = document.getElementById('songBatchSelAllBtn');
      if (selAll) { selAll.textContent = '☑ 全選目前篩選結果（' + inFilter.size + ' 首）'; selAll.disabled = songBatch.running; }
      ['songBatchBlockBtn', 'songBatchOpenBtn'].forEach(function(id) { const b = document.getElementById(id); if (b) b.disabled = songBatch.running || n === 0; });
      const clr = document.getElementById('songBatchClearBtn'); if (clr) clr.disabled = songBatch.running || n === 0;
      const pageAll = document.getElementById('songBatchPageAll');
      if (pageAll) {
        const cnt2 = songBatch.pageIds.filter(function(id) { return songBatch.sel.has(id); }).length;
        pageAll.checked = songBatch.pageIds.length > 0 && cnt2 === songBatch.pageIds.length;
        pageAll.indeterminate = cnt2 > 0 && cnt2 < songBatch.pageIds.length;
        pageAll.disabled = songBatch.running;
      }
      document.querySelectorAll('.song-batch-cb').forEach(function(cb) { cb.disabled = songBatch.running; });
    }

    function songBatchStop() { songBatch.cancel = true; }

    function songBatchShowProgress(text, pct) {
      const box = document.getElementById('songBatchProgress'); if (!box) return;
      if (text === null) { box.classList.add('hidden'); return; }
      box.classList.remove('hidden');
      const t1 = document.getElementById('songBatchProgressText'); if (t1) t1.textContent = text;
      const bar = document.getElementById('songBatchProgressBar'); if (bar) bar.style.width = Math.max(0, Math.min(100, pct || 0)) + '%';
    }

    function songBatchShowResult(summary, failures, tone) {
      const box = document.getElementById('songBatchResult'); if (!box) return;
      box.textContent = '';
      box.className = 'rounded-2xl border p-3 text-xs space-y-1 ' + (tone === 'bad' ? 'bg-rose-50 border-rose-200 text-rose-800' : (tone === 'warn' ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-emerald-50 border-emerald-200 text-emerald-800'));
      const head = document.createElement('div'); head.className = 'font-black'; head.textContent = summary; box.appendChild(head);
      failures.slice(0, 20).forEach(function(f) {
        const d = document.createElement('div'); d.className = 'break-words';
        d.textContent = '・' + (f.title || f.id) + '：' + f.error;
        box.appendChild(d);
      });
      if (failures.length > 20) { const m = document.createElement('div'); m.textContent = '…還有 ' + (failures.length - 20) + ' 首失敗'; box.appendChild(m); }
    }

    // 把後端回報的結果即時反映到本機（公開資料與後台完整資料）；全部完成後還會重新載入一次
    function songBatchApplyLocal(results) {
      (results || []).forEach(function(r) {
        const id = String(r.id);
        const full = Object.assign({}, adminSongInfo.map[id] || {}, { noDownload: !!r.noDownload });
        if (adminSongInfo.map[id]) adminSongInfo.map[id] = full;
        const list = state.songs || [];
        const idx = list.findIndex(function(sg) { return String(sg.id) === id; });
        if (idx > -1) list[idx] = songPublicView(Object.assign({}, adminSongFull(list[idx]), { noDownload: !!r.noDownload }));
      });
    }

    function songBatchApply(blocked) {
      if (songBatch.running) return;
      if (!state.adminPassword) { showToast('請先登入管理後台', '⚠️'); return; }
      const ids = Array.from(songBatch.sel);
      if (ids.length === 0) return;
      const msg = blocked
        ? '確定要把選取的 ' + ids.length + ' 首歌曲設為「不開放下載」嗎？\\n\\n・前台不再顯示下載圖示，公開資料也不含下載網址\\n・音樂檔會設為私人，並搬到只有您能開的私人資料夾\\n・之後隨時可以改回開放'
        : '確定要把選取的 ' + ids.length + ' 首歌曲設為「開放下載」嗎？\\n\\n・音樂檔會搬回「唱跳音符」資料夾並設為「知道連結者可檢視」\\n・前台會恢復顯示下載圖示';
      if (!confirm(msg)) return;
      songBatch.running = true; songBatch.cancel = false;
      const box = document.getElementById('songBatchResult'); if (box) box.classList.add('hidden');
      songBatchUpdateUI();
      const tally = { ok: 0, noFile: 0, failed: [] };
      let done = 0, stopped = false, broke = '';
      const finish = function() {
        songBatch.running = false;
        songBatchShowProgress(null);
        songBatch.sel.clear();
        const total = ids.length;
        const word = blocked ? '不開放下載' : '開放下載';
        let summary = (stopped ? '已停止：' : '') + '設為' + word + '：成功 ' + tally.ok + ' 首' + (tally.noFile ? '（其中 ' + tally.noFile + ' 首只有 YouTube，只更新設定）' : '') + '、失敗 ' + tally.failed.length + ' 首' + ((stopped || broke) ? '、未處理 ' + Math.max(0, total - done) + ' 首' : '') + '。';
        if (broke) summary += ' ' + broke;
        if (tally.failed.length && blocked) summary += '（失敗的歌曲仍已從公開資料移除下載網址，但音樂檔可能還是公開；請依下列原因處理後再執行一次。）';
        songBatchShowResult(summary, tally.failed, (tally.failed.length || broke) ? ((tally.ok > 0) ? 'warn' : 'bad') : 'ok');
        showToast(summary, tally.failed.length || broke ? '⚠️' : '✅');
        renderAdminSongsTable();
        loadAppData(true);
      };
      const step = function() {
        if (songBatch.cancel) { stopped = true; finish(); return; }
        if (done >= ids.length) { finish(); return; }
        const chunk = ids.slice(done, done + SONG_BATCH_CHUNK);
        songBatchShowProgress('處理中… 已完成 ' + done + ' / ' + ids.length + ' 首（每首需調整 Drive，請稍候）', done * 100 / ids.length);
        callBackend('adminSongSetAccess', { ids: chunk, blocked: !!blocked, password: state.adminPassword }, function(res) {
          if (!(res && res.success && Array.isArray(res.results))) {
            if (!(res && res.authExpired)) broke = '後端回報失敗：' + friendlyErr(res && res.error);
            else broke = '登入已逾時，請重新登入後再執行。';
            finish(); return;
          }
          res.results.forEach(function(r) {
            if (r.ok) { tally.ok++; if (r.noFile) tally.noFile++; } else tally.failed.push({ id: r.id, title: r.title, error: r.error || '未知原因' });
          });
          songBatchApplyLocal(res.results);
          done += chunk.length;
          renderAdminSongsTable();
          step();
        }, function(err) {
          broke = '連線中斷（' + friendlyErr(err, '逾時') + '），這一批的結果不明；請重新整理後確認再決定要不要重做。';
          finish();
        });
      };
      step();
    }

    function renderAdminSongsTable() {
      ensureAdminSongInfo();
      const tbody = document.getElementById('adminSongsTableBody');
      const countBadge = document.getElementById('adminSongsCountBadge');
      if (!tbody) return;
      const allSongs = state.songs || [];
      if (countBadge) countBadge.textContent = '共 ' + allSongs.length + ' 首歌曲';
      tbody.innerHTML = '';
      adminSongsFillFilters();
      const info = adminListSlice(adminSongsView(allSongs, adminLists.songs), adminLists.songs);
      adminLists.songs.page = info.page;
      adminListRenderPager('songs', info, allSongs.length);

      if (info.total === 0) {
        songBatch.pageIds = [];
        songBatchUpdateUI();
        tbody.innerHTML = '<tr><td colspan="6" class="py-8 text-center text-slate-500">' + (allSongs.length === 0 ? '目前尚無歌曲，請於上方表單新增！' : '沒有符合條件的歌曲') + '</td></tr>';
        return;
      }

      songBatch.pageIds = info.rows.map(function(sg) { return String(sg.id); });
      info.rows.forEach(function(song) {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50/80 transition-colors';
        const thumb = getSongThumbUrl(song);
        const fullSong = adminSongFull(song);
        const lockBadge = fullSong.noDownload ? ' <span class="admin-song-lock inline-block text-[0.6875rem] font-extrabold text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded-full whitespace-nowrap">🔒 不開放下載</span>' : '';
        const fileCell = (fullSong.downloadUrl
          ? '<a href="' + (escUrl(fullSong.downloadUrl) || '#') + '" target="_blank" rel="noopener noreferrer" class="text-emerald-700 font-bold hover:underline">✅ ' + songEsc(fullSong.fileName || '已上傳') + '</a>' + (fullSong.fileSize ? '<div class="text-[0.6875rem] text-slate-500">' + formatSongBytes(fullSong.fileSize) + '</div>' : '')
          : '<span class="text-slate-500">— 未上傳</span>') + lockBadge;
        tr.innerHTML =
          '<td class="py-2.5 px-3"><input type="checkbox" class="song-batch-cb accent-fuchsia-600 w-6 h-6" aria-label="選取這首歌曲"></td>' +
          '<td class="py-2.5 px-3">' + (thumb ? '<img src="' + escUrl(thumb) + '" class="w-16 aspect-video object-cover rounded-lg border border-slate-200">' : '') + '</td>' +
          '<td class="py-2.5 px-3 whitespace-nowrap"><span class="' + getSongCategoryBadgeClass(song.category) + ' px-2.5 py-0.5 rounded-full text-[0.6875rem] font-extrabold inline-block">' + songEsc(song.category || '未分類') + '</span></td>' +
          '<td class="admin-cards-main py-2.5 px-3 font-bold text-slate-800"><div class="line-clamp-2">' + songEsc(song.title) + '</div>' + (song.duration ? '<div class="text-[0.6875rem] text-slate-500 font-semibold mt-0.5">⏱️ ' + songEsc(formatSongDuration(song.duration)) + '</div>' : '') + '</td>' +
          '<td class="py-2.5 px-3">' + fileCell + '</td>' +
          '<td class="admin-cards-ops py-2.5 px-3 text-right whitespace-nowrap space-x-1.5"></td>';

        const batchCb = tr.querySelector('.song-batch-cb');
        batchCb.checked = songBatch.sel.has(String(song.id));
        batchCb.addEventListener('change', function() { songBatchToggle(String(song.id), batchCb.checked); });
        const ops = tr.lastElementChild;
        const editBtn = actBtnEl('edit', function() { editSongInAdmin(song.id); });
        const delBtn = actBtnEl('del', function() { deleteSongInAdmin(song.id, song.title); });
        const grp = document.createElement('div');
        grp.className = 'inline-flex items-center gap-1.5';
        grp.appendChild(editBtn);
        grp.appendChild(delBtn);
        ops.appendChild(grp);
        tbody.appendChild(tr);
      });
      songBatchUpdateUI();
    }

    function onSongYoutubeInput() {
      const url = document.getElementById('songForm-youtube').value.trim();
      const id = getYouTubeIdFromUrl(url);
      const wrap = document.getElementById('songForm-thumbPreview');
      const img = document.getElementById('songForm-thumbImg');
      const msg = document.getElementById('songForm-youtubeMsg');
      if (!url) {
        wrap.classList.add('hidden');
        msg.textContent = '';
        return;
      }
      if (id) {
        img.src = 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg';
        wrap.classList.remove('hidden');
        msg.textContent = '✅ 已辨識影片 ID：' + id;
        msg.className = 'text-[0.6875rem] text-emerald-600 font-bold mt-1';
      } else {
        wrap.classList.add('hidden');
        msg.textContent = '⚠️ 無法辨識這個 YouTube 連結';
        msg.className = 'text-[0.6875rem] text-rose-600 font-bold mt-1';
      }
    }

    function setSongFormFileStatus(existing) {
      const el = document.getElementById('songForm-fileStatus');
      if (!el) return;
      if (songFormSelectedFile) {
        el.innerHTML = '已選取新檔案：<b>' + songEsc(songFormSelectedFile.name) + '</b>（' + formatSongBytes(songFormSelectedFile.size) + '）';
        el.className = 'text-xs font-bold text-emerald-600 mt-2';
      } else if (existing && existing.downloadUrl) {
        el.innerHTML = '目前檔案：<a href="' + (escUrl(existing.downloadUrl) || '#') + '" target="_blank" rel="noopener noreferrer" class="underline text-fuchsia-700">' + songEsc(existing.fileName || '已上傳的音樂檔') + '</a>' +
          (existing.fileSize ? '（' + formatSongBytes(existing.fileSize) + '）' : '') + '　未重新選擇檔案時，將保留原本的檔案連結';
        el.className = 'text-xs font-bold text-slate-600 mt-2';
      } else {
        el.textContent = '尚未上傳音樂檔（選填，上傳後前台才會出現下載圖示）';
        el.className = 'text-xs text-slate-400 mt-2';
      }
    }

    function handleSongFileChosen(e) {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      if (f.size > SONG_MAX_FILE_BYTES) {
        showToast('檔案超過 ' + formatSongBytes(SONG_MAX_FILE_BYTES) + '，請壓縮後再上傳', '⚠️');
        e.target.value = '';
        songFormSelectedFile = null;
      } else {
        songFormSelectedFile = f;
        // 讀歌曲長度用的暫時播放器：讀完（或讀不到）就釋放暫時網址，不要一直占著檔案（之後上傳還要再讀一次同一個檔案）
        if (songTempAudioUrl) { try { URL.revokeObjectURL(songTempAudioUrl); } catch (err) {} songTempAudioUrl = ''; }
        try {
          const tempUrl = URL.createObjectURL(f);
          songTempAudioUrl = tempUrl;
          const tempAudio = new Audio(tempUrl);
          const releaseTemp = function() { try { URL.revokeObjectURL(tempUrl); } catch (err) {} if (songTempAudioUrl === tempUrl) songTempAudioUrl = ''; };
          tempAudio.onerror = releaseTemp;
          tempAudio.onloadedmetadata = function() {
            releaseTemp();
            if (tempAudio.duration && !isNaN(tempAudio.duration) && tempAudio.duration > 0) {
              const sec = Math.round(tempAudio.duration);
              const m = Math.floor(sec / 60);
              const s = sec % 60;
              const formatted = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
              const durEl = document.getElementById('songForm-duration');
              if (durEl && !durEl.value) durEl.value = formatted;
            }
          };
        } catch (err) {}
      }
      const existing = songFormEditingId ? adminSongFull((state.songs || []).find(function(s) { return String(s.id) === String(songFormEditingId); })) : null;
      setSongFormFileStatus(existing);
    }

    // ---------- 歌曲表單的模式（新增／編輯既有）----------
    // 歌曲有音樂檔（「不開放下載」會搬移檔案、改權限），兩首歌不能共用同一個音樂檔，所以這裡**沒有**「另存為新」與「複製」，
    // 只有：模式橫幅與顏色、更新前列出差異並確認（含「不開放下載」的變更）、沒有變更就不送出、未儲存內容的防呆。
    const songFormState = { mode: 'new', baseId: '', baseTitle: '', baseline: null };
    const SONG_FORM_FIELDS = [['youtube', 'YouTube 連結'], ['title', '歌名'], ['category', '類別'], ['duration', '時長'], ['noDownload', '不開放下載'], ['newFile', '音樂檔']];
    const SONG_FORM_CFG = {
      card: 'songFormCard', banner: 'songFormModeBanner', text: 'songFormModeText', save: 'songFormSaveBtn',
      texts: {
        new: function() { return '➕ 新增歌曲：儲存後會建立一首新的歌曲'; },
        edit: function(nm) { return '✏️ 正在編輯既有歌曲「' + nm + '」：按「更新原歌曲」會修改這首原本的內容（要新增另一首，請先按「取消編輯」）'; }
      },
      saveLabels: { new: '➕ 新增這首歌曲', edit: '💾 更新原歌曲' }
    };

    function songFormSnapshot() {
      const v = function(id) { return (document.getElementById(id) || {}).value || ''; };
      const nd = document.getElementById('songForm-noDownload');
      return { youtube: v('songForm-youtube').trim(), title: v('songForm-title').trim(), category: v('songForm-category'), duration: v('songForm-duration').trim(), noDownload: (nd && nd.checked) ? '是' : '否', newFile: songFormSelectedFile ? ('已選取：' + songFormSelectedFile.name) : '' };
    }

    function songFormDirty() {
      return formFieldDiff(SONG_FORM_FIELDS, songFormState.baseline || { youtube: '', title: '', category: (document.getElementById('songForm-category') || {}).value || '', duration: '', noDownload: '否', newFile: '' }, songFormSnapshot()).length > 0;
    }

    function confirmDiscardSong() {
      if (!songFormDirty()) return true;
      return confirm('目前表單有尚未儲存的內容，確定要放棄嗎？');
    }

    function setSongFormMode(mode, song) {
      songFormState.mode = mode;
      songFormState.baseId = song && song.id !== undefined ? String(song.id) : '';
      songFormState.baseTitle = song ? String(song.title || '') : '';
      formModeApply(SONG_FORM_CFG, mode, songFormState.baseTitle);
      songFormState.baseline = songFormSnapshot();
    }

    // 使用者按「取消編輯」／「清空」：有未儲存的內容先確認；程式內部（儲存完成後重設表單）改呼叫 clearSongForm()
    function clearSongFormGuarded() {
      if (songSaving) return;
      if (!confirmDiscardSong()) return;
      clearSongForm();
    }

    function clearSongForm() {
      if (songSaving) return;
      songFormEditingId = '';
      songFormSelectedFile = null;
      ['songForm-youtube', 'songForm-title', 'songForm-duration'].forEach(function(id) { const el = document.getElementById(id); if (el) el.value = ''; });
      const fi = document.getElementById('songForm-fileInput');
      if (fi) fi.value = '';
      const ndBox0 = document.getElementById('songForm-noDownload'); if (ndBox0) ndBox0.checked = false;
      const sel = document.getElementById('songForm-category');
      if (sel && sel.options.length > 0) sel.selectedIndex = 0;
      document.getElementById('songFormTitle').textContent = '新增歌曲';
      document.getElementById('songFormCancelBtn').classList.add('hidden');
      onSongYoutubeInput();
      setSongFormFileStatus(null);
      resetSongProgress();
      setSongFormMode('new');
    }

    function editSongInAdmin(id) {
      const song = adminSongFull((state.songs || []).find(function(s) { return String(s.id) === String(id); }));
      if (!song || songSaving) return;
      if (!confirmDiscardSong()) return;
      songFormEditingId = song.id;
      const ndEl = document.getElementById('songForm-noDownload'); if (ndEl) ndEl.checked = !!song.noDownload;
      songFormSelectedFile = null;
      document.getElementById('songForm-youtube').value = song.youtubeUrl || '';
      document.getElementById('songForm-title').value = song.title || '';
      const durEl = document.getElementById('songForm-duration');
      if (durEl) durEl.value = song.duration ? formatSongDuration(song.duration) : '';
      const sel = document.getElementById('songForm-category');
      if (sel) {
        if (song.category && Array.prototype.every.call(sel.options, function(o) { return o.value !== song.category; })) {
          const opt = document.createElement('option');
          opt.value = song.category;
          opt.textContent = song.category;
          sel.appendChild(opt);
        }
        sel.value = song.category || (sel.options[0] ? sel.options[0].value : '');
      }
      const fi = document.getElementById('songForm-fileInput');
      if (fi) fi.value = '';
      document.getElementById('songFormTitle').textContent = '編輯歌曲：' + (song.title || '');
      document.getElementById('songFormCancelBtn').classList.remove('hidden');
      onSongYoutubeInput();
      setSongFormFileStatus(song);
      resetSongProgress();
      setSongFormMode('edit', song);
      const card = document.getElementById('songFormCard');
      adminFocusCard(card);
    }

    function resetSongProgress() {
      if (songUploadTimer) { clearInterval(songUploadTimer); songUploadTimer = null; }
      const box = document.getElementById('songUploadProgressBox');
      if (box) box.classList.add('hidden');
    }

    function setSongProgress(pct, status, eta, isError) {
      const box = document.getElementById('songUploadProgressBox');
      if (box) box.classList.remove('hidden');
      document.getElementById('songUploadBar').style.width = pct + '%';
      document.getElementById('songUploadBar').className = 'h-full rounded-full transition-all duration-300 ' + (isError ? 'bg-rose-500' : 'bg-fuchsia-500');
      document.getElementById('songUploadPercent').textContent = pct + '%';
      document.getElementById('songUploadStatus').textContent = status;
      document.getElementById('songUploadEta').textContent = eta || '';
    }

    function startSongProgressEstimate(sizeBytes) {
      const startedAt = Date.now();
      // 預估：實際速度取決於網路與 Google 伺服器，約以每 MB 3.5 秒估算
      const estMs = Math.max(6000, (sizeBytes / (1024 * 1024)) * 3500);
      if (songUploadTimer) clearInterval(songUploadTimer);
      songUploadTimer = setInterval(function() {
        const elapsed = Date.now() - startedAt;
        const ratio = 1 - Math.exp(-2.2 * elapsed / estMs);
        const pct = Math.min(95, Math.round(8 + ratio * 87));
        const remain = Math.max(1, Math.round((estMs - elapsed) / 1000));
        setSongProgress(pct, '正在上傳至 Google Drive 並寫入資料庫…（預估進度）',
          elapsed < estMs ? ('預估剩餘約 ' + remain + ' 秒') : '快完成了，請稍候，請勿關閉網頁…');
      }, 300);
    }

    function songBeforeUnload(e) { e.preventDefault(); e.returnValue = ''; }

    function setSongSaving(on) {
      songSaving = on;
      const btn = document.getElementById('songFormSaveBtn');
      if (btn) {
        btn.disabled = on;
        btn.classList.toggle('opacity-50', on);
      }
      if (on) window.addEventListener('beforeunload', songBeforeUnload);
      else window.removeEventListener('beforeunload', songBeforeUnload);
    }

    function upsertLocalSong(song) {
      const list = state.songs || [];
      const idx = list.findIndex(function(s) { return String(s.id) === String(song.id); });
      // 完整資料放後台用的 adminSongInfo；公開的 state.songs 只放公開檢視（不開放下載的歌曲不帶檔案資訊）
      adminSongInfo.map[String(song.id)] = Object.assign({}, adminSongInfo.map[String(song.id)] || {}, song);
      const pub = songPublicView(idx > -1 ? Object.assign({}, list[idx], song) : song);
      if (idx > -1) list[idx] = pub;
      else list.push(pub);
      state.songs = list;
      applySongFilters();
      renderAdminSongsTable();
    }

    function finishSongSave(res, songData, uploaded, isUpdate) {
      if (songUploadTimer) { clearInterval(songUploadTimer); songUploadTimer = null; }
      setSongSaving(false);
      if (res && res.success) {
        const merged = Object.assign({}, songData, { id: res.songId || songData.id });
        if (uploaded) {
          merged.fileName = res.fileName || merged.fileName;
          merged.fileSize = res.fileSize || merged.fileSize;
          merged.driveFileId = res.fileId || merged.driveFileId;
          merged.downloadUrl = res.downloadUrl || merged.downloadUrl;
        }
        upsertLocalSong(merged);
        setSongProgress(100, uploaded ? '✅ 上傳完成，已寫入資料庫！' : '✅ 已儲存！', '');
        showToast((isUpdate ? '已更新原歌曲「' : '已新增歌曲「') + (songData.title || '') + '」', '🎉');
        if (res.warning) showToast(res.warning, '⚠️');
        setTimeout(function() { clearSongForm(); }, 1200);
        loadAppData(true);
      } else {
        const err = res ? (res.error || '儲存失敗') : '伺服器沒有回應';
        setSongProgress(100, '❌ ' + err, '', true);
        showToast('儲存失敗：' + err, '❌');
      }
    }

    // 瀏覽器讀不到本機的音樂檔（還沒送出任何東西）：常見原因是檔案還在 iCloud 沒下載、被移動或損毀。
    // 說清楚怎麼辦，並清掉已選的檔案，免得再按儲存又拿同一個壞檔案。
    var SONG_READ_FAIL_MSG = '讀不到這個音樂檔。請確認檔案還在原位置、已從 iCloud 下載完成、能正常播放，再重新選取；或先不選檔案，只用 YouTube 新增（資料庫沒有被修改）';
    function failSongSave(err, readFailed) {
      if (songUploadTimer) { clearInterval(songUploadTimer); songUploadTimer = null; }
      setSongSaving(false);
      const m = (err && err.message) ? err.message : String(err || '連線逾時');
      if (readFailed) {
        setSongProgress(100, '❌ ' + m, '', true);
        showToast('讀不到這個音樂檔，請重新選取', '❌');
        return;
      }
      setSongProgress(100, '❌ ' + m + '（資料庫可能未更新，請重新整理確認後再試）', '', true);
      showToast('連線失敗：' + m, '❌');
    }

    // 把音樂檔讀成 base64。先用 FileReader；Safari 偶爾對同一個檔案回報 NotReadableError（原因未確認），失敗時改用 file.arrayBuffer() 重試一次。
    // 兩種都失敗就回報兩個錯誤代碼（例如 NotReadableError→NotFoundError），方便判斷。
    function readSongFileBase64(file, onProgress, onDone, onFail) {
      function viaBuffer(firstErr) {
        if (!file.arrayBuffer) { onFail(firstErr || { name: 'Unknown' }); return; }
        file.arrayBuffer().then(function(buf) {
          const bytes = new Uint8Array(buf);
          let bin = '';
          for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
          onDone(btoa(bin));
        }, function(err2) {
          onFail({ name: ((firstErr && firstErr.name) || 'Unknown') + '→' + ((err2 && err2.name) || 'Unknown') });
        });
      }
      const reader = new FileReader();
      reader.onprogress = function(ev) { if (ev.lengthComputable) onProgress(ev.loaded, ev.total); };
      reader.onerror = function() { viaBuffer(reader.error); };
      reader.onabort = function() { viaBuffer(reader.error || { name: 'AbortError' }); };
      reader.onload = function(ev) { onDone(String(ev.target.result).split(',')[1]); };
      reader.readAsDataURL(file);
    }

    function songFileReadFailed(err) {
      songFormSelectedFile = null;
      const fi = document.getElementById('songForm-fileInput');
      if (fi) fi.value = '';
      const existing = songFormEditingId ? adminSongFull((state.songs || []).find(function(s) { return String(s.id) === String(songFormEditingId); })) : null;
      setSongFormFileStatus(existing);
      failSongSave(new Error(SONG_READ_FAIL_MSG + (err && err.name ? '（錯誤代碼：' + err.name + '）' : '')), true);
    }

    function handleSaveSong(e) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      if (songSaving) return;
      if (!state.adminPassword) { showToast('請先登入管理後台', '⚠️'); return; }

      const youtubeUrl = document.getElementById('songForm-youtube').value.trim();
      const title = document.getElementById('songForm-title').value.trim();
      const category = document.getElementById('songForm-category').value;
      const durInput = document.getElementById('songForm-duration');
      const duration = durInput ? formatSongDuration(durInput.value.trim()) : '';
      if (!youtubeUrl || !getYouTubeIdFromUrl(youtubeUrl)) { showToast('請輸入正確的 YouTube 連結', '⚠️'); return; }
      if (!title) { showToast('請輸入歌名', '⚠️'); return; }
      if (!category) { showToast('請選擇類別（類別可於試算表 SongCategories 新增）', '⚠️'); return; }

      const existing = songFormEditingId ? adminSongFull((state.songs || []).find(function(s) { return String(s.id) === String(songFormEditingId); })) : null;
      const ndBox = document.getElementById('songForm-noDownload');
      const noDownload = !!(ndBox && ndBox.checked);
      const songData = {
        id: songFormEditingId || '',
        category: category,
        title: title,
        youtubeUrl: youtubeUrl,
        youtubeId: getYouTubeIdFromUrl(youtubeUrl),
        duration: duration || (existing ? (existing.duration || '') : ''),
        fileName: existing ? (existing.fileName || '') : '',
        fileSize: existing ? (existing.fileSize || '') : '',
        driveFileId: existing ? (existing.driveFileId || '') : '',
        downloadUrl: existing ? (existing.downloadUrl || '') : '',
        noDownload: noDownload
      };

      // 編輯既有歌曲：列出將被修改的欄位並確認；沒有任何變更就不送出
      const isUpdate = !!existing && songFormState.mode === 'edit';
      if (isUpdate) {
        const diffs = formFieldDiff(SONG_FORM_FIELDS, songFormState.baseline, songFormSnapshot());
        if (diffs.length === 0) { showToast('沒有任何變更，原歌曲維持不變', 'ℹ️'); return; }
        if (!formDiffConfirm('歌曲', songFormState.baseTitle, diffs, '')) return;
      }

      // 已有相同檔案（檔名與大小一致）就沿用原連結，不重複上傳
      let needUpload = false;
      if (songFormSelectedFile) {
        const same = existing && existing.downloadUrl &&
          songFormSelectedFile.name === existing.fileName &&
          Number(songFormSelectedFile.size) === Number(existing.fileSize);
        needUpload = !same;
        if (same) showToast('選取的檔案與目前檔案相同，將沿用原連結，不重複上傳', 'ℹ️');
      }

      setSongSaving(true);
      if (!needUpload) {
        setSongProgress(30, '正在寫入資料庫…', '');
        callBackend('saveSong', { songData: songData, password: state.adminPassword },
          function(res) { finishSongSave(res, songData, false, isUpdate); }, failSongSave);
        return;
      }

      const file = songFormSelectedFile;
      setSongProgress(1, '正在讀取音樂檔…', '');
      readSongFileBase64(file, function(loaded, total) {
        setSongProgress(Math.max(1, Math.round(loaded / total * 8)), '正在讀取音樂檔…', '');
      }, function(base64) {
        startSongProgressEstimate(file.size);
        callBackend('uploadSong', {
          meta: { id: songData.id, category: category, title: title, youtubeUrl: youtubeUrl, duration: songData.duration, noDownload: noDownload },
          file: { name: file.name, mimeType: file.type || 'audio/mpeg', base64: base64 },
          password: state.adminPassword
        }, function(res) { finishSongSave(res, songData, true, isUpdate); }, failSongSave);
      }, function(err) { songFileReadFailed(err); });
    }

    function deleteSongInAdmin(id, title) {
      if (!confirm('確定要自清單刪除「' + (title || '') + '」嗎？\\n（Google Drive 內的音樂檔不會被刪除）')) return;
      const prev = state.songs;
      state.songs = (state.songs || []).filter(function(s) { return String(s.id) !== String(id); });
      applySongFilters();
      renderAdminSongsTable();
      if (String(songFormEditingId) === String(id)) clearSongForm();
      callBackend('deleteSong', { id: id, password: state.adminPassword }, function(res) {
        if (res && res.success) {
          showToast(res.message || '已刪除', '🗑️');
          loadAppData(true);
        } else {
          state.songs = prev;
          applySongFilters();
          renderAdminSongsTable();
          showToast('刪除失敗：' + (res ? res.error : '未知錯誤'), '❌');
        }
      }, function(err) {
        state.songs = prev;
        applySongFilters();
        renderAdminSongsTable();
        showToast('刪除失敗：' + friendlyErr(err, '連線逾時'), '❌');
      });
    }

    // ==================== 管理後台邏輯 (ADMIN) ====================
    function doAdminLogin() {
      const input = document.getElementById('adminPasswordInput');
      const pwd = input.value.trim();
      if (!pwd) {
        showToast('請輸入密碼！', '⚠️');
        return;
      }

      showToast('驗證中...', '⏳');

      callBackend('verifyPassword', { password: pwd, deviceKey: readDeviceKey() }, res => {
        if (res && res.success && res.token) {
          saveDeviceKey(res.deviceKey);
          state.adminPassword = res.token;
          try { sessionStorage.setItem(ADMIN_TOKEN_KEY, res.token); } catch (e) {}
          input.value = '';
          showAdminDashboard();
          renderDocsList();
          showToast('歡迎登入管理後台！', '🎉');
        } else {
          showToast((res && res.error) || '密碼不正確，請重新輸入！', res && res.locked ? '🔒' : '❌');
        }
      }, err => {
        showToast('無法連線驗證，請檢查網路後再試！', '❌');
      });
    }

    function showAdminDashboard() {
      document.getElementById('adminLoginCard').classList.add('hidden');
      document.getElementById('adminDashboard').classList.remove('hidden');
      renderAdminEventsTable();
      try { renderAdminReminders(); } catch (e) {}
      updateAlbumPreviewName();
      updateAdminAuthUI();
    }

    // 清除本機登入狀態並回到登入畫面（不呼叫後端、不顯示登出訊息）
    function clearAdminSession() {
      state.adminPassword = '';
      resetAdminSongInfo();
      try { sessionStorage.removeItem(ADMIN_TOKEN_KEY); localStorage.removeItem('nobel_a_admin_pwd'); sessionStorage.removeItem('nobel_a_admin_pwd'); } catch (e) {}
      const pwdInput = document.getElementById('adminPasswordInput');
      if (pwdInput) pwdInput.value = '';
      document.getElementById('adminLoginCard').classList.remove('hidden');
      document.getElementById('adminDashboard').classList.add('hidden');
      renderDocsList();
      updateAdminAuthUI();
    }

    function doAdminLogout() {
      const tok = state.adminPassword;
      clearAdminSession();
      if (tok) callBackend('logout', { password: tok }, function() {}, function() {});
      showToast('已安全登出系統管理員', '👋');
    }

    // 後端回報登入已逾時／無效：回到登入畫面並明確告知
    function handleAuthExpired(msg) {
      if (!state.adminPassword && !readStoredToken()) return;
      clearAdminSession();
      showToast(msg || '登入已逾時，請重新登入。', '🔒');
    }

    function updateAdminAuthUI() {
      let pwd = state.adminPassword;
      if (!pwd) {
        try {
          pwd = readStoredToken() || '';
          if (pwd) state.adminPassword = pwd;
        } catch (e) {}
      }
      const isAdmin = !!pwd;
      const statusEl = document.getElementById('globalAdminStatus');
      if (statusEl) {
        if (isAdmin) {
          statusEl.classList.remove('hidden');
          statusEl.classList.add('flex');
        } else {
          statusEl.classList.add('hidden');
          statusEl.classList.remove('flex');
        }
      }
      if (typeof updateMobileSheetAuthUI === 'function') updateMobileSheetAuthUI();
    }

    const adminGroupLast = {};   // 各組上次停留的子頁籤（只在這次開啟頁面期間記住）
    function adminGroupOf(subtab) {
      for (const g in ADMIN_SUBTAB_GROUPS) { if (ADMIN_SUBTAB_GROUPS[g].indexOf(subtab) !== -1) return g; }
      return 'daily';
    }
    function switchAdminGroup(group) {
      const subs = ADMIN_SUBTAB_GROUPS[group];
      if (!subs) return;
      const last = adminGroupLast[group];
      switchAdminSubtab(subs.indexOf(last) !== -1 ? last : subs[0]);
    }

    function switchAdminSubtab(subtab) {
      state.currentAdminSubtab = subtab;
      if (VALID_ADMIN_SUBTABS.indexOf(subtab) !== -1) saveUiLocation(SAVED_SUBTAB_KEY, subtab);
      const group = adminGroupOf(subtab);
      adminGroupLast[group] = subtab;
      document.querySelectorAll('.admin-group-btn').forEach(btn => {
        const on = btn.id === 'adminGroupBtn-' + group;
        btn.className = 'admin-group-btn flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl border text-sm font-black whitespace-nowrap tap-bounce ' +
          (on ? 'bg-slate-800 border-slate-800 text-white shadow-xs' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50');
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      document.querySelectorAll('.admin-panel').forEach(p => p.classList.add('hidden'));
      document.querySelectorAll('.admin-subtab-btn').forEach(btn => {
        btn.className = 'admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap' +
          (btn.getAttribute('data-group') === group ? '' : ' hidden');
      });

      const targetPanel = document.getElementById(\`adminPanel-\${subtab}\`);
      const targetBtn = document.getElementById(\`adminSubtabBtn-\${subtab}\`);
      if (targetPanel) targetPanel.classList.remove('hidden');
      if (targetBtn) targetBtn.className = 'admin-subtab-btn px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold bg-peach-600 text-white shadow-xs whitespace-nowrap';
      document.querySelectorAll('.admin-subtab-btn').forEach(function(btn) { btn.setAttribute('aria-pressed', btn === targetBtn ? 'true' : 'false'); });

      if (subtab === 'events') renderAdminEventsTable();
      if (subtab === 'spotlight') renderAdminSpotlightsList();
      if (subtab === 'uploadDoc') renderAdminDocsList();
      if (subtab === 'tasks') renderAdminTasksList();
      if (subtab === 'transition') renderAdminTransition();
      if (subtab === 'uploadPhoto') {
        if (state.cachedAlbums.length === 0) refreshAlbumsNow();
        else renderAdminAlbumsTable();
      }
      if (subtab === 'settings') loadSettingsToForm();
      if (subtab === 'mobileNav') renderMobileNavSettings();
      if (subtab === 'siteTitles') renderSiteTitlesForm();
      if (subtab === 'translations') mapAdminOpen();
      if (subtab === 'songs') {
        renderSongCategoriesUI();
        renderAdminSongsTable();
      }
      if (subtab === 'themes') {
        renderAdminThemesList();
      }
    }

    // 後台行事曆管理
    // forceNew＝true（「另存為新活動」）：一律建立新編號，原活動完全不動
    function handleSaveEvent(e, forceNew) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      const evId = forceNew ? '' : document.getElementById('eventForm-id').value;
      const existing = evId ? state.events.find(x => x.id === evId) : null;
      // 範本（編輯中的原活動，或「複製」的來源）：沿用它的主題欄位
      const baseEvent = existing || (eventFormState.baseId ? state.events.find(x => x.id === eventFormState.baseId) : null);
      const themeVal = baseEvent && baseEvent.theme ? baseEvent.theme : '主題活動：人與自己／人與他人概念';

      const catMajorInput = (document.getElementById('eventForm-categoryMajor').value || '').trim();
      const catMinorInput = (document.getElementById('eventForm-categoryMinor').value || '').trim();
      const targetVal = getCheckedValues('eventForm-target');

      // 若為既有活動且大項未選，自動保護沿用既有大項，絕不無故覆蓋或遺失
      const catMajorFinal = catMajorInput || (existing ? (existing.categoryMajor || existing.category || '') : '');

      const eventData = {
        id: evId || ('EV-' + Date.now()),
        date: document.getElementById('eventForm-date').value,
        endDate: document.getElementById('eventForm-endDate').value,
        title: document.getElementById('eventForm-title').value,
        calendarPrompt: document.getElementById('eventForm-calendarPrompt').value.trim(),
        target: targetVal,
        categoryMajor: catMajorFinal,
        categoryMinor: catMinorInput,
        timeLocation: document.getElementById('eventForm-timeLocation').value,
        description: document.getElementById('eventForm-description').value,
        theme: themeVal,
        stamp: !!document.getElementById('eventForm-stamp').checked
      };

      if (!eventData.date || !eventData.title || !eventData.target) {
        showToast('請填寫必填欄位 (日期、標題、對象)', '⚠️');
        return;
      }

      if (!eventData.categoryMajor) {
        showToast('請選擇活動類別 (大項)', '⚠️');
        return;
      }

      // 更新既有活動：先列出「哪些欄位會被改掉」讓使用者確認；沒有任何改動就不送出
      const isUpdate = !!existing;
      if (isUpdate) {
        const diffs = eventFormDiff(eventFormState.baseline, eventFormSnapshot());
        if (diffs.length === 0) {
          showToast('沒有任何變更，原活動維持不變', 'ℹ️');
          return;
        }
        const lines = diffs.map(function(d) { return '・' + d.label + '：' + d.from + ' → ' + d.to; }).join('\\n');
        if (!confirm('即將修改原活動「' + (existing.title || '') + '」：\\n\\n' + lines + '\\n\\n確定要更新嗎？\\n（若想保留原活動、另存成新的，請按「取消」，再按「另存為新活動」）')) return;
      }

      showToast('儲存中...', '⏳');

      // 立即更新本機 state 與 localStorage
      const existingIdx = state.events.findIndex(x => x.id === eventData.id);
      if (existingIdx >= 0) {
        state.events[existingIdx] = eventData;
      } else {
        state.events.push(eventData);
      }
      try {
        localStorage.setItem('nobel_a_events_custom', JSON.stringify(state.events));
      } catch (err) {}

      clearEventForm();
      renderAdminEventsTable();
      renderCalendar();
      renderSelectedDayDetails(state.selectedDateStr);

      callBackend('saveEvent', { data: eventData, password: state.adminPassword }, res => {
        if (res && res.success) {
          showToast((isUpdate ? '已更新原活動「' : '已新增活動「') + eventData.title + '」', '✅');
          loadAppData();
        } else {
          showToast('活動已套用於前台！', '✅');
        }
      }, err => {
        showToast('活動已儲存於前台！', '✅');
      });
    }

    function clearEventForm() {
      document.getElementById('eventForm-id').value = '';
      document.getElementById('eventForm-date').value = '';
      document.getElementById('eventForm-endDate').value = '';
      document.getElementById('eventForm-title').value = '';
      document.getElementById('eventForm-calendarPrompt').value = '';
      setCheckedValues('eventForm-target', '');
      document.getElementById('eventForm-categoryMajor').value = '';
      document.getElementById('eventForm-categoryMinor').value = '';
      document.getElementById('eventForm-timeLocation').value = '';
      document.getElementById('eventForm-description').value = '';
      document.getElementById('eventForm-stamp').checked = false;
      setEventFormMode('new');
    }

    // ---------- 列上操作按鈕（全站統一：純圖示，沒有文字標籤）----------
    // 預覽＝眼睛、編輯＝鉛筆、複製＝兩張重疊、再次上架＝循環箭頭、刪除＝垃圾桶。平常一律中性灰，滑過才依功能變色。
    // 文字改放在 title（滑鼠提示）與 aria-label（螢幕閱讀器）。順序固定：預覽、編輯、複製／再次上架、刪除（刪除永遠最後）。
    // 表單上的主要按鈕（儲存／新增這筆…／更新原…／另存為新…／取消）維持文字，因為模式意義要靠文字講清楚。
    const ACT_ICONS = {
      view: { label: '預覽', hover: 'hover:bg-emerald-100 hover:text-emerald-700 hover:border-emerald-200', svg: '<path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0"/><path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6"/>' },
      edit: { label: '編輯', hover: 'hover:bg-amber-100 hover:text-amber-700 hover:border-amber-200', svg: '<path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/><path d="M13.5 6.5l4 4"/>' },
      copy: { label: '複製', hover: 'hover:bg-sky-100 hover:text-sky-700 hover:border-sky-200', svg: '<path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z"/><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1"/>' },
      relist: { label: '再次上架', hover: 'hover:bg-emerald-100 hover:text-emerald-700 hover:border-emerald-200', svg: '<path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4"/><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"/>' },
      del: { label: '刪除', hover: 'hover:bg-rose-100 hover:text-rose-600 hover:border-rose-200', svg: '<path d="M4 7l16 0"/><path d="M10 11l0 6"/><path d="M14 11l0 6"/><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12"/><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3"/>' }
    };

    function actBtnClass(kind, extra) {
      const k = ACT_ICONS[kind] || ACT_ICONS.edit;
      return 'admin-act w-9 h-9 shrink-0 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 inline-flex items-center justify-center transition-colors tap-bounce cursor-pointer ' + k.hover + (extra ? ' ' + extra : '');
    }

    function actBtnSvg(kind) {
      const k = ACT_ICONS[kind] || ACT_ICONS.edit;
      return '<svg viewBox="0 0 24 24" class="w-[18px] h-[18px] pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + k.svg + '</svg>';
    }

    // 產生 HTML 字串：onclickJs＝onclick 屬性內的 JS（例如 "editEventInAdmin('E1')"，裡面請用 jsq() 處理過的值）；opts：{ title, cls, label }
    function actBtnHtml(kind, onclickJs, opts) {
      opts = opts || {};
      const k = ACT_ICONS[kind] || ACT_ICONS.edit;
      const label = opts.label || k.label;
      return '<button type="button" data-act="' + kind + '"' + (onclickJs ? ' onclick="' + onclickJs + '"' : '') + ' class="' + actBtnClass(kind, opts.cls) + '" title="' + esc(opts.title || label) + '" aria-label="' + esc(label) + '">' + actBtnSvg(kind) + '</button>';
    }

    // 產生 DOM 元素（給用 createElement 組列表的地方）
    function actBtnEl(kind, handler, opts) {
      opts = opts || {};
      const k = ACT_ICONS[kind] || ACT_ICONS.edit;
      const label = opts.label || k.label;
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-act', kind);
      b.className = actBtnClass(kind, opts.cls);
      b.title = opts.title || label;
      b.setAttribute('aria-label', label);
      b.innerHTML = actBtnSvg(kind);
      if (handler) b.onclick = handler;
      return b;
    }

    // ---------- 後台表單模式共用（新增／編輯既有／以舊資料為範本新增）----------
    // 與「行事曆活動表單」同一套做法：模式橫幅＋顏色、編輯模式的「更新原…」與「另存為新…」、更新前列出差異並確認、未儲存內容的防呆。
    const FORM_MODE_COLORS = {
      new: { card: 'border-2 border-emerald-200', banner: 'bg-emerald-50 text-emerald-800 border-emerald-200', btn: 'bg-emerald-600 hover:bg-emerald-800' },
      edit: { card: 'border-2 border-amber-400', banner: 'bg-amber-50 text-amber-900 border-amber-300', btn: 'bg-amber-700 hover:bg-amber-800' },
      copy: { card: 'border-2 border-sky-300', banner: 'bg-sky-50 text-sky-900 border-sky-200', btn: 'bg-sky-500 hover:bg-sky-600' }
    };

    function formModeRestyle(el, strip, add) {
      if (!el) return;
      el.className = el.className.replace(strip, '').replace(/\\s+/g, ' ').trim() + ' ' + add;
    }

    // cfg：{ card, banner, text, cancel, save, saveLabel, asNew, texts:{new,edit,copy}（函式，回傳橫幅文字）, saveLabels:{new,edit,copy} }（值都是元素 id 或文字）
    function formModeApply(cfg, mode, nm) {
      const g = function(id) { return id ? document.getElementById(id) : null; };
      const th = FORM_MODE_COLORS[mode] || FORM_MODE_COLORS.new;
      formModeRestyle(g(cfg.card), /\\b(border(-2)?|border-(slate|peach|rose|indigo|fuchsia|teal|emerald|amber|sky)-\\d+)\\b/g, th.card);
      formModeRestyle(g(cfg.banner), /\\b(bg-(emerald|amber|sky)-50|text-(emerald|amber|sky)-(800|900)|border-(emerald|amber|sky)-\\d+)\\b/g, th.banner);
      formModeRestyle(g(cfg.save), /\\b(bg-[a-z]+-(500|600|700)|hover:bg-[a-z]+-(600|700|800)|bg-gradient-to-r|from-[a-z]+-\\d+|to-[a-z]+-\\d+|hover:from-[a-z]+-\\d+|hover:to-[a-z]+-\\d+)\\b/g, th.btn);
      const text = g(cfg.text); if (text) text.textContent = (cfg.texts[mode] || cfg.texts.new)(nm || '');
      const cancel = g(cfg.cancel); if (cancel) cancel.classList.toggle('hidden', mode === 'new');
      const asNew = g(cfg.asNew); if (asNew) asNew.classList.toggle('hidden', mode !== 'edit');
      const lab = g(cfg.saveLabel || cfg.save); if (lab) lab.textContent = cfg.saveLabels[mode] || cfg.saveLabels.new;
    }

    // 兩份快照（{欄位: 值}）的差異：fields＝[[欄位, 中文名稱, 是否長文字]]
    function formFieldDiff(fields, a, b) {
      a = a || {}; b = b || {};
      const show = function(s) { s = String(s == null ? '' : s); if (!s) return '（空白）'; return s.length > 30 ? s.slice(0, 30) + '…' : s; };
      const out = [];
      fields.forEach(function(p) {
        if (String(a[p[0]] == null ? '' : a[p[0]]) === String(b[p[0]] == null ? '' : b[p[0]])) return;
        out.push(p[2] ? { label: p[1], from: '（原內容）', to: '（已修改）' } : { label: p[1], from: show(a[p[0]]), to: show(b[p[0]]) });
      });
      return out;
    }

    function formDiffConfirm(what, name, diffs, saveAsNewLabel) {
      const lines = diffs.map(function(d) { return '・' + d.label + '：' + d.from + ' → ' + d.to; }).join('\\n');
      return confirm('即將修改原' + what + '「' + name + '」：\\n\\n' + lines + '\\n\\n確定要更新嗎？' + (saveAsNewLabel ? '\\n（若想保留原內容、另存成新的，請按「取消」，再按「' + saveAsNewLabel + '」）' : ''));
    }

    // ---------- 活動表單的模式（新增／編輯既有／以舊活動為範本新增）----------
    // 表單上方有橫幅與顏色標示目前模式；編輯模式有「更新原活動」與「另存為新活動」兩顆鈕；
    // 有未儲存的內容時，切換到別筆或清空前會先確認；更新原活動前會列出將被修改的欄位。
    const eventFormState = { mode: 'new', baseId: '', baseTitle: '', baseDate: '', baseline: null };
    const EVENT_FORM_FIELDS = [['date', '日期'], ['endDate', '結束日期'], ['title', '活動名稱'], ['calendarPrompt', '行事曆提示'], ['target', '適用對象'], ['categoryMajor', '類別（大項）'], ['categoryMinor', '類別（細項）'], ['timeLocation', '時間／地點'], ['description', '詳細說明'], ['stamp', '發特殊章']];

    function eventFormSnapshot() {
      const v = id => (document.getElementById(id) || {}).value || '';
      return {
        date: v('eventForm-date'), endDate: v('eventForm-endDate'), title: v('eventForm-title'), calendarPrompt: v('eventForm-calendarPrompt'),
        target: String(getCheckedValues('eventForm-target') || ''), categoryMajor: v('eventForm-categoryMajor'), categoryMinor: v('eventForm-categoryMinor'),
        timeLocation: v('eventForm-timeLocation'), description: v('eventForm-description'),
        stamp: (document.getElementById('eventForm-stamp') || {}).checked ? 'Y' : ''
      };
    }

    function eventFormDiff(a, b) {
      a = a || {}; b = b || {};
      const show = function(s) { s = String(s || ''); if (!s) return '（空白）'; return s.length > 30 ? s.slice(0, 30) + '…' : s; };
      const out = [];
      EVENT_FORM_FIELDS.forEach(function(p) {
        const k = p[0];
        if (String(a[k] || '') === String(b[k] || '')) return;
        if (k === 'description') out.push({ label: p[1], from: '（原內容）', to: '（已修改）' });
        else if (k === 'stamp') out.push({ label: p[1], from: a[k] ? '有' : '沒有', to: b[k] ? '有' : '沒有' });
        else out.push({ label: p[1], from: show(a[k]), to: show(b[k]) });
      });
      return out;
    }

    function eventFormDirty() {
      const base = eventFormState.baseline || { date: '', endDate: '', title: '', calendarPrompt: '', target: '', categoryMajor: '', categoryMinor: '', timeLocation: '', description: '' };
      return eventFormDiff(base, eventFormSnapshot()).length > 0;
    }

    // 目前表單有尚未儲存的內容時，詢問是否放棄；沒有就直接放行
    function confirmDiscardEventForm() {
      if (!eventFormDirty()) return true;
      return confirm('目前表單有尚未儲存的內容，確定要放棄嗎？');
    }

    function setEventFormMode(mode, ev) {
      eventFormState.mode = mode;
      eventFormState.baseId = (ev && ev.id) ? String(ev.id) : '';
      eventFormState.baseTitle = ev ? String(ev.title || '') : '';
      eventFormState.baseDate = ev ? normalizeDate(ev.date) : '';
      const card = document.getElementById('eventFormCard'), banner = document.getElementById('eventFormModeBanner');
      const text = document.getElementById('eventFormModeText'), cancelBtn = document.getElementById('eventFormCancelEditBtn');
      const saveBtn = document.getElementById('saveEventBtn'), asNewBtn = document.getElementById('saveEventAsNewBtn');
      const THEME = {
        new: { card: 'border-emerald-200', banner: 'bg-emerald-50 text-emerald-800 border-emerald-200', btn: 'bg-emerald-600 hover:bg-emerald-800' },
        edit: { card: 'border-amber-400', banner: 'bg-amber-50 text-amber-900 border-amber-300', btn: 'bg-amber-700 hover:bg-amber-800' },
        copy: { card: 'border-sky-300', banner: 'bg-sky-50 text-sky-900 border-sky-200', btn: 'bg-sky-500 hover:bg-sky-600' }
      };
      const th = THEME[mode] || THEME.new;
      const strip = function(el, cls) { if (el) el.className = el.className.replace(/\\b(border-(emerald|amber|sky)-\\d+|hover:bg-(emerald|amber|sky)-(600|800)|bg-(emerald|amber|sky)-(50|500|600|700)|text-(emerald|amber|sky)-(800|900))\\b/g, '').replace(/\\s+/g, ' ').trim() + ' ' + cls; };
      strip(card, th.card);
      strip(banner, th.banner);
      strip(saveBtn, th.btn);
      if (text) {
        const nm = '「' + eventFormState.baseTitle + '」' + (eventFormState.baseDate ? '（' + eventFormState.baseDate + '）' : '');
        text.textContent = mode === 'edit' ? ('✏️ 正在編輯既有活動 ' + nm + '：按「更新原活動」會修改這筆原本的內容')
          : (mode === 'copy' ? ('📄 以 ' + nm + ' 為範本新增：原活動不會改變，請先選好新的日期')
          : '➕ 新增活動：儲存後會建立一筆新活動');
      }
      if (cancelBtn) cancelBtn.classList.toggle('hidden', mode === 'new');
      if (asNewBtn) asNewBtn.classList.toggle('hidden', mode !== 'edit');
      if (saveBtn) saveBtn.textContent = mode === 'edit' ? '💾 更新原活動' : '➕ 新增這筆活動';
      eventFormState.baseline = eventFormSnapshot();
      try { renderAdminEventsTable(); } catch (e) {}
    }

    function cancelEventEdit() {
      if (!confirmDiscardEventForm()) return;
      clearEventForm();
    }

    function clearEventFormGuarded() {
      if (!confirmDiscardEventForm()) return;
      clearEventForm();
    }

    // 以舊活動為範本新增：帶入內容但沒有編號（存檔一定是新的一筆）；日期與結束日期清空，強迫重選
    function copyEventInAdmin(id) {
      const ev = state.events.find(x => x.id === id);
      if (!ev) return;
      if (!confirmDiscardEventForm()) return;
      fillEventForm(ev);
      document.getElementById('eventForm-id').value = '';
      document.getElementById('eventForm-date').value = '';
      document.getElementById('eventForm-endDate').value = '';
      setEventFormMode('copy', ev);
      adminFocusCard(document.getElementById('eventFormCard'));
      try { document.getElementById('eventForm-date').focus({ preventScroll: true }); } catch (e) {}
    }

    function editEventInAdmin(id) {
      const ev = state.events.find(x => x.id === id);
      if (!ev) return;
      if (!confirmDiscardEventForm()) return;
      fillEventForm(ev);
      document.getElementById('eventForm-id').value = ev.id;
      setEventFormMode('edit', ev);
      adminFocusCard(document.getElementById('eventFormCard'));
    }

    function fillEventForm(ev) {

      // 確保下拉選項完整載入（含大項、細項、對象）
      renderEventOptionsUI();

      document.getElementById('eventForm-id').value = ev.id;
      document.getElementById('eventForm-date').value = normalizeDate(ev.date);
      document.getElementById('eventForm-endDate').value = ev.endDate ? normalizeDate(ev.endDate) : '';
      document.getElementById('eventForm-title').value = ev.title || '';
      document.getElementById('eventForm-calendarPrompt').value = ev.calendarPrompt || ev['行事曆提示'] || '';
      setCheckedValues('eventForm-target', ev.target || '');

      const catMajor = (ev.categoryMajor || ev['活動類別 (大項)'] || ev['大項'] || ev.category || '').trim();
      const catMinor = (ev.categoryMinor || ev['活動類別 (細項)'] || ev['細項'] || ev.category_minor || '').trim();

      setSelectValueSafely(document.getElementById('eventForm-categoryMajor'), catMajor);
      setSelectValueSafely(document.getElementById('eventForm-categoryMinor'), catMinor);

      document.getElementById('eventForm-timeLocation').value = ev.timeLocation || ev['時間地點'] || '';
      document.getElementById('eventForm-description').value = ev.description || ev['詳細說明'] || '';
      document.getElementById('eventForm-stamp').checked = eventStampOn(ev);
    }

    function deleteEventInAdmin(id) {
      if (!confirm('確定要刪除這筆活動紀錄嗎？')) return;
      showToast('刪除中...', '⏳');

      state.events = state.events.filter(x => x.id !== id);
      try {
        localStorage.setItem('nobel_a_events_custom', JSON.stringify(state.events));
      } catch (err) {}
      renderAdminEventsTable();
      renderCalendar();
      renderSelectedDayDetails(state.selectedDateStr);

      callBackend('deleteEvent', { id: id, password: state.adminPassword }, res => {
        if (res && res.success) {
          showToast(res.message || '活動已刪除！', '🗑️');
          loadAppData();
        } else {
          showToast('已從前台移除', '🗑️');
        }
      }, err => {
        showToast('已從前台移除', '🗑️');
      });
    }

    // ---------- 後台列表：搜尋、篩選與分頁（活動、相簿、歌曲共用）----------
    // 「最新建立」：活動、歌曲沒有建立時間欄位，以試算表列順序倒過來（新增一筆會加在最後一列，編輯不改變位置）；
    // 相簿用「建立或更新日期」由新到舊，同一天再依編號由新到舊。只影響後台列表，前台排序不變。
    const ADMIN_LIST_SIZES = [10, 20, 50, 0];   // 0 = 全部
    function adminListTerms(q) {
      return String(q === undefined || q === null ? '' : q).toLowerCase().split(/[\\s\\u3000]+/).filter(Boolean);
    }
    function adminListMatches(hay, terms) {
      const h = String(hay === undefined || hay === null ? '' : hay).toLowerCase();
      return terms.every(function(t) { return h.indexOf(t) !== -1; });
    }
    function adminListKey(s) { return String(s === undefined || s === null ? '' : s).replace(/[\\s\\u3000]+/g, ''); }
    // items：已篩選並排好序的陣列；st：{ page（從 0 起算）, size（0＝全部）}。頁碼超出範圍會夾回最後一頁。
    function adminListSlice(items, st) {
      const total = items.length;
      const size = st.size > 0 ? st.size : Math.max(1, total);
      const pages = Math.max(1, Math.ceil(total / size));
      const page = Math.min(Math.max(0, Math.floor(Number(st.page) || 0)), pages - 1);
      return { rows: items.slice(page * size, page * size + size), total: total, pages: pages, page: page, size: size };
    }
    function adminEventMajor(ev) { return String(ev.categoryMajor || ev['活動類別 (大項)'] || ev.category || '').trim(); }
    function adminEventMinor(ev) { return String(ev.categoryMinor || ev['活動類別 (細項)'] || '').trim(); }
    function adminEventTargetKeys(ev) { return String(ev.target || '').split(/[,，]+/).map(adminListKey).filter(Boolean); }
    // 活動：st = { query, cat（'' 全部、'M:大項'、'm:細項'）, target, sort（new／dateDesc／dateAsc）}
    function adminEventsView(events, st, normDate) {
      const nd = normDate || function(d) { return String(d || '').slice(0, 10); };
      const terms = adminListTerms(st.query);
      const targetKey = adminListKey(st.target);
      const list = [];
      (events || []).forEach(function(ev, i) {
        if (!ev) return;
        if (st.cat) {
          const val = st.cat.slice(2);
          if (st.cat.indexOf('M:') === 0 && adminEventMajor(ev) !== val) return;
          if (st.cat.indexOf('m:') === 0 && adminEventMinor(ev) !== val) return;
        }
        if (targetKey && adminEventTargetKeys(ev).indexOf(targetKey) === -1) return;
        if (terms.length && !adminListMatches([ev.title, adminEventMajor(ev), adminEventMinor(ev), ev.calendarPrompt, ev.timeLocation, ev.description, ev.theme, ev.target, nd(ev.date)].join(' '), terms)) return;
        list.push({ ev: ev, i: i, d: nd(ev.date) });
      });
      list.sort(function(a, b) {
        if (st.sort === 'dateDesc' && a.d !== b.d) return a.d < b.d ? 1 : -1;
        if (st.sort === 'dateAsc' && a.d !== b.d) return a.d < b.d ? -1 : 1;
        return b.i - a.i;
      });
      return list.map(function(x) { return x.ev; });
    }
    // 編號由新到舊：純數字（時間戳記）的排前面、數字大的在前；其餘字串依字母由大到小
    function adminIdNewerFirst(x, y) {
      const sx = String(x === undefined || x === null ? '' : x).trim(), sy = String(y === undefined || y === null ? '' : y).trim();
      const nx = /^[0-9]+$/.test(sx), ny = /^[0-9]+$/.test(sy);
      if (nx && ny) return Number(sy) - Number(sx);
      if (nx) return -1;
      if (ny) return 1;
      return sy < sx ? -1 : (sy > sx ? 1 : 0);
    }
    // 相簿：st = { query, cat }
    function adminAlbumsView(albums, st) {
      const terms = adminListTerms(st.query);
      const catKey = adminListKey(st.cat);
      const out = (albums || []).filter(function(a) {
        if (!a) return false;
        if (catKey && adminListKey(a.category) !== catKey) return false;
        return !terms.length || adminListMatches([a.title, a.folderName, a.category].join(' '), terms);
      });
      out.sort(function(a, b) {
        const ua = String(a.updatedAt || ''), ub = String(b.updatedAt || '');
        if (ua !== ub) return ua < ub ? 1 : -1;
        return adminIdNewerFirst(a.id, b.id);
      });
      return out;
    }
    // 歌曲：st = { query, cat }
    function adminSongsView(songs, st) {
      const terms = adminListTerms(st.query);
      const catKey = adminListKey(st.cat);
      const list = [];
      (songs || []).forEach(function(sg, i) {
        if (!sg) return;
        if (catKey && adminListKey(sg.category) !== catKey) return;
        if (terms.length && !adminListMatches([sg.title, sg.fileName, sg.category].join(' '), terms)) return;
        list.push({ s: sg, i: i });
      });
      list.sort(function(a, b) { return b.i - a.i; });
      return list.map(function(x) { return x.s; });
    }
    // 常用文件：st = { query, cat }；搜尋名稱、分類、說明；排序＝試算表列順序倒過來（最新建立在最上面）
    // 常用文件的顯示順序（前台、後台共用）：釘選置頂的在前 → 各自依更新日期新到舊 → 同一天則試算表較下面（較晚加入）的在前。
    // 傳入的是試算表原本的列順序；回傳新陣列、不改動原陣列。
    function isDocPinned(d) {
      if (!d) return false;
      const v = d.pinned;
      if (v === true || v === 1) return true;
      const t = String(v === undefined || v === null ? '' : v).trim().toLowerCase();
      return t === 'y' || t === 'true' || t === '是' || t === '1' || t === '✓';
    }
    function docsOrderCompare(a, b) {
      const pa = isDocPinned(a) ? 1 : 0, pb = isDocPinned(b) ? 1 : 0;
      if (pa !== pb) return pb - pa;
      const ua = String((a && a.updatedAt) || ''), ub = String((b && b.updatedAt) || '');
      return ua < ub ? 1 : ua > ub ? -1 : 0;
    }
    function docsSortStable(list) { return (list || []).slice().sort(docsOrderCompare); }
    function sortDocsForDisplay(list) { return docsSortStable((list || []).slice().reverse()); }
    function adminDocsView(docs, st) {
      const terms = adminListTerms(st.query);
      const catKey = adminListKey(st.cat);
      const list = [];
      (docs || []).forEach(function(d, i) {
        if (!d) return;
        if (catKey && adminListKey(d.category) !== catKey) return;
        if (terms.length && !adminListMatches([d.fileName, d.category, d.description].join(' '), terms)) return;
        list.push({ d: d, i: i });
      });
      return sortDocsForDisplay(list.map(function(x) { return x.d; }));
    }
    // 學期新舊的比較值：名稱裡第一組數字（學年）× 10 ＋ 上學期 1／下學期 2；看不出來的當 0（排最舊）
    function semesterSortKey(name) {
      const str = String(name || '');
      const m = str.match(/\\d+/);
      const year = m ? parseInt(m[0], 10) : 0;
      const term = str.indexOf('下') !== -1 ? 2 : (str.indexOf('上') !== -1 ? 1 : 0);
      return year * 10 + term;
    }
    // 學期任務：st = { query, cat（類別）, semester }；排序＝學期新到舊 → 類別（班級小任務在前）→ 順序 → 原列順序
    function adminTasksView(tasks, st) {
      const terms = adminListTerms(st.query);
      const catKey = adminListKey(st.cat);
      const semKey = adminListKey(st.semester);
      const GROUPS = ['班級小任務', '家長配合事項'];
      const list = [];
      (tasks || []).forEach(function(tk, i) {
        if (!tk) return;
        if (catKey && adminListKey(tk.group) !== catKey) return;
        if (semKey && adminListKey(tk.semester) !== semKey) return;
        if (terms.length && !adminListMatches([tk.title, tk.description, tk.semester, tk.group].join(' '), terms)) return;
        list.push({ t: tk, i: i, k: semesterSortKey(tk.semester), g: GROUPS.indexOf(tk.group), o: Number(tk.order) || 1000 });
      });
      list.sort(function(a, b) { return (b.k - a.k) || (a.t.semester === b.t.semester ? 0 : (a.t.semester < b.t.semester ? 1 : -1)) || (a.g - b.g) || (a.o - b.o) || (a.i - b.i); });
      return list.map(function(x) { return x.t; });
    }
    // 幼小銜接計畫項目：st = { query, year, cat（能力類別）, kind }；排序＝學年度新到舊 → 原本順序（後端已依類別、順序排好）
    function adminTransitionView(items, st) {
      const terms = adminListTerms(st.query);
      const yKey = adminListKey(st.year), cKey = adminListKey(st.cat), kKey = adminListKey(st.kind);
      const list = [];
      (items || []).forEach(function(it, i) {
        if (!it) return;
        if (yKey && adminListKey(it.year) !== yKey) return;
        if (cKey && adminListKey(it.category) !== cKey) return;
        if (kKey && adminListKey(it.kind) !== kKey) return;
        if (terms.length && !adminListMatches([it.text, it.category, it.year, it.kind].join(' '), terms)) return;
        list.push({ t: it, i: i, k: semesterSortKey(it.year) });
      });
      list.sort(function(a, b) { return (b.k - a.k) || (a.t.year === b.t.year ? 0 : (a.t.year < b.t.year ? 1 : -1)) || (a.i - b.i); });
      return list.map(function(x) { return x.t; });
    }
    // 民國學年度（8 月起算新學年），例如 2026 年 10 月 → 115 學年度
    function rocSchoolYearOf(d) {
      const y = d.getFullYear() - 1911;
      return (d.getMonth() >= 7 ? y : y - 1) + ' 學年度';
    }
    // ---------- 日期小工具與「今天／明天」「待辦提醒」的判斷（純函式）----------
    function ymdKey(v) { const s = String(v === undefined || v === null ? '' : v).trim().replace(/\\//g, '-'); const m = s.match(/^(\\d{4})-(\\d{1,2})-(\\d{1,2})/); return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : ''; }
    function ymdAdd(key, n) { const p = key.split('-').map(Number); const d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)); return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
    function ymdWeekday(key) { const p = key.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay(); }
    function ymdOfLocal(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function eventsOnDay(events, key) {
      return (events || []).filter(function(e) { if (!e) return false; const s = ymdKey(e.date); if (!s) return false; const en = ymdKey(e.endDate) || s; return key >= s && key <= en; });
    }
    // 不用上學的日子：週末，或當天有「放假」「休園」類的活動（看大項、細項、類別）
    function isNonSchoolDay(key, events) {
      const w = ymdWeekday(key);
      if (w === 0 || w === 6) return true;
      return eventsOnDay(events, key).some(function(e) { const c = [e.categoryMajor, e.categoryMinor, e.category].join(' '); return c.indexOf('放假') !== -1 || c.indexOf('休園') !== -1; });
    }
    function nextSchoolDay(key, events) {
      for (let i = 1; i <= 21; i++) { const k = ymdAdd(key, i); if (!isNonSchoolDay(k, events)) return k; }
      return ymdAdd(key, 1);
    }
    // 首頁小卡的兩格：today＝今天；next＝下一個上課日（明天剛好要上學就是明天）；晚上 6 點後或今天不用上學 → next 放前面
    function todayCardPlan(now, events) {
      const today = ymdOfLocal(now);
      const next = nextSchoolDay(today, events);
      return { today: today, next: next, nextIsTomorrow: next === ymdAdd(today, 1), nextFirst: now.getHours() >= 18 || isNonSchoolDay(today, events) };
    }
    // 後台待辦提醒。ctx = { today（YYYY-MM-DD）, events, menus, spotlights, pendingText／pendingName（英文對照「內容」「名稱」尚未加入的新文字數，未知為 null）}
    // 公開資料（getAppData）的大小提醒：雲端快取壓縮後約可放 210 KB 的原始資料（實測壓縮率約 0.41，快取單筆上限 90 KB），
    // 達 150 KB（約 70%）就提醒，不用等到變慢才發現。
    const APP_DATA_WARN_BYTES = 150000;
    function jsonUtf8Bytes(data) {
      let s;
      try { s = JSON.stringify(data); } catch (e) { return 0; }
      if (typeof s !== 'string') return 0;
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
    function appDataSizeReminder(bytes) {
      if (!(bytes >= APP_DATA_WARN_BYTES)) return null;
      return { kind: 'dataSize', icon: '⚠️', text: '公開資料已有 ' + Math.round(bytes / 1000) + ' KB（雲端快取估計約可容納 210 KB），超過後載入會明顯變慢。建議請工程人員協助整理舊資料或改成分批載入' };
    }
    function adminReminderItems(ctx) {
      const out = [], today = ctx.today, events = ctx.events || [];
      const fmt = function(k) { return Number(k.slice(5, 7)) + '/' + Number(k.slice(8, 10)) + '（' + '日一二三四五六'.charAt(ymdWeekday(k)) + '）'; };
      const menuDays = Object.create(null); (ctx.menus || []).forEach(function(m) { const k = m && ymdKey(m.date); if (k) menuDays[k] = true; });
      const missing = [];
      for (let i = 0; i < 14; i++) { const k = ymdAdd(today, i); if (!isNonSchoolDay(k, events) && !menuDays[k]) missing.push(k); }
      if (missing.length) out.push({ kind: 'menu', icon: '🍱', text: '未來 14 天有 ' + missing.length + ' 個上課日還沒有菜單（最早是 ' + fmt(missing[0]) + '）', action: 'menu', actionLabel: '前往每日菜單' });
      if (ctx.pendingText > 0) out.push({ kind: 'mapText', icon: '🌐', text: '英文對照（內容）有 ' + ctx.pendingText + ' 筆新文字尚未加入', action: 'translations', mapKind: 'text', actionLabel: '前往內容' });
      if (ctx.pendingName > 0) out.push({ kind: 'mapName', icon: '🌐', text: '英文對照（名稱）有 ' + ctx.pendingName + ' 筆新名稱尚未加入', action: 'translations', mapKind: 'name', actionLabel: '前往名稱' });
      const playing = (ctx.spotlights || []).filter(function(sp) { return sp && spotlightPlayState(sp, today) === 'playing'; });
      if (!playing.length) out.push({ kind: 'spotNone', icon: '🌟', text: '目前沒有播映中的焦點活動（首頁焦點區會是空的）', action: 'spotlight', actionLabel: '前往焦點活動' });
      else {
        const limit = ymdAdd(today, 3);
        const ending = playing.filter(function(sp) { const e = ymdKey(sp.endDate); return e && e >= today && e <= limit; });
        if (ending.length) out.push({ kind: 'spotEnding', icon: '⏳', text: '焦點活動 3 天內下架：' + ending.slice(0, 3).map(function(sp) { return '「' + sp.title + '」' + fmt(ymdKey(sp.endDate)); }).join('、') + (ending.length > 3 ? ' 等 ' + ending.length + ' 則' : ''), action: 'spotlight', actionLabel: '前往焦點活動' });
      }
      if (Number(today.slice(8, 10)) >= 20) {
        const y = Number(today.slice(0, 4)), m = Number(today.slice(5, 7));
        const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
        const first = ny + '-' + ('0' + nm).slice(-2) + '-01', last = ymdAdd(nm === 12 ? (ny + 1) + '-01-01' : ny + '-' + ('0' + (nm + 1)).slice(-2) + '-01', -1);
        const has = events.some(function(e) { const s = e && ymdKey(e.date); if (!s) return false; const en = ymdKey(e.endDate) || s; return s <= last && en >= first; });
        if (!has) out.push({ kind: 'nextMonth', icon: '📅', text: '下個月（' + nm + ' 月）的行事曆還沒有任何活動', action: 'events', actionLabel: '前往行事曆' });
      }
      const sizeItem = appDataSizeReminder(ctx.dataBytes);
      if (sizeItem) out.push(sizeItem);
      return out;
    }
    // 焦點活動的輪播狀態：off（停用）、scheduled（排程中：開始日還沒到）、ended（已下架：結束日已過）、playing（播映中）
    function spotlightPlayState(sp, todayStr) {
      if (sp.status === '停用') return 'off';
      if (sp.startDate && sp.startDate > todayStr) return 'scheduled';
      if (sp.endDate && sp.endDate < todayStr) return 'ended';
      return 'playing';
    }
    // 由編號推算建立先後（數字愈大愈新）：SP-加 13 位毫秒時間戳記（前端新增）、14 位 yyyyMMddHHmmss（後端產生）、
    // 10 位秒數；其餘（例如示範資料 SP-01）視為很早建立，依數字大小；完全不是數字的排最舊
    function spotlightCreatedKey(id) {
      const d = String(id === undefined || id === null ? '' : id).replace(/^SP-?/i, '').trim();
      if (!/^[0-9]+$/.test(d)) return -1;
      if (d.length === 14) {
        const mo = Number(d.slice(4, 6)), da = Number(d.slice(6, 8)), hh = Number(d.slice(8, 10)), mi = Number(d.slice(10, 12)), ss = Number(d.slice(12, 14));
        if (mo < 1 || mo > 12 || da < 1 || da > 31 || hh > 23 || mi > 59 || ss > 59) return -1;
        return Date.UTC(Number(d.slice(0, 4)), mo - 1, da, hh, mi, ss);
      }
      if (d.length === 10) return Number(d) * 1000;
      return Number(d);
    }
    // 焦點活動：list 為依輪播順位排好的陣列（陣列位置＝真實順位）；st = { query, status（''／啟用／停用）, play（''／playing／scheduled／ended）, sort（new／order）}
    function adminSpotlightsView(list, st, todayStr) {
      const terms = adminListTerms(st.query);
      const out = [];
      (list || []).forEach(function(sp, i) {
        if (!sp) return;
        if (st.status === '停用' && sp.status !== '停用') return;
        if (st.status === '啟用' && sp.status === '停用') return;
        if (st.play && spotlightPlayState(sp, todayStr) !== st.play) return;
        if (terms.length && !adminListMatches([sp.title, sp.subtitle, sp.bulletPoints, sp.tags].join(' '), terms)) return;
        out.push({ sp: sp, i: i, k: spotlightCreatedKey(sp.id) });
      });
      if (st.sort !== 'order') out.sort(function(a, b) { return (b.k - a.k) || (a.i - b.i); });
      return out.map(function(x) { return x.sp; });
    }
    // ---------- 焦點活動「播放順位」：只有播映中的活動有順位，順位由目前播映中的活動即時算出（永遠是連續的 1～N）----------
    // 沒有順位＝空白（前端載入後以 999 表示）。排序：順位小的在前，沒有順位的排最後；順位相同依編號新到舊（與前台輪播一致）。
    function spotlightPriorityOrNone(p) {
      const n = Number(p);
      return (isFinite(n) && n > 0 && n < 999) ? Math.floor(n) : '';
    }
    function spotlightOrderCompare(a, b) {
      const pa = spotlightPriorityOrNone(a.priority) || 999, pb = spotlightPriorityOrNone(b.priority) || 999;
      if (pa !== pb) return pa - pb;
      return String(b.id).localeCompare(String(a.id));
    }
    function spotlightPlayingSorted(list, todayStr) {
      return (list || []).filter(function(sp) { return sp && spotlightPlayState(sp, todayStr) === 'playing'; }).sort(spotlightOrderCompare);
    }
    // { 編號: 順位 }：只含播映中的活動
    function spotlightRanks(list, todayStr) {
      const r = Object.create(null);
      spotlightPlayingSorted(list, todayStr).forEach(function(sp, i) { r[String(sp.id)] = i + 1; });
      return r;
    }
    // 整理後的順位清單 [{ id, priority }]（含所有活動）：播映中 → 1～N；其餘（排程中、已下架、停用）→ ''（沒有順位）。
    // 帶 moveId、moveRank 時，先把該活動移到指定順位（超出範圍會夾在 1～N）。
    function spotlightOrderList(list, todayStr, moveId, moveRank) {
      const playing = spotlightPlayingSorted(list, todayStr);
      if (moveId !== undefined && moveId !== null) {
        const from = playing.findIndex(function(sp) { return String(sp.id) === String(moveId); });
        if (from > -1) {
          const item = playing.splice(from, 1)[0];
          const to = Math.max(0, Math.min(playing.length, Math.floor(Number(moveRank) || 1) - 1));
          playing.splice(to, 0, item);
        }
      }
      const rank = Object.create(null);
      playing.forEach(function(sp, i) { rank[String(sp.id)] = i + 1; });
      const out = [];
      (list || []).forEach(function(sp) { if (sp) out.push({ id: sp.id, priority: rank[String(sp.id)] || '' }); });
      return out;
    }
    // 整理後的順位和目前儲存的是否不同
    function spotlightOrderChanged(list, orderList) {
      const cur = Object.create(null);
      (list || []).forEach(function(sp) { if (sp) cur[String(sp.id)] = spotlightPriorityOrNone(sp.priority); });
      return (orderList || []).some(function(o) { return String(cur[String(o.id)]) !== String(o.priority); });
    }
    // 後台列表預設的篩選（清除篩選會回到這裡）
    const ADMIN_LIST_DEFAULTS = { spotlights: { play: 'playing', sort: 'order' } };
    // ===== 以下為畫面（需要瀏覽器）=====
    function adminListStoredSize(key) {
      try {
        const raw = localStorage.getItem('nobel_a_adminlist_size_' + key);
        if (raw === null) return 10;
        const v = Number(raw);
        return ADMIN_LIST_SIZES.indexOf(v) !== -1 ? v : 10;
      } catch (e) { return 10; }
    }
    const adminLists = {
      events: { query: '', cat: '', target: '', sort: 'new', page: 0, size: adminListStoredSize('events') },
      albums: { query: '', cat: '', page: 0, size: adminListStoredSize('albums') },
      songs: { query: '', cat: '', page: 0, size: adminListStoredSize('songs') },
      docs: { query: '', cat: '', page: 0, size: adminListStoredSize('docs') },
      tasks: { query: '', cat: '', semester: '', page: 0, size: adminListStoredSize('tasks') },
      trItems: { query: '', year: '', cat: '', kind: '', page: 0, size: adminListStoredSize('trItems') },
      spotlights: { query: '', status: '', play: ADMIN_LIST_DEFAULTS.spotlights.play, sort: ADMIN_LIST_DEFAULTS.spotlights.sort, page: 0, size: adminListStoredSize('spotlights') },
      translations: { page: 0, size: adminListStoredSize('translations') }
    };
    const ADMIN_LIST_RENDER = { events: 'renderAdminEventsTable', albums: 'renderAdminAlbumsTable', songs: 'renderAdminSongsTable', docs: 'renderAdminDocsList', tasks: 'renderAdminTasksList', trItems: 'renderAdminTransition', spotlights: 'renderAdminSpotlightsList', translations: 'mapAdminRenderRows' };
    function adminListRerender(key) { try { window[ADMIN_LIST_RENDER[key]](); } catch (e) {} }
    function adminListOnQuery(key, v) { adminLists[key].query = v; adminLists[key].page = 0; adminListRerender(key); }
    function adminListOnFilter(key, field, v) { adminLists[key][field] = v; adminLists[key].page = 0; adminListRerender(key); }
    function adminListOnSize(key, v) {
      const n = Number(v);
      adminLists[key].size = ADMIN_LIST_SIZES.indexOf(n) !== -1 ? n : 10;
      adminLists[key].page = 0;
      try { localStorage.setItem('nobel_a_adminlist_size_' + key, String(adminLists[key].size)); } catch (e) {}
      adminListRerender(key);
    }
    // 選檔區塊用鍵盤開啟（Enter／空白鍵），等同點一下
    function fileZoneKey(e, inputId) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      document.getElementById(inputId).click();
    }
    // 換頁會重畫分頁按鈕：把鍵盤位置放回同一顆；到頭了那顆會停用，就放到反方向的
    function adminPagerRefocus(key, where) {
      const box = document.getElementById('admin' + key.charAt(0).toUpperCase() + key.slice(1) + 'Pager');
      if (!box) return;
      const back = (where === 'next' || where === 'last') ? 'prev' : 'next';
      [where, back].some(function(w) {
        const b = box.querySelector('[data-go="' + w + '"]');
        if (!b || b.disabled) return false;
        b.focus({ preventScroll: true });
        return true;
      });
    }
    // 開啟後台表單：捲到表單，並把鍵盤位置移到表單標題（列表重畫後原本的按鈕已經不在）
    function adminFocusCard(card) {
      if (!card) return;
      const h = card.querySelector('h3, h4') || card;
      try { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } catch (e) {}
      try { card.scrollIntoView({ behavior: smoothBehavior(), block: 'start' }); } catch (e) {}
    }

    function adminListGo(key, where) {
      const st = adminLists[key];
      if (where === 'first') st.page = 0;
      else if (where === 'prev') st.page = Math.max(0, st.page - 1);
      else if (where === 'next') st.page = st.page + 1;
      else if (where === 'last') st.page = 1e9;
      adminListRerender(key);
      adminPagerRefocus(key, where);
    }
    function adminListClear(key) {
      const st = adminLists[key];
      const def = ADMIN_LIST_DEFAULTS[key] || {};
      st.query = ''; st.cat = ''; ['target', 'status', 'play', 'semester', 'year', 'kind'].forEach(function(f) { if (f in st) st[f] = def[f] || ''; }); if ('sort' in st) st.sort = def.sort || 'new'; st.page = 0;
      adminListRerender(key);
    }
    function adminListIsFiltered(key) {
      const st = adminLists[key];
      const def = ADMIN_LIST_DEFAULTS[key] || {};
      return !!(st.query || st.cat || st.target || st.status || st.semester || st.year || st.kind || (('play' in st) && st.play !== (def.play || '')) || (st.sort && st.sort !== (def.sort || 'new')));
    }
    // 把目前的篩選值同步回搜尋框與下拉，並更新「清除篩選」按鈕
    function adminListSyncToolbar(key, ids) {
      const st = adminLists[key];
      const q = document.getElementById(ids.search); if (q && q.value !== st.query) q.value = st.query;
      const c = document.getElementById(ids.cat); if (c) c.value = st.cat;
      if (ids.target) { const t = document.getElementById(ids.target); if (t) t.value = st.target; }
      if (ids.status) { const ss = document.getElementById(ids.status); if (ss) ss.value = st.status; }
      if (ids.semester) { const sm = document.getElementById(ids.semester); if (sm) sm.value = st.semester; }
      if (ids.year) { const yr = document.getElementById(ids.year); if (yr) yr.value = st.year; }
      if (ids.kind) { const kd = document.getElementById(ids.kind); if (kd) kd.value = st.kind; }
      if (ids.play) { const sp = document.getElementById(ids.play); if (sp) sp.value = st.play; }
      if (ids.sort) { const so = document.getElementById(ids.sort); if (so) so.value = st.sort; }
      const b = document.getElementById(ids.clear); if (b) b.disabled = !adminListIsFiltered(key);
    }
    // 重建單層下拉：values 為字串陣列；目前選取的值若已不存在就視為「全部」
    function adminListFillSelect(sel, allLabel, values, current) {
      if (!sel) return '';
      sel.textContent = '';
      const o0 = document.createElement('option'); o0.value = ''; o0.textContent = allLabel; sel.appendChild(o0);
      values.forEach(function(v) { const o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o); });
      const keep = values.indexOf(current) !== -1 ? current : '';
      sel.value = keep;
      return keep;
    }
    function adminListUnique(arr) {
      const seen = Object.create(null), out = [];
      arr.forEach(function(x) { const v = String(x === undefined || x === null ? '' : x).trim(); if (v && !seen[v]) { seen[v] = true; out.push(v); } });
      return out;
    }
    const ADMIN_PAGER_ICONS = {
      first: '<path d="M11 17l-5-5 5-5M18 17l-5-5 5-5"/>',
      prev: '<path d="M15 18l-6-6 6-6"/>',
      next: '<path d="M9 18l6-6-6-6"/>',
      last: '<path d="M13 17l5-5-5-5M6 17l5-5-5-5"/>'
    };
    const ADMIN_PAGER_TITLES = { first: '第一頁', prev: '上一頁', next: '下一頁', last: '最末頁' };
    // 分頁列：左邊「符合 N 筆（共 M 筆）」與每頁筆數；右邊（超過一頁才出現）第一頁、上一頁、頁碼、下一頁、最末頁（圖示按鈕）
    function adminListRenderPager(key, info, allCount) {
      const box = document.getElementById('admin' + key.charAt(0).toUpperCase() + key.slice(1) + 'Pager');
      if (!box) return;
      box.textContent = '';
      if (allCount <= 0) return;
      box.className = 'admin-pager flex flex-wrap items-center justify-between gap-2 pt-1';
      const left = document.createElement('div'); left.className = 'flex items-center gap-3 text-[0.6875rem] font-bold text-slate-500';
      const cnt = document.createElement('span'); cnt.className = 'admin-pager-count';
      cnt.textContent = info.total === allCount ? ('共 ' + allCount + ' 筆') : ('符合 ' + info.total + ' 筆（共 ' + allCount + ' 筆）');
      left.appendChild(cnt);
      const lab = document.createElement('label'); lab.className = 'flex items-center gap-1';
      lab.appendChild(document.createTextNode('每頁'));
      const sel = document.createElement('select'); sel.className = 'admin-pager-size px-2 py-1 rounded-lg border border-slate-300 text-[0.6875rem] font-bold text-slate-700 bg-white'; sel.setAttribute('aria-label', '每頁筆數');
      ADMIN_LIST_SIZES.forEach(function(n) { const o = document.createElement('option'); o.value = String(n); o.textContent = n === 0 ? '全部' : String(n); if (n === adminLists[key].size) o.selected = true; sel.appendChild(o); });
      sel.addEventListener('change', function() { adminListOnSize(key, sel.value); });
      lab.appendChild(sel); left.appendChild(lab);
      box.appendChild(left);
      if (info.pages > 1) {
        const nav = document.createElement('div'); nav.className = 'admin-pager-nav flex items-center gap-1';
        const mk = function(where, disabled) {
          const b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-go', where);
          b.setAttribute('aria-label', ADMIN_PAGER_TITLES[where]); b.title = ADMIN_PAGER_TITLES[where]; b.disabled = disabled;
          b.className = 'w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center tap-bounce cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed';
          b.innerHTML = '<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ADMIN_PAGER_ICONS[where] + '</svg>';
          b.addEventListener('click', function() { adminListGo(key, where); });
          return b;
        };
        const atFirst = info.page <= 0, atLast = info.page >= info.pages - 1;
        nav.appendChild(mk('first', atFirst)); nav.appendChild(mk('prev', atFirst));
        const pg = document.createElement('span'); pg.className = 'admin-pager-page min-w-[2.5rem] text-center text-xs font-black text-slate-600'; pg.textContent = (info.page + 1) + ' / ' + info.pages;
        nav.appendChild(pg);
        nav.appendChild(mk('next', atLast)); nav.appendChild(mk('last', atLast));
        box.appendChild(nav);
      }
    }
    // 活動：重建「類別」「對象」下拉（類別分「大項」「細項」兩組；已有活動用到但設定表沒有的也會列出）
    function adminEventsFillFilters() {
      const st = adminLists.events;
      const catSel = document.getElementById('adminEventsCat');
      if (catSel) {
        const events = state.events || [];
        const majors = adminListUnique((state.eventCategoriesMajor || []).concat(events.map(adminEventMajor)));
        const minors = adminListUnique((state.eventCategoriesMinor || []).concat(events.map(adminEventMinor)));
        catSel.textContent = '';
        const o0 = document.createElement('option'); o0.value = ''; o0.textContent = '全部類別'; catSel.appendChild(o0);
        [['大項', 'M:', majors], ['細項', 'm:', minors]].forEach(function(g) {
          if (!g[2].length) return;
          const og = document.createElement('optgroup'); og.label = g[0];
          g[2].forEach(function(v) { const o = document.createElement('option'); o.value = g[1] + v; o.textContent = v; og.appendChild(o); });
          catSel.appendChild(og);
        });
        if (!Array.prototype.some.call(catSel.options, function(o) { return o.value === st.cat; })) st.cat = '';
      }
      const tSel = document.getElementById('adminEventsTarget');
      if (tSel) {
        const names = (state.eventTargets || []).map(function(t) { return String(t.targetName || '').trim(); });
        const used = [];
        (state.events || []).forEach(function(ev) { String(ev.target || '').split(/[,，]+/).forEach(function(x) { used.push(x); }); });
        const all = adminListUnique(names.concat(used));
        const seenKey = Object.create(null), vals = [];
        all.forEach(function(v) { const k = adminListKey(v); if (!seenKey[k]) { seenKey[k] = true; vals.push(v); } });
        tSel.textContent = '';
        const o0 = document.createElement('option'); o0.value = ''; o0.textContent = '全部對象'; tSel.appendChild(o0);
        vals.forEach(function(v) { const o = document.createElement('option'); o.value = v; o.textContent = v; tSel.appendChild(o); });
        if (!vals.some(function(v) { return adminListKey(v) === adminListKey(st.target); })) st.target = '';
        else st.target = (vals.filter(function(v) { return adminListKey(v) === adminListKey(st.target); })[0]) || '';
      }
      adminListSyncToolbar('events', { search: 'adminEventsSearch', cat: 'adminEventsCat', target: 'adminEventsTarget', sort: 'adminEventsSort', clear: 'adminEventsClear' });
    }
    function adminAlbumsFillFilters() {
      const st = adminLists.albums;
      st.cat = adminListFillSelect(document.getElementById('adminAlbumsCat'), '全部活動類別', adminListUnique((state.albumCategories || []).concat((state.cachedAlbums || []).map(function(a) { return a && a.category; }))), st.cat);
      adminListSyncToolbar('albums', { search: 'adminAlbumsSearch', cat: 'adminAlbumsCat', clear: 'adminAlbumsClear' });
    }
    function adminSongsFillFilters() {
      const st = adminLists.songs;
      st.cat = adminListFillSelect(document.getElementById('adminSongsCat'), '全部類別', adminListUnique((state.songCategories || []).concat((state.songs || []).map(function(s) { return s && s.category; }))), st.cat);
      adminListSyncToolbar('songs', { search: 'adminSongsSearch', cat: 'adminSongsCat', clear: 'adminSongsClear' });
    }

    function renderAdminEventsTable() {
      const container = document.getElementById('adminEventsTableContainer');
      if (!container) return;
      adminEventsFillFilters();
      const info = adminListSlice(adminEventsView(state.events, adminLists.events, normalizeDate), adminLists.events);
      adminLists.events.page = info.page;
      adminListRenderPager('events', info, (state.events || []).length);
      let html = \`
        <table class="admin-cards w-full text-left text-xs border-collapse">
          <thead>
            <tr class="border-b border-slate-200 text-slate-600">
              <th scope="col" class="py-2 px-2">日期</th>
              <th scope="col" class="py-2 px-2">活動名稱 / 類別</th>
              <th scope="col" class="py-2 px-2">對象</th>
              <th scope="col" class="py-2 px-2 text-right">操作</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
      \`;
      info.rows.forEach(ev => {
        const catMajorStr = ev.categoryMajor || ev['活動類別 (大項)'] || ev.category || '';
        const catMinorStr = ev.categoryMinor || ev['活動類別 (細項)'] || '';
        html += \`
          <tr class="\${(eventFormState.mode === 'edit' && eventFormState.baseId === String(ev.id)) ? 'bg-amber-50 ring-1 ring-amber-300' : 'hover:bg-slate-50'}">
            <td class="py-2 px-2 font-mono">\${esc(normalizeDate(ev.date))}</td>
            <td class="admin-cards-full admin-cards-main py-2 px-2 font-bold text-slate-800">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span>\${esc(ev.title)}</span>
                \${catMajorStr ? \`<span class="inline-block text-[0.6875rem] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200">\${esc(catMajorStr)}\${catMinorStr ? ' · ' + esc(catMinorStr) : ''}</span>\` : ''}
                \${(ev.calendarPrompt || ev['行事曆提示']) ? \`<span class="inline-block text-[0.6875rem] px-1.5 py-0.5 rounded bg-peach-50 text-peach-700 font-bold border border-peach-200">提示: \${esc(ev.calendarPrompt || ev['行事曆提示'])}</span>\` : ''}
              </div>
            </td>
            <td class="py-2 px-2"><div class="flex items-center gap-1 flex-wrap">\${renderTargetBadges(ev.target, 'admin')}</div></td>
            <td class="admin-cards-ops py-2 px-2 text-right">
              <div class="inline-flex items-center gap-1.5">
                \${actBtnHtml('edit', "editEventInAdmin('" + jsq(ev.id) + "')")}
                \${actBtnHtml('copy', "copyEventInAdmin('" + jsq(ev.id) + "')", { title: '複製（帶入這筆的內容新增一筆新活動，原活動不會改變）' })}
                \${actBtnHtml('del', "deleteEventInAdmin('" + jsq(ev.id) + "')")}
              </div>
            </td>
          </tr>
        \`;
      });
      if (info.total === 0) {
        html += '<tr><td colspan="4" class="py-8 text-center text-slate-600">' + ((state.events || []).length === 0 ? '目前沒有活動紀錄' : '沒有符合條件的活動') + '</td></tr>';
      }
      html += '</tbody></table>';
      container.innerHTML = html;
    }

    // 後台菜單管理
    // ---------- 每日菜單表單的模式 ----------
    // 菜單以「日期」為識別：選到沒有菜單的日期＝新增（預設內容）；選到已有菜單的日期＝編輯該日既有菜單（儲存會覆蓋）；
    // 「複製到其他日期」＝帶著目前內容改存到另一天（日期清空，原本那天不變；若新日期已有菜單，儲存前會列出將被覆蓋的差異並確認）。
    const menuFormState = { mode: 'new', baseDate: '', baseline: null };
    const MENU_FORM_FIELDS = [['morningSnack', '早點'], ['fruit', '當季水果'], ['lunchStaple', '主食'], ['lunchMain', '主菜'], ['lunchSide1', '副菜一'], ['lunchSide2', '副菜二'], ['lunchSoup', '湯品'], ['afternoonSnack', '午點'], ['note', '備註']];
    const MENU_DEFAULTS = { morningSnack: '', fruit: '當季水果', lunchStaple: '糙白米飯', lunchMain: '', lunchSide1: '', lunchSide2: '有機蔬菜', lunchSoup: '', afternoonSnack: '', note: '' };

    function menuFormSnapshot() {
      const o = { date: (document.getElementById('menuForm-date') || {}).value || '' };
      MENU_FORM_FIELDS.forEach(function(p) { o[p[0]] = (document.getElementById('menuForm-' + p[0]) || {}).value || ''; });
      return o;
    }

    function menuFormFill(m) {
      MENU_FORM_FIELDS.forEach(function(p) { const el = document.getElementById('menuForm-' + p[0]); if (el) el.value = (m && m[p[0]] != null ? m[p[0]] : ''); });
    }

    // 內容有沒有被改過（不含日期；日期另外處理）
    function menuFormDirty() {
      const base = menuFormState.baseline;
      if (!base) return false;
      return formFieldDiff(MENU_FORM_FIELDS, base, menuFormSnapshot()).length > 0;
    }

    function menuFormBannerText(mode) {
      const d = (document.getElementById('menuForm-date') || {}).value || '';
      const exists = d ? !!getMenuForDate(d) : false;
      if (mode === 'edit') return '✏️ 正在編輯 ' + d + ' 的既有菜單：按「更新這天菜單」會覆蓋這一天原本的內容';
      if (mode === 'copy') return '📄 以 ' + menuFormState.baseDate + ' 的菜單為範本新增：請選擇要存到的新日期（' + menuFormState.baseDate + ' 原本的菜單不會改變）' + (exists ? '。⚠️ ' + d + ' 已經有菜單，儲存會覆蓋它' : '');
      return d ? ('➕ 新增 ' + d + ' 的菜單：這一天目前沒有菜單，儲存後會建立') : '➕ 新增菜單：請先選擇日期';
    }

    function setMenuFormMode(mode) {
      menuFormState.mode = mode;
      const cfg = {
        card: 'menuFormCard', banner: 'menuFormModeBanner', text: 'menuFormModeText', save: 'saveMenuBtn', asNew: 'menuCopyBtn',
        texts: { new: function() { return menuFormBannerText('new'); }, edit: function() { return menuFormBannerText('edit'); }, copy: function() { return menuFormBannerText('copy'); } },
        saveLabels: { new: '➕ 新增這天菜單', edit: '💾 更新這天菜單', copy: '➕ 存成這天的菜單' }
      };
      formModeApply(cfg, mode, '');
      if (mode !== 'copy') menuFormState.baseDate = (document.getElementById('menuForm-date') || {}).value || '';
      menuFormState.baseline = menuFormSnapshot();
    }

    function refreshMenuFormBanner() {
      const t = document.getElementById('menuFormModeText'); if (t) t.textContent = menuFormBannerText(menuFormState.mode);
    }

    // 選了日期（或按「載入該日菜單」）：載入該日菜單；表單有未儲存的修改時先確認，避免改到一半被另一天的內容蓋掉
    function loadMenuForSelectedDate(explicitLoad) {
      const dateEl = document.getElementById('menuForm-date');
      const d = dateEl.value;
      if (!d) { setMenuFormMode('new'); return; }
      if (menuFormState.mode === 'copy' && !explicitLoad) { refreshMenuFormBanner(); return; }   // 複製中：換日期不載入，保留帶過來的內容
      if (d !== menuFormState.baseDate || explicitLoad) {
        if (menuFormDirty() && !confirm('目前表單有尚未儲存的內容，確定要放棄、改載入 ' + d + ' 的菜單嗎？')) {
          if (!explicitLoad) dateEl.value = menuFormState.baseDate;   // 取消：日期還原，內容不動
          return;
        }
      }
      const m = getMenuForDate(d);
      if (m) {
        menuFormFill(m);
        setMenuFormMode('edit');
        showToast('已載入該日菜單！', '🍱');
      } else {
        menuFormFill(MENU_DEFAULTS);
        setMenuFormMode('new');
      }
    }

    // 帶著目前表單的內容改存到另一個日期：日期清空（要重選），原本那天不變
    function copyMenuToAnotherDate() {
      const src = (document.getElementById('menuForm-date') || {}).value || '';
      if (!src) { showToast('請先選取要複製的菜單日期！', '⚠️'); return; }
      menuFormState.baseDate = src;
      document.getElementById('menuForm-date').value = '';
      setMenuFormMode('copy');
      try { document.getElementById('menuForm-date').focus(); } catch (e) {}
    }

    function handleSaveMenu(e) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      const menuData = {
        date: document.getElementById('menuForm-date').value,
        morningSnack: document.getElementById('menuForm-morningSnack').value,
        fruit: document.getElementById('menuForm-fruit').value,
        lunchStaple: document.getElementById('menuForm-lunchStaple').value,
        lunchMain: document.getElementById('menuForm-lunchMain').value,
        lunchSide1: document.getElementById('menuForm-lunchSide1').value,
        lunchSide2: document.getElementById('menuForm-lunchSide2').value,
        lunchSoup: document.getElementById('menuForm-lunchSoup').value,
        afternoonSnack: document.getElementById('menuForm-afternoonSnack').value,
        nutrients: '全穀雜糧類,豆魚蛋肉類,蔬菜類,水果類',
        note: document.getElementById('menuForm-note').value
      };
      if (!menuData.date) { showToast(menuFormState.mode === 'copy' ? '請先選擇要存到的日期！' : '請先選擇菜單日期！', '⚠️'); return; }

      // 這一天原本就有菜單＝這次儲存是「更新（覆蓋）」；先列出差異讓使用者確認
      const existingMenu = state.menus.find(x => x.date === menuData.date);
      const isUpdate = !!existingMenu;
      if (isUpdate) {
        const snap = menuFormSnapshot();
        const diffs = formFieldDiff(MENU_FORM_FIELDS, existingMenu, snap);
        if (diffs.length === 0) { showToast('沒有任何變更，' + menuData.date + ' 的菜單維持不變', 'ℹ️'); return; }
        const lines = diffs.map(function(dd) { return '・' + dd.label + '：' + dd.from + ' → ' + dd.to; }).join('\\n');
        const copying = menuFormState.mode === 'copy';
        if (!confirm((copying ? '⚠️ ' + menuData.date + ' 已經有菜單，儲存會覆蓋它：' : '即將修改 ' + menuData.date + ' 的既有菜單：') + '\\n\\n' + lines + '\\n\\n確定要' + (copying ? '覆蓋' : '更新') + '嗎？' + (copying ? '\\n（若不想覆蓋，請按「取消」，再改選別的日期）' : ''))) return;
      }

      showToast('儲存菜單中...', '⏳');

      const existingIdx = state.menus.findIndex(x => x.date === menuData.date);
      if (existingIdx >= 0) {
        state.menus[existingIdx] = menuData;
      } else {
        state.menus.push(menuData);
      }
      try {
        localStorage.setItem('nobel_a_menus_custom', JSON.stringify(state.menus));
      } catch (err) {}

      renderCalendar();
      renderSelectedDayDetails(state.selectedDateStr);
      setMenuFormMode('edit');   // 這一天現在有菜單了：表單回到「編輯這天」，內容保留

      callBackend('saveMenu', { data: menuData, password: state.adminPassword }, res => {
        if (res && res.success) {
          showToast((isUpdate ? '已更新 ' : '已新增 ') + menuData.date + ' 的菜單', '✅');
          loadAppData();
        } else {
          showToast('菜單已套用於前台！', '✅');
        }
      }, err => {
        showToast('菜單已套用於前台！', '✅');
      });
    }

    function handleDeleteMenu() {
      const d = document.getElementById('menuForm-date').value;
      if (!d) return showToast('請先選取日期！', '⚠️');
      if (!confirm(\`確定要刪除 \${d} 的菜單嗎？\`)) return;

      showToast('刪除中...', '⏳');
      state.menus = state.menus.filter(x => x.date !== d);
      try {
        localStorage.setItem('nobel_a_menus_custom', JSON.stringify(state.menus));
      } catch (err) {}
      renderCalendar();
      renderSelectedDayDetails(state.selectedDateStr);
      menuFormFill(MENU_DEFAULTS);
      setMenuFormMode('new');

      callBackend('deleteMenu', { date: d, password: state.adminPassword }, res => {
        if (res && res.success) {
          showToast(res.message || '菜單已刪除！', '🗑️');
          loadAppData();
        } else {
          showToast('已從前台移除', '🗑️');
        }
      }, err => {
        showToast('已從前台移除', '🗑️');
      });
    }

    // 後台相簿批次上傳與管理 (Albums)
    function updateAlbumPreviewName() {
      const t = document.getElementById('albumUpload-title')?.value.trim() || '活動主題';
      const previewEl = document.getElementById('albumUpload-previewName');
      if (previewEl) previewEl.textContent = t;
    }

    function handleAlbumFilesSelected(e) {
      const files = e.target.files;
      if (!files || files.length === 0) return;
      state.selectedAlbumFiles = Array.from(files);

      const previewArea = document.getElementById('albumUploadPreviewArea');
      const countText = document.getElementById('albumSelectedCountText');
      const thumbsContainer = document.getElementById('albumThumbnails');

      previewArea.classList.remove('hidden');
      countText.textContent = \`已選取 \${files.length} 張相片\`;
      thumbsContainer.innerHTML = '';

      const maxPreview = 12;
      Array.from(files).slice(0, maxPreview).forEach(f => {
        const url = URL.createObjectURL(f);
        thumbsContainer.innerHTML += \`
          <div class="aspect-square rounded-lg overflow-hidden bg-slate-200 border border-slate-200/80 shadow-2xs" style="aspect-ratio: 1 / 1;">
            <img src="\${escUrl(url)}" class="w-full h-full object-cover">
          </div>
        \`;
      });
      if (files.length > maxPreview) {
        thumbsContainer.innerHTML += \`
          <div class="aspect-square rounded-lg bg-teal-100 border border-teal-200 flex flex-col items-center justify-center text-teal-800 text-xs font-bold" style="aspect-ratio: 1 / 1;">
            <span>+\${files.length - maxPreview}</span>
            <span class="text-[0.625rem] text-teal-600">更多</span>
          </div>
        \`;
      }
    }

    function clearSelectedPhotos() {
      state.selectedAlbumFiles = [];
      const fileInput = document.getElementById('albumFileInput');
      if (fileInput) fileInput.value = '';
      const previewArea = document.getElementById('albumUploadPreviewArea');
      if (previewArea) previewArea.classList.add('hidden');
      const thumbs = document.getElementById('albumThumbnails');
      if (thumbs) thumbs.innerHTML = '';
      resetUploadCard();
    }

    // 瀏覽器端輕量圖片壓縮 (等比例縮小長邊至 2048px，JPEG 品質 0.82)
    function compressImageFile(file, maxDim = 2048, quality = 0.82) {
      return new Promise((resolve) => {
        if (!file || !file.type || !file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') {
          const reader = new FileReader();
          reader.onload = () => {
            resolve({
              name: (file && file.name) ? file.name : 'photo.jpg',
              mimeType: (file && file.type) ? file.type : 'image/jpeg',
              base64: (reader.result || '').split(',')[1] || ''
            });
          };
          reader.onerror = () => {
            resolve({ name: (file && file.name) ? file.name : 'photo.jpg', mimeType: 'image/jpeg', base64: '' });
          };
          reader.readAsDataURL(file);
          return;
        }

        const img = new Image();
        const objectUrl = URL.createObjectURL(file);
        img.onload = () => {
          URL.revokeObjectURL(objectUrl);
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;

          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);

          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          // 立即釋放 canvas 記憶體
          canvas.width = 0;
          canvas.height = 0;

          const base64 = dataUrl.split(',')[1] || '';
          const originalName = file.name || 'photo';
          const cleanName = originalName.replace(/\.[^/.]+$/, '') + '.jpg';
          resolve({
            name: cleanName,
            mimeType: 'image/jpeg',
            base64: base64
          });
        };
        img.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          const reader = new FileReader();
          reader.onload = () => {
            resolve({
              name: file.name,
              mimeType: file.type || 'image/jpeg',
              base64: (reader.result || '').split(',')[1] || ''
            });
          };
          reader.onerror = () => {
            resolve({ name: file.name, mimeType: file.type || 'image/jpeg', base64: '' });
          };
          reader.readAsDataURL(file);
        };
        img.src = objectUrl;
      });
    }

    function formatDuration(sec) {
      if (sec < 60) return \`\${sec} 秒\`;
      const mins = Math.floor(sec / 60);
      const remSec = sec % 60;
      return \`\${mins} 分 \${remSec} 秒\`;
    }

    function preventTabCloseDuringUpload(e) {
      if (state.albumUploadState && state.albumUploadState.isUploading) {
        e.preventDefault();
        e.returnValue = '相簿上傳尚未完成，若離開頁面可能會中斷上傳！';
        return e.returnValue;
      }
    }

    function updateUploadProgressUI() {
      const up = state.albumUploadState;
      if (!up) return;

      const total = up.totalFiles || 1;
      const processed = Math.min(up.currentIndex, total);
      const percent = Math.min(100, Math.round((processed / total) * 100));

      const progressBar = document.getElementById('albumUploadProgressBar');
      const percentText = document.getElementById('albumUploadPercentText');
      const countBadge = document.getElementById('albumUploadCountBadge');
      const processedText = document.getElementById('albumUploadProcessedText');
      const elapsedText = document.getElementById('albumUploadElapsedText');
      const etaText = document.getElementById('albumUploadEtaText');

      if (progressBar) progressBar.style.width = percent + '%';
      if (percentText) percentText.textContent = percent + '%';
      if (countBadge) countBadge.textContent = \`\${processed} / \${total} 張\`;
      if (processedText) processedText.textContent = \`\${processed} 張\`;

      const elapsedSec = Math.max(0, Math.floor((Date.now() - up.startTime) / 1000));
      if (elapsedText) elapsedText.textContent = formatDuration(elapsedSec);

      if (etaText) {
        if (processed === 0) {
          etaText.textContent = '建立相簿中...';
        } else if (processed >= total) {
          etaText.textContent = '已完成';
        } else {
          const secPerPhoto = elapsedSec / processed;
          const remainingSec = Math.max(1, Math.round((total - processed) * secPerPhoto));
          etaText.textContent = formatDuration(remainingSec);
        }
      }
    }

    function startUploadAlbumPhotos() {
      const cat = document.getElementById('albumUpload-category')?.value;
      const t = document.getElementById('albumUpload-title')?.value.trim();
      if (!cat || !t) return showToast('請填寫活動類別與主題名稱！', '⚠️');
      if (!state.selectedAlbumFiles || state.selectedAlbumFiles.length === 0) return showToast('請選擇要上傳的照片！', '⚠️');

      let pwd = state.adminPassword;
      if (!pwd) {
        try { pwd = readStoredToken() || ''; } catch (e) {}
      }
      if (!pwd) return showToast('請先以系統管理員身分登入！', '⚠️');
      state.adminPassword = pwd;

      if (state.albumUploadState && state.albumUploadState.isUploading) {
        return showToast('目前正在上傳中，請稍候...', '⏳');
      }

      // 初始化上傳狀態
      state.albumUploadState = {
        isUploading: true,
        albumId: null,
        folderName: t,
        folderUrl: '',
        category: cat,
        files: [...state.selectedAlbumFiles],
        currentIndex: 0,
        totalFiles: state.selectedAlbumFiles.length,
        startTime: Date.now(),
        timerInterval: null
      };

      // 隱藏上傳按鈕，鎖定表單控制項
      document.getElementById('albumUploadBtn').classList.add('hidden');
      document.getElementById('albumUpload-category').disabled = true;
      document.getElementById('albumUpload-title').disabled = true;
      document.getElementById('albumFileInput').disabled = true;

      // 展開即時進度卡片
      const progressCard = document.getElementById('albumUploadProgressCard');
      progressCard.classList.remove('hidden');
      document.getElementById('albumUploadErrorBox').classList.add('hidden');
      document.getElementById('albumUploadSuccessBox').classList.add('hidden');
      document.getElementById('albumUploadSpinIcon').textContent = '⏳';
      document.getElementById('albumUploadSpinIcon').className = 'text-2xl animate-spin';
      document.getElementById('albumUploadStatusTitle').textContent = '正在準備相簿上傳...';
      document.getElementById('albumUploadStatusSub').textContent = '系統將分批安全上傳，請保持網頁開啟';

      updateUploadProgressUI();

      // 監聽網頁離開警示
      window.addEventListener('beforeunload', preventTabCloseDuringUpload);

      // 每秒更新計時器與 ETA 預估
      if (state.albumUploadState.timerInterval) clearInterval(state.albumUploadState.timerInterval);
      state.albumUploadState.timerInterval = setInterval(() => {
        if (state.albumUploadState && state.albumUploadState.isUploading) {
          updateUploadProgressUI();
        }
      }, 1000);

      // 第一步：在 Google Drive 建立資料夾並在 Google Sheets 登記相簿
      document.getElementById('albumUploadStatusTitle').textContent = '正在 Google Drive 建立資料夾並登記試算表...';
      document.getElementById('albumUploadDetailLog').textContent = \`準備在 Albums 根目錄建立「\${t}」資料夾與試算表紀錄\`;

      callBackend('initAlbumUpload', {
        category: cat,
        title: t,
        password: state.adminPassword
      }, res => {
        if (res && res.success && res.albumId) {
          state.albumUploadState.albumId = res.albumId;
          state.albumUploadState.folderUrl = res.folderUrl || ('https://drive.google.com/drive/folders/' + res.albumId);
          document.getElementById('albumUploadDetailLog').textContent = \`相簿資料夾已就緒 (ID: \${res.albumId})，開始分批上傳相片...\`;
          // 開始分批上傳相片
          uploadNextAlbumChunk();
        } else {
          showUploadError(res ? (res.error || '建立相簿資料夾失敗') : '後端無回應，請檢查連線');
        }
      }, err => {
        showUploadError(err.message || '連線逾時，建立相簿失敗');
      });
    }

    function uploadNextAlbumChunk() {
      const up = state.albumUploadState;
      if (!up || !up.isUploading) return;

      if (up.currentIndex >= up.totalFiles) {
        // 全數上傳完成！
        finishAlbumUploadSuccess();
        return;
      }

      const chunkSize = 3;
      const nextBatch = up.files.slice(up.currentIndex, up.currentIndex + chunkSize);
      const isLast = (up.currentIndex + nextBatch.length >= up.totalFiles);
      const startNum = up.currentIndex + 1;
      const endNum = up.currentIndex + nextBatch.length;

      document.getElementById('albumUploadStatusTitle').textContent = \`正在分批上傳相片 (\${startNum} ~ \${endNum} / \${up.totalFiles} 張)...\`;
      document.getElementById('albumUploadDetailLog').textContent = \`正在進行瀏覽器端輕量壓縮 (\${startNum} ~ \${endNum})...\`;

      // 壓縮本批次相片 (最多 3 張，耗時約 100-200ms)
      Promise.all(nextBatch.map(f => compressImageFile(f))).then(compressedFiles => {
        document.getElementById('albumUploadDetailLog').textContent = \`正在將第 \${startNum} ~ \${endNum} 張相片存入 Google Drive...\`;

        // 同一個區塊位置共用同一個冪等編號：自動重試、甚至使用者按「重試」都不會讓同一批相片重複儲存
        if (!up.pendingChunk || up.pendingChunk.index !== up.currentIndex) {
          up.pendingChunk = { index: up.currentIndex, key: newIdempotencyKey() };
        }
        const chunkKey = up.pendingChunk.key;

        function attemptChunkSend(retriesLeft = 3) {
          callBackend('uploadPhotosChunk', {
            albumId: up.albumId,
            files: compressedFiles,
            isLastChunk: isLast,
            password: state.adminPassword,
            idempotencyKey: chunkKey
          }, res => {
            if (res && res.success) {
              up.currentIndex += nextBatch.length;
              updateUploadProgressUI();
              // 遞迴呼叫下一批次
              uploadNextAlbumChunk();
            } else {
              if (retriesLeft > 0 && !(res && res.authExpired)) {
                document.getElementById('albumUploadDetailLog').textContent = \`上傳微幅延遲，正在自動重試 (\${4 - retriesLeft}/3 次)...\`;
                setTimeout(() => attemptChunkSend(retriesLeft - 1), 1500);
              } else {
                showUploadError(res ? (res.error || '區塊上傳失敗') : '伺服器連線中斷');
              }
            }
          }, err => {
            if (retriesLeft > 0) {
              document.getElementById('albumUploadDetailLog').textContent = \`網路稍慢，1.5 秒後自動重試 (\${4 - retriesLeft}/3 次)...\`;
              setTimeout(() => attemptChunkSend(retriesLeft - 1), 1500);
            } else {
              showUploadError(err.message || '網路連線逾時');
            }
          });
        }

        attemptChunkSend(3);
      }).catch(compressErr => {
        showUploadError('相片壓縮失敗: ' + compressErr);
      });
    }

    function finishAlbumUploadSuccess() {
      const up = state.albumUploadState;
      up.isUploading = false;
      if (up.timerInterval) clearInterval(up.timerInterval);
      window.removeEventListener('beforeunload', preventTabCloseDuringUpload);

      const total = up.totalFiles;
      const folderUrl = up.folderUrl || ('https://drive.google.com/drive/folders/' + up.albumId);

      // 更新進度卡片為 100% 成功狀態
      document.getElementById('albumUploadProgressBar').style.width = '100%';
      document.getElementById('albumUploadPercentText').textContent = '100%';
      document.getElementById('albumUploadCountBadge').textContent = \`\${total} / \${total} 張\`;
      document.getElementById('albumUploadProcessedText').textContent = \`\${total} 張\`;
      document.getElementById('albumUploadEtaText').textContent = '已完成';
      document.getElementById('albumUploadStatusTitle').textContent = \`✅ 相簿建立與上傳全部完成！\`;
      document.getElementById('albumUploadStatusSub').textContent = \`共 \${total} 張相片已全數安全儲存至 Google Drive，並同步更新試算表。\`;
      document.getElementById('albumUploadSpinIcon').textContent = '🎉';
      document.getElementById('albumUploadSpinIcon').className = 'text-2xl';
      document.getElementById('albumUploadDetailLog').textContent = \`相簿資料夾: \${up.folderName} (ID: \${up.albumId})\`;

      // 顯示成功區塊
      const successBox = document.getElementById('albumUploadSuccessBox');
      successBox.classList.remove('hidden');
      const folderLink = document.getElementById('albumUploadDriveFolderLink');
      if (folderLink) folderLink.href = safeUrl(folderUrl) || '#';

      // 清除選取相片與重設表單輸入
      state.selectedAlbumFiles = [];
      const fileInput = document.getElementById('albumFileInput');
      if (fileInput) fileInput.value = '';
      const previewArea = document.getElementById('albumUploadPreviewArea');
      if (previewArea) previewArea.classList.add('hidden');
      const thumbs = document.getElementById('albumThumbnails');
      if (thumbs) thumbs.innerHTML = '';

      const titleInput = document.getElementById('albumUpload-title');
      if (titleInput) titleInput.value = '';
      updateAlbumPreviewName();

      // 解除輸入欄位鎖定
      document.getElementById('albumUpload-category').disabled = false;
      document.getElementById('albumUpload-title').disabled = false;
      document.getElementById('albumFileInput').disabled = false;

      showToast(\`🎉 成功上傳相簿「\${up.folderName}」，共 \${total} 張相片！\`, '🎉');

      // 重新讀取相簿清單與後台表格
      refreshAlbums();
    }

    function showUploadError(errMsg) {
      const up = state.albumUploadState;
      if (up) {
        up.isUploading = false;
        if (up.timerInterval) clearInterval(up.timerInterval);
      }
      window.removeEventListener('beforeunload', preventTabCloseDuringUpload);

      document.getElementById('albumUploadSpinIcon').textContent = '⚠️';
      document.getElementById('albumUploadSpinIcon').className = 'text-2xl text-rose-500';
      document.getElementById('albumUploadStatusTitle').textContent = '上傳中斷，可點選下方按鈕重試';
      document.getElementById('albumUploadStatusSub').textContent = '已上傳之相片已安全保存在雲端硬碟，不用擔心遺失。';

      const errBox = document.getElementById('albumUploadErrorBox');
      errBox.classList.remove('hidden');
      document.getElementById('albumUploadErrorMsg').textContent = errMsg || '上傳遭遇暫時性連線異常';
    }

    function resumeOrRetryAlbumUpload() {
      const up = state.albumUploadState;
      if (!up) return;
      document.getElementById('albumUploadErrorBox').classList.add('hidden');
      document.getElementById('albumUploadSpinIcon').textContent = '⏳';
      document.getElementById('albumUploadSpinIcon').className = 'text-2xl animate-spin';

      up.isUploading = true;
      up.startTime = Date.now() - (up.currentIndex * 1000);
      window.addEventListener('beforeunload', preventTabCloseDuringUpload);

      if (up.timerInterval) clearInterval(up.timerInterval);
      up.timerInterval = setInterval(() => {
        if (up && up.isUploading) updateUploadProgressUI();
      }, 1000);

      if (!up.albumId) {
        startUploadAlbumPhotos();
      } else {
        uploadNextAlbumChunk();
      }
    }

    function cancelAlbumUpload() {
      const up = state.albumUploadState;
      if (up) {
        up.isUploading = false;
        if (up.timerInterval) clearInterval(up.timerInterval);
      }
      window.removeEventListener('beforeunload', preventTabCloseDuringUpload);

      resetUploadCard();
      showToast('已取消上傳程序', 'ℹ️');
    }

    function resetUploadCard() {
      const progressCard = document.getElementById('albumUploadProgressCard');
      if (progressCard) progressCard.classList.add('hidden');
      const uploadBtn = document.getElementById('albumUploadBtn');
      if (uploadBtn) {
        uploadBtn.classList.remove('hidden');
        uploadBtn.disabled = false;
      }
      document.getElementById('albumUpload-category').disabled = false;
      document.getElementById('albumUpload-title').disabled = false;
      document.getElementById('albumFileInput').disabled = false;
      state.albumUploadState = { isUploading: false };
    }

    // 後台相簿管理一覽表格渲染
    function renderAdminAlbumsTable() {
      const tbody = document.getElementById('adminAlbumsTableBody');
      const countBadge = document.getElementById('adminAlbumsCountBadge');
      if (!tbody) return;
      const allAlbums = state.cachedAlbums || [];
      if (countBadge) countBadge.textContent = \`共 \${allAlbums.length} 本相簿\`;
      tbody.innerHTML = '';
      adminAlbumsFillFilters();
      const info = adminListSlice(adminAlbumsView(allAlbums, adminLists.albums), adminLists.albums);
      adminLists.albums.page = info.page;
      adminListRenderPager('albums', info, allAlbums.length);

      if (info.total === 0) {
        tbody.innerHTML = \`
          <tr>
            <td colspan="5" class="py-8 text-center text-slate-500">
              \${allAlbums.length === 0 ? '目前尚無相簿紀錄，請於上方表單上傳照片建立新相簿！' : '沒有符合條件的相簿'}
            </td>
          </tr>
        \`;
        return;
      }

      info.rows.forEach(alb => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50/80 transition-colors';
        const cover = alb.coverUrl || ALBUM_COVER_PLACEHOLDER;
        const badgeClass = getAlbumCategoryBadgeClass(alb.category);
        const safeTitle = jsq(alb.title || '相簿');

        tr.innerHTML = \`
          <td class="py-2.5 px-3">
            <img src="\${escUrl(cover)}" class="w-10 h-10 object-cover rounded-xl border border-slate-200 shadow-2xs">
          </td>
          <td class="py-2.5 px-3 whitespace-nowrap">
            <span class="\${badgeClass} px-2.5 py-0.5 rounded-full text-[0.6875rem] font-extrabold inline-block">
              \${esc(alb.category || '未分類')}
            </span>
          </td>
          <td class="admin-cards-main py-2.5 px-3 font-bold text-slate-800">
            <div class="line-clamp-1" title="\${esc(alb.title)}">\${esc(alb.title)}</div>
            <div class="text-[0.6875rem] text-slate-500 font-mono font-normal">\${esc(alb.folderName)}</div>
          </td>
          <td class="py-2.5 px-3 text-center whitespace-nowrap">
            <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold text-[0.6875rem]">
              📷 \${esc(alb.photoCount || 0)} 張\${(Number(alb.videoCount) || 0) > 0 ? '・🎬 ' + esc(Number(alb.videoCount)) + ' 部' : ''}
            </span>
          </td>
          <td class="admin-cards-ops py-2.5 px-3 text-right whitespace-nowrap">
            <div class="inline-flex items-center gap-1.5">
              \${actBtnHtml('view', "openAlbumPhotos('" + jsq(alb.id) + "', '" + safeTitle + "')")}
              \${actBtnHtml('edit', "openEditAlbumModal('" + jsq(alb.id) + "')")}
              \${actBtnHtml('del', "deleteAlbumInAdmin('" + jsq(alb.id) + "', '" + safeTitle + "')")}
            </div>
          </td>
        \`;
        tbody.appendChild(tr);
      });
    }

    function openEditAlbumModal(albumId) {
      const alb = (state.cachedAlbums || []).find(a => String(a.id) === String(albumId));
      if (!alb) return;
      document.getElementById('editAlbum-id').value = alb.id;

      const catSelect = document.getElementById('editAlbum-category');
      if (catSelect) {
        if (alb.category) catSelect.value = alb.category;
        else catSelect.selectedIndex = 0;
      }

      const titleInput = document.getElementById('editAlbum-title');
      if (titleInput) titleInput.value = alb.title || '';

      document.getElementById('editAlbumModal').classList.remove('hidden');
    }

    function closeEditAlbumModal() {
      document.getElementById('editAlbumModal').classList.add('hidden');
    }

    function handleSaveAlbumInfo(e) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      const id = document.getElementById('editAlbum-id').value;
      const category = document.getElementById('editAlbum-category').value;
      const title = document.getElementById('editAlbum-title').value.trim();

      if (!category || !title) {
        return showToast('請完整填寫活動類別與主題名稱！', '⚠️');
      }

      const alb = (state.cachedAlbums || []).find(a => String(a.id) === String(id));
      if (alb) {
        alb.category = category;
        alb.title = title;
        alb.folderName = title;
      }

      const btn = document.getElementById('btnSaveAlbumInfo');
      if (btn) {
        btn.disabled = true;
        btn.textContent = '儲存中...';
      }
      showToast('正在儲存相簿資訊至雲端...', '⏳');

      callBackend('saveAlbum', {
        album: {
          id: id,
          category: category,
          title: title
        },
        data: {
          id: id,
          category: category,
          title: title
        },
        password: state.adminPassword
      }, res => {
        if (btn) {
          btn.disabled = false;
          btn.textContent = '儲存相簿資訊';
        }
        closeEditAlbumModal();
        if (res && res.success) {
          showToast(res.message || '相簿資訊已更新！', '🎉');
        } else {
          showToast('相簿資訊已更新（離線/暫存狀態）！', '✅');
        }
        renderAdminAlbumsTable();
        applyAlbumFilters();
      }, err => {
        if (btn) {
          btn.disabled = false;
          btn.textContent = '儲存相簿資訊';
        }
        closeEditAlbumModal();
        showToast('相簿資訊已更新！', '✅');
        renderAdminAlbumsTable();
        applyAlbumFilters();
      });
    }

    function deleteAlbumInAdmin(albumId, albumTitle) {
      if (!confirm('確定要刪除相簿「' + albumTitle + '」嗎？此動作將移除該相簿！')) return;
      state.cachedAlbums = (state.cachedAlbums || []).filter(a => String(a.id) !== String(albumId));
      renderAdminAlbumsTable();
      applyAlbumFilters();
      showToast('已自清單移除相簿！', '🗑️');

      callBackend('deleteAlbum', { id: albumId, password: state.adminPassword }, res => {
        if (res && res.success) {
          showToast(res.message || '雲端相簿已成功刪除！', '✅');
        }
      });
    }

    // Spotlight 管理與多活動排程邏輯
    let spPendingUploadFile = null;

    // 管理員登入後、每次載入資料後的第一次畫列表前，先整理一次順位（只有播映中的有順位、連續 1～N；有變動才寫回試算表）
    let spotlightOrderChecked = false;

    function renderAdminSpotlightsList() {
      const listEl = document.getElementById('spAdminListContainer');
      const countEl = document.getElementById('spAdminCountBadge');
      if (!listEl) return;
      if (state.adminPassword && !spotlightOrderChecked && (state.spotlights || []).length > 0) {
        spotlightOrderChecked = true;
        if (normalizeSpotlightOrder(true).changed) return;   // 有整理就已重畫過
      }
      listEl.innerHTML = '';

      const spotlights = state.spotlights || [];
      if (countEl) countEl.textContent = '共 ' + spotlights.length + ' 個活動';
      const todayStr = getTodayDateStr();
      adminListSyncToolbar('spotlights', { search: 'adminSpotlightsSearch', status: 'adminSpotlightsStatus', play: 'adminSpotlightsPlay', sort: 'adminSpotlightsSort', clear: 'adminSpotlightsClear' });
      const info = adminListSlice(adminSpotlightsView(spotlights, adminLists.spotlights, todayStr), adminLists.spotlights);
      adminLists.spotlights.page = info.page;
      adminListRenderPager('spotlights', info, spotlights.length);

      if (spotlights.length === 0) {
        listEl.innerHTML = '<div class="py-8 text-center text-slate-500 text-xs font-bold bg-slate-50 rounded-2xl border border-dashed border-slate-200">尚無任何焦點活動，請點擊右上角「➕ 新增焦點活動」</div>';
        return;
      }
      if (info.total === 0) {
        listEl.innerHTML = '<div class="py-8 text-center text-slate-500 text-xs font-bold bg-slate-50 rounded-2xl border border-dashed border-slate-200">沒有符合條件的焦點活動</div>';
        return;
      }

      // 順位由「目前播映中」的活動即時算出（與列表目前的排序、篩選、頁碼無關）
      const ranks = spotlightRanks(spotlights, todayStr);
      const playingCount = Object.keys(ranks).length;
      info.rows.forEach(function(sp) {
        var statusBadge = '';
        const playState = spotlightPlayState(sp, todayStr);
        if (playState === 'off') {
          statusBadge = '<span class="text-[0.6875rem] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">🔴 已停用</span>';
        } else if (playState === 'scheduled') {
          statusBadge = '<span class="text-[0.6875rem] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">🟡 尚未上架 (' + esc(sp.startDate) + ')</span>';
        } else if (playState === 'ended') {
          statusBadge = '<span class="text-[0.6875rem] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">⚪ 已過期下架</span>';
        } else {
          statusBadge = '<span class="text-[0.6875rem] font-bold text-teal-700 bg-teal-100 px-2 py-0.5 rounded-full">🟢 播映中</span>';
        }

        var scheduleText = '起：' + esc(sp.startDate || '立即') + ' ～ 訖：' + esc(sp.endDate || '永久有效');
        var durationText = '⏱️ ' + esc(sp.duration || 5) + ' 秒';
        var mediaIcon = sp.mediaType === 'video' ? '🎬' : '🖼️';


        // 順位只屬於播映中的活動：下拉選項是 1～目前播映中的筆數；其他狀態沒有順位
        var playingRank = ranks[String(sp.id)];
        var optionsHtml = '';
        for (var i = 1; i <= playingCount; i++) {
          optionsHtml += '<option value="' + i + '"' + (i === playingRank ? ' selected' : '') + '>第 ' + i + ' 順位</option>';
        }
        var noRankText = playState === 'ended' ? '已取消順位' : (playState === 'scheduled' ? '未排順位（開播後排最後）' : '未排順位');

        var orderWidget = !playingRank
          ? '<span class="sp-no-rank text-[0.6875rem] font-bold text-slate-600 bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1.5 whitespace-nowrap">' + noRankText + '</span>'
          : '<div class="flex items-center bg-white border border-indigo-200 rounded-xl p-1 shadow-2xs" title="輪播順位（只有播映中的活動有順位，順位會自動保持連續）">' +
          '<select aria-label="焦點活動播放順位" class="sp-order-select text-xs font-black text-indigo-700 bg-indigo-50/80 border border-indigo-200 rounded-lg px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-indigo-400 cursor-pointer">' +
          optionsHtml +
          '</select>' +
          '</div>';

        var card = document.createElement('div');
        card.className = 'p-3.5 bg-slate-50 hover:bg-white rounded-2xl border border-slate-200 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs';
        card.innerHTML = '<div class="flex items-center gap-3 min-w-0">' +
          '<div class="w-16 h-12 rounded-xl bg-slate-200 overflow-hidden shrink-0 border border-slate-200 relative flex items-center justify-center">' +
          '<img src="' + (escUrl(sp.imageUrl) || './spotlight-fluoride.jpg') + '" alt="縮圖" class="w-full h-full object-cover">' +
          '<span class="absolute bottom-0.5 right-0.5 text-[0.6875rem] bg-black/60 text-white px-1 rounded">' + mediaIcon + '</span>' +
          '</div>' +
          '<div class="min-w-0 space-y-0.5">' +
          '<div class="flex items-center gap-2 flex-wrap">' +
          '<h5 class="text-xs sm:text-sm font-black text-slate-800 truncate">' + (esc(sp.title) || '無標題') + '</h5>' +
          statusBadge +
          '</div>' +
          '<p class="text-[0.6875rem] text-slate-500 font-medium truncate">' + esc(sp.subtitle) + '</p>' +
          '<div class="text-[0.6875rem] text-slate-600 flex items-center gap-2 flex-wrap">' +
          '<span>📅 ' + scheduleText + '</span>' +
          '<span>•</span>' +
          '<span class="font-bold text-peach-600">' + durationText + '</span>' +
          '</div>' +
          '</div>' +
          '</div>' +
          '<div class="flex items-center gap-2 shrink-0 self-end sm:self-center flex-wrap sm:flex-nowrap">' +
          orderWidget +
          actBtnHtml('edit', '', { cls: 'sp-edit-btn' }) +
          actBtnHtml('relist', '', { cls: 'sp-relist-btn', title: '再次上架（沿用原內容與圖片，建立新的一檔，不重新上傳）' }) +
          actBtnHtml('del', '', { cls: 'sp-del-btn' }) +
          '</div>';

        var orderSelect = card.querySelector('.sp-order-select');
        if (orderSelect) {
          orderSelect.onchange = function(e) {
            var rank = parseInt(e.target.value, 10);
            if (!isNaN(rank) && rank !== playingRank) moveSpotlightToRank(sp.id, rank);
          };
        }

        card.querySelector('.sp-edit-btn').onclick = function() { openSpotlightEditForm(sp.id); };
        card.querySelector('.sp-relist-btn').onclick = function() { openSpotlightRelistForm(sp.id); };
        card.querySelector('.sp-del-btn').onclick = function() { confirmDeleteSpotlight(sp.id); };
        listEl.appendChild(card);
      });
    }

    // 套用整理後的順位到本機：播映中 → 1～N，其餘清空（本機以 999 表示沒有順位），重新排序並重畫
    function applySpotlightOrderLocal(orderList) {
      const map = Object.create(null);
      orderList.forEach(function(o) { map[String(o.id)] = o.priority; });
      state.spotlights.forEach(function(sp) {
        const v = map[String(sp.id)];
        if (v !== undefined) sp.priority = v === '' ? 999 : v;
      });
      state.spotlights.sort(spotlightOrderCompare);
      try { localStorage.setItem('nobel_a_spotlights_list', JSON.stringify(state.spotlights)); } catch (err) {}
      currentSpotlightIndex = 0;
      renderSpotlightSection();
      renderAdminSpotlightsList();
    }

    // 把整理後的順位寫回試算表（播映中存 1～N，其餘清空）
    function persistSpotlightOrder(orderList, doneMsg) {
      callBackend('updateSpotlightsOrder', { orderList: orderList, password: state.adminPassword }, function(res) {
        if (res && res.success) { if (doneMsg) showToast(doneMsg, '🔄'); }
        else if (!(res && res.authExpired)) showToast('順位同步到試算表失敗：' + friendlyErr(res && res.error) + '（請重新整理確認）', '⚠️');
      }, function(err) {
        showToast('順位同步到試算表失敗：' + friendlyErr(err, '連線逾時') + '（請重新整理確認）', '⚠️');
      });
    }

    // 把某個播映中的活動移到指定順位：其他播映中的活動依序讓位，順位永遠連續；已下架等沒有順位的活動不受影響
    function moveSpotlightToRank(id, rank) {
      const sp = state.spotlights.find(function(x) { return String(x.id) === String(id); });
      if (!sp) return;
      const todayStr = getTodayDateStr();
      if (spotlightPlayState(sp, todayStr) !== 'playing') { showToast('只有播映中的焦點活動才能設定順位', '⚠️'); return; }
      const orderList = spotlightOrderList(state.spotlights, todayStr, id, rank);
      applySpotlightOrderLocal(orderList);
      persistSpotlightOrder(orderList, '已將「' + (sp.title || '焦點活動') + '」調為第 ' + (spotlightRanks(state.spotlights, todayStr)[String(id)] || rank) + ' 順位');
    }

    // 新增、編輯、刪除、再次上架之後：重新整理順位（到期、停用、排程中的清空；播映中的補成連續 1～N），有變動才寫回
    function normalizeSpotlightOrder(thenPersist) {
      const orderList = spotlightOrderList(state.spotlights, getTodayDateStr());
      const changed = spotlightOrderChanged(state.spotlights, orderList);
      if (changed) applySpotlightOrderLocal(orderList);
      if (changed && thenPersist) persistSpotlightOrder(orderList, '');
      return { orderList: orderList, changed: changed };
    }

    // 「再次上架」模式：表單由既有焦點活動帶入（新編號、沿用原圖片），結束日尚未填時儲存前會提醒
    let spRelistMode = false;

    // ---------- 焦點活動表單的模式（新增／編輯既有／再次上架）----------
    const spFormState = { mode: 'new', baseId: '', baseTitle: '', baseline: null };
    const SP_FORM_FIELDS = [['title', '主標題'], ['subtitle', '副標題／時間'], ['mediaType', '媒體類型'], ['imageUrl', '圖片／影片網址'], ['newFile', '圖片／影片檔案'], ['startDate', '開始日期'], ['endDate', '結束日期'], ['duration', '停留秒數'], ['status', '狀態'], ['bulletPoints', '重點說明', true]];
    const SP_FORM_CFG = {
      card: 'spAdminFormContainer', banner: 'spFormModeBanner', text: 'spFormModeText', save: 'spBtnSave', saveLabel: 'spBtnSaveLabel', asNew: 'spBtnSaveAsNew',
      texts: {
        new: function() { return '➕ 新增焦點活動：儲存後會建立一筆新的焦點活動'; },
        edit: function(nm) { return '✏️ 正在編輯既有焦點活動「' + nm + '」：按「更新原焦點活動」會修改這筆原本的內容'; },
        copy: function(nm) { return '🔁 再次上架「' + nm + '」：原焦點活動不會改變，儲存後是新的一筆（請設定新的起訖日期）'; }
      },
      saveLabels: { new: '新增這筆焦點活動', edit: '更新原焦點活動', copy: '新增這筆焦點活動' }
    };

    function spSaveLabel() { return SP_FORM_CFG.saveLabels[spFormState.mode] || SP_FORM_CFG.saveLabels.new; }

    function spFormSnapshot() {
      const v = function(id) { return (document.getElementById(id) || {}).value || ''; };
      return { title: v('spForm-title'), subtitle: v('spForm-subtitle'), mediaType: v('spForm-mediaType'), imageUrl: v('spForm-imageUrl'), newFile: spPendingUploadFile ? '已選取新檔案' : '',
        startDate: v('spForm-startDate'), endDate: v('spForm-endDate'), duration: v('spForm-duration'), status: v('spForm-status'), bulletPoints: v('spForm-bulletPoints') };
    }

    function spFormVisible() { const c = document.getElementById('spAdminFormContainer'); return !!c && !c.classList.contains('hidden'); }

    function spFormDirty() {
      if (!spFormVisible()) return false;
      return formFieldDiff(SP_FORM_FIELDS, spFormState.baseline || {}, spFormSnapshot()).length > 0;
    }

    function confirmDiscardSpotlight() {
      if (!spFormDirty()) return true;
      return confirm('目前表單有尚未儲存的內容，確定要放棄嗎？');
    }

    function setSpotlightFormMode(mode, sp) {
      spFormState.mode = mode;
      spFormState.baseId = sp && sp.id !== undefined ? String(sp.id) : '';
      spFormState.baseTitle = sp ? String(sp.title || '') : '';
      formModeApply(SP_FORM_CFG, mode, spFormState.baseTitle);
      spFormState.baseline = spFormSnapshot();
    }

    function openSpotlightCreateForm(skipGuard) {
      if (!skipGuard && !confirmDiscardSpotlight()) return;
      spPendingUploadFile = null;
      spRelistMode = false;
      document.getElementById('spAdminFormTitle').innerHTML = '<span>➕</span> 新增焦點活動';
      document.getElementById('spForm-id').value = '';
      document.getElementById('spForm-title').value = '';
      document.getElementById('spForm-subtitle').value = '';
      document.getElementById('spForm-mediaType').value = 'image';
      document.getElementById('spForm-imageUrl').value = '';
      document.getElementById('spForm-startDate').value = '';
      document.getElementById('spForm-endDate').value = '';
      document.getElementById('spForm-duration').value = '5';
      document.getElementById('spForm-status').value = '啟用';
      document.getElementById('spForm-priority').value = '';
      document.getElementById('spForm-bulletPoints').value = '';

      const previewImg = document.getElementById('spImagePreviewImg');
      if (previewImg) previewImg.src = '';
      const vBadge = document.getElementById('spVideoPreviewBadge');
      if (vBadge) vBadge.classList.add('hidden');
      const statusEl = document.getElementById('spImageUploadStatus');
      if (statusEl) statusEl.textContent = '尚未選取圖片';

      const formBox = document.getElementById('spAdminFormContainer');
      formBox.classList.remove('hidden');
      setSpotlightFormMode('new');
      adminFocusCard(formBox);
    }

    function openSpotlightEditForm(id) {
      const sp = state.spotlights.find(s => String(s.id) === String(id));
      if (!sp) return;
      if (!confirmDiscardSpotlight()) return;
      spPendingUploadFile = null;
      spRelistMode = false;

      document.getElementById('spAdminFormTitle').innerHTML = '<span>✏️</span> 編輯焦點活動：' + (sp.title || '');
      document.getElementById('spForm-id').value = sp.id || '';
      document.getElementById('spForm-title').value = sp.title || '';
      document.getElementById('spForm-subtitle').value = sp.subtitle || '';
      document.getElementById('spForm-mediaType').value = sp.mediaType || 'image';
      document.getElementById('spForm-imageUrl').value = sp.imageUrl || '';
      document.getElementById('spForm-startDate').value = sp.startDate || '';
      document.getElementById('spForm-endDate').value = sp.endDate || '';
      document.getElementById('spForm-duration').value = sp.duration || 5;
      document.getElementById('spForm-status').value = sp.status || '啟用';
      document.getElementById('spForm-priority').value = spotlightPriorityOrNone(sp.priority);
      document.getElementById('spForm-bulletPoints').value = sp.bulletPoints || '';

      const previewImg = document.getElementById('spImagePreviewImg');
      if (previewImg && sp.imageUrl) previewImg.src = sp.imageUrl;
      const statusEl = document.getElementById('spImageUploadStatus');
      if (statusEl) {
        statusEl.innerHTML = '<span class="text-teal-700 font-bold">✅ 已載入原媒體檔案（儲存時保留原檔，絕不重複上傳）</span>';
      }

      handleMediaTypeChange();
      updateSpPreviewFromUrl();

      const formBox = document.getElementById('spAdminFormContainer');
      formBox.classList.remove('hidden');
      setSpotlightFormMode('edit', sp);
      adminFocusCard(formBox);
    }

    // 再次上架的預設值：內容、圖片、停留秒數沿用；開始日＝今天、結束日留空（由老師填）、狀態啟用、排在最後
    function spotlightRelistDefaults(sp, todayStr, count) {
      return {
        title: sp.title || '', subtitle: sp.subtitle || '', mediaType: sp.mediaType || 'image', imageUrl: sp.imageUrl || '',
        startDate: todayStr, endDate: '', duration: Number(sp.duration) || 5, status: '啟用', priority: '',
        bulletPoints: sp.bulletPoints || ''
      };
    }

    function openSpotlightRelistForm(id) {
      const sp = state.spotlights.find(s => String(s.id) === String(id));
      if (!sp) return;
      if (!confirmDiscardSpotlight()) return;
      openSpotlightCreateForm(true);
      const d = spotlightRelistDefaults(sp, getTodayDateStr(), state.spotlights.length);
      document.getElementById('spForm-title').value = d.title;
      document.getElementById('spForm-subtitle').value = d.subtitle;
      document.getElementById('spForm-mediaType').value = d.mediaType;
      document.getElementById('spForm-imageUrl').value = d.imageUrl;
      document.getElementById('spForm-startDate').value = d.startDate;
      document.getElementById('spForm-endDate').value = d.endDate;
      document.getElementById('spForm-duration').value = d.duration;
      document.getElementById('spForm-status').value = d.status;
      document.getElementById('spForm-priority').value = d.priority;
      document.getElementById('spForm-bulletPoints').value = d.bulletPoints;
      spRelistMode = true;

      const titleEl = document.getElementById('spAdminFormTitle');
      titleEl.textContent = '';
      const ico = document.createElement('span'); ico.textContent = '🔁'; titleEl.appendChild(ico);
      titleEl.appendChild(document.createTextNode(' 再次上架：' + d.title + '（請設定新的起訖日期）'));

      const previewImg = document.getElementById('spImagePreviewImg');
      if (previewImg && d.imageUrl) previewImg.src = d.imageUrl;
      const statusEl = document.getElementById('spImageUploadStatus');
      if (statusEl) statusEl.innerHTML = '<span class="text-teal-700 font-bold">✅ 已帶入原圖片（沿用原檔，不會重新上傳；儲存後是新的一筆，原本那一筆不受影響）</span>';

      handleMediaTypeChange();
      updateSpPreviewFromUrl();
      setSpotlightFormMode('copy', sp);
      const endEl = document.getElementById('spForm-endDate');
      if (endEl) { try { endEl.focus({ preventScroll: true }); } catch (e) { endEl.focus(); } }
    }

    // 使用者按「取消」：有未儲存的內容先確認；程式內部（儲存完成後關閉表單）改呼叫 closeSpotlightForm()
    function cancelSpotlightEdit() {
      if (!confirmDiscardSpotlight()) return;
      closeSpotlightForm();
    }

    function closeSpotlightForm() {
      spPendingUploadFile = null;
      spRelistMode = false;
      document.getElementById('spAdminFormContainer').classList.add('hidden');
      setSpotlightFormMode('new');
    }

    function handleMediaTypeChange() {
      const mType = document.getElementById('spForm-mediaType').value;
      const vBadge = document.getElementById('spVideoPreviewBadge');
      if (vBadge) {
        if (mType === 'video') vBadge.classList.remove('hidden');
        else vBadge.classList.add('hidden');
      }
      updateSpPreviewFromUrl();
    }

    function openActivityFolderInDrive() {
      let url = '';
      if (state.settings && state.settings.activityFolderUrl) {
        url = state.settings.activityFolderUrl;
      } else if (state.settings && state.settings.activityFolderId) {
        url = 'https://drive.google.com/drive/folders/' + state.settings.activityFolderId;
      } else {
        url = 'https://drive.google.com/drive/folders/1iRFAr3FZMqV-okmktipdwamjAR7WWp6d';
      }
      window.open(url, '_blank');
    }

    // 自動將 Google Drive 分享連結轉為高解析直連縮圖網址 (sz=w1600)
    function autoConvertDriveUrl(rawUrl) {
      if (!rawUrl) return '';
      const str = rawUrl.trim();
      const m1 = str.match(new RegExp('/file/d/([a-zA-Z0-9_-]+)'));
      if (m1) return 'https://drive.google.com/thumbnail?id=' + m1[1] + '&sz=w1600';
      const m2 = str.match(new RegExp('[?&]id=([a-zA-Z0-9_-]+)'));
      if (m2) return 'https://drive.google.com/thumbnail?id=' + m2[1] + '&sz=w1600';
      return str;
    }

    // 前端畫布壓縮 (自動將 8MB+ 大圖縮減至 ~300KB，避免 GAS 傳輸超載失敗)
    function compressImageForUpload(file, maxDimension = 1600, quality = 0.85) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = (e) => {
          const img = new Image();
          img.onerror = reject;
          img.onload = () => {
            let width = img.width;
            let height = img.height;

            if (width > maxDimension || height > maxDimension) {
              if (width > height) {
                height = Math.round((height * maxDimension) / width);
                width = maxDimension;
              } else {
                width = Math.round((width * maxDimension) / height);
                height = maxDimension;
              }
            }

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            const dataUrl = canvas.toDataURL('image/jpeg', quality);
            const base64 = dataUrl.split(',')[1];
            resolve({
              name: file.name.replace(/\.[^/.]+$/, "") + ".jpg",
              mimeType: 'image/jpeg',
              base64: base64,
              dataUrl: dataUrl
            });
          };
          img.src = e.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    function handleSpotlightImageSelected(e) {
      const file = e.target.files[0];
      if (!file) return;

      const previewImg = document.getElementById('spImagePreviewImg');
      const statusEl = document.getElementById('spImageUploadStatus');
      if (statusEl) statusEl.innerHTML = '<span class="text-amber-600 font-bold">⏳ 正在自動進行高畫質壓縮...</span>';
      showToast('正在壓縮並準備中...', '⏳');

      compressImageForUpload(file)
        .then(compressed => {
          spPendingUploadFile = {
            name: compressed.name,
            mimeType: compressed.mimeType,
            base64: compressed.base64
          };

          document.getElementById('spForm-imageUrl').value = compressed.dataUrl;
          if (previewImg) previewImg.src = compressed.dataUrl;
          if (statusEl) statusEl.innerHTML = '<span class="text-teal-600 font-bold">✅ 已選取新圖片：' + esc(file.name) + '（點擊儲存後將同步至 Acticity 資料夾）</span>';
          showToast('新圖片已選取！', '📸');
        })
        .catch(err => {
          if (statusEl) statusEl.textContent = '❌ 圖片讀取失敗';
          showToast('圖片讀取失敗: ' + err, '❌');
        });
    }

    function updateSpPreviewFromUrl() {
      let url = document.getElementById('spForm-imageUrl').value.trim();
      const mType = document.getElementById('spForm-mediaType').value;
      const vBadge = document.getElementById('spVideoPreviewBadge');

      if (mType === 'image') {
        const converted = autoConvertDriveUrl(url);
        if (converted !== url) {
          document.getElementById('spForm-imageUrl').value = converted;
          url = converted;
          showToast('已自動轉換為 Google Drive 直連圖片網址！', '✨');
        }
        if (vBadge) vBadge.classList.add('hidden');
      } else {
        if (vBadge) vBadge.classList.remove('hidden');
      }

      const previewImg = document.getElementById('spImagePreviewImg');
      if (url && previewImg) {
        previewImg.src = url;
      }
    }

    // Acticity 資料夾現有檔案選取彈窗邏輯
    function openActivityFolderPicker() {
      const modal = document.getElementById('activityPickerModal');
      const loading = document.getElementById('activityPickerLoading');
      const grid = document.getElementById('activityPickerGrid');
      modal.classList.remove('hidden');
      loading.classList.remove('hidden');
      grid.innerHTML = '';
      const wait = startWaitHint(loading);

      callBackend('getActivityImages', { password: state.adminPassword }, res => {
        wait.stop();
        loading.classList.add('hidden');
        if (res && res.success && res.files && res.files.length > 0) {
          if (res.folderUrl && state.settings) {
            state.settings.activityFolderUrl = res.folderUrl;
          }
          renderActivityPickerGrid(res.files);
        } else {
          renderFallbackActivityPicker();
        }
      }, () => {
        wait.stop();
        loading.classList.add('hidden');
        renderFallbackActivityPicker();
      }, { onAttempt: wait.attempt });
    }

    function renderFallbackActivityPicker() {
      const defaultFiles = [
        {
          id: 'act_01',
          name: '20261023 桃子腳幼兒園塗氟日.jpeg',
          imageUrl: './spotlight-fluoride.jpg',
          updatedAt: '2026-09-23'
        }
      ];
      renderActivityPickerGrid(defaultFiles);
    }

    function renderActivityPickerGrid(files) {
      const grid = document.getElementById('activityPickerGrid');
      grid.innerHTML = '';
      files.forEach(f => {
        const item = document.createElement('div');
        item.className = 'bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group p-2';
        item.innerHTML = '<div class="aspect-video bg-slate-100 rounded-xl overflow-hidden relative mb-2">' +
          '<img src="' + escUrl(f.imageUrl) + '" alt="' + esc(f.name) + '" class="w-full h-full object-cover">' +
          '</div>' +
          '<div class="min-w-0 mb-2">' +
          '<h5 class="text-xs font-bold text-slate-800 truncate" title="' + esc(f.name) + '">' + esc(f.name) + '</h5>' +
          '<div class="text-[0.625rem] text-slate-400">' + esc(f.updatedAt || 'Acticity') + '</div>' +
          '</div>' +
          '<button type="button" class="w-full py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs tap-bounce">' +
          '選取此張圖片' +
          '</button>';
        item.querySelector('button').onclick = () => selectActivityImage(f.imageUrl, f.name);
        grid.appendChild(item);
      });
    }

    function selectActivityImage(imageUrl, fileName) {
      spPendingUploadFile = null;
      document.getElementById('spForm-imageUrl').value = imageUrl;
      const previewImg = document.getElementById('spImagePreviewImg');
      if (previewImg) previewImg.src = imageUrl;
      const statusEl = document.getElementById('spImageUploadStatus');
      if (statusEl) statusEl.innerHTML = '<span class="text-teal-600 font-bold">✅ 已套用 Acticity 檔案：' + esc(fileName) + '</span>';
      closeActivityFolderPicker();
      showToast('已成功選取 Acticity 圖片！', '🎉');
    }

    function closeActivityFolderPicker() {
      document.getElementById('activityPickerModal').classList.add('hidden');
    }

    // forceNew＝true（「另存為新焦點活動」）：一律建立新編號，原活動完全不動
    function saveSpotlightSettings(forceNew) {
      const title = document.getElementById('spForm-title').value.trim();
      if (!title) {
        alert('請填寫焦點活動主標題！');
        return;
      }

      const sDate = document.getElementById('spForm-startDate').value, eDate = document.getElementById('spForm-endDate').value;
      if (sDate && eDate && eDate < sDate) {
        alert('結束日期不能早於開始日期，請重新選擇。');
        return;
      }
      if (spRelistMode && !eDate) {
        if (!confirm('尚未填寫結束日期：這筆會一直播映，不會自動下架（也不會進入歷史焦點），直到您手動停用或刪除。\\n\\n確定要這樣儲存嗎？')) {
          const endEl = document.getElementById('spForm-endDate'); if (endEl) endEl.focus();
          return;
        }
      }

      const isUpdate = !forceNew && spFormState.mode === 'edit' && !!document.getElementById('spForm-id').value;
      if (isUpdate) {
        const diffs = formFieldDiff(SP_FORM_FIELDS, spFormState.baseline, spFormSnapshot());
        if (diffs.length === 0) { showToast('沒有任何變更，原焦點活動維持不變', 'ℹ️'); return; }
        if (!formDiffConfirm('焦點活動', spFormState.baseTitle, diffs, '另存為新焦點活動')) return;
      }
      const spId = forceNew ? ('SP-' + Date.now()) : (document.getElementById('spForm-id').value || ('SP-' + Date.now()));
      const spData = {
        id: spId,
        title: title,
        subtitle: document.getElementById('spForm-subtitle').value.trim(),
        mediaType: document.getElementById('spForm-mediaType').value,
        imageUrl: document.getElementById('spForm-imageUrl').value.trim(),
        startDate: document.getElementById('spForm-startDate').value,
        endDate: document.getElementById('spForm-endDate').value,
        duration: Number(document.getElementById('spForm-duration').value) || 5,
        priority: forceNew ? '' : spotlightPriorityOrNone(document.getElementById('spForm-priority').value),   // 另存為新：順位排最後
        status: document.getElementById('spForm-status').value,
        bulletPoints: document.getElementById('spForm-bulletPoints').value.trim()
      };

      // 隱藏上一次的上傳結果
      hideUploadResult();

      // 依使用者需求：若有選取新圖片才上傳；否則直接保留原有圖片連結，不重複上傳！
      if (spPendingUploadFile) {
        // 計算預估檔案大小 (base64 → 原始 bytes)
        const base64Len = spPendingUploadFile.base64.length;
        const fileSizeKB = Math.round((base64Len * 3 / 4) / 1024);
        const fileSizeMB = (fileSizeKB / 1024).toFixed(2);

        // 預估上傳秒數：壓縮後影像約 200~500KB，GAS 處理 + 網路往返約 5~15 秒
        const estimatedSeconds = Math.max(5, Math.min(30, Math.round(fileSizeKB / 50)));

        // 鎖定按鈕防止重複提交
        setSpSaveButtonState(true, '上傳中...');

        // 顯示上傳進度條
        showUploadProgress('正在上傳圖片至 Google Drive Acticity 資料夾...', fileSizeMB + ' MB', estimatedSeconds);

        const fileObj = {
          name: spPendingUploadFile.name,
          mimeType: spPendingUploadFile.mimeType,
          base64: spPendingUploadFile.base64
        };

        const uploadStartTime = Date.now();

        callBackend('uploadSpotlightImage', { file: fileObj, password: state.adminPassword }, res => {
          const elapsedSec = ((Date.now() - uploadStartTime) / 1000).toFixed(1);

          if (res && res.success) {
            spData.imageUrl = res.imageUrl;
            if (res.folderUrl && state.settings) {
              state.settings.activityFolderUrl = res.folderUrl;
            }

            // 進度條跳到 100%
            completeUploadProgress();

            // 顯示成功結果卡片
            showUploadResult(true,
              '✅ 圖片上傳成功！',
              '檔案「' + (res.fileName || spPendingUploadFile.name) + '」已存入 Acticity 資料夾（耗時 ' + elapsedSec + ' 秒）'
            );
            showToast('圖片已成功上傳至 Acticity 資料夾！', '✅');
          } else {
            completeUploadProgress();
            showUploadResult(false,
              '❌ 圖片上傳失敗',
              (res && res.error) ? res.error : '請確認網路連線與 Google Drive 授權後重試。（耗時 ' + elapsedSec + ' 秒）'
            );
            showToast('圖片上傳失敗：' + friendlyErr(res && res.error), '❌');
          }

          spPendingUploadFile = null;
          setSpSaveButtonState(false);
          finalizeSaveSpotlight(spData, isUpdate);
        }, err => {
          const elapsedSec = ((Date.now() - uploadStartTime) / 1000).toFixed(1);
          completeUploadProgress();
          showUploadResult(false,
            '❌ 圖片上傳失敗（連線逾時或錯誤）',
            '錯誤訊息：' + String(err) + '（耗時 ' + elapsedSec + ' 秒）'
          );
          showToast('圖片上傳失敗：' + String(err), '❌');

          spPendingUploadFile = null;
          setSpSaveButtonState(false);
          finalizeSaveSpotlight(spData, isUpdate);
        });
      } else {
        // 未選新檔：以原檔為主，不重複上傳檔案
        // 但如果 imageUrl 是 base64 data URL，表示先前壓縮的暫存資料，需清除
        if (spData.imageUrl && spData.imageUrl.startsWith('data:')) {
          spData.imageUrl = '';
        }
        finalizeSaveSpotlight(spData, isUpdate);
      }
    }

    // ==================== 上傳進度 UI 輔助函式 ====================

    let spUploadProgressTimer = null;

    function showUploadProgress(statusText, sizeText, estimatedSeconds) {
      const container = document.getElementById('spUploadProgressContainer');
      const bar = document.getElementById('spUploadProgressBar');
      const statusEl = document.getElementById('spUploadStatusText');
      const timeEl = document.getElementById('spUploadTimeEstimate');
      const detailEl = document.getElementById('spUploadDetail');

      if (!container) return;
      container.classList.remove('hidden');
      if (bar) bar.style.width = '0%';
      if (statusEl) statusEl.textContent = statusText;
      if (timeEl) timeEl.textContent = '預估 ' + estimatedSeconds + ' 秒';
      if (detailEl) detailEl.textContent = '檔案大小：' + sizeText;

      // 模擬進度條動畫：前 90% 用預估時間，最後 10% 等待伺服器回應
      let progress = 0;
      const intervalMs = 300;
      const maxProgress = 90;
      const totalSteps = Math.round((estimatedSeconds * 1000) / intervalMs);
      const stepSize = totalSteps > 0 ? maxProgress / totalSteps : 1;
      let remainSec = estimatedSeconds;

      clearInterval(spUploadProgressTimer);
      spUploadProgressTimer = setInterval(() => {
        progress = Math.min(progress + stepSize, maxProgress);
        remainSec = Math.max(0, remainSec - (intervalMs / 1000));

        if (bar) bar.style.width = Math.round(progress) + '%';
        if (timeEl) {
          if (remainSec > 1) {
            timeEl.textContent = '預估剩餘 ' + Math.ceil(remainSec) + ' 秒';
          } else if (remainSec > 0) {
            timeEl.textContent = '即將完成...';
          } else {
            timeEl.textContent = '等待伺服器回應中...';
          }
        }
        if (statusEl && progress > 50) {
          statusEl.textContent = '正在將圖片寫入 Google Drive...';
        }

        if (progress >= maxProgress) {
          clearInterval(spUploadProgressTimer);
          if (timeEl) timeEl.textContent = '等待伺服器回應中...';
          if (statusEl) statusEl.textContent = '伺服器處理中，即將完成...';
        }
      }, intervalMs);
    }

    function completeUploadProgress() {
      clearInterval(spUploadProgressTimer);
      const container = document.getElementById('spUploadProgressContainer');
      const bar = document.getElementById('spUploadProgressBar');
      const spinnerEl = document.getElementById('spUploadSpinner');
      const statusEl = document.getElementById('spUploadStatusText');
      const timeEl = document.getElementById('spUploadTimeEstimate');

      if (bar) bar.style.width = '100%';
      if (spinnerEl) spinnerEl.classList.add('hidden');
      if (statusEl) statusEl.textContent = '上傳完成！';
      if (timeEl) timeEl.textContent = '';

      // 1.5 秒後隱藏進度條
      setTimeout(() => {
        if (container) container.classList.add('hidden');
        if (bar) bar.style.width = '0%';
        if (spinnerEl) spinnerEl.classList.remove('hidden');
      }, 1500);
    }

    function showUploadResult(isSuccess, title, detail) {
      const container = document.getElementById('spUploadResultContainer');
      const textEl = document.getElementById('spUploadResultText');
      const detailEl = document.getElementById('spUploadResultDetail');
      if (!container) return;

      container.classList.remove('hidden');
      if (isSuccess) {
        container.className = container.className.replace(/border-\S+/g, '').replace(/bg-\S+/g, '') +
          ' bg-teal-50 border-teal-200';
        if (textEl) textEl.innerHTML = '<span class="text-teal-700">' + esc(title) + '</span>';
      } else {
        container.className = container.className.replace(/border-\S+/g, '').replace(/bg-\S+/g, '') +
          ' bg-red-50 border-red-200';
        if (textEl) textEl.innerHTML = '<span class="text-red-700">' + esc(title) + '</span>';
      }
      if (detailEl) detailEl.textContent = detail || '';

      // 成功結果 8 秒後自動消失，失敗保持顯示
      if (isSuccess) {
        setTimeout(() => { if (container) container.classList.add('hidden'); }, 8000);
      }
    }

    function hideUploadResult() {
      const container = document.getElementById('spUploadResultContainer');
      if (container) container.classList.add('hidden');
    }

    function setSpSaveButtonState(isLoading, loadingText) {
      const btn = document.getElementById('spBtnSave');
      const icon = document.getElementById('spBtnSaveIcon');
      const label = document.getElementById('spBtnSaveLabel');
      const cancelBtn = document.getElementById('spBtnCancel');

      if (isLoading) {
        if (btn) { btn.disabled = true; btn.classList.add('opacity-60', 'cursor-not-allowed'); }
        if (icon) icon.textContent = '⏳';
        if (label) label.textContent = loadingText || '處理中...';
        if (cancelBtn) { cancelBtn.disabled = true; cancelBtn.classList.add('opacity-60'); }
      } else {
        if (btn) { btn.disabled = false; btn.classList.remove('opacity-60', 'cursor-not-allowed'); }
        if (icon) icon.textContent = '💾';
        if (label) label.textContent = spSaveLabel();
        if (cancelBtn) { cancelBtn.disabled = false; cancelBtn.classList.remove('opacity-60'); }
      }
    }

    function finalizeSaveSpotlight(spData, isUpdate) {
      const idx = state.spotlights.findIndex(s => String(s.id) === String(spData.id));
      if (idx > -1) {
        state.spotlights[idx] = spData;
      } else {
        state.spotlights.push(spData);
      }

      // 順位只屬於播映中的活動：新增的播映中活動排在最後；到期、停用、排程中的清空；其餘補成連續 1～N
      spData.priority = spotlightPriorityOrNone(spData.priority);
      if (spData.priority === '') spData.priority = 999;
      state.spotlights.sort(spotlightOrderCompare);
      const norm = normalizeSpotlightOrder(false);
      const myOrder = norm.orderList.find(function(o) { return String(o.id) === String(spData.id); });
      spData.priority = myOrder ? myOrder.priority : '';

      try {
        localStorage.setItem('nobel_a_spotlights_list', JSON.stringify(state.spotlights));
        localStorage.setItem('nobel_a_spotlight_custom', JSON.stringify(spData));
      } catch (err) {}

      currentSpotlightIndex = 0;
      renderSpotlightSection();
      renderAdminSpotlightsList();
      closeSpotlightForm();

      showToast((isUpdate ? '已更新原焦點活動「' : '已新增焦點活動「') + spData.title + '」', '✅');

      // 同步寫入 Google Sheets 資料庫
      setSpSaveButtonState(true, '同步中...');
      callBackend('saveSpotlight', { data: spData, password: state.adminPassword }, res => {
        setSpSaveButtonState(false);
        if (res && res.success) {
          showToast(res.message || '雲端資料庫已同步更新！', '🎉');
          if (norm.changed) persistSpotlightOrder(norm.orderList, '');   // 其他活動的順位有變動（補位、清空）也寫回
        } else {
          showToast('雲端同步異常：' + friendlyErr(res && res.error, '請重新嘗試'), '⚠️');
        }
      }, err => {
        setSpSaveButtonState(false);
        showToast('雲端同步完成', '✅');
      });
    }

    function confirmDeleteSpotlight(id) {
      if (!confirm('確定要刪除這筆焦點活動嗎？')) return;
      state.spotlights = state.spotlights.filter(s => String(s.id) !== String(id));
      try {
        localStorage.setItem('nobel_a_spotlights_list', JSON.stringify(state.spotlights));
      } catch (e) {}

      currentSpotlightIndex = 0;
      const norm = normalizeSpotlightOrder(false);   // 後面的順位自動補位
      renderSpotlightSection();
      renderAdminSpotlightsList();
      showToast('焦點活動已刪除！', '🗑️');

      callBackend('deleteSpotlight', { id: id, password: state.adminPassword }, res => {
        if (res && res.success) {
          showToast('雲端已成功同步刪除！', '✅');
          if (norm.changed) persistSpotlightOrder(norm.orderList, '');
        }
      });
    }

    
    // ==========================================
    // THEMES (主題活動) 前台渲染邏輯
    // ==========================================
    let currentThemeSemester = 'all';
    let allThemesExpanded = false;

    function initThemeFilters() {
      const select = document.getElementById('themeSemesterFilter');
      if (!select) return;
      
      const prevVal = select.value;
      select.innerHTML = '<option value="all">' + (state.lang === 'en' ? 'All Semesters' : '全部學期') + '</option>';
      
      if (state.themeSemesters && state.themeSemesters.length > 0) {
        state.themeSemesters.forEach(sem => {
          const opt = document.createElement('option');
          opt.value = sem;
          opt.textContent = tn(sem);
          select.appendChild(opt);
        });
      }
      
      if ([...select.options].some(o => o.value === prevVal)) {
        select.value = prevVal;
      }
    }

    function filterThemes() {
      const select = document.getElementById('themeSemesterFilter');
      currentThemeSemester = select ? select.value : 'all';
      renderThemes();
    }
    
    function toggleAllThemeCards() {
      allThemesExpanded = !allThemesExpanded;
      const icon = document.getElementById('toggleAllThemesIcon');
      const text = document.getElementById('toggleAllThemesText');
      if (icon) icon.textContent = allThemesExpanded ? '➖' : '➕';
      if (text) text.textContent = allThemesExpanded ? t('themes.collapseAll') : t('themes.expandAll');
      
      const cards = document.querySelectorAll('.theme-card-content');
      cards.forEach(card => {
        if (allThemesExpanded) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
      
      const arrows = document.querySelectorAll('.theme-card-arrow');
      arrows.forEach(arrow => {
        arrow.style.transform = allThemesExpanded ? 'rotate(180deg)' : 'rotate(0deg)';
      });
    }

    function toggleThemeCard(id) {
      const content = document.getElementById('theme-content-' + id);
      const arrow = document.getElementById('theme-arrow-' + id);
      const head = document.getElementById('theme-head-' + id);
      if (!content || !arrow) return;
      
      if (content.classList.contains('hidden')) {
        content.classList.remove('hidden');
        arrow.style.transform = 'rotate(180deg)';
        if (head) head.setAttribute('aria-expanded', 'true');
      } else {
        content.classList.add('hidden');
        arrow.style.transform = 'rotate(0deg)';
        if (head) head.setAttribute('aria-expanded', 'false');
      }
    }

    function sortThemesDesc(a, b) {
      if (b.startDate && a.startDate && b.startDate !== a.startDate) {
        return String(b.startDate).localeCompare(String(a.startDate));
      }
      const weekNumA = parseInt((String(a.week || '').match(/\\d+/) || [0])[0], 10);
      const weekNumB = parseInt((String(b.week || '').match(/\\d+/) || [0])[0], 10);
      if (weekNumB !== weekNumA && weekNumA > 0 && weekNumB > 0) {
        return weekNumB - weekNumA;
      }
      return String(b.id || '').localeCompare(String(a.id || ''));
    }

    // 學期「主題架構圖」卡片：顯示在該學期「最早一週」（第一則）貼文下方；設定在試算表 ThemeSemesters 的 overviewImage 欄（後端回傳檔案 ID）。
    // 只接受 Drive ID 字元（用來組縮圖網址）；沒有設定或格式不合就不顯示。
    function themeOverviewId(semester) {
      const id = (state.themeOverviews || {})[semester];
      return (typeof id === 'string' && /^[A-Za-z0-9_-]{10,100}$/.test(id)) ? id : '';
    }

    function themeOverviewHtml(semester) {
      const fid = themeOverviewId(semester);
      if (!fid) return '';
      const title = t('themes.overviewTitle', { semester: tx(semester) || semester });
      return '<div class="theme-overview bg-white border border-amber-200/80 rounded-2xl shadow-sm overflow-hidden" data-semester="' + esc(semester) + '">' +
        '<div class="px-4 py-3 bg-amber-50/60">' +
          '<h3 class="font-black text-slate-800 text-base sm:text-lg inline-flex items-center gap-1.5">' + stickerSvg('pin', 'sticker-sm w-5 h-5') + ' ' + esc(title) + '</h3>' +
        '</div>' +
        '<button type="button" onclick="openThemeOverview(this)" data-semester="' + esc(semester) + '" class="block w-full p-3 bg-white cursor-zoom-in tap-bounce text-left" aria-label="' + esc(title) + '">' +
          '<img src="' + escUrl('https://drive.google.com/thumbnail?id=' + fid + '&sz=w1200') + '" alt="' + esc(title) + '" loading="lazy" class="w-full h-auto rounded-xl border border-slate-100 select-none">' +
        '</button>' +
      '</div>';
    }

    // 點圖放大：沿用相簿的照片檢視器（單張）
    function openThemeOverview(btn) {
      const sem = btn && btn.getAttribute ? btn.getAttribute('data-semester') : '';
      const fid = themeOverviewId(sem);
      if (!fid) return;
      currentAlbumPhotosList = expandAlbumPhotos([{ id: fid, name: t('themes.overviewTitle', { semester: tx(sem) || sem }), size: 0 }]);
      openPhotoViewerByIndex(0);
    }

    // ==================== 手機底部導覽列 ====================
    const NAV_TAB_META = {
      home: { icon: '🏠', sticker: 'home', label: 'nav.daily' }, themes: { icon: '📚', sticker: 'books', label: 'nav.themes' }, tasks: { icon: '🎯', sticker: 'target', label: 'nav.tasks' },
      transition: { icon: '🎒', sticker: 'bag', label: 'nav.transition' }, albums: { icon: '📸', sticker: 'photo', label: 'nav.albums' }, songs: { icon: '🎵', sticker: 'song', label: 'nav.songs' }, docs: { icon: '📁', sticker: 'folder', label: 'nav.docs' }
    };
    const NAV_TAB_ORDER = ['home', 'themes', 'tasks', 'transition', 'albums', 'songs', 'docs'];
    const DEFAULT_MOBILE_NAV = ['home', 'albums', 'themes', 'songs'];
    // 後台設定的 4 個頁籤（後端已解析）；不是正好 4 個不重複的合法頁籤就用預設
    function mobileNavTabs() {
      const v = state.settings && state.settings.mobileNavTabs;
      if (Array.isArray(v) && v.length === 4 && v.every(function(k, i) { return NAV_TAB_META[k] && v.indexOf(k) === i; })) return v.slice();
      return DEFAULT_MOBILE_NAV.slice();
    }
    // ==================== 「上次來之後有什麼新的」導覽列紅點（2026-10-18，僅前端）====================
    // 每次開啟網站時，把這次看到的內容編號存在家長自己的手機（localStorage）；下次開啟時比對出「上次之後新增的」，
    // 在側邊欄、手機底部導覽（與「更多」）對應頁面加紅點。只算新增（修改不算）；菜單不算（每週固定更新）。
    // 一次開啟期間（sessionStorage，含重新整理）比對的起點固定；離開某頁時那頁的紅點消失；關掉網站重開就以上次為起點重算。
    // 每台手機第一次開啟只記下起點、不提示。
    const NEW_SINCE_SNAP_KEY = 'nobel_a_seen_v1', NEW_SINCE_BASE_KEY = 'nobel_a_new_base', NEW_SINCE_SEEN_KEY = 'nobel_a_new_seen';
    const NEW_SINCE_TAB = { events: 'home', spotlights: 'home', albums: 'albums', songs: 'songs', docs: 'docs', themes: 'themes', tasks: 'tasks', transition: 'transition' };
    const newSince = { items: {} };   // 頁籤 → 這次開啟的新項目鍵值（類別:編號）

    // 純函式：各類內容的編號。all＝存進手機的清單；eligible＝可以算「新」的（活動只算今天以後、焦點只算播映中）
    function newSinceCollect(data, today) {
      const idOf = x => (x && x.id !== undefined && x.id !== null) ? String(x.id).trim().slice(0, 80) : '';
      const ids = arr => (Array.isArray(arr) ? arr : []).map(idOf).filter(Boolean);
      const both = arr => { const a = ids(arr); return { all: a, eligible: a }; };
      const events = Array.isArray(data && data.events) ? data.events : [];
      const upcoming = events.filter(e => { const end = normalizeDate(e && (e.endDate || e.date)); return !!end && end >= today; });
      const playing = (Array.isArray(data && data.spotlights) ? data.spotlights : []).filter(sp => sp && spotlightPlayState(sp, today) === 'playing');
      const tr = ids(data && data.transitionPlan).concat(ids(data && data.transitionArticles).map(id => 'art:' + id));
      return {
        events: { all: ids(events), eligible: ids(upcoming) },
        spotlights: both(playing),   // 存「播映中」的：排程中的焦點開播那天才算新
        albums: both(data && data.albums), songs: both(data && data.songs), docs: both(data && data.docs),
        themes: both(data && data.themes), tasks: both(data && data.semesterTasks), transition: { all: tr, eligible: tr }
      };
    }
    // 純函式：比對起點，回傳 { 頁籤: [類別:編號, …] }；起點沒有該類別（舊版存的或第一次）就不提示該類別
    function newSinceDiff(col, base) {
      const out = {};
      Object.keys(NEW_SINCE_TAB).forEach(type => {
        if (!base || !Array.isArray(base[type]) || !col[type]) return;
        const seen = new Set(base[type]);
        const fresh = col[type].eligible.filter(id => !seen.has(id)).map(id => type + ':' + id);
        if (fresh.length) { const tab = NEW_SINCE_TAB[type]; out[tab] = (out[tab] || []).concat(fresh); }
      });
      return out;
    }
    function newSinceRead(store, key) {
      try { const v = JSON.parse(store.getItem(key) || 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch (e) { return null; }
    }
    function newSinceWrite(store, key, v) {
      try { store.setItem(key, JSON.stringify(v)); } catch (e) {}
    }
    function updateNewSince(data) {
      if (!data || typeof data !== 'object') return;
      const col = newSinceCollect(data, getTodayDateStr());
      const snap = {};
      Object.keys(col).forEach(k => { snap[k] = col[k].all; });
      let base = newSinceRead(sessionStorage, NEW_SINCE_BASE_KEY);
      if (!base) {
        base = newSinceRead(localStorage, NEW_SINCE_SNAP_KEY) || snap;   // 第一次開啟：以現在為起點，不提示
        newSinceWrite(sessionStorage, NEW_SINCE_BASE_KEY, base);
      }
      newSince.items = newSinceDiff(col, base);
      newSinceWrite(localStorage, NEW_SINCE_SNAP_KEY, snap);
      renderNewDots();
    }
    function newSinceSeen() { return newSinceRead(sessionStorage, NEW_SINCE_SEEN_KEY) || {}; }
    function newSinceUnseen(tab) {
      const seen = newSinceSeen()[tab] || [];
      return (newSince.items[tab] || []).filter(k => seen.indexOf(k) === -1);
    }
    function newSinceMarkSeen(tab) {
      if (!newSince.items[tab] || !newSince.items[tab].length) return;
      const all = newSinceSeen();
      all[tab] = Array.from(new Set((all[tab] || []).concat(newSince.items[tab])));
      newSinceWrite(sessionStorage, NEW_SINCE_SEEN_KEY, all);
      renderNewDots();
    }
    // 在按鈕的圖示上加／拿掉紅點（圖示 span 不會被 switchTab 改寫 class）
    function setNewDot(btn, on) {
      if (!btn) return;
      const icon = btn.querySelector('span');
      if (!icon) return;
      let dot = icon.querySelector(':scope > .new-dot');
      if (on && !dot) {
        icon.classList.add('relative');
        dot = document.createElement('span');
        dot.className = 'new-dot absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white pointer-events-none';
        dot.setAttribute('aria-hidden', 'true');
        icon.appendChild(dot);
        const sr = document.createElement('span'); sr.className = 'new-dot-sr sr-only'; sr.textContent = '（' + t('nav.hasNew') + '）';
        btn.appendChild(sr);
      } else if (!on && dot) {
        dot.remove();
        const sr = btn.querySelector(':scope > .new-dot-sr'); if (sr) sr.remove();
      }
    }
    function renderNewDots() {
      const tabs = Object.keys(NAV_TAB_META);
      const has = {};
      tabs.forEach(k => { has[k] = newSinceUnseen(k).length > 0; });
      tabs.forEach(k => {
        setNewDot(document.getElementById('tabBtn-' + k), has[k]);
        document.querySelectorAll('#mobileBottomNavItems [data-tab="' + k + '"], #mobileMorePages [data-tab="' + k + '"]').forEach(b => setNewDot(b, has[k]));
      });
      const inBar = mobileNavTabs();
      setNewDot(document.getElementById('mobileNavMoreBtn'), tabs.some(k => has[k] && inBar.indexOf(k) === -1));
    }

    function navBtn(icon, text, active, onclick, extra) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mnav-btn flex flex-col items-center justify-center gap-0.5 py-1.5 min-w-0 tap-bounce ' + (active ? 'text-peach-600' : 'text-slate-500') + (extra ? ' ' + extra : '');
      if (active) b.setAttribute('aria-current', 'page');
      const i = iconNode(icon, 'mnav-icon w-[1.65rem] h-[1.65rem]'); i.className += ' text-xl leading-none ' + (active ? '' : 'opacity-80');
      const l = document.createElement('span'); l.className = 'text-[11px] font-bold leading-tight max-w-full truncate px-1'; l.textContent = text;
      b.appendChild(i); b.appendChild(l);
      b.onclick = onclick;
      return b;
    }
    function renderMobileBottomNav() {
      const box = document.getElementById('mobileBottomNavItems');
      if (!box) return;
      const tabs = mobileNavTabs();
      const cur = state.currentTab || 'home';
      box.innerHTML = '';
      tabs.forEach(function(k) {
        const b = navBtn(NAV_TAB_META[k].sticker, t(NAV_TAB_META[k].label), cur === k, function() { closeMobileMore(); switchTab(k); });
        b.setAttribute('data-tab', k);
        box.appendChild(b);
      });
      const more = navBtn('dots', t('nav.more'), tabs.indexOf(cur) === -1, openMobileMore);
      more.id = 'mobileNavMoreBtn'; more.setAttribute('aria-haspopup', 'dialog');
      box.appendChild(more);
      try { renderNewDots(); } catch (e) {}
    }
    function openMobileMore() {
      const sheet = document.getElementById('mobileMoreSheet');
      if (!sheet) return;
      const tabs = mobileNavTabs();
      const pages = document.getElementById('mobileMorePages'), tools = document.getElementById('mobileMoreTools');
      const tile = function(icon, text, onclick, active) {
        const b = document.createElement('button'); b.type = 'button';
        b.className = 'mmore-btn flex flex-col items-center justify-center gap-1 rounded-2xl border p-3 tap-bounce ' + (active ? 'bg-peach-50 border-peach-300 text-peach-700' : 'bg-slate-50 border-slate-200 text-slate-700');
        const i = iconNode(icon, 'w-7 h-7'); i.className += ' text-2xl leading-none';
        const l = document.createElement('span'); l.className = 'text-xs font-bold'; l.textContent = text;
        b.appendChild(i); b.appendChild(l); b.onclick = onclick; return b;
      };
      pages.innerHTML = ''; tools.innerHTML = '';
      NAV_TAB_ORDER.filter(function(k) { return tabs.indexOf(k) === -1; }).forEach(function(k) {
        const b = tile(NAV_TAB_META[k].sticker, t(NAV_TAB_META[k].label), function() { closeMobileMore(); switchTab(k); }, state.currentTab === k);
        b.setAttribute('data-tab', k); pages.appendChild(b);
      });
      tools.appendChild(tile('🔠', t('nav.bigText'), function() { toggleBigText(); closeMobileMore(); }, isBigText()));
      tools.appendChild(tile('🌐', t('nav.langToggle'), function() { closeMobileMore(); toggleLanguage(); }, false));
      tools.appendChild(tile('bell', t('sound.tile') + (soundOn(localStorage) ? t('sound.tileOn') : t('sound.tileOff')), function() { toggleSound(); closeMobileMore(); }, soundOn(localStorage)));
      const adm = tile('set', t('nav.admin'), function() { closeMobileMore(); switchTab('admin'); }, state.currentTab === 'admin'); adm.setAttribute('data-tab', 'admin'); tools.appendChild(adm);
      try { renderNewDots(); } catch (e) {}
      sheet.classList.remove('hidden');
      document.addEventListener('keydown', mobileMoreEsc);
    }
    function closeMobileMore() {
      const sheet = document.getElementById('mobileMoreSheet');
      if (sheet) sheet.classList.add('hidden');
      document.removeEventListener('keydown', mobileMoreEsc);
    }
    function mobileMoreEsc(e) { if (e.key === 'Escape') closeMobileMore(); }

    // ---------- 後台「手機底部導覽列」設定 ----------
    function mobileNavSlotIcon(k, cls) { return NAV_TAB_META[k] ? stickerSvg(NAV_TAB_META[k].sticker, 'sticker-sm ' + cls) : ''; }
    function renderMobileNavSettings(values) {
      const box = document.getElementById('mobileNavSlots');
      if (!box) return;
      const cur = values || mobileNavTabs();
      box.innerHTML = '';
      for (let i = 0; i < 4; i++) {
        const lab = document.createElement('label'); lab.className = 'block';
        const cap = document.createElement('span'); cap.className = 'block text-[0.6875rem] font-bold text-slate-500 mb-1'; cap.textContent = '第 ' + (i + 1) + ' 格';
        const sel = document.createElement('select'); sel.id = 'mobileNavSlot-' + (i + 1);
        sel.className = 'w-full px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white';
        // <option> 放不進圖畫，所以選項只放頁面名稱，目前選的頁面圖示顯示在選單旁邊
        NAV_TAB_ORDER.forEach(function(k) { const o = document.createElement('option'); o.value = k; o.textContent = t(NAV_TAB_META[k].label); sel.appendChild(o); });
        sel.value = cur[i] || DEFAULT_MOBILE_NAV[i];
        const row = document.createElement('div'); row.className = 'flex items-center gap-1.5';
        const pv = document.createElement('span'); pv.className = 'shrink-0 inline-flex'; pv.setAttribute('aria-hidden', 'true');
        pv.innerHTML = mobileNavSlotIcon(sel.value, 'w-6 h-6');
        sel.onchange = function() { pv.innerHTML = mobileNavSlotIcon(sel.value, 'w-6 h-6'); };
        sel.className += ' min-w-0 flex-1';
        row.appendChild(pv); row.appendChild(sel);
        lab.appendChild(cap); lab.appendChild(row); box.appendChild(lab);
      }
      if (!values) adminFormBaseline.mobileNav = mobileNavSnapshot();   // 「恢復預設」傳入 values：不更新（它是還沒儲存的修改）
    }
    function mobileNavSnapshot() { return [1, 2, 3, 4].map(function(i) { return (document.getElementById('mobileNavSlot-' + i) || {}).value || ''; }).join(','); }
    function refreshMobileNavSettings() {
      const box = document.getElementById('mobileNavSlots');
      if (!box) return;
      if (!box.children.length) { renderMobileNavSettings(); return; }
      if (adminFormBaseline.mobileNav === mobileNavSnapshot() && mobileNavSnapshot() !== mobileNavTabs().join(',')) renderMobileNavSettings();
    }
    function resetMobileNavSlots() { renderMobileNavSettings(DEFAULT_MOBILE_NAV); }

    // ---------- 後台：介面標題表單 ----------
    function renderSiteTitlesForm() {
      const box = document.getElementById('siteTitlesFields');
      if (!box) return;
      box.innerHTML = '';
      ['頁首', '頁尾'].forEach(function(area) {
        const sec = document.createElement('div');
        sec.className = 'space-y-3';
        sec.innerHTML = '<div class="text-xs font-black text-slate-700 pb-1 border-b border-slate-100">' + esc(area) + '</div>';
        SITE_TITLE_DEFS.filter(function(d) { return d.area === area; }).forEach(function(d) {
          const cur = siteTitleCustom(d.prop);
          const wrap = document.createElement('div');
          wrap.setAttribute('data-site-field', d.prop);
          wrap.innerHTML = '<div class="flex items-center justify-between gap-2 mb-1">' +
            '<label for="siteTitle-' + d.prop + '" class="text-xs font-bold text-slate-600">' + esc(d.label) + ' <span class="font-normal text-slate-600">— ' + esc(d.hint) + '</span></label>' +
            '<span class="text-[0.6875rem] font-bold text-slate-600 shrink-0" data-site-count="1"></span></div>' +
            '<div class="flex items-center gap-2">' +
            '<input type="text" id="siteTitle-' + d.prop + '" maxlength="' + d.max + '" class="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:border-emerald-500 focus:outline-none" oninput="siteTitleCount(this)">' +
            '<button type="button" data-site-reset="1" onclick="siteTitleResetOne(this)" class="shrink-0 px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[0.6875rem] font-bold text-slate-600 tap-bounce">恢復預設</button></div>' +
            '<div class="text-[0.6875rem] text-slate-500 mt-1 break-words wrap-any">預設：' + (d.kind === 'url' ? '不顯示' : esc(d.zh)) + '</div>';
          const inp = wrap.querySelector('input');
          inp.value = cur;
          inp.placeholder = d.placeholder || d.zh;
          sec.appendChild(wrap);
          siteTitleCount(inp);
        });
        box.appendChild(sec);
      });
      adminFormBaseline.siteTitles = siteTitlesSnapshot();
    }
    // ---------- 後台設定類表單：資料晚到時用新資料重畫 ----------
    // 重新整理頁面時，會先還原到上次的後台子頁籤並畫出表單，公開資料（含設定）稍後才到；資料到達時如果不重畫，表單會一直是空的
    // （使用者回報「重新整理後欄位變成空值」）。但使用者已經開始改的內容不能被蓋掉：只有「表單內容還和剛畫好時一樣」才用新資料重畫。
    const adminFormBaseline = {};
    function siteTitlesSnapshot() { return JSON.stringify(siteTitleFormValues()); }
    function siteTitlesWanted() { const o = {}; SITE_TITLE_DEFS.forEach(function(d) { o[d.prop] = siteTitleCustom(d.prop); }); return JSON.stringify(o); }
    function refreshSiteTitlesForm() {
      const box = document.getElementById('siteTitlesFields');
      if (!box) return;
      if (!box.children.length) { renderSiteTitlesForm(); return; }
      if (adminFormBaseline.siteTitles === siteTitlesSnapshot() && siteTitlesSnapshot() !== siteTitlesWanted()) renderSiteTitlesForm();
    }
    function siteTitleCount(inp) {
      const wrap = inp && inp.closest ? inp.closest('[data-site-field]') : null;
      if (!wrap) return;
      const d = siteTitleDef(wrap.getAttribute('data-site-field'));
      const c = wrap.querySelector('[data-site-count]');
      const n = String(inp.value || '').trim().length;
      if (c && d) c.textContent = (n === 0 ? (d.kind === 'url' ? '不顯示' : '使用預設') : n + ' / ' + d.max + ' 字');
    }
    function siteTitleResetOne(btn) {
      const wrap = btn && btn.closest ? btn.closest('[data-site-field]') : null;
      const inp = wrap ? wrap.querySelector('input') : null;
      if (inp) { inp.value = ''; siteTitleCount(inp); }
    }
    function resetSiteTitlesForm() {
      document.querySelectorAll('#siteTitlesFields [data-site-field] input').forEach(function(inp) { inp.value = ''; siteTitleCount(inp); });
    }
    function siteTitleFormValues() {
      const out = {};
      SITE_TITLE_DEFS.forEach(function(d) { const el = document.getElementById('siteTitle-' + d.prop); out[d.prop] = el ? String(el.value || '').trim() : ''; });
      return out;
    }
    function saveSiteTitleSettings() {
      const titles = siteTitleFormValues();
      const tooLong = SITE_TITLE_DEFS.filter(function(d) { return titles[d.prop].length > d.max; })[0];
      if (tooLong) { showToast('「' + tooLong.label + '」最多 ' + tooLong.max + ' 字', '⚠️'); return; }
      const badUrl = SITE_TITLE_DEFS.filter(function(d) { return d.kind === 'url' && titles[d.prop] && !isSiteLineUrl(titles[d.prop]); })[0];
      if (badUrl) { showToast('「' + badUrl.label + '」必須是 https:// 開頭的網址（不能有空白）', '⚠️'); return; }
      const btn = document.getElementById('siteTitlesSaveBtn'); if (btn) btn.disabled = true;
      callBackend('saveSiteTitles', { titles: titles, password: getAdminPassword() }, function(res) {
        if (btn) btn.disabled = false;
        if (res && res.success) {
          const before = Object.assign({}, state.settings);
          state.settings = Object.assign({}, state.settings, res.titles || titles);
          try { applySiteTitles(); } catch (e) {}
          renderSiteTitlesForm();
          const needEn = SITE_TITLE_DEFS.some(function(d) { return d.kind !== 'url' && siteTitleCustom(d.prop) && String(before[d.prop] || '') !== siteTitleCustom(d.prop) && /[\u3400-\u9fff]/.test(siteTitleCustom(d.prop)); });
          showToast('介面標題已更新！' + (needEn ? '英文介面請到「英文對照」同步並填上英文' : ''), '✅');
        } else {
          showToast('儲存失敗：' + friendlyErr(res && res.error), '❌');
        }
      }, function() { if (btn) btn.disabled = false; showToast('網路連線逾時，請再試一次', '⚠️'); });
    }
    function saveMobileNavSettings() {
      const tabs = [1, 2, 3, 4].map(function(i) { return (document.getElementById('mobileNavSlot-' + i) || {}).value || ''; });
      const dup = tabs.filter(function(k, i) { return tabs.indexOf(k) !== i; });
      if (dup.length) { showToast('同一個頁面不能選兩次：' + t(NAV_TAB_META[dup[0]].label), '⚠️'); return; }
      const btn = document.getElementById('mobileNavSaveBtn'); if (btn) btn.disabled = true;
      callBackend('saveMobileNav', { tabs: tabs, password: getAdminPassword() }, function(res) {
        if (btn) btn.disabled = false;
        if (res && res.success) {
          if (!state.settings) state.settings = {};
          state.settings.mobileNavTabs = Array.isArray(res.tabs) ? res.tabs : tabs;
          renderMobileBottomNav();
          showToast(res.message || '已更新', '✅');
          loadAppData();
        } else {
          showToast('儲存失敗：' + friendlyErr(res && res.error), '❌');
        }
      }, function() { if (btn) btn.disabled = false; showToast('網路連線逾時，請稍後再試', '⚠️'); });
    }

    // ==================== 手機月曆「只看這一週」====================
    // 手機（< 768）預設只顯示選取日期所在的那一週；換月份、切到「本月總覽」或按「展開整個月」就顯示整月。
    // 手機（< 768）在「單日點選／查看本週」時只顯示選取日期那一週；「本月總覽」顯示整月；電腦與平板永遠整月
    function calShowsWeekOnly() {
      const sel = String(state.selectedDateStr || '');
      const inView = Number(sel.slice(0, 4)) === state.viewYear && Number(sel.slice(5, 7)) === state.viewMonth;
      return window.innerWidth < 768 && inView && state.currentCalView !== 'month';
    }
    function applyCalWeekCollapse() {
      const grid = document.getElementById('calendarGrid');
      if (!grid) return;
      const collapse = calShowsWeekOnly();
      const sel = String(state.selectedDateStr || '');
      const first = new Date(state.viewYear, state.viewMonth - 1, 1).getDay();
      const selWeek = collapse ? Math.floor((first + Number(sel.slice(8, 10)) - 1) / 7) : -1;
      Array.prototype.forEach.call(grid.children, function(cell, i) { cell.classList.toggle('hidden', collapse && Math.floor(i / 7) !== selWeek); });
      [['calPrevBtn', 'cal.prevWeek', 'cal.prevMonth'], ['calNextBtn', 'cal.nextWeek', 'cal.nextMonth']].forEach(function(p) {
        const b = document.getElementById(p[0]); if (!b) return;
        const label = t(collapse ? p[1] : p[2]); b.title = label; b.setAttribute('aria-label', label);
      });
    }
    let calDefaultModeApplied = false;   // 手機第一次載入時預設「查看本週」（之後尊重使用者的選擇）
    function applyCalDefaultMode() {
      if (calDefaultModeApplied) return;
      calDefaultModeApplied = true;
      if (window.innerWidth < 768) setCalViewMode('week');
    }
    let calResizeTimer = null;
    window.addEventListener('resize', function() { clearTimeout(calResizeTimer); calResizeTimer = setTimeout(applyCalWeekCollapse, 150); });

    // ==================== 首頁「今天／明天」小卡 ====================
    let todayCardTimer = null;
    const todayExpanded = Object.create(null);   // 哪幾天的卡片目前是展開的（重畫時保持）
    function todayDateLabel(key) {
      return t('today.dateFmt', { m: Number(key.slice(5, 7)), d: Number(key.slice(8, 10)), w: (t('today.weekdays') || [])[ymdWeekday(key)] || '' });
    }
    function todayPanelEl(key, label, primary) {
      const events = state.events || [];
      const dayEvents = getEventsForDate(key);
      const dayMenu = getMenuForDate(key);
      const offDay = isNonSchoolDay(key, events);
      const panel = document.createElement('div');
      panel.className = 'today-panel rounded-3xl border p-4 space-y-2.5 shadow-2xs ' + (primary ? 'bg-gradient-to-br from-peach-50 via-white to-amber-50 border-peach-300' : 'bg-white border-slate-200');
      panel.setAttribute('data-date', key);
      const head = document.createElement('div'); head.className = 'flex items-center gap-2 flex-wrap';
      const chip = document.createElement('span'); chip.className = 'today-label text-xs font-black px-2.5 py-0.5 rounded-full ' + (primary ? 'bg-peach-600 text-white' : 'bg-slate-100 text-slate-600'); chip.textContent = label;
      const dt = document.createElement('span'); dt.className = 'text-base font-black text-slate-800'; dt.textContent = todayDateLabel(key);
      head.appendChild(chip); head.appendChild(dt);
      calendarDayIcons(dayEvents, dayMenu, offDay).filter(function(ic) { return ic !== '🍱'; }).forEach(function(ic) {
        const b = document.createElement('span'); b.className = 'today-icon inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800';
        b.innerHTML = emojiIconHtml(ic, 'w-4 h-4') + ' ' + esc(t(ic === '🥐' ? 'today.kitchen' : 'today.birthday')); head.appendChild(b);
      });
      const festDay = festivalDayOf(key);
      if (festDay) {
        const fc = document.createElement('span'); fc.className = 'today-festival-chip text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800';
        const fi = FESTIVALS[festDay.key];
        fc.textContent = festDay.icon + ' ' + (festDay.icon === '🏮' ? (state.lang === 'en' ? 'Lantern Festival' : '元宵節') : (state.lang === 'en' ? fi.en : fi.zh));
        head.appendChild(fc);
        panel.classList.add('relative', 'overflow-hidden');
        panel.style.paddingRight = '4.5rem';   // 右上角插圖的位置，文字不會被壓到
        const st = document.createElement('div'); st.className = 'today-festival-sticker'; st.setAttribute('aria-hidden', 'true');
        st.style.cssText = 'position:absolute;top:0.5rem;right:0.5rem;width:3.5rem;height:3.5rem;background:url(festival/' + festDay.key + '-sticker.svg) no-repeat center/contain;pointer-events:none';
        panel.appendChild(st);
      }
      const sp = document.createElement('button'); sp.type = 'button';
      sp.className = 'speak-btn ml-auto items-center gap-1 text-xs font-bold text-peach-700 bg-white border border-peach-200 px-2 py-0.5 rounded-full tap-bounce tap-min';
      sp.setAttribute('data-speak-key', 'day:' + key);
      sp.setAttribute('aria-pressed', SPEAK.key === 'day:' + key ? 'true' : 'false');
      sp.innerHTML = '<span aria-hidden="true">' + stickerSvg('speech', 'sticker-sm w-4 h-4') + '</span><span class="speak-label">' + esc(SPEAK.key === 'day:' + key ? t('speak.stop') : t('speak.read')) + '</span>';
      sp.onclick = function() { speakDay(key, label); };
      head.appendChild(sp);
      panel.appendChild(head);
      const evBox = document.createElement('div'); evBox.className = 'space-y-1.5';
      if (dayEvents.length) {
        dayEvents.slice(0, 4).forEach(function(ev) {
          const row = document.createElement('div'); row.className = 'today-event text-sm text-slate-700 leading-snug';
          if (ev.calendarPrompt) { const p = document.createElement('span'); p.className = 'today-prompt inline-flex items-center gap-1 text-xs font-black px-2 py-0.5 mr-1.5 rounded-lg bg-rose-100 text-rose-700'; p.innerHTML = stickerSvg('bell', 'sticker-sm w-4 h-4') + ' ' + esc(tx(ev.calendarPrompt)); row.appendChild(p); }
          const ti = document.createElement('span'); ti.className = 'font-bold'; ti.textContent = tx(ev.title); row.appendChild(ti);
          if (ev.timeLocation) { const tl = document.createElement('span'); tl.className = 'text-xs text-slate-500 ml-1.5'; tl.textContent = tx(ev.timeLocation); row.appendChild(tl); }
          evBox.appendChild(row);
        });
        if (dayEvents.length > 4) { const more = document.createElement('div'); more.className = 'text-xs text-slate-400'; more.textContent = '＋' + (dayEvents.length - 4); evBox.appendChild(more); }
      } else {
        const none = document.createElement('div'); none.className = 'today-noevent text-sm text-slate-600'; none.textContent = (offDay ? '🏡 ' + t('today.holiday') : '🎈 ' + t('today.noEvent')); evBox.appendChild(none);
      }
      panel.appendChild(evBox);
      if (dayMenu) {
        const lunch = [dayMenu.lunchStaple, dayMenu.lunchMain].map(function(v) { return String(v || '').trim(); }).filter(Boolean).map(function(v) { return tx(v); });
        const snacks = [['today.snackMorning', dayMenu.morningSnack], ['today.snackFruit', dayMenu.fruit], ['today.snackAfternoon', dayMenu.afternoonSnack]].filter(function(p) { return String(p[1] || '').trim(); }).map(function(p) { return t(p[0]) + ' ' + tx(String(p[1]).trim()); });
        const mb = document.createElement('div'); mb.className = 'today-menu rounded-2xl bg-white/80 border border-slate-100 px-3 py-2 space-y-0.5 text-xs text-slate-600';
        if (lunch.length) { const l = document.createElement('div'); l.textContent = '🍱 ' + t('today.lunch') + '：' + lunch.join('・'); mb.appendChild(l); }
        if (snacks.length) { const sn = document.createElement('div'); sn.textContent = '🍪 ' + t('today.snack') + '：' + snacks.join('／'); mb.appendChild(sn); }
        if (mb.childElementCount) panel.appendChild(mb);
      } else if (!offDay) {
        const nm = document.createElement('div'); nm.className = 'today-nomenu text-xs text-slate-400'; nm.textContent = '🍱 ' + t('today.noMenu'); panel.appendChild(nm);
      }
      // 完整內容：在這張卡片內展開（不跳到別處，避免分不清是哪一天）。只有真的還有更多內容時才出現按鈕。
      const details = todayDetailsEl(dayEvents, dayMenu);
      if (details) {
        details.id = 'todayDetails-' + key;
        const open = !!todayExpanded[key];
        details.classList.toggle('hidden', !open);
        const tg = document.createElement('button'); tg.type = 'button';
        tg.className = 'today-toggle text-xs font-bold text-peach-600 hover:underline tap-bounce tap-min';
        tg.setAttribute('aria-controls', details.id);
        const summaryMenu = panel.querySelector('.today-menu');
        const sync = function() { const o = !!todayExpanded[key]; tg.textContent = o ? t('today.collapse') + ' ▴' : t('today.expand') + ' ▾'; tg.setAttribute('aria-expanded', o ? 'true' : 'false'); details.classList.toggle('hidden', !o); if (summaryMenu && details.querySelector('.today-detail-menu')) summaryMenu.classList.toggle('hidden', o); };   // 展開時隱藏摘要菜單，避免同樣的菜重複出現
        tg.onclick = function() { if (todayExpanded[key]) delete todayExpanded[key]; else todayExpanded[key] = true; sync(); };
        sync();
        panel.appendChild(details);
        panel.appendChild(tg);
      }
      return panel;
    }
    // 展開後的完整內容：每則活動的完整說明、完整菜單。沒有比摘要更多的內容就回傳 null（不顯示展開鈕）。
    function todayDetailsEl(dayEvents, dayMenu) {
      const withDesc = dayEvents.filter(function(ev) { return String(ev.description || '').trim(); });
      const menuRows = dayMenu ? [['today.snackMorning', dayMenu.morningSnack], ['today.snackFruit', dayMenu.fruit], ['today.menuStaple', dayMenu.lunchStaple], ['today.menuMain', dayMenu.lunchMain], ['today.menuSide', [dayMenu.lunchSide1, dayMenu.lunchSide2].map(function(v) { return String(v || '').trim(); }).filter(Boolean).map(function(v) { return tx(v); }).join('、')], ['today.menuSoup', dayMenu.lunchSoup], ['today.snackAfternoon', dayMenu.afternoonSnack], ['today.menuNote', dayMenu.note]].filter(function(r) { return String(r[1] || '').trim(); }) : [];
      const menuHasMore = !!(dayMenu && [dayMenu.lunchSide1, dayMenu.lunchSide2, dayMenu.lunchSoup, dayMenu.note].some(function(v) { return String(v || '').trim(); }));
      if (!withDesc.length && dayEvents.length <= 4 && !menuHasMore) return null;
      const box = document.createElement('div');
      box.className = 'today-details space-y-2 pt-1';
      dayEvents.forEach(function(ev) {
        const it = document.createElement('div'); it.className = 'today-detail-event rounded-2xl bg-white/90 border border-slate-100 px-3 py-2';
        const h = document.createElement('div'); h.className = 'text-sm font-black text-slate-800'; h.textContent = tx(ev.title); it.appendChild(h);
        if (ev.timeLocation) { const tl = document.createElement('div'); tl.className = 'text-xs text-slate-500'; tl.textContent = '🕘 ' + tx(ev.timeLocation); it.appendChild(tl); }
        if (String(ev.description || '').trim()) { const d = document.createElement('p'); d.className = 'text-xs text-slate-600 leading-relaxed whitespace-pre-line mt-1'; d.textContent = tx(ev.description); it.appendChild(d); }
        box.appendChild(it);
      });
      if (menuRows.length) {
        const mt = document.createElement('div'); mt.className = 'today-detail-menu rounded-2xl bg-white/90 border border-slate-100 px-3 py-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs';
        menuRows.forEach(function(r) {
          const k = document.createElement('span'); k.className = 'font-bold text-slate-500 whitespace-nowrap'; k.textContent = t(r[0]);
          const v = document.createElement('span'); v.className = 'text-slate-700'; v.textContent = r[0] === 'today.menuSide' ? r[1] : tx(String(r[1]).trim());
          mt.appendChild(k); mt.appendChild(v);
        });
        box.appendChild(mt);
      }
      return box;
    }

    function renderTodayCard() {
      const box = document.getElementById('todayCard');
      if (!box) return;
      const plan = todayCardPlan(new Date(), state.events || []);
      box.innerHTML = '';
      const todayPanel = todayPanelEl(plan.today, t('today.today'), !plan.nextFirst);
      const nextPanel = todayPanelEl(plan.next, plan.nextIsTomorrow ? t('today.tomorrow') : t('today.nextSchool'), plan.nextFirst);
      if (plan.nextFirst) { box.appendChild(nextPanel); box.appendChild(todayPanel); } else { box.appendChild(todayPanel); box.appendChild(nextPanel); }
      box.classList.remove('hidden');
      if (!todayCardTimer) {
        todayCardTimer = setInterval(renderTodayCard, 10 * 60 * 1000);   // 開著頁面跨過晚上 6 點或午夜時自動更新
        document.addEventListener('visibilitychange', function() { if (!document.hidden) renderTodayCard(); });
      }
    }
    // ==================== 森林首頁（遊戲化第一階段，2026-12-25）====================
    // 公告板＝今天／下一個上課日的活動＋焦點活動（現有資料，老師不用另外輸入）；沒在這台裝置點開過的標「新」
    const FOREST_SEEN_KEY = 'nobel_a_forest_seen';
    const FOREST_SEEN_MAX = 300;
    const FOREST_SIMPLE_KEY = 'nobel_a_simple_mode';
    let forestItems = [];
    function forestBoardItems(spots, todayKey, todayEvents, nextKey, nextEvents, max) {
      const lim = max || 4, out = [], titles = Object.create(null);
      const push = function(it) { if (out.length >= lim || !it.title || titles[it.title]) return; titles[it.title] = true; out.push(it); };
      [[todayKey, todayEvents, 'today'], [nextKey, nextEvents, 'next']].forEach(function(g) {
        (g[1] || []).forEach(function(ev) {
          const title = String((ev && ev.title) || '').trim();
          push({ key: 'ev:' + ((ev && ev.id) || title) + '@' + g[0], kind: g[2], title: title, date: g[0] });
        });
      });
      (spots || []).forEach(function(sp, i) {
        const title = String((sp && sp.title) || '').trim();
        push({ key: 'sp:' + ((sp && sp.id) || title), kind: 'spot', title: title, idx: i });
      });
      return out;
    }
    function forestSeenRead(store) {
      try { const v = JSON.parse(store.getItem(FOREST_SEEN_KEY) || '[]'); return Array.isArray(v) ? v.filter(function(x) { return typeof x === 'string'; }) : []; } catch (e) { return []; }
    }
    function forestSeenAdd(store, key) {
      const arr = forestSeenRead(store);
      if (arr.indexOf(key) === -1) arr.push(key);
      while (arr.length > FOREST_SEEN_MAX) arr.shift();
      try { store.setItem(FOREST_SEEN_KEY, JSON.stringify(arr)); } catch (e) {}
      return arr;
    }
    function forestNewCount(items, seen) {
      const s = seen || [];
      return (items || []).filter(function(it) { return s.indexOf(it.key) === -1; }).length;
    }
    function forestGreetingKey(hour) {
      if (hour >= 5 && hour < 11) return 'morning';
      if (hour >= 11 && hour < 18) return 'afternoon';
      return 'evening';
    }
    function forestGoTarget(name) {
      if (name === 'calendar') return { scroll: 'calendarSection' };
      if (name === 'menu') return { scroll: 'todayCard' };
      if (name === 'albums' || name === 'songs' || name === 'tasks') return { tab: name };
      return null;
    }
    function forestIsSimple(store) {
      try { return store.getItem(FOREST_SIMPLE_KEY) === '1'; } catch (e) { return false; }
    }
    function forestSetSimple(store, on, root) {
      try { store.setItem(FOREST_SIMPLE_KEY, on ? '1' : '0'); } catch (e) {}
      root.classList.toggle('forest-simple', !!on);
      return !!on;
    }
    function forestSyncSimpleBtn() {
      const b = document.getElementById('forestSimpleBtn');
      if (b) b.setAttribute('aria-pressed', document.documentElement.classList.contains('forest-simple') ? 'true' : 'false');
    }
    function forestToggleSimple() {
      const on = forestSetSimple(localStorage, !document.documentElement.classList.contains('forest-simple'), document.documentElement);
      forestSyncSimpleBtn();
      const next = on ? document.querySelector('#forestRestore button') : document.getElementById('forestSimpleBtn');   // 按的按鈕被收起來了：焦點移到另一顆
      if (next && next.focus) next.focus();
    }
    function renderForestHome() {
      const list = document.getElementById('forestBoardList'), gr = document.getElementById('forestGreeting');
      if (!list || !gr) return;
      const plan = todayCardPlan(new Date(), state.events || []);
      forestItems = forestBoardItems(filterActiveSpotlights(state.spotlights), plan.today, getEventsForDate(plan.today), plan.next, getEventsForDate(plan.next));
      const seen = forestSeenRead(localStorage);
      const n = forestNewCount(forestItems, seen);
      gr.textContent = t('forest.' + forestGreetingKey(new Date().getHours())) + ' ' + (n ? t('forest.newN').replace('{n}', n) : t('forest.noNew'));
      list.innerHTML = '';
      if (!forestItems.length) {
        const li = document.createElement('li'); li.className = 'py-2 text-sm text-slate-600'; li.textContent = t('forest.boardEmpty'); list.appendChild(li);
      }
      forestItems.forEach(function(it, i) {
        const li = document.createElement('li');
        const b = document.createElement('button'); b.type = 'button';
        b.className = 'forest-item w-full flex items-center gap-2 py-2 text-left tap-bounce' + (i < forestItems.length - 1 ? ' border-b border-dashed border-amber-300' : '');
        b.setAttribute('data-key', it.key);
        b.onclick = function() { forestOpenItem(it.key); };
        if (seen.indexOf(it.key) === -1) {
          const nb = document.createElement('span'); nb.className = 'forest-new shrink-0 text-[0.6875rem] font-black text-white bg-peach-600 px-1.5 py-0.5 rounded-md'; nb.textContent = t('forest.newBadge'); b.appendChild(nb);
        }
        const ti = document.createElement('span'); ti.className = 'flex-1 min-w-0 text-sm font-bold text-slate-800 break-words'; ti.textContent = tx(it.title); b.appendChild(ti);
        const wh = document.createElement('span'); wh.className = 'shrink-0 text-xs text-slate-600';
        wh.textContent = it.kind === 'today' ? t('today.today') : it.kind === 'next' ? (plan.nextIsTomorrow ? t('today.tomorrow') : t('today.nextSchool')) : t('forest.spot');
        b.appendChild(wh);
        li.appendChild(b); list.appendChild(li);
      });
      forestSyncSimpleBtn();
      syncSoundBtn();
      renderStampRow();
    }
    function forestOpenItem(key) {
      const it = forestItems.filter(function(x) { return x.key === key; })[0];
      if (!it) return;
      forestSeenAdd(localStorage, it.key);
      renderForestHome();
      let el = null;
      if (it.kind === 'spot') { goToSpotlightSlide(it.idx); el = document.getElementById('spotlightContainer'); }
      else el = document.querySelector('#todayCard [data-date="' + it.date + '"]') || document.getElementById('todayCard');
      if (el) el.scrollIntoView({ behavior: smoothBehavior(), block: 'start' });
    }
    function forestGo(name) {
      const tg = forestGoTarget(name);
      if (!tg) return;
      playSound('tap');
      if (tg.tab) { switchTab(tg.tab); window.scrollTo({ top: 0, behavior: smoothBehavior() }); return; }
      const el = document.getElementById(tg.scroll);
      if (el) el.scrollIntoView({ behavior: smoothBehavior(), block: 'start' });
    }

    // ==================== 圖章冊（遊戲化第二階段，2026-12-25）====================
    // 每天第一次打開：「今日圖章」點一下拆開，從 24 款隨機拿一個（不跟上一次一樣）；節慶期間另有節日章（每個節日每年一次）；
    // 後台勾「發特殊章」的活動，活動期間另有活動章（每個活動一次）。紀錄只存在這台裝置（localStorage），不上傳。
    const STAMP_KEY = 'nobel_a_stamps';
    const STAMP_MAX = 1000;
    const STAMP_MONTH_GOAL = 20;
    const STAMP_POOL = [['star', '星星', 'Star'], ['heart', '愛心', 'Heart'], ['sprout', '小芽', 'Sprout'], ['apple', '蘋果', 'Apple'], ['teddy', '小熊', 'Teddy bear'], ['pinwheel', '風車', 'Pinwheel'], ['bouquet', '花束', 'Bouquet'], ['cakeSlice', '蛋糕', 'Cake'], ['cookie', '餅乾', 'Cookie'], ['watermelon', '西瓜', 'Watermelon'], ['broccoli', '花椰菜', 'Broccoli'], ['fish', '小魚', 'Fish'], ['tree', '大樹', 'Tree'], ['blossom', '小花', 'Blossom'], ['maple', '楓葉', 'Maple leaf'], ['fullMoon', '月亮', 'Moon'], ['snowman', '雪人', 'Snowman'], ['palette', '調色盤', 'Palette'], ['dice', '骰子', 'Dice'], ['abc', 'ABC', 'ABC'], ['hearts', '好多愛心', 'Hearts'], ['confetti', '彩帶', 'Confetti'], ['gift', '禮物', 'Gift'], ['peach', '桃子', 'Peach']];
    function stampsRead(store) {
      try {
        const v = JSON.parse(store.getItem(STAMP_KEY) || '{}');
        const items = v && Array.isArray(v.items) ? v.items.filter(function(x) { return x && typeof x.id === 'string' && typeof x.date === 'string' && typeof x.icon === 'string'; }) : [];
        return { items: items };
      } catch (e) { return { items: [] }; }
    }
    function stampsWrite(store, data) {
      try { store.setItem(STAMP_KEY, JSON.stringify({ items: (data && data.items) || [] })); } catch (e) {}
    }
    function eventStampOn(ev) {
      if (!ev) return false;
      const v = ev.stamp;
      return v === true || v === 1 || /^(y|true|是|1|✓)$/i.test(String(v === undefined || v === null ? '' : v).trim());
    }
    function stampAvailable(today, todayEvents, data, fest) {
      const have = Object.create(null);
      ((data && data.items) || []).forEach(function(x) { if (x && x.id) have[x.id] = true; });
      const out = [{ id: 'd:' + today, kind: 'daily' }];
      if (fest && fest.key) out.push({ id: 'f:' + fest.key + ':' + String(today).slice(0, 4), kind: 'fest', key: fest.key });
      (todayEvents || []).forEach(function(ev) {
        if (!eventStampOn(ev)) return;
        const title = String(ev.title || '').trim();
        out.push({ id: 'e:' + (ev.id || title), kind: 'event', title: title });
      });
      return out.filter(function(x) { return !have[x.id]; });
    }
    function stampPickDaily(data, rnd) {
      const items = (data && data.items) || [];
      let lastIcon = '';
      for (let i = items.length - 1; i >= 0; i--) { if (items[i].kind === 'daily') { lastIcon = items[i].icon; break; } }
      const pool = STAMP_POOL.map(function(p) { return p[0]; }).filter(function(n) { return n !== lastIcon; });
      const r = Math.min(0.999999, Math.max(0, Number(rnd()) || 0));
      return pool[Math.floor(r * pool.length)];
    }
    function stampClaim(data, avail, today, rnd) {
      const items = ((data && data.items) || []).slice();
      const got = [];
      (avail || []).forEach(function(a) {
        let it;
        if (a.kind === 'daily') it = { id: a.id, kind: 'daily', date: today, icon: stampPickDaily({ items: items }, rnd) };
        else if (a.kind === 'fest') it = { id: a.id, kind: 'fest', date: today, icon: a.key, title: a.key };
        else it = { id: a.id, kind: 'event', date: today, icon: 'star', title: a.title || '' };
        items.push(it); got.push(it);
      });
      while (items.length > STAMP_MAX) items.shift();
      return { data: { items: items }, got: got };
    }
    function stampMonthItems(data, ym) {
      return ((data && data.items) || []).filter(function(x) { return String(x.date).slice(0, 7) === ym; });
    }
    function stampMonthSummary(data, ym) {
      const cnt = Object.create(null);
      ((data && data.items) || []).forEach(function(x) { const k = String(x.date).slice(0, 7); if (k !== ym) cnt[k] = (cnt[k] || 0) + 1; });
      return Object.keys(cnt).sort().reverse().map(function(k) { return { ym: k, n: cnt[k] }; });
    }
    function stampName(item) {
      const en = state.lang === 'en';
      if (item.kind === 'fest') { const f = FESTIVALS[item.icon]; return f ? (en ? f.en : f.zh) : ''; }
      if (item.kind === 'event') return tx(item.title || '') || t('stamp.event');
      if (item.kind === 'task') return tx(item.title || '') || t('stamp.task');
      if (item.kind === 'game') return ['memory', 'brush', 'wash', 'story'].indexOf(item.title) >= 0 ? t('game.name_' + item.title) : '';
      const p = STAMP_POOL.filter(function(x) { return x[0] === item.icon; })[0];
      return p ? (en ? p[2] : p[1]) : '';
    }
    function stampMonthLabel(ym) {
      const m = Number(String(ym).slice(5, 7));
      return state.lang === 'en' ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] + ' ' + String(ym).slice(0, 4) : String(ym).slice(0, 4) + ' 年 ' + m + ' 月';
    }
    function stampBadgeHtml(item, big) {
      const name = stampName(item);
      let inner, cls;
      if (item.kind === 'fest' && Object.prototype.hasOwnProperty.call(FESTIVALS, item.icon)) {
        inner = '<img src="festival/' + item.icon + '-sticker.svg" alt="" class="w-4/5 h-4/5">'; cls = 'stamp-gold';
      } else if (item.kind === 'daily') {
        const idx = STAMP_POOL.map(function(p) { return p[0]; }).indexOf(item.icon);
        inner = stickerSvg(idx >= 0 ? item.icon : 'star', 'w-3/5 h-3/5'); cls = 'stamp-c' + (idx >= 0 ? idx % 6 : 0);
      } else if (item.kind === 'task') {
        inner = stickerSvg('flag', 'w-3/5 h-3/5'); cls = 'stamp-task';
      } else if (item.kind === 'game') {
        inner = stickerSvg(['dice', 'tooth', 'soap', 'bookOpen'].indexOf(item.icon) >= 0 ? item.icon : 'dice', 'w-3/5 h-3/5'); cls = 'stamp-game';
      } else {
        inner = stickerSvg('star', 'w-3/5 h-3/5'); cls = 'stamp-gold';
      }
      return '<span class="stamp-badge ' + cls + (big ? ' stamp-badge-lg' : '') + '" role="img" aria-label="' + esc(name) + '" title="' + esc(name) + '">' + inner + '</span>';
    }
    function renderStampRow() {
      const btn = document.getElementById('stampTodayBtn');
      if (!btn) return;
      const today = getTodayDateStr();
      const data = stampsRead(localStorage);
      const avail = stampAvailable(today, getEventsForDate(today), data, festivalOn(today));
      const icon = document.getElementById('stampTodayIcon'), sub = document.getElementById('stampTodaySub');
      document.getElementById('stampTodayTitle').textContent = t('stamp.todayTitle');
      btn.classList.toggle('stamp-ready', avail.length > 0);
      if (avail.length) {
        icon.innerHTML = stickerSvg('gift', 'w-8 h-8');
        sub.textContent = avail.length > 1 ? t('stamp.todayMany').replace('{n}', avail.length) : t('stamp.todayOpen');
      } else {
        const got = data.items.filter(function(x) { return x.date === today && x.kind === 'daily'; })[0];
        icon.innerHTML = got ? stampBadgeHtml(got) : stickerSvg('gift', 'w-8 h-8');
        sub.textContent = got ? t('stamp.todayGot').replace('{name}', stampName(got)) : '';
      }
      const n = stampMonthItems(data, today.slice(0, 7)).length;
      document.getElementById('stampBookCount').textContent = n >= STAMP_MONTH_GOAL ? (n + ' ' + t('stamp.unit') + ' ' + t('stamp.full')) : (n + ' / ' + STAMP_MONTH_GOAL);
      const bar = document.getElementById('stampBookBar');
      bar.setAttribute('aria-valuenow', String(Math.min(n, STAMP_MONTH_GOAL)));
      document.getElementById('stampBookFill').style.width = Math.min(100, Math.round(n / STAMP_MONTH_GOAL * 100)) + '%';
    }
    function stampClaimToday() {
      const today = getTodayDateStr();
      const data = stampsRead(localStorage);
      const avail = stampAvailable(today, getEventsForDate(today), data, festivalOn(today));
      if (!avail.length) { openStampBook(); return; }
      const before = stampMonthItems(data, today.slice(0, 7)).length;
      const r = stampClaim(data, avail, today, Math.random);
      stampsWrite(localStorage, r.data);
      playSound('stamp');
      renderStampRow();
      openStampBook(r.got, before < STAMP_MONTH_GOAL && stampMonthItems(r.data, today.slice(0, 7)).length >= STAMP_MONTH_GOAL);
    }
    function renderStampBook(got, newCert) {
      const data = stampsRead(localStorage);
      const ym = getTodayDateStr().slice(0, 7);
      const nb = document.getElementById('stampNewBox');
      if (got && got.length) {
        nb.innerHTML = '<div class="text-sm font-black text-slate-800 mb-2">' + esc(t('stamp.newTitle')) + '</div><div class="flex flex-wrap justify-center gap-4">' +
          got.map(function(it) { return '<div class="flex flex-col items-center gap-1 w-24"><span class="stamp-pop">' + stampBadgeHtml(it, true) + '</span><span class="text-xs font-bold text-slate-700 break-words text-center">' + esc(stampName(it)) + '</span></div>'; }).join('') + '</div>' +
          (newCert ? '<div class="mt-3 text-sm font-black text-peach-700">' + esc(t('cert.newMonth')) + '</div>' : '');
        nb.classList.remove('hidden');
      } else { nb.innerHTML = ''; nb.classList.add('hidden'); }
      const month = stampMonthItems(data, ym).slice().sort(function(a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
      document.getElementById('stampMonthTitle').textContent = t('stamp.monthTitle').replace('{m}', stampMonthLabel(ym)).replace('{n}', month.length).replace('{goal}', STAMP_MONTH_GOAL) + (month.length >= STAMP_MONTH_GOAL ? ' ' + t('stamp.full') : '');
      let cells = '';
      const slots = Math.max(STAMP_MONTH_GOAL, month.length);
      for (let i = 0; i < slots; i++) cells += month[i] ? stampBadgeHtml(month[i]) : '<span class="stamp-slot-empty" aria-hidden="true"></span>';
      document.getElementById('stampMonthGrid').innerHTML = cells;
      const special = data.items.filter(function(x) { return x.kind !== 'daily'; }).slice().reverse();
      document.getElementById('stampSpecialList').innerHTML = special.length ? special.map(function(it) {
        return '<li class="flex items-center gap-3">' + stampBadgeHtml(it) + '<span class="flex-1 min-w-0 text-sm font-bold text-slate-800 break-words">' + esc(stampName(it)) + '</span><span class="shrink-0 text-xs text-slate-600">' + esc(Number(it.date.slice(5, 7)) + '/' + Number(it.date.slice(8, 10))) + '</span></li>';
      }).join('') : '<li class="text-sm text-slate-600">' + esc(t('stamp.specialEmpty')) + '</li>';
      const past = stampMonthSummary(data, ym);
      document.getElementById('stampPastMonths').innerHTML = past.length ? past.map(function(p) {
        return '<span class="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">' + esc(t('stamp.pastItem').replace('{m}', stampMonthLabel(p.ym)).replace('{n}', p.n)) + '</span>';
      }).join('') : '<span class="text-sm text-slate-600">' + esc(t('stamp.pastEmpty')) + '</span>';
      renderCertSection();
    }
    function openStampBook(got, newCert) {
      renderStampBook(got || [], !!newCert);
      const m = document.getElementById('stampBookModal');
      if (m) m.classList.remove('hidden');
    }
    function closeStampBook() {
      const m = document.getElementById('stampBookModal');
      if (m) m.classList.add('hidden');
    }

    // ==================== 桃子獎狀（集滿獎勵，2026-12-25）====================
    // 月獎狀：某個月集滿 20 枚圖章；學期獎狀：某學期的學期任務全部完成。孩子的名字由家長填，只存在這台裝置。
    // 「存成圖片」：SVG 畫好 → 畫布 → PNG 下載（圖片裡不能載入網路字型，所以用各平台內建的中文字型）。
    const CERT_NAME_KEY = 'nobel_a_child_name';
    function certList(data, done, tasks) {
      const out = [], cnt = Object.create(null);
      ((data && data.items) || []).forEach(function(x) { const k = String((x && x.date) || '').slice(0, 7); if (k) cnt[k] = (cnt[k] || 0) + 1; });
      Object.keys(cnt).sort().reverse().forEach(function(k) { if (cnt[k] >= STAMP_MONTH_GOAL) out.push({ id: 'm:' + k, kind: 'month', ym: k, n: cnt[k] }); });
      const d = done || {}, sems = [], by = Object.create(null);
      (tasks || []).forEach(function(tk) { const sm = tk && tk.semester; if (!sm) return; if (!by[sm]) { by[sm] = []; sems.push(sm); } by[sm].push(tk); });
      sems.forEach(function(sm) { if (by[sm].every(function(tk) { return !!d[taskKey(tk)]; })) out.push({ id: 's:' + sm, kind: 'sem', semester: sm, n: by[sm].length }); });
      return out;
    }
    function certNameRead(store) {
      try { return String(store.getItem(CERT_NAME_KEY) || '').trim().slice(0, 12); } catch (e) { return ''; }
    }
    function certNameWrite(store, v) {
      try { store.setItem(CERT_NAME_KEY, String(v || '').trim().slice(0, 12)); } catch (e) {}
    }
    function certNameSave(v) {
      certNameWrite(localStorage, v);
    }
    function certTexts(cert, name) {
      const d = getTodayDateStr().split('-').join('/');
      const out = { title: t('cert.title'), name: name || t('cert.defaultName'), footer: t('header.school') + '・' + t('header.class'), issued: t('cert.issued', { d: d }) };
      if (cert.kind === 'month') {
        out.line1 = t('cert.monthLine1', { m: stampMonthLabel(cert.ym) }); out.line2 = t('cert.monthLine2', { n: cert.n }); out.cheer = t('cert.monthCheer');
      } else {
        out.line1 = t('cert.semLine1', { s: tn(cert.semester) }); out.line2 = t('cert.semLine2', { n: cert.n }); out.cheer = t('cert.semCheer');
      }
      return out;
    }
    function certXml(v) {
      return String(v === undefined || v === null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function certSvg(tx, peach, hasPhoto) {
      const F = ' font-family="PingFang TC, Heiti TC, Microsoft JhengHei, Noto Sans CJK TC, Noto Sans TC, sans-serif" text-anchor="middle"';
      const pc = function(x, y, size) { return '<svg x="' + x + '" y="' + y + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="#6B4A44" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + peach + '</svg>'; };
      const text = function(y, size, weight, color, v) { return '<text x="800" y="' + y + '"' + F + ' font-size="' + size + '" font-weight="' + weight + '" fill="' + color + '">' + certXml(v) + '</text>'; };
      return '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1130" viewBox="0 0 1600 1130">' +
        '<rect width="1600" height="1130" fill="#FFF8EC"/>' +
        '<rect x="30" y="30" width="1540" height="1070" rx="40" fill="none" stroke="#E07A6E" stroke-width="14"/>' +
        '<rect x="62" y="62" width="1476" height="1006" rx="26" fill="none" stroke="#E9C99A" stroke-width="5" stroke-dasharray="18 14"/>' +
        (hasPhoto ? '<circle cx="800" cy="190" r="124" fill="#FFE4DE" stroke="#E07A6E" stroke-width="10"/>' : pc(710, 92, 180)) +   // 有照片：上方換成圓形相框（照片之後直接畫在畫布上）
        pc(96, 96, 110) + pc(1394, 96, 110) + pc(96, 924, 110) + pc(1394, 924, 110) +
        text(hasPhoto ? 440 : 380, 112, 900, '#B03040', tx.title) +
        text(hasPhoto ? 552 : 505, 80, 700, '#4A3B2A', tx.name) +
        '<line x1="480" y1="' + (hasPhoto ? 580 : 535) + '" x2="1120" y2="' + (hasPhoto ? 580 : 535) + '" stroke="#E9C99A" stroke-width="5" stroke-linecap="round"/>' +
        text(hasPhoto ? 668 : 635, 52, 400, '#4A3B2A', tx.line1) +
        text(hasPhoto ? 748 : 720, 60, 900, '#B03040', tx.line2) +
        text(hasPhoto ? 834 : 815, 44, 400, '#6B5843', tx.cheer) +
        text(960, 34, 700, '#6B5843', tx.footer) +
        text(1012, 30, 400, '#8A7660', tx.issued) +
        '</svg>';
    }
    // 孩子的照片：家長自己選（iPhone／iPad 可直接拍照），只放在這次開啟的記憶體裡，不存檔、不上傳；關掉頁面就沒了
    let certPhoto = null;
    function certPhotoPicked(input) {
      const file = input && input.files && input.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function() {
        try {
          const side = Math.min(img.naturalWidth, img.naturalHeight);
          const cv = document.createElement('canvas');
          cv.width = 600; cv.height = 600;
          cv.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 600, 600);   // 取中間的正方形
          certPhoto = cv;
          const th = document.getElementById('certPhotoThumb');
          if (th) { th.src = cv.toDataURL('image/jpeg', 0.8); th.classList.remove('hidden'); }
          const rm = document.getElementById('certPhotoRemove'); if (rm) rm.classList.remove('hidden');
        } catch (e) { showToast(t('cert.photoFail'), '⚠️'); }
        URL.revokeObjectURL(url);
      };
      img.onerror = function() { URL.revokeObjectURL(url); showToast(t('cert.photoFail'), '⚠️'); };
      img.src = url;
      input.value = '';   // 同一張照片可以重選
    }
    function certPhotoClear() {
      certPhoto = null;
      const th = document.getElementById('certPhotoThumb'); if (th) { th.removeAttribute('src'); th.classList.add('hidden'); }
      const rm = document.getElementById('certPhotoRemove'); if (rm) rm.classList.add('hidden');
      const pick = document.querySelector('label[for="certPhotoInput"]'); if (pick) { try { document.getElementById('certPhotoInput').focus(); } catch (e) {} }
    }
    // 把獎狀畫到畫布上（SVG → 畫布；有照片再把照片裁成圓形放進相框），畫好交給 done(canvas)
    function certRender(id, done) {
      const c = certList(stampsRead(localStorage), taskDoneRead(localStorage), state.semesterTasks || []).filter(function(x) { return x.id === id; })[0];
      if (!c) return;
      const svg = certSvg(certTexts(c, certNameRead(localStorage)), STICKER_SVG.peachFace || '', !!certPhoto);
      const fail = function() { showToast(t('cert.saveFail'), '⚠️'); };
      const img = new Image();
      img.onload = function() {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 1600; canvas.height = 1130;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          if (certPhoto) {
            ctx.save();
            ctx.beginPath(); ctx.arc(800, 190, 116, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
            ctx.drawImage(certPhoto, 684, 74, 232, 232);
            ctx.restore();
          }
          done(canvas, c);
        } catch (e) { fail(); }
      };
      img.onerror = fail;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
    function certFileName(c) {
      return (state.lang === 'en' ? 'peach-certificate-' : '桃子獎狀-') + c.id.replace(/[^0-9A-Za-z\u4e00-\u9fff]+/g, '-');
    }
    function certDownload(id) {
      certRender(id, function(canvas, c) {
        canvas.toBlob(function(blob) {
          if (!blob) { showToast(t('cert.saveFail'), '⚠️'); return; }
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = certFileName(c) + '.png';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function() { URL.revokeObjectURL(url); }, 4000);
        }, 'image/png');
      });
    }
    function certPrint(id) {
      certRender(id, function(canvas, c) {
        trPrintArea('<img class="cert-print" src="' + canvas.toDataURL('image/png') + '" alt="">', 'landscape', certFileName(c));
      });
    }
    function renderCertSection() {
      const list = document.getElementById('certList'), wrap = document.getElementById('certNameWrap');
      if (!list || !wrap) return;
      const certs = certList(stampsRead(localStorage), taskDoneRead(localStorage), state.semesterTasks || []);
      wrap.classList.toggle('hidden', !certs.length);
      const inp = document.getElementById('certName');
      if (inp && document.activeElement !== inp) inp.value = certNameRead(localStorage);
      list.innerHTML = certs.length ? certs.map(function(c) {
        const label = c.kind === 'month' ? t('cert.monthItem', { m: stampMonthLabel(c.ym) }) : t('cert.semItem', { s: tn(c.semester) });
        return '<li class="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-white border-2 border-amber-200 p-2.5"><span aria-hidden="true">' + stickerSvg('star', 'w-8 h-8') + '</span>' +
          '<span class="flex-1 min-w-[9rem] text-sm font-black text-slate-800 break-words">' + esc(label) + '</span>' +
          '<span class="ml-auto flex gap-1.5">' +
            '<button type="button" class="px-3 py-1.5 rounded-full bg-peach-600 hover:bg-peach-700 text-white text-xs font-black tap-bounce tap-min" aria-label="' + esc(t('cert.download') + '：' + label) + '" data-cert="' + esc(c.id) + '" onclick="certDownload(this.dataset.cert)">' + esc(t('cert.download')) + '</button>' +
            '<button type="button" class="px-3 py-1.5 rounded-full bg-white border-2 border-peach-400 text-peach-700 text-xs font-black tap-bounce tap-min" aria-label="' + esc(t('cert.print') + '：' + label) + '" data-cert="' + esc(c.id) + '" onclick="certPrint(this.dataset.cert)">' + esc(t('cert.print')) + '</button>' +
          '</span></li>';
      }).join('') : '<li class="text-sm text-slate-600">' + esc(t('cert.empty')) + '</li>';
    }
    // ==================== 全站可愛化（2026-12-25）====================
    // 桃子陪你逛：沒有資料、找不到結果時，由可愛臉桃子說話
    function peachEmptyHtml(title, sub, extraCls) {
      return '<div class="peach-empty ' + (extraCls || '') + ' py-10 flex flex-col items-center gap-3 text-center">' +
        '<span class="peach-wave" aria-hidden="true">' + stickerSvg('peachFace', 'w-16 h-16') + '</span>' +
        '<div class="peach-empty-bubble px-4 py-2.5 max-w-sm"><div class="text-sm font-black text-slate-800">' + esc(title) + '</div>' +
        (sub ? '<div class="peach-empty-sub text-xs text-slate-600 mt-1">' + esc(sub) + '</div>' : '') + '</div></div>';
    }
    // 主題活動兩種看法：小朋友看（預設）／家長看；記在這台裝置
    const THEME_VIEW_KEY = 'nobel_a_theme_view';
    function themeViewRead(store) {
      try { return store.getItem(THEME_VIEW_KEY) === 'parent' ? 'parent' : 'kid'; } catch (e) { return 'kid'; }
    }
    function setThemeView(v, noSave) {
      v = v === 'parent' ? 'parent' : 'kid';
      const list = document.getElementById('themesList');
      if (list) list.classList.toggle('themes-kid', v === 'kid');
      document.querySelectorAll('[data-theme-view]').forEach(function(b) { b.setAttribute('aria-pressed', b.getAttribute('data-theme-view') === v ? 'true' : 'false'); });
      const hint = document.getElementById('themeKidHint');
      if (hint) hint.classList.toggle('hidden', v !== 'kid');
      if (!noSave) { try { localStorage.setItem(THEME_VIEW_KEY, v); } catch (e) {} }
    }
    // 可愛音效：預設關閉；用瀏覽器內建合成音（不用音檔），失敗就安靜
    const SOUND_KEY = 'nobel_a_sound';
    const SOUND_NOTES = { tap: [660], done: [784, 1047], stamp: [523, 659, 784, 1047] };
    let soundCtx = null;
    function soundOn(store) {
      try { return store.getItem(SOUND_KEY) === '1'; } catch (e) { return false; }
    }
    function playSound(kind) {
      if (!soundOn(localStorage)) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        soundCtx = soundCtx || new AC();
        if (soundCtx.state === 'suspended' && soundCtx.resume) soundCtx.resume();
        (SOUND_NOTES[kind] || SOUND_NOTES.tap).forEach(function(f, i) {
          const o = soundCtx.createOscillator(), g = soundCtx.createGain();
          const t0 = soundCtx.currentTime + i * 0.09;
          o.type = 'sine'; o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
          o.connect(g); g.connect(soundCtx.destination);
          o.start(t0); o.stop(t0 + 0.25);
        });
      } catch (e) {}
    }
    function syncSoundBtn() {
      const b = document.getElementById('soundToggleBtn');
      if (!b) return;
      const on = soundOn(localStorage);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? t('sound.on') : t('sound.off');
    }
    function toggleSound() {
      const on = !soundOn(localStorage);
      try { localStorage.setItem(SOUND_KEY, on ? '1' : '0'); } catch (e) {}
      syncSoundBtn();
      if (on) playSound('tap');
    }
    // ==================== 小遊戲（2026-12-25）====================
    // 翻牌記憶（用 24 款手繪圖示）、刷牙／洗手計時器。每天：翻牌過關 1 枚遊戲章、刷牙早晚各 1 枚、洗手 1 枚。
    // 每玩 5 局翻牌提醒休息，家長答對簡單算術題才繼續。紀錄只存在這台裝置。
    const MEMORY_LEVELS = { easy: { pairs: 3, cols: 3 }, normal: { pairs: 6, cols: 4 }, hard: { pairs: 8, cols: 4 } };
    const GAME_ROUNDS_KEY = 'nobel_a_game_rounds';
    const GAME_REST_EVERY = 5;
    const TIMER_META = {
      brush: { icon: 'tooth', steps: [{ key: 'b1', sec: 20 }, { key: 'b2', sec: 20 }, { key: 'b3', sec: 20 }, { key: 'b4', sec: 20 }, { key: 'b5', sec: 20 }, { key: 'b6', sec: 20 }] },
      wash: { icon: 'soap', steps: [{ key: 'w1', sec: 4 }, { key: 'w2', sec: 4 }, { key: 'w3', sec: 4 }, { key: 'w4', sec: 4 }, { key: 'w5', sec: 4 }, { key: 'w6', sec: 4 }, { key: 'w7', sec: 4 }] }
    };
    let memoryGame = null, memoryLevel = 'easy', timerGame = null, gameGate = null;
    function memoryDeal(level, rnd) {
      const lv = MEMORY_LEVELS[level] || MEMORY_LEVELS.easy;
      const r = function() { return Math.min(0.999999, Math.max(0, Number(rnd()) || 0)); };
      const shuffle = function(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
      const picked = shuffle(STAMP_POOL.map(function(p) { return p[0]; })).slice(0, lv.pairs);
      return shuffle(picked.concat(picked));
    }
    function memoryFlip(state, idx) {
      const s = { cards: state.cards.map(function(c) { return { icon: c.icon, open: c.open, done: c.done }; }), first: state.first === undefined ? null : state.first, moves: state.moves || 0, lock: !!state.lock };
      const c = s.cards[idx];
      if (!c || s.lock || c.done || c.open) return { state: s, event: 'ignore' };
      c.open = true;
      if (s.first === null) { s.first = idx; return { state: s, event: 'first' }; }
      const f = s.cards[s.first];
      s.moves++;
      if (f.icon === c.icon) {
        f.done = true; c.done = true; s.first = null;
        return { state: s, event: s.cards.every(function(x) { return x.done; }) ? 'win' : 'match' };
      }
      s.lock = true;
      return { state: s, event: 'miss' };
    }
    function memoryCover(state) {
      if (!state) return state;
      return { cards: state.cards.map(function(c) { return { icon: c.icon, open: c.done ? c.open : false, done: c.done }; }), first: null, moves: state.moves, lock: false };
    }
    function gameRoundsRead(store, today) {
      try { const v = JSON.parse(store.getItem(GAME_ROUNDS_KEY) || '{}'); return v && v.d === today && typeof v.n === 'number' ? v.n : 0; } catch (e) { return 0; }
    }
    function gameRoundsAdd(store, today) {
      const n = gameRoundsRead(store, today) + 1;
      try { store.setItem(GAME_ROUNDS_KEY, JSON.stringify({ d: today, n: n })); } catch (e) {}
      return n;
    }
    function gameNeedRest(n) {
      return n > 0 && n % GAME_REST_EVERY === 0;
    }
    function parentGateQuestion(rnd) {
      const r = function() { return Math.min(0.999999, Math.max(0, Number(rnd()) || 0)); };
      const a = 3 + Math.floor(r() * 7), b = 3 + Math.floor(r() * 7), answer = a + b;
      const offs = [-2, -1, 1, 2, 3];
      const i1 = Math.floor(r() * offs.length); const o1 = offs.splice(i1, 1)[0];
      const o2 = offs[Math.floor(r() * offs.length)];
      const choices = [answer, answer + o1, answer + o2];
      for (let i = choices.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const x = choices[i]; choices[i] = choices[j]; choices[j] = x; }
      return { a: a, b: b, answer: answer, choices: choices };
    }
    function timerStepAt(meta, sec) {
      let acc = 0;
      for (let i = 0; i < meta.steps.length; i++) { acc += meta.steps[i].sec; if (sec < acc) return i; }
      return meta.steps.length - 1;
    }
    function brushSlot(hour) {
      return hour < 15 ? 'am' : 'pm';
    }
    function stampGameAward(data, game, today, slot) {
      const ICON = { memory: 'dice', brush: 'tooth', wash: 'soap', story: 'bookOpen' };
      const items = ((data && data.items) || []).slice();
      if (!Object.prototype.hasOwnProperty.call(ICON, game)) return { data: { items: items }, got: null };
      const id = 'g:' + game + ':' + today + (slot ? ':' + slot : '');
      if (items.some(function(x) { return x.id === id; })) return { data: { items: items }, got: null };
      const it = { id: id, kind: 'game', date: today, icon: ICON[game], title: game };
      items.push(it);
      return { data: { items: items }, got: it };
    }
    function gameStatus(msg) {
      const el = document.getElementById('gameStatus');
      if (el) el.textContent = msg;
    }
    function gameAward(game, slot) {
      const aw = stampGameAward(stampsRead(localStorage), game, getTodayDateStr(), slot);
      if (aw.got) { stampsWrite(localStorage, aw.data); try { renderStampRow(); } catch (e) {} playSound('stamp'); }
      return aw.got;
    }
    function gameBtn(label, onclick, primary) {
      return '<button type="button" onclick="' + onclick + '" class="px-4 py-2.5 rounded-2xl text-sm font-black tap-bounce tap-min ' + (primary ? 'bg-peach-600 hover:bg-peach-700 text-white' : 'bg-white border-2 border-sky-200 text-slate-800 hover:bg-sky-50') + '">' + esc(label) + '</button>';
    }
    function openGame(mode) {
      const m = document.getElementById('gameModal');
      if (!m) return;
      renderGameMenu(mode === 'timer' ? 'timer' : 'memory');
      m.classList.remove('hidden');
    }
    function closeGame() {
      stopTimer();
      memoryGame = null; gameGate = null;
      const m = document.getElementById('gameModal');
      if (m) m.classList.add('hidden');
    }
    function renderGameMenu(mode) {
      stopTimer();
      memoryGame = null;
      const body = document.getElementById('gameBody'), title = document.getElementById('gameTitle');
      if (!body) return;
      const big = function(icon, label, onclick) {
        return '<button type="button" onclick="' + onclick + '" class="w-full flex items-center gap-3 bg-white border-2 border-sky-200 hover:bg-sky-50 rounded-2xl p-3 text-left tap-bounce"><span class="shrink-0" aria-hidden="true">' + stickerSvg(icon, 'w-10 h-10') + '</span><span class="text-base font-black text-slate-800">' + esc(label) + '</span></button>';
      };
      if (mode === 'timer') {
        title.textContent = t('game.timer');
        body.innerHTML = '<p class="m-0 mb-3 text-sm font-bold text-slate-700">' + esc(t('game.pickTimer')) + '</p><div class="space-y-2">' + big('tooth', t('game.brush'), "startTimer('brush')") + big('soap', t('game.wash'), "startTimer('wash')") + '</div>';
      } else {
        title.textContent = t('game.memory');
        body.innerHTML = '<p class="m-0 mb-3 text-sm font-bold text-slate-700">' + esc(t('game.pickLevel')) + '</p><div class="space-y-2">' + big('star', t('game.easy'), "startMemory('easy')") + big('hearts', t('game.normal'), "startMemory('normal')") + big('confetti', t('game.hard'), "startMemory('hard')") + '</div>';
      }
      const first = body.querySelector('button'); if (first) first.focus();
    }
    function startMemory(level) {
      memoryLevel = MEMORY_LEVELS[level] ? level : 'easy';
      memoryGame = { cards: memoryDeal(memoryLevel, Math.random).map(function(icon) { return { icon: icon, open: false, done: false }; }), first: null, moves: 0, lock: false };
      renderMemory();
      const first = document.querySelector('#gameBody .memory-card'); if (first) first.focus();
    }
    function renderMemory() {
      const body = document.getElementById('gameBody');
      if (!body || !memoryGame) return;
      const lv = MEMORY_LEVELS[memoryLevel];
      let cards = '';
      memoryGame.cards.forEach(function(c, i) {
        const shown = c.open || c.done;
        const label = shown ? stampName({ kind: 'daily', icon: c.icon }) : t('game.cardHidden', { n: i + 1 });
        cards += '<button type="button" class="memory-card' + (shown ? ' memory-open' : '') + (c.done ? ' memory-done' : '') + '" data-i="' + i + '" onclick="onMemoryCard(+this.dataset.i)" aria-label="' + esc(label) + '">' +
          (shown ? stickerSvg(c.icon, 'w-3/5 h-3/5') : '<span class="memory-back" aria-hidden="true">' + stickerSvg('peach', 'w-1/2 h-1/2') + '</span>') + '</button>';
      });
      body.innerHTML = '<div class="flex items-center justify-between gap-2 mb-3"><span class="text-sm font-black text-slate-700">' + esc(t('game.moves', { n: memoryGame.moves })) + '</span>' + gameBtn(t('game.back'), "renderGameMenu('memory')", false) + '</div>' +
        '<div class="memory-grid grid gap-2" style="grid-template-columns: repeat(' + lv.cols + ', minmax(0, 1fr)); --memory-ratio:' + (lv.cols / Math.ceil(memoryGame.cards.length / lv.cols)) + '">' + cards + '</div>';
    }
    function onMemoryCard(i) {
      if (!memoryGame) return;
      const r = memoryFlip(memoryGame, i);
      if (r.event === 'ignore') return;
      memoryGame = r.state;
      renderMemory();
      const btn = document.querySelector('#gameBody .memory-card[data-i="' + i + '"]'); if (btn) btn.focus();
      if (r.event === 'first' || r.event === 'miss') playSound('tap');
      if (r.event === 'match') { playSound('done'); gameStatus(t('game.matched')); }
      if (r.event === 'miss') setTimeout(function() { memoryGame = memoryCover(memoryGame); renderMemory(); }, 900);
      if (r.event === 'win') {
        playSound('done');
        const today = getTodayDateStr();
        const rounds = gameRoundsAdd(localStorage, today);
        const got = gameAward('memory', '');
        const moves = memoryGame.moves;
        setTimeout(function() { if (gameNeedRest(rounds)) showGameRest(); else showGameDone(t('game.win', { n: moves }), got, "startMemory('" + memoryLevel + "')", "renderGameMenu('memory')"); }, 700);
      }
    }
    function showGameDone(msg, got, againCall, backCall) {
      const body = document.getElementById('gameBody');
      if (!body || !document.getElementById('gameModal') || document.getElementById('gameModal').classList.contains('hidden')) return;
      body.innerHTML = '<div class="flex flex-col items-center gap-3 text-center py-2"><span class="stamp-pop" aria-hidden="true">' + stickerSvg('peachFace', 'w-20 h-20') + '</span>' +
        '<p class="m-0 text-lg font-black text-slate-800">' + esc(msg) + '</p>' +
        (got ? '<div class="flex items-center gap-2"><span class="stamp-pop">' + stampBadgeHtml(got) + '</span><span class="text-sm font-bold text-slate-700">' + esc(t('game.gotStamp')) + '</span></div>' : '') +
        '<div class="flex flex-wrap justify-center gap-2 mt-1">' + gameBtn(t('game.again'), againCall, true) + gameBtn(t('game.back'), backCall, false) + '</div></div>';
      gameStatus(msg);
      const b = body.querySelector('button'); if (b) b.focus();
    }
    function showGameRest() {
      const body = document.getElementById('gameBody');
      if (!body) return;
      memoryGame = null;
      gameGate = parentGateQuestion(Math.random);
      body.innerHTML = '<div class="flex flex-col items-center gap-3 text-center py-2"><span class="peach-wave" aria-hidden="true">' + stickerSvg('peachFace', 'w-20 h-20') + '</span>' +
        '<p class="m-0 text-lg font-black text-slate-800">' + esc(t('game.restTitle')) + '</p><p class="m-0 text-sm text-slate-700">' + esc(t('game.restBody')) + '</p>' +
        '<button type="button" onclick="closeGame()" class="px-5 py-2.5 rounded-2xl bg-peach-600 hover:bg-peach-700 text-white text-sm font-black tap-bounce">' + esc(t('game.restOk')) + '</button>' +
        '<div class="w-full mt-2 pt-3 border-t border-dashed border-sky-200"><p class="m-0 mb-2 text-xs font-bold text-slate-700">' + esc(t('game.parentAsk', { a: gameGate.a, b: gameGate.b })) + '</p>' +
        '<div class="flex justify-center gap-2">' + gameGate.choices.map(function(v) { return '<button type="button" onclick="parentGateAnswer(' + v + ')" class="w-14 h-11 rounded-xl bg-white border-2 border-sky-200 hover:bg-sky-50 text-base font-black text-slate-800 tap-bounce">' + v + '</button>'; }).join('') + '</div>' +
        '<p id="gateMsg" class="m-0 mt-2 text-xs font-bold text-peach-700" aria-live="polite"></p></div></div>';
      gameStatus(t('game.restTitle'));
      const b = body.querySelector('button'); if (b) b.focus();
    }
    function parentGateAnswer(v) {
      if (!gameGate) return;
      if (v === gameGate.answer) { gameGate = null; startMemory(memoryLevel); return; }
      const msg = document.getElementById('gateMsg');
      if (msg) msg.textContent = t('game.parentWrong');
    }
    function startTimer(kind) {
      stopTimer();
      const k = TIMER_META[kind] ? kind : 'brush';
      timerGame = { kind: k, elapsed: 0, step: 0, paused: false, iv: null };
      renderTimer();
      timerGame.iv = setInterval(timerTick, 1000);
      gameStatus(t('game.' + TIMER_META[k].steps[0].key));
    }
    function stopTimer() {
      if (timerGame && timerGame.iv) { clearInterval(timerGame.iv); timerGame.iv = null; }
    }
    function timerTotal(meta) {
      return meta.steps.reduce(function(a, x) { return a + x.sec; }, 0);
    }
    function renderTimer() {
      const body = document.getElementById('gameBody');
      if (!body || !timerGame) return;
      const meta = TIMER_META[timerGame.kind];
      document.getElementById('gameTitle').textContent = t('game.' + timerGame.kind);
      body.innerHTML = '<div class="flex flex-col items-center gap-3 text-center">' +
        '<div id="timerRing" class="timer-ring"><div class="timer-ring-inner"><span class="timer-peach" aria-hidden="true">' + stickerSvg(meta.icon, 'w-12 h-12') + '</span><span id="timerClock" role="timer" class="text-3xl font-black text-slate-800 tabular-nums"></span></div></div>' +
        '<p id="timerStepNo" class="m-0 text-xs font-bold text-slate-600"></p><p id="timerStep" class="m-0 text-lg font-black text-slate-800"></p>' +
        '<div class="flex gap-2">' + '<button type="button" id="timerPauseBtn" onclick="toggleTimerPause()" class="px-4 py-2.5 rounded-2xl bg-peach-600 hover:bg-peach-700 text-white text-sm font-black tap-bounce tap-min">' + esc(t('game.pause')) + '</button>' + gameBtn(t('game.stop'), "renderGameMenu('timer')", false) + '</div></div>';
      timerUpdate();
      const pb = document.getElementById('timerPauseBtn'); if (pb) pb.focus();
    }
    function timerUpdate() {
      if (!timerGame) return;
      const meta = TIMER_META[timerGame.kind], total = timerTotal(meta);
      const remain = Math.max(0, total - timerGame.elapsed), idx = timerStepAt(meta, timerGame.elapsed);
      const clock = document.getElementById('timerClock'), ring = document.getElementById('timerRing'), step = document.getElementById('timerStep'), no = document.getElementById('timerStepNo');
      if (clock) clock.textContent = Math.floor(remain / 60) + ':' + ('0' + (remain % 60)).slice(-2);
      if (ring) ring.style.setProperty('--p', Math.round(timerGame.elapsed / total * 100) + '%');
      if (step) step.textContent = t('game.' + meta.steps[idx].key);
      if (no) no.textContent = t('game.stepOf', { i: idx + 1, n: meta.steps.length });
    }
    function timerTick() {
      if (!timerGame || timerGame.paused) return;
      const meta = TIMER_META[timerGame.kind];
      timerGame.elapsed++;
      if (timerGame.elapsed >= timerTotal(meta)) { finishTimer(); return; }
      const idx = timerStepAt(meta, timerGame.elapsed);
      if (idx !== timerGame.step) { timerGame.step = idx; playSound('tap'); gameStatus(t('game.' + meta.steps[idx].key)); }
      timerUpdate();
    }
    function toggleTimerPause() {
      if (!timerGame) return;
      timerGame.paused = !timerGame.paused;
      const b = document.getElementById('timerPauseBtn');
      if (b) b.textContent = timerGame.paused ? t('game.resume') : t('game.pause');
    }
    function finishTimer() {
      stopTimer();
      playSound('done');
      const today = getTodayDateStr();
      const aw = stampGameAward(stampsRead(localStorage), timerGame.kind, today, timerGame.kind === 'brush' ? brushSlot(new Date().getHours()) : '');
      if (aw.got) { stampsWrite(localStorage, aw.data); try { renderStampRow(); } catch (e) {} playSound('stamp'); }
      const kind = timerGame.kind;
      timerGame = null;
      showGameDone(t('game.done'), aw.got, "startTimer('" + kind + "')", "renderGameMenu('timer')");
    }
    // ==================== 桃子唸給你聽（2026-12-25）====================
    // 瀏覽器內建朗讀（Web Speech API）：不用錄音、沒有版權問題。中文用台灣華語聲音、唸慢一點；再按一次停止；換頁時停止。
    const SPEAK = { key: null };
    function speechSupported() {
      return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
    }
    function speechClean(s) {
      return String(s === undefined || s === null ? '' : s).replace(/\\p{Extended_Pictographic}|\\uFE0F|\\u200D/gu, '').replace(/[・／]/g, '，').replace(/([！？。，])\\s*[。，]+/g, '$1').replace(/\\s+/g, ' ').trim();
    }
    function speechDateLabel(key, lang) {
      const p = String(key).split('-'), w = new Date(+p[0], +p[1] - 1, +p[2]).getDay();
      if (lang === 'en') return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][w] + ', ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+p[1] - 1] + ' ' + (+p[2]);
      return (+p[1]) + '月' + (+p[2]) + '日，星期' + '日一二三四五六'.charAt(w);
    }
    function speechDayText(p) {
      let s = p.label + '，' + p.date + '。';
      if (p.events.length) s += t('speak.events') + '：' + p.events.join('、') + '。';
      else s += (p.offDay ? t('today.holiday') : t('today.noEvent')) + '。';
      if (!p.offDay) {
        if (p.hasMenu) {
          if (p.lunch.length) s += t('today.lunch') + '：' + p.lunch.join('、') + '。';
          if (p.snacks.length) s += t('today.snack') + '：' + p.snacks.join('、') + '。';
        } else s += t('speak.noMenu') + '。';
      }
      return s;
    }
    function speechPickVoice(voices, lang) {
      const list = (voices || []).filter(function(v) { return v && v.lang; });
      const norm = function(v) { return String(v.lang).replace('_', '-').toLowerCase(); };
      const L = String(lang).toLowerCase();
      const exact = list.filter(function(v) { return norm(v) === L; })[0];
      if (exact) return exact;
      if (L.indexOf('zh') === 0) { const hk = list.filter(function(v) { return norm(v) === 'zh-hk'; })[0]; if (hk) return hk; }
      return list.filter(function(v) { return norm(v).slice(0, 2) === L.slice(0, 2); })[0] || null;
    }
    function speakSync(key) {
      SPEAK.key = key;
      document.querySelectorAll('[data-speak-key]').forEach(function(b) {
        const on = b.getAttribute('data-speak-key') === key;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        const l = b.querySelector('.speak-label'); if (l) l.textContent = on ? t('speak.stop') : t('speak.read');
      });
    }
    function speechStop() {
      if (speechSupported() && SPEAK.key) window.speechSynthesis.cancel();
      if (SPEAK.key) speakSync(null);
    }
    function speakText(key, text) {
      if (!speechSupported()) return;
      const synth = window.speechSynthesis;
      const same = SPEAK.key === key;
      synth.cancel();
      speakSync(null);
      if (same) return;
      const lang = state.lang === 'en' ? 'en-US' : 'zh-TW';
      const u = new window.SpeechSynthesisUtterance(speechClean(text));
      u.lang = lang;
      const v = speechPickVoice(synth.getVoices ? synth.getVoices() : [], lang);
      if (v) u.voice = v;
      u.rate = 0.9;
      u.onend = u.onerror = function() { if (SPEAK.key === key) speakSync(null); };
      speakSync(key);
      synth.speak(u);
    }
    function speakBoard() {
      const g = document.getElementById('forestGreeting');
      const plan = todayCardPlan(new Date(), state.events || []);
      const parts = [g ? g.textContent : ''];
      if (!forestItems.length) parts.push(t('forest.boardEmpty'));
      forestItems.forEach(function(it) {
        const when = it.kind === 'today' ? t('today.today') : it.kind === 'next' ? (plan.nextIsTomorrow ? t('today.tomorrow') : t('today.nextSchool')) : t('forest.spot');
        parts.push(when + '，' + tx(it.title));
      });
      speakText('board', parts.join('。'));
    }
    function speakDay(key, label) {
      const events = getEventsForDate(key), menu = getMenuForDate(key), off = isNonSchoolDay(key, state.events || []);
      const lunch = menu ? [menu.lunchStaple, menu.lunchMain, menu.lunchSide1, menu.lunchSide2, menu.lunchSoup].map(function(v) { return String(v || '').trim(); }).filter(Boolean).map(function(v) { return tx(v); }) : [];
      const snacks = menu ? [['today.snackMorning', menu.morningSnack], ['today.snackFruit', menu.fruit], ['today.snackAfternoon', menu.afternoonSnack]].filter(function(p) { return String(p[1] || '').trim(); }).map(function(p) { return t(p[0]) + ' ' + tx(p[1]); }) : [];
      speakText('day:' + key, speechDayText({ label: label, date: speechDateLabel(key, state.lang), events: events.map(function(e) { return tx(e.title); }).filter(Boolean), offDay: off, lunch: lunch, snacks: snacks, hasMenu: !!menu }));
    }
    // ==================== 故事屋（2026-12-25）====================
    // 華語故事：Storybooks Canada（African Storybook），朗讀 Zhuo Sun，CC BY 3.0（逐則在故事頁確認過；標題改為繁體字）。
    // 英文：LibriVox《The Aesop for Children》（Public Domain Mark 1.0）。音檔都放在原網站播放，不複製到本站。
    // 兒童文化館：著作權宣告允許自由超連結並請使用其標誌；有聲書只能在該站播放，所以另開新分頁。
    const STORY_ZH = [
      { id: '0008', zh: '你在做什麼？', en: 'What are you doing?', author: 'Nina Orange', illustrator: 'Wiehan de Jager', translator: 'dohliam', narrator: 'Zhuo Sun', mp3: 'https://www.storybookscanada.globalstorybooks.net/audio/zh/0008/zh-0008_what.mp3', cover: 'https://www.storybookscanada.globalstorybooks.net/images/0008/01.jpg', page: 'https://www.storybookscanada.globalstorybooks.net/stories/zh/0008/' },
      { id: '0087', zh: '我喜歡看書', en: 'I like to read', author: 'Letta Machoga', illustrator: 'Wiehan de Jager', translator: 'dohliam', narrator: 'Zhuo Sun', mp3: 'https://www.storybookscanada.globalstorybooks.net/audio/zh/0087/zh-0087_read.mp3', cover: 'https://www.storybookscanada.globalstorybooks.net/images/0087/01.jpg', page: 'https://www.storybookscanada.globalstorybooks.net/stories/zh/0087/' },
      { id: '0156', zh: '很餓的鱷魚', en: 'The hungry crocodile', author: 'Christian G.', illustrator: 'Wiehan de Jager', translator: 'dohliam', narrator: 'Zhuo Sun', mp3: 'https://www.storybookscanada.globalstorybooks.net/audio/zh/0156/zh-0156_hungry.mp3', cover: 'https://www.storybookscanada.globalstorybooks.net/images/0156/01.jpg', page: 'https://www.storybookscanada.globalstorybooks.net/stories/zh/0156/' },
      { id: '0302', zh: '火', en: 'Fire', author: 'Deborah Namugosa, Beatrice Nabune, Alison Tukei, Rose Sabano', illustrator: 'Rob Owen', translator: 'dohliam', narrator: 'Zhuo Sun', mp3: 'https://www.storybookscanada.globalstorybooks.net/audio/zh/0302/zh-0302_fire.mp3', cover: 'https://www.storybookscanada.globalstorybooks.net/images/0302/01.jpg', page: 'https://www.storybookscanada.globalstorybooks.net/stories/zh/0302/' },
      { id: '0327', zh: '數數動物', en: 'Counting animals', author: 'Zanele Buthelezi, Thembani Dladla, Clare Verbeek', illustrator: 'Rob Owen', translator: 'dohliam', narrator: 'Zhuo Sun', mp3: 'https://www.storybookscanada.globalstorybooks.net/audio/zh/0327/zh-0327_counting.mp3', cover: 'https://www.storybookscanada.globalstorybooks.net/images/0327/01.jpg', page: 'https://www.storybookscanada.globalstorybooks.net/stories/zh/0327/' },
      { id: '0210', zh: '丁吉和奶牛', en: 'Tingi and the cows', author: 'Ingrid Schechter', illustrator: 'Ingrid Schechter', translator: 'Vicky Liu', narrator: 'Zhuo Sun', mp3: 'https://www.storybookscanada.globalstorybooks.net/audio/zh/0210/zh-0210_tingi.mp3', cover: 'https://www.storybookscanada.globalstorybooks.net/images/0210/01.jpg', page: 'https://www.storybookscanada.globalstorybooks.net/stories/zh/0210/' }
    ];
    const STORY_AESOP = [
      { n: '05', zh: '獅子與老鼠、放羊的孩子（共 4 則）', en: 'The Lion and the Mouse; The Shepherd Boy and the Wolf (4 fables)', len: '6:22', mp3: 'https://archive.org/download/aesopforchildren_1308_librivox/theaesopforchildren_05_aesop_64kb.mp3' },
      { n: '32', zh: '龜兔賽跑（共 4 則）', en: 'The Hare and the Tortoise (4 fables)', len: '7:04', mp3: 'https://archive.org/download/aesopforchildren_1308_librivox/theaesopforchildren_32_aesop_64kb.mp3' },
      { n: '03', zh: '城市老鼠和鄉下老鼠、狐狸和葡萄（共 4 則）', en: 'The Town Mouse and the Country Mouse; The Fox and the Grapes (4 fables)', len: '5:24', mp3: 'https://archive.org/download/aesopforchildren_1308_librivox/theaesopforchildren_03_aesop_64kb.mp3' },
      { n: '08', zh: '烏鴉喝水、螞蟻和蚱蜢（共 4 則）', en: 'The Crow and the Pitcher; The Ants and the Grasshopper (4 fables)', len: '4:11', mp3: 'https://archive.org/download/aesopforchildren_1308_librivox/theaesopforchildren_08_aesop_64kb.mp3' },
      { n: '33', zh: '狐狸和烏鴉、螞蟻和鴿子（共 4 則）', en: 'The Fox and the Crow; The Ant and the Dove (4 fables)', len: '6:20', mp3: 'https://archive.org/download/aesopforchildren_1308_librivox/theaesopforchildren_33_aesop_64kb.mp3' },
      { n: '35', zh: '北風和太陽（共 4 則）', en: 'The North Wind and the Sun (4 fables)', len: '4:43', mp3: 'https://archive.org/download/aesopforchildren_1308_librivox/theaesopforchildren_35_aesop_64kb.mp3' }
    ];
    const STORY_LINKS = [
      { url: 'https://children.moc.gov.tw/animate_list?page=1&authorId=&painterId=&bookCategory=&ageId=356&animateCategory=&type=1', zh: '學齡前繪本動畫', en: 'Picture books for preschoolers', icon: 'teddy' },
      { url: 'https://children.moc.gov.tw/animate_list?page=1&authorId=&painterId=&bookCategory=473&ageId=&animateCategory=&type=1', zh: '童話', en: 'Fairy tales', icon: 'sparkle' },
      { url: 'https://children.moc.gov.tw/animate_list?page=1&authorId=&painterId=&bookCategory=474&ageId=&animateCategory=&type=1', zh: '民間故事', en: 'Folk tales', icon: 'lantern' },
      { url: 'https://children.moc.gov.tw/animate_list?type=3', zh: '聽書（只有聲音）', en: 'Audio books (listen only)', icon: 'headphones' }
    ];
    function storyCreditHtml(kind, s) {
      const a = function(href, text) { return '<a href="' + escUrl(href) + '" target="_blank" rel="noopener noreferrer" class="underline">' + esc(text) + '</a>'; };
      if (kind === 'zh') {
        return '<p class="m-0 text-xs text-slate-600 leading-relaxed">' + esc(t('story.by')) + esc(s.author) + '・' + esc(t('story.illus')) + esc(s.illustrator) + '・' + esc(t('story.trans')) + esc(s.translator) + '・' + esc(t('story.read')) + esc(s.narrator) + '<br>' +
          esc(t('story.source')) + a(s.page, 'Storybooks Canada') + '（African Storybook）・' + esc(t('story.license')) + a('https://creativecommons.org/licenses/by/3.0/', 'CC BY 3.0') + '・' + esc(t('story.changed')) + '</p>';
      }
      return '<p class="m-0 text-xs text-slate-600 leading-relaxed">' + esc(t('story.aesopRead')) + '・' + esc(t('story.source')) + a('https://librivox.org/', 'LibriVox') + '・' + esc(t('story.license')) + a('https://creativecommons.org/publicdomain/mark/1.0/', t('story.pd')) + '</p>';
    }
    function renderStoryHouse() {
      const body = document.getElementById('storyBody');
      if (!body) return;
      const en = state.lang === 'en';
      const playBtn = function(kind, i, label) { return '<button type="button" onclick="playStory(\\'' + kind + '\\', ' + i + ')" aria-label="' + esc(t('story.play') + '：' + label) + '" class="shrink-0 px-3 py-1.5 rounded-full bg-violet-700 hover:bg-violet-800 text-white text-xs font-black tap-bounce tap-min">' + esc(t('story.play')) + '</button>'; };
      let h = '<section><h3 class="m-0 mb-2 text-sm font-black text-slate-800">' + esc(t('story.zhTitle')) + '</h3><div class="grid grid-cols-2 sm:grid-cols-3 gap-3">';
      STORY_ZH.forEach(function(s, i) {
        const name = en ? s.en : s.zh;
        h += '<div class="rounded-2xl bg-white border-2 border-violet-100 overflow-hidden flex flex-col">' +
          '<img src="' + escUrl(s.cover) + '" alt="' + esc(name) + '" loading="lazy" class="w-full aspect-[4/3] object-cover bg-violet-50">' +
          '<div class="p-2 flex items-center justify-between gap-2"><span class="text-sm font-black text-slate-800 break-words min-w-0">' + esc(name) + '</span>' + playBtn('zh', i, name) + '</div></div>';
      });
      h += '</div></section>';
      h += '<section><h3 class="m-0 mb-1 text-sm font-black text-slate-800">' + esc(t('story.enTitle')) + '</h3><p class="m-0 mb-2 text-xs text-slate-600">' + esc(t('story.enNote')) + '</p><ul class="list-none m-0 p-0 space-y-2">';
      STORY_AESOP.forEach(function(s, i) {
        const name = en ? s.en : s.zh;
        h += '<li class="flex items-center gap-2 rounded-2xl bg-white border-2 border-violet-100 p-2"><span class="shrink-0" aria-hidden="true">' + stickerSvg('headphones', 'w-7 h-7') + '</span><span class="flex-1 min-w-0 text-sm font-bold text-slate-800 break-words">' + esc(name) + '<span class="text-xs font-normal text-slate-600">（' + esc(s.len) + '）</span></span>' + playBtn('en', i, name) + '</li>';
      });
      h += '</ul></section>';
      h += '<section><h3 class="m-0 mb-1 text-sm font-black text-slate-800">' + esc(t('story.moreTitle')) + '</h3><p class="m-0 mb-2 text-xs text-slate-600">' + esc(t('story.mocNote')) + '</p>' +
        '<a href="https://children.moc.gov.tw/" target="_blank" rel="noopener noreferrer" class="inline-block mb-2"><img src="https://children.moc.gov.tw/images/er_pic.png" alt="兒童文化館" width="180" height="56" loading="lazy" class="h-12 w-auto"></a>' +
        '<div class="grid grid-cols-2 gap-2">';
      STORY_LINKS.forEach(function(l) {
        h += '<a href="' + escUrl(l.url) + '" target="_blank" rel="noopener noreferrer" class="flex items-center gap-2 rounded-2xl bg-white border-2 border-violet-100 hover:bg-violet-50 p-2 tap-bounce"><span class="shrink-0" aria-hidden="true">' + stickerSvg(l.icon, 'w-7 h-7') + '</span><span class="text-sm font-black text-slate-800">' + esc(en ? l.en : l.zh) + ' ↗</span></a>';
      });
      h += '</div></section>';
      body.innerHTML = h;
    }
    function playStory(kind, i) {
      const item = (kind === 'zh' ? STORY_ZH : STORY_AESOP)[i];
      const audio = document.getElementById('storyAudio');
      if (!item || !audio) return;
      try { speechStop(); } catch (e) {}
      const name = state.lang === 'en' ? item.en : item.zh;
      audio.src = item.mp3;
      document.getElementById('storyNowTitle').textContent = name;
      const cv = document.getElementById('storyNowCover');
      if (kind === 'zh') { cv.src = item.cover; cv.alt = name; cv.classList.remove('hidden'); } else { cv.removeAttribute('src'); cv.classList.add('hidden'); }
      document.getElementById('storyNowCredit').innerHTML = storyCreditHtml(kind, item);
      const box = document.getElementById('storyNow');
      box.classList.remove('hidden');
      try { const pr = audio.play(); if (pr && pr.catch) pr.catch(function() {}); } catch (e) {}
      try { box.scrollIntoView({ behavior: smoothBehavior(), block: 'nearest' }); } catch (e) {}
    }
    function openStoryHouse() {
      const m = document.getElementById('storyModal');
      if (!m) return;
      renderStoryHouse();
      m.classList.remove('hidden');
    }
    function closeStoryHouse() {
      const a = document.getElementById('storyAudio');
      if (a) { try { a.pause(); } catch (e) {} }
      const m = document.getElementById('storyModal');
      if (m) m.classList.add('hidden');
    }
    // ==================== 後台「待辦提醒」====================
    let adminRemindersOpen = null;   // null＝還沒決定（依畫面寬度給預設）
    function renderAdminReminders() {
      const box = document.getElementById('adminReminders');
      if (!box) return;
      const st = (typeof mapAdmin !== 'undefined' && mapAdmin.status) ? mapAdmin.status : null;
      const pendingText = st ? ((st.text && st.text.pendingNew) || 0) : null, pendingName = st ? ((st.name && st.name.pendingNew) || 0) : null;
      const items = adminReminderItems({ today: getTodayDateStr(), events: state.events, menus: state.menus, spotlights: state.spotlights, pendingText: pendingText, pendingName: pendingName, dataBytes: state.appDataBytes });
      box.innerHTML = '';
      // 手機預設收合（表單才不會被推到第二個畫面以下），電腦預設展開；按過之後記住選擇，直到重新整理
      if (adminRemindersOpen === null) { try { adminRemindersOpen = window.matchMedia('(min-width: 768px)').matches; } catch (e) { adminRemindersOpen = true; } }
      const h = document.createElement(items.length ? 'button' : 'div'); h.className = 'w-full flex items-center justify-between gap-2 text-left text-sm font-black text-slate-800';
      const ht = document.createElement('span'); ht.textContent = items.length ? ('🔔 待辦提醒（' + items.length + '）') : '✅ 目前沒有待辦提醒';
      h.appendChild(ht);
      const listEl = document.createElement('div'); listEl.id = 'adminReminderList'; listEl.className = 'space-y-2';
      if (items.length) {
        h.type = 'button'; h.className += ' tap-min cursor-pointer'; h.setAttribute('aria-controls', 'adminReminderList');
        const st1 = document.createElement('span'); st1.className = 'text-xs font-bold text-amber-800 shrink-0'; h.appendChild(st1);
        const sync = function() { h.setAttribute('aria-expanded', adminRemindersOpen ? 'true' : 'false'); st1.textContent = adminRemindersOpen ? '收合' : '展開'; listEl.classList.toggle('hidden', !adminRemindersOpen); };
        h.onclick = function() { adminRemindersOpen = !adminRemindersOpen; sync(); };
        sync();
      }
      box.appendChild(h); box.appendChild(listEl);
      box.classList.toggle('border-amber-200', items.length > 0); box.classList.toggle('border-emerald-200', items.length === 0);
      items.forEach(function(it) {
        const row = document.createElement('div');
        row.className = 'admin-reminder flex items-center justify-between gap-2 flex-wrap rounded-2xl bg-amber-50/70 border border-amber-100 px-3 py-2';
        row.setAttribute('data-kind', it.kind);
        const tx1 = document.createElement('span'); tx1.className = 'text-xs font-bold text-amber-900'; tx1.textContent = it.icon + ' ' + it.text;
        row.appendChild(tx1);
        if (it.action) {   // 有些提醒（例如資料量）只是告知，沒有可前往的頁籤
          const b = document.createElement('button'); b.type = 'button'; b.className = 'px-3 py-1 rounded-xl bg-white border border-amber-200 hover:bg-amber-100 text-xs font-bold text-amber-800 tap-bounce shrink-0';
          b.textContent = it.actionLabel + ' ›';
          b.onclick = function() {
            if (it.mapKind) { try { mapAdminSetKind(it.mapKind); } catch (e) {} }   // 先切到對應的「內容」或「名稱」，再打開英文對照頁
            switchAdminSubtab(it.action);
          };
          row.appendChild(b);
        }
        listEl.appendChild(row);
      });
    }

    // ==================== 幼小銜接（前台）====================
    // 資料：state.transitionPlan（後端依學年度、類別、順序排好）、state.transitionArticles。
    // 勾選只存在這台裝置的 localStorage（不會上傳，所以沒有孩子個資外流的問題）；以項目編號為鍵。
    const TR_CHECK_KEY = 'nobel_a_transition_checks';
    const TR_KIND_META = {
      '在園': { label: 'transition.kindSchool', title: 'transition.kindSchoolTitle', icon: '🏫', sticker: 'school', chip: 'bg-emerald-100 text-emerald-800', checkable: false },
      '在家': { label: 'transition.kindHome', title: 'transition.kindHomeTitle', icon: '🏡', sticker: 'home', chip: 'bg-amber-100 text-amber-800', checkable: true },
      '一起': { label: 'transition.kindBoth', title: 'transition.kindBothTitle', icon: '🤝', sticker: 'together', chip: 'bg-sky-100 text-sky-800', checkable: true }
    };
    // 常見能力類別的圖示與顏色；其他類別用預設
    const TR_CATEGORY_STYLE = {
      '生活自理能力': { icon: '🧹', sticker: 'broom', tone: 'emerald' }, '規律生活': { icon: '⏰', sticker: 'clock', tone: 'sky' }, '語文能力': { icon: '💬', sticker: 'speech', tone: 'violet' },
      '大小肌肉能力': { icon: '🤸', sticker: 'jump', tone: 'orange' }, '視覺動作整合能力': { icon: '🧩', sticker: 'puzzle', tone: 'teal' }, '專注力能力': { icon: '🔍', sticker: 'magnifier', tone: 'indigo' },
      '人際互動情緒管理': { icon: '💞', sticker: 'hearts', tone: 'rose' }, '社會能力': { icon: '🌏', sticker: 'globe', tone: 'lime' }
    };
    const TR_TONES = {
      emerald: 'border-emerald-200 bg-emerald-50/60', sky: 'border-sky-200 bg-sky-50/60', violet: 'border-violet-200 bg-violet-50/60', orange: 'border-orange-200 bg-orange-50/60',
      teal: 'border-teal-200 bg-teal-50/60', indigo: 'border-indigo-200 bg-indigo-50/60', rose: 'border-rose-200 bg-rose-50/60', lime: 'border-lime-200 bg-lime-50/60', slate: 'border-slate-200 bg-slate-50/60'
    };
    let currentTransitionYear = '';
    let currentTransitionView = 'plan';
    let currentTransitionFilter = 'all';   // all／home（在家＋一起）／school（在園＋一起）

    function trLoadChecks() {
      try { const o = JSON.parse(localStorage.getItem(TR_CHECK_KEY) || '{}'); return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; } catch (e) { return {}; }
    }
    function trSaveChecks(o) { try { localStorage.setItem(TR_CHECK_KEY, JSON.stringify(o)); } catch (e) {} }

    function trYearsNewestFirst(items) {
      const seen = Object.create(null), list = [];
      (items || []).forEach(function(it) { if (it && it.year && !seen[it.year]) { seen[it.year] = true; list.push(it.year); } });
      return list.map(function(y, i) { return { y: y, k: semesterSortKey(y), i: i }; }).sort(function(a, b) { return (b.k - a.k) || (b.i - a.i); }).map(function(x) { return x.y; });
    }
    function trCategoryStyle(cat) { return TR_CATEGORY_STYLE[cat] || { icon: '🌟', sticker: 'star', tone: 'slate' }; }
    function trVisible(kind, filter) { return filter === 'all' || kind === '一起' || (filter === 'home' && kind === '在家') || (filter === 'school' && kind === '在園'); }
    function trYearItems() { return (state.transitionPlan || []).filter(function(it) { return it && it.year === currentTransitionYear; }); }

    function switchTransitionView(view) {
      currentTransitionView = view === 'article' ? 'article' : 'plan';
      renderTransition();
    }
    function filterTransitionYear() {
      const sel = document.getElementById('trYearFilter');
      currentTransitionYear = sel ? sel.value : '';
      renderTransition();
    }
    function setTransitionFilter(f) {
      currentTransitionFilter = (f === 'home' || f === 'school') ? f : 'all';
      renderTransitionPlan();
    }

    function renderTransition() {
      const years = trYearsNewestFirst(state.transitionPlan || []);
      if (years.indexOf(currentTransitionYear) === -1) currentTransitionYear = years[0] || '';
      const sel = document.getElementById('trYearFilter');
      if (sel) {
        sel.innerHTML = '';
        years.forEach(function(y) { const o = document.createElement('option'); o.value = y; o.textContent = tn(y); sel.appendChild(o); });
        sel.value = currentTransitionYear;
        sel.classList.toggle('hidden', years.length < 2 || currentTransitionView !== 'plan');
      }
      const badge = document.getElementById('trYearBadge');
      if (badge) { badge.textContent = currentTransitionYear ? tn(currentTransitionYear) : ''; badge.classList.toggle('hidden', !(years.length === 1 && currentTransitionYear && currentTransitionView === 'plan')); }
      ['plan', 'article'].forEach(function(v) {
        const btn = document.getElementById('trViewBtn-' + v);
        const on = v === currentTransitionView;
        if (btn) { btn.className = 'tr-view-btn px-4 py-2 rounded-xl text-sm font-black transition-all tap-bounce ' + (on ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'); btn.setAttribute('aria-selected', on ? 'true' : 'false'); }
      });
      const pv = document.getElementById('trPlanView'), av = document.getElementById('trArticleView');
      if (pv) pv.classList.toggle('hidden', currentTransitionView !== 'plan');
      if (av) av.classList.toggle('hidden', currentTransitionView !== 'article');
      renderTransitionPlan();
      renderTransitionArticles();
    }

    function renderTransitionPlan() {
      const cardsEl = document.getElementById('trPlanCards');
      const emptyEl = document.getElementById('trPlanEmpty');
      const toolbar = document.getElementById('trPlanToolbar');
      if (!cardsEl || !emptyEl) return;
      const items = trYearItems();
      cardsEl.innerHTML = '';
      if (!items.length) {
        emptyEl.classList.remove('hidden'); cardsEl.classList.add('hidden'); if (toolbar) toolbar.classList.add('hidden');
        return;
      }
      emptyEl.classList.add('hidden'); cardsEl.classList.remove('hidden'); if (toolbar) toolbar.classList.remove('hidden');

      const chips = document.getElementById('trFilterChips');
      if (chips) {
        chips.innerHTML = '';
        [['all', 'transition.filterAll', ''], ['home', 'transition.filterHome', 'home'], ['school', 'transition.filterSchool', 'school']].forEach(function(c) {
          const b = document.createElement('button');
          b.type = 'button'; b.innerHTML = (c[2] ? stickerSvg(c[2], 'sticker-sm w-4 h-4') + ' ' : '') + esc(t(c[1])); b.setAttribute('data-filter', c[0]);
          b.setAttribute('aria-pressed', currentTransitionFilter === c[0] ? 'true' : 'false');
          b.className = 'inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold tap-bounce border ' + (currentTransitionFilter === c[0] ? 'bg-sky-50 text-sky-800 border-sky-300' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50');
          b.onclick = function() { setTransitionFilter(c[0]); };
          chips.appendChild(b);
        });
      }

      const checks = trLoadChecks();
      const groups = [], byCat = Object.create(null);
      items.forEach(function(it) {
        if (!byCat[it.category]) { byCat[it.category] = []; groups.push(it.category); }
        byCat[it.category].push(it);
      });
      groups.forEach(function(cat) {
        const visible = byCat[cat].filter(function(it) { return trVisible(it.kind, currentTransitionFilter); });
        if (!visible.length) return;
        const st = trCategoryStyle(cat);
        const card = document.createElement('div');
        card.className = 'tr-card rounded-3xl border p-4 ' + (TR_TONES[st.tone] || TR_TONES.slate);
        card.setAttribute('data-category', cat);
        const head = document.createElement('h3');
        head.className = 'flex items-center gap-2 text-base sm:text-lg font-black text-slate-800 mb-2';
        const ic = document.createElement('span'); ic.className = 'w-9 h-9 rounded-full bg-white border border-white/80 shadow-2xs flex items-center justify-center text-xl'; ic.setAttribute('aria-hidden', 'true'); ic.innerHTML = stickerSvg(st.sticker, 'sticker-sm w-5 h-5');
        const nm = document.createElement('span'); nm.textContent = tx(cat);
        head.appendChild(ic); head.appendChild(nm); card.appendChild(head);
        const ul = document.createElement('ul'); ul.className = 'space-y-1.5';
        visible.forEach(function(it) {
          const meta = TR_KIND_META[it.kind] || TR_KIND_META['一起'];
          const li = document.createElement('li');
          li.className = 'tr-item bg-white rounded-2xl border border-slate-200/80 px-3 py-2 flex items-start gap-2.5';
          li.setAttribute('data-kind', it.kind);
          const textSpan = document.createElement('span'); textSpan.className = 'flex-1 text-sm text-slate-700 leading-snug pt-0.5'; textSpan.textContent = tx(it.text);
          if (meta.checkable) {
            const cb = document.createElement('input');
            cb.type = 'checkbox'; cb.className = 'tr-check mt-0.5 w-5 h-5 accent-emerald-500 shrink-0 cursor-pointer';
            cb.checked = !!checks[it.id];
            cb.setAttribute('aria-label', t('transition.checkAria', { text: tx(it.text) }));
            cb.addEventListener('change', function() {
              const o = trLoadChecks();
              if (cb.checked) o[it.id] = 1; else delete o[it.id];
              trSaveChecks(o);
              textSpan.classList.toggle('line-through', cb.checked); textSpan.classList.toggle('text-slate-400', cb.checked);
              updateTransitionProgress();
            });
            if (cb.checked) { textSpan.classList.add('line-through', 'text-slate-400'); }
            const lab = document.createElement('label'); lab.className = 'flex items-start gap-2.5 flex-1 cursor-pointer';
            lab.appendChild(cb); lab.appendChild(textSpan); li.appendChild(lab);
          } else {
            const dot = document.createElement('span'); dot.className = 'w-5 h-5 mt-0.5 shrink-0 flex items-center justify-center text-sm'; dot.setAttribute('aria-hidden', 'true'); dot.innerHTML = stickerSvg(meta.sticker, 'sticker-sm w-4 h-4');
            li.appendChild(dot); li.appendChild(textSpan);
          }
          const tag = document.createElement('span');
          tag.className = 'tr-tag text-[0.6875rem] font-black px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 mt-0.5 ' + meta.chip;
          tag.innerHTML = stickerSvg(meta.sticker, 'sticker-sm w-4 h-4') + ' ' + esc(t(meta.label)); tag.title = t(meta.title);
          li.appendChild(tag);
          ul.appendChild(li);
        });
        card.appendChild(ul);
        cardsEl.appendChild(card);
      });
      updateTransitionProgress();
    }

    function updateTransitionProgress() {
      const checks = trLoadChecks();
      const items = trYearItems().filter(function(it) { return (TR_KIND_META[it.kind] || {}).checkable; });
      const done = items.filter(function(it) { return !!checks[it.id]; }).length;
      const txt = document.getElementById('trProgressText'), fill = document.getElementById('trProgressFill');
      if (txt) txt.textContent = done + ' / ' + items.length;
      if (fill) fill.style.width = (items.length ? Math.round(done / items.length * 100) : 0) + '%';
    }

    function clearTransitionChecks() {
      if (!confirm(t('transition.clearConfirm'))) return;
      const o = trLoadChecks();
      trYearItems().forEach(function(it) { delete o[it.id]; });
      trSaveChecks(o);
      renderTransitionPlan();
      showToast(t('transition.cleared'), '🧽');
    }

    function buildTransitionPrintHtml(withChecks) {
      const checks = withChecks ? trLoadChecks() : {};
      const items = trYearItems();
      const groups = [], byCat = Object.create(null);
      items.forEach(function(it) { if (!byCat[it.category]) { byCat[it.category] = []; groups.push(it.category); } byCat[it.category].push(it); });
      let html = '<h1>' + esc(t('transition.printTitle')) + (currentTransitionYear ? '（' + esc(tn(currentTransitionYear)) + '）' : '') + '</h1>' +
        '<div class="print-sub">' + esc(t('transition.printSub')) + '</div>';
      groups.forEach(function(cat) {
        html += '<h2>' + esc(trCategoryStyle(cat).icon + ' ' + tx(cat)) + '</h2><table><tbody>';
        byCat[cat].forEach(function(it) {
          const meta = TR_KIND_META[it.kind] || TR_KIND_META['一起'];
          const box = meta.checkable ? (checks[it.id] ? '☑' : '☐') : '';
          html += '<tr><td class="box">' + box + '</td><td>' + esc(tx(it.text)) + '</td><td class="kind">' + esc(t(meta.label)) + '</td></tr>';
        });
        html += '</tbody></table>';
      });
      return html + '<div class="print-note">' + esc(t('transition.printNote')) + '</div>';
    }

    function printTransitionPlan(withChecks) {
      if (!trYearItems().length) { showToast(t('transition.printEmpty'), 'ℹ️'); return; }
      trPrintArea(buildTransitionPrintHtml(!!withChecks), 'portrait', t(withChecks ? 'transition.fileCheck' : 'transition.fileBlank'));
    }

    // ---- 列印面板（2026-10-18，使用者選方案 A：工具列只留一個「列印…」，點開才看到四種列印）----
    // Safari（含 iPhone／iPad）不支援網頁指定紙張方向（@page size），橫式要使用者在列印視窗自己選「橫向」，所以只在 Safari 顯示提醒
    function trBrowserIgnoresPageSize() {
      const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
      return /iPad|iPhone|iPod/.test(ua) || (/Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Android/.test(ua));
    }
    let trPrintOpener = null;
    function trPrintEsc(e) { if (e.key === 'Escape') closeTrPrintPanel(); }
    function openTrPrintPanel() {
      const m = document.getElementById('trPrintModal');
      if (!m) return;
      trPrintOpener = document.activeElement;
      const tip = document.getElementById('trPrintTipSafari');
      if (tip) tip.classList.toggle('hidden', !trBrowserIgnoresPageSize());
      m.classList.remove('hidden');
      document.addEventListener('keydown', trPrintEsc);
      const first = m.querySelector('.tr-print-card');
      if (first) { try { first.focus(); } catch (e) {} }
    }
    function closeTrPrintPanel() {
      const m = document.getElementById('trPrintModal');
      if (m) m.classList.add('hidden');
      document.removeEventListener('keydown', trPrintEsc);
      if (trPrintOpener && trPrintOpener.focus) { try { trPrintOpener.focus(); } catch (e) {} }
      trPrintOpener = null;
    }
    function trPrintFrom(kind) {
      closeTrPrintPanel();
      if (kind === 'check') printTransitionPlan(true);
      else if (kind === 'blank') printTransitionPlan(false);
      else if (kind === 'habit4') printHabitSheet(4);
      else if (kind === 'habit1') printHabitSheet(1);
    }

    // 每天要做的好習慣（固定一份，使用者拍板 2026-10-18）：只列「在家」或「一起」、可以每天打卡的項目。
    // 寫死在程式裡，不跟 TransitionPlan 工作表連動（工作表的文字老師會改，打卡表不該跟著跑掉）；要換項目請改這裡。
    const TR_HABITS = [
      { zh: '21:00–21:30 前上床睡覺', en: 'In bed by 21:00–21:30' },
      { zh: '每日 10–15 分鐘親子共讀', en: '10–15 minutes of reading together' },
      { zh: '自己整理書包、寢具與個人物品', en: 'Tidy my own bag, bedding and things' },
      { zh: '用餐後清潔桌面、地面與清洗個人餐碗', en: 'Clean up after meals and wash my own bowl' },
      { zh: '假日運動至少 30 分鐘（只有週六、週日）', en: 'Exercise 30+ minutes (Sat and Sun only)', weekendOnly: true }
    ];
    // 純函式（只用傳進來的文字與習慣清單）：A4 橫式、4 週 × 7 天的空白格，週一起算，附小獎勵欄
    function buildHabitSheetHtml(L, habits, weeks) {
      const W = weeks === 1 ? 1 : 4;   // 只有「單週」或「四週」兩種
      const days = String(L.days).split(',');
      let h = '<h1>' + esc(L.title) + '</h1><div class="print-sub">' + esc(L.sub) + '</div>' +
        '<div class="habit-info"><span>' + esc(L.name) + '：____________________</span><span>' + esc(L.start) + '：' + esc(L.date) + '</span></div>' +
        '<table class="habit' + (W === 1 ? ' w1' : '') + '"><thead>';
      if (W === 4) {   // 四週版多一列「第 N 週」；單週版不需要
        h += '<tr><th class="hname" rowspan="2">' + esc(L.column) + '</th>';
        for (let w = 1; w <= W; w++) h += '<th colspan="7" class="wk-start">' + esc(String(L.week).replace('{n}', w)) + '</th>';
        h += '</tr><tr>';
      } else {
        h += '<tr><th class="hname">' + esc(L.column) + '</th>';
      }
      for (let w = 0; w < W; w++) for (let d = 0; d < 7; d++) h += '<th' + (d === 0 ? ' class="wk-start"' : '') + '>' + esc(days[d] || '') + '</th>';
      h += '</tr></thead><tbody>';
      habits.forEach(function(it) {
        h += '<tr><td class="hname">' + esc(it.text) + '</td>';
        for (let w = 0; w < W; w++) for (let d = 0; d < 7; d++) {
          const off = it.weekendOnly && d < 5;
          h += '<td class="day' + (off ? ' off' : '') + (d === 0 ? ' wk-start' : '') + '"></td>';
        }
        h += '</tr>';
      });
      h += '</tbody></table><div class="habit-reward"><b>' + esc(L.rewardTitle) + '</b>　' + esc(L.rewardLine) + ' <span class="line"></span></div>' +
        '<div class="print-note">' + esc(L.note) + '</div>';
      return h;
    }
    function printHabitSheet(weeks) {
      const W = weeks === 1 ? 1 : 4;
      const en = state.lang === 'en';
      const L = { title: t(W === 1 ? 'transition.habitTitle1' : 'transition.habitTitle'), sub: t(W === 1 ? 'transition.habitSub1' : 'transition.habitSub'), name: t('transition.habitName'), start: t('transition.habitStart'), date: t('transition.habitDate'),
        column: t('transition.habitColumn'), week: t('transition.habitWeek'), days: t('transition.habitDays'), rewardTitle: t('transition.habitRewardTitle'), rewardLine: t('transition.habitRewardLine'), note: t('transition.printNote') };
      trPrintArea(buildHabitSheetHtml(L, TR_HABITS.map(function(x) { return { text: en ? x.en : x.zh, weekendOnly: !!x.weekendOnly }; }), W), 'landscape', t(W === 1 ? 'transition.fileHabit1' : 'transition.fileHabit4'));
    }

    // 列印期間暫時把網頁標題改成「項目名稱 - 班級」：瀏覽器「存成 PDF」預設拿網頁標題當檔名，
    // 不改的話每一份都叫「桃子腳幼兒園 - 諾貝爾 A 班.pdf」，會互相覆蓋。印完（afterprint）還原；有些瀏覽器不送 afterprint，30 秒後也會還原。
    let printTitleBase = null, printTitleTimer = null;
    function setPrintTitle(item) {
      if (printTitleBase === null) printTitleBase = document.title;   // 連按兩次時，第二次不能把「已改過的標題」當成原本的標題
      document.title = item + ' - ' + t('header.class');
      clearTimeout(printTitleTimer);
      printTitleTimer = setTimeout(restorePrintTitle, 30000);
    }
    function restorePrintTitle() {
      clearTimeout(printTitleTimer);
      if (printTitleBase !== null) { document.title = printTitleBase; printTitleBase = null; }
    }
    window.addEventListener('afterprint', restorePrintTitle);

    // 共用的列印流程：把內容放進列印區、暫時加上紙張方向與 body class，印完移除（菜單是 A4 橫式，銜接清單直式，打卡表橫式）
    function trPrintArea(html, orientation, fileTitle) {
      const area = document.getElementById('printTransitionArea');
      if (!area) return;
      area.innerHTML = html;
      if (fileTitle) setPrintTitle(fileTitle);
      let pageStyle = document.getElementById('trPrintPageStyle');
      if (!pageStyle) { pageStyle = document.createElement('style'); pageStyle.id = 'trPrintPageStyle'; document.head.appendChild(pageStyle); }
      pageStyle.textContent = '@media print { @page { size: A4 ' + orientation + '; margin: 12mm; } }';
      document.body.classList.add('printing-transition');
      const done = function() {
        document.body.classList.remove('printing-transition');
        if (pageStyle && pageStyle.parentNode) pageStyle.parentNode.removeChild(pageStyle);
        window.removeEventListener('afterprint', done);
      };
      window.addEventListener('afterprint', done);
      window.print();
      setTimeout(done, 1500);   // 有些瀏覽器（含 iPhone）不一定送出 afterprint
    }

    function trLines(s) { return String(s === undefined || s === null ? '' : s).split('\\n').map(function(x) { return x.trim(); }).filter(Boolean); }

    function renderTransitionArticles() {
      const listEl = document.getElementById('trArticleList');
      const emptyEl = document.getElementById('trArticleEmpty');
      if (!listEl || !emptyEl) return;
      const arts = state.transitionArticles || [];
      listEl.innerHTML = '';
      emptyEl.classList.toggle('hidden', arts.length > 0);
      arts.forEach(function(a) {
        if (!a || !a.title) return;
        const card = document.createElement('article');
        card.className = 'tr-article bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden';
        let html = '<div class="px-5 pt-5 pb-3 bg-gradient-to-r from-sky-50 via-violet-50 to-rose-50">' +
          '<h3 class="text-lg sm:text-xl font-black text-slate-800 leading-snug">' + esc(tx(a.title)) + '</h3>' +
          (a.source ? '<p class="text-xs text-slate-500 mt-1.5">' + esc(t('transition.source')) + '：' + esc(tx(a.source)) + '</p>' : '') +
          '</div><div class="p-5 space-y-4">';
        const summary = trLines(tx(a.summary));
        if (summary.length) html += '<div class="space-y-2">' + summary.map(function(p) { return '<p class="text-sm text-slate-700 leading-relaxed">' + esc(p) + '</p>'; }).join('') + '</div>';
        const points = trLines(tx(a.points));
        if (points.length) {
          html += '<div><h4 class="text-sm font-black text-slate-800 mb-2">' + esc(t('transition.pointsTitle')) + '</h4><div class="grid grid-cols-1 sm:grid-cols-2 gap-2">';
          points.forEach(function(p) {
            const m = p.match(/^(\\p{Extended_Pictographic}\\uFE0F?)\\s*(.*)$/u);
            html += '<div class="tr-point flex items-start gap-2.5 rounded-2xl bg-amber-50/70 border border-amber-200/70 p-3">' +
              '<span class="w-9 h-9 rounded-full bg-white flex items-center justify-center text-lg shrink-0" aria-hidden="true">' + esc(m ? m[1] : '✨') + '</span>' +
              '<span class="text-sm text-slate-700 font-bold leading-snug pt-1.5">' + esc(m ? m[2] : p) + '</span></div>';
          });
          html += '</div></div>';
        }
        const bubbles = trLines(tx(a.bubbles));
        if (bubbles.length) {
          html += '<div><h4 class="text-sm font-black text-slate-800 mb-2">' + esc(t('transition.bubblesTitle')) + '</h4><div class="space-y-2">';
          bubbles.forEach(function(b, i) {
            html += '<div class="tr-bubble flex items-end gap-2 ' + (i % 2 ? 'flex-row-reverse' : '') + '">' +
              '<span class="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center text-base shrink-0" aria-hidden="true">' + (i % 2 ? '👧' : '👦') + '</span>' +
              '<span class="max-w-[85%] rounded-2xl ' + (i % 2 ? 'rounded-br-md bg-rose-50 border-rose-200' : 'rounded-bl-md bg-sky-50 border-sky-200') + ' border px-3.5 py-2 text-sm text-slate-700">' + esc(b) + '</span></div>';
          });
          html += '</div></div>';
        }
        if (a.quote) html += '<blockquote class="tr-quote rounded-2xl bg-gradient-to-r from-emerald-50 to-sky-50 border border-emerald-200 px-4 py-3 text-sm sm:text-base font-black text-emerald-800 flex items-start gap-2"><span aria-hidden="true" class="shrink-0 mt-0.5">' + stickerSvg('bulb', 'sticker-sm w-5 h-5') + '</span><span>' + esc(tx(a.quote)) + '</span></blockquote>';
        const url = safeUrl(a.url);
        if (url && /^https?:/i.test(url)) html += '<div class="text-right"><a href="' + escUrl(url) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-sm font-bold text-sky-700 hover:underline">' + esc(t('transition.readOriginal')) + ' ↗</a></div>';
        html += '</div>';
        card.innerHTML = html;
        listEl.appendChild(card);
      });
    }

    // ==================== 學期任務（前台）====================
    // 資料：state.semesterTasks（後端已依類別、順序排好）、state.taskOverviews（學期 → 總覽圖檔 ID）。
    // 學期新舊：名稱裡的第一組數字（學年）＋上學期＝1、下學期＝2；看不出來的排最舊，同分依清單順序（後面較新）。
    const TASK_GROUPS = [
      { key: '班級小任務', i18n: 'tasks.groupClass', sub: 'tasks.groupClassSub', icon: '🏫', sticker: 'school', box: 'bg-emerald-50/70 border-emerald-200', head: 'text-emerald-800', chip: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-100' },
      { key: '家長配合事項', i18n: 'tasks.groupParent', sub: 'tasks.groupParentSub', icon: '🏡', sticker: 'home', box: 'bg-amber-50/70 border-amber-200', head: 'text-amber-800', chip: 'bg-amber-100 text-amber-700', dot: 'bg-amber-100' }
    ];
    let currentTaskSemester = '';

    // 有任務的學期，新到舊
    function taskSemestersNewestFirst(tasks) {
      const seen = Object.create(null), list = [];
      (tasks || []).forEach(function(tk) { if (tk && tk.semester && !seen[tk.semester]) { seen[tk.semester] = true; list.push(tk.semester); } });
      const rank = list.map(function(sem, i) { return { sem: sem, k: semesterSortKey(sem), i: i }; });
      rank.sort(function(a, b) { return (b.k - a.k) || (b.i - a.i); });
      return rank.map(function(x) { return x.sem; });
    }

    function taskOverviewId(semester) {
      const id = (state.taskOverviews || {})[semester];
      return (typeof id === 'string' && /^[A-Za-z0-9_-]{10,100}$/.test(id)) ? id : '';
    }

    function taskOverviewTitle(semester) {
      return t('tasks.overviewTitle', { semester: tn(semester) || semester });
    }

    function openTaskOverview(btn) {
      const sem = btn && btn.getAttribute ? btn.getAttribute('data-semester') : '';
      const fid = taskOverviewId(sem);
      if (!fid) return;
      currentAlbumPhotosList = expandAlbumPhotos([{ id: fid, name: taskOverviewTitle(sem), size: 0 }]);
      openPhotoViewerByIndex(0);
    }

    function filterSemesterTasks() {
      const sel = document.getElementById('taskSemesterFilter');
      currentTaskSemester = sel ? sel.value : '';
      renderSemesterTasks();
    }

    function renderSemesterTasks() {
      const groupsEl = document.getElementById('tasksGroups');
      const emptyEl = document.getElementById('tasksEmptyState');
      const overviewEl = document.getElementById('tasksOverview');
      const sel = document.getElementById('taskSemesterFilter');
      const badge = document.getElementById('taskSemesterBadge');
      if (!groupsEl || !emptyEl || !overviewEl) return;
      const all = state.semesterTasks || [];
      const sems = taskSemestersNewestFirst(all);
      if (sems.indexOf(currentTaskSemester) === -1) currentTaskSemester = sems[0] || '';

      if (sel) {
        sel.innerHTML = '';
        sems.forEach(function(sem) { const o = document.createElement('option'); o.value = sem; o.textContent = tn(sem); sel.appendChild(o); });
        sel.value = currentTaskSemester;
        sel.classList.toggle('hidden', sems.length < 2);
      }
      if (badge) {
        badge.textContent = currentTaskSemester ? tn(currentTaskSemester) : '';
        badge.classList.toggle('hidden', !(sems.length === 1 && currentTaskSemester));
      }

      groupsEl.innerHTML = '';
      overviewEl.innerHTML = '';
      if (!currentTaskSemester) {
        groupsEl.classList.add('hidden');
        emptyEl.classList.remove('hidden');
        return;
      }
      groupsEl.classList.remove('hidden');
      emptyEl.classList.add('hidden');

      const fid = taskOverviewId(currentTaskSemester);
      if (fid) {
        const title = taskOverviewTitle(currentTaskSemester);
        overviewEl.innerHTML = '<div class="task-overview bg-white border border-rose-200/80 rounded-2xl shadow-sm overflow-hidden" data-semester="' + esc(currentTaskSemester) + '">' +
          '<button type="button" onclick="openTaskOverview(this)" data-semester="' + esc(currentTaskSemester) + '" class="block w-full p-3 bg-white cursor-zoom-in tap-bounce text-left" aria-label="' + esc(title) + '">' +
            '<img src="' + escUrl('https://drive.google.com/thumbnail?id=' + fid + '&sz=w1200') + '" alt="' + esc(title) + '" loading="lazy" class="w-full h-auto rounded-xl border border-slate-100 select-none">' +
          '</button></div>';
      }

      // 打卡進度（遊戲化第三階段）：這學期完成幾個任務；完成紀錄只存在這台裝置
      const done = taskDoneRead(localStorage);
      const semTasks = all.filter(function(tk) { return tk.semester === currentTaskSemester && TASK_GROUPS.some(function(g) { return g.key === tk.group; }); });
      const totalN = semTasks.length, doneN = semTasks.filter(function(tk) { return !!done[taskKey(tk)]; }).length;
      if (totalN) {
        const pg = document.createElement('div');
        pg.className = 'task-progress rounded-2xl border-2 border-emerald-200 bg-white p-3 sm:p-4 space-y-2';
        pg.innerHTML = '<div class="flex items-center gap-2 text-sm sm:text-base font-black text-emerald-800"><span aria-hidden="true">' + stickerSvg('flag', 'sticker-sm w-6 h-6') + '</span><span id="taskProgressText">' + esc(t('tasks.progress', { n: doneN, m: totalN })) + '</span></div>' +
          '<div role="progressbar" aria-labelledby="taskProgressText" aria-valuemin="0" aria-valuenow="' + doneN + '" aria-valuemax="' + totalN + '" class="h-3 rounded-full bg-emerald-100 overflow-hidden"><div class="h-full rounded-full bg-emerald-500" style="width:' + Math.round(doneN / totalN * 100) + '%"></div></div>' +
          (doneN === totalN ? '<button type="button" onclick="openStampBook()" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-peach-600 hover:bg-peach-700 text-white text-sm font-black tap-bounce"><span aria-hidden="true">' + stickerSvg('star', 'w-5 h-5') + '</span>' + esc(t('cert.getCert')) + '</button>' : '');
        groupsEl.appendChild(pg);
      }

      TASK_GROUPS.forEach(function(g) {
        const items = all.filter(function(tk) { return tk.semester === currentTaskSemester && tk.group === g.key; });
        if (!items.length) return;
        const sec = document.createElement('div');
        sec.className = 'task-group rounded-3xl border p-4 sm:p-5 ' + g.box;
        sec.setAttribute('data-group', g.key);
        let html = '<h3 class="text-lg sm:text-xl font-black flex items-center gap-2 ' + g.head + '"><span aria-hidden="true">' + stickerSvg(g.sticker, 'sticker-sm w-6 h-6') + '</span><span>' + esc(t(g.i18n)) + '</span></h3>' +
          '<p class="text-xs sm:text-sm text-slate-500 font-medium mt-0.5 mb-3">' + esc(t(g.sub, { n: items.length })) + '</p>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">';
        items.forEach(function(tk) {
          const desc = tx(tk.description);
          const key = taskKey(tk), isDone = !!done[key];
          html += '<div class="task-card bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-3.5 flex items-start gap-3' + (isDone ? ' task-card-done' : '') + '">' +
            '<div class="w-11 h-11 rounded-full flex items-center justify-center text-2xl shrink-0 ' + g.dot + '" aria-hidden="true">' + esc(tk.icon || '⭐') + '</div>' +
            '<div class="min-w-0 flex-1">' +
              '<h4 class="font-black text-slate-800 text-sm sm:text-base leading-snug">' + esc(tx(tk.title)) + '</h4>' +
              (desc ? '<p class="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">' + esc(desc) + '</p>' : '') +
              '<button type="button" class="task-done-btn mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black tap-bounce tap-min ' + (isDone ? 'bg-emerald-600 text-white' : 'bg-white text-emerald-800 border-2 border-dashed border-emerald-400 hover:bg-emerald-50') + '" aria-pressed="' + (isDone ? 'true' : 'false') + '" data-task-key="' + esc(key) + '" onclick="toggleTaskDone(this.dataset.taskKey)">' +
                (isDone ? '<span aria-hidden="true">' + stickerSvg('check', 'sticker-sm w-4 h-4') + '</span>' + esc(t('tasks.doneOn')) : esc(t('tasks.doneBtn'))) +
              '</button>' +
            '</div></div>';
        });
        html += '</div>';
        sec.innerHTML = html;
        groupsEl.appendChild(sec);
      });
    }

    // ==================== 學期任務打卡（遊戲化第三階段，2026-12-25）====================
    // 「我們完成了」：這台裝置記為完成並蓋一枚任務章；再按一次取消、任務章一起拿掉。紀錄只存在 localStorage，不上傳。
    const TASK_DONE_KEY = 'nobel_a_task_done';
    function taskKey(tk) {
      return String((tk && tk.id) || ((tk && tk.semester) || '') + '|' + ((tk && tk.title) || ''));
    }
    function taskDoneRead(store) {
      try {
        const v = JSON.parse(store.getItem(TASK_DONE_KEY) || '{}');
        if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
        const out = {};
        Object.keys(v).forEach(function(k) { if (typeof v[k] === 'string') out[k] = v[k]; });
        return out;
      } catch (e) { return {}; }
    }
    function taskDoneSet(store, key, on, today) {
      const all = taskDoneRead(store);
      if (on) all[key] = today; else delete all[key];
      try { store.setItem(TASK_DONE_KEY, JSON.stringify(all)); } catch (e) {}
      return all;
    }
    function stampTaskSet(data, key, title, today, on) {
      const id = 't:' + key;
      const items = ((data && data.items) || []).filter(function(x) { return x.id !== id; });
      const had = ((data && data.items) || []).filter(function(x) { return x.id === id; })[0];
      if (on) items.push(had || { id: id, kind: 'task', date: today, icon: 'flag', title: String(title || '') });
      return { items: items };
    }
    function toggleTaskDone(key) {
      const tk = (state.semesterTasks || []).filter(function(x) { return taskKey(x) === key; })[0];
      if (!tk) return;
      const today = getTodayDateStr();
      const on = !taskDoneRead(localStorage)[key];
      taskDoneSet(localStorage, key, on, today);
      stampsWrite(localStorage, stampTaskSet(stampsRead(localStorage), key, tk.title, today, on));
      renderSemesterTasks();
      try { renderStampRow(); } catch (e) {}
      try { const b = document.querySelector('.task-done-btn[data-task-key="' + CSS.escape(key) + '"]'); if (b) b.focus(); } catch (e) {}
      const semesterAllDone = on && (function() {
        const d = taskDoneRead(localStorage);
        const list = (state.semesterTasks || []).filter(function(x) { return x.semester === tk.semester; });
        return list.length > 0 && list.every(function(x) { return !!d[taskKey(x)]; });
      })();
      if (on) playSound('done');
      if (semesterAllDone) showToast(t('cert.semToast'), '🎉');
      else if (on) showToast(t('tasks.doneToast'), '🎉');
    }

    function renderThemes() {
      initThemeFilters();
      
      const listEl = document.getElementById('themesList');
      const emptyEl = document.getElementById('themesEmptyState');
      if (!listEl || !emptyEl) return;
      
      let filtered = (state.themes || []).filter(t => currentThemeSemester === 'all' || t.semester === currentThemeSemester);
      
      // Sort by newest week on top (圖六: 新建的每週活動清單會列在最上方)
      filtered.sort(sortThemesDesc);
      
      if (filtered.length === 0) {
        listEl.innerHTML = '';
        listEl.classList.add('hidden');
        emptyEl.classList.remove('hidden');
        return;
      }
      
      emptyEl.classList.add('hidden');
      listEl.classList.remove('hidden');
      
      let html = '';
      filtered.forEach((theme, index) => {
        // Default first 3 expanded, others collapsed if toggleAllThemes not used yet?
        // Wait, requirements say "預設為展開的狀態" (default expanded)
        const isExpanded = allThemesExpanded || true; // Let's just make all expanded initially as requested, unless manually collapsed.
        // Actually, user requested "預設為展開的狀態", so we'll just expand all by default upon render if we don't track individual state.
        const themeName = tx(theme.themeName || theme.name) || (state.lang === 'en' ? 'Untitled Theme' : '未命名主題');
        const themeConcept = tx(theme.themeConcept || theme.concept || '');
        const dateRangeStr = (theme.startDate ? (theme.startDate + (theme.endDate ? (' ~ ' + theme.endDate) : '')) : (theme.dateRange || ''));
        const photosList = theme.photos || theme.results || [];
        
        let goalsHtml = '';
        if (theme.goals && theme.goals.length > 0) {
          goalsHtml = \`
            <div class="theme-goals mt-4 border border-rose-100 rounded-xl overflow-hidden shadow-sm">
              <table class="w-full text-sm text-left text-slate-600 bg-white">
                <thead class="text-xs text-slate-700 bg-rose-50/50">
                  <tr>
                    <th scope="col" class="px-4 py-2.5 font-bold w-1/2 border-r border-rose-100">\${t('themes.activityGoal')}</th>
                    <th scope="col" class="px-4 py-2.5 font-bold w-1/2">\${t('themes.courseGoal')}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-rose-100/50">
                  \${theme.goals.map(g => \`
                    <tr class="hover:bg-slate-50 transition-colors">
                      <td class="px-4 py-3 align-top border-r border-rose-100 whitespace-pre-wrap">\${esc(tx(g.activity))}</td>
                      <td class="px-4 py-3 align-top whitespace-pre-wrap">\${esc(tx(g.course))}</td>
                    </tr>
                  \`).join('')}
                </tbody>
              </table>
            </div>
          \`;
        }
        
        let imagesHtml = '';
        if (photosList.length > 0) {
          imagesHtml = \`
            <div class="theme-photos mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
              \${photosList.map(url => {
                const thumb = getPhotoDisplayUrl(url, false);
                return thumb ? \`
                  <div class="aspect-square rounded-xl overflow-hidden border border-slate-200/80 shadow-xs bg-slate-100 select-none">
                    <img src="\${escUrl(thumb)}" class="w-full h-full object-cover" alt="\${esc(t('ui.resultPhotoAlt'))}" loading="lazy" onerror="if(!this.dataset.fallback){this.dataset.fallback='1'; const m=this.src.match(/id=([a-zA-Z0-9_-]+)/); if(m){this.src='https://lh3.googleusercontent.com/d/'+m[1];}else{this.parentElement.style.display='none';}}else{this.parentElement.style.display='none';}">
                  </div>
                \` : '';
              }).join('')}
            </div>
          \`;
        }
        
        html += \`
          <div class="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col group">
            <!-- 卡片標題列 (可點擊折疊) -->
            <div id="theme-head-\${esc(theme.id)}" class="px-4 py-3 bg-slate-50/50 flex items-center justify-between cursor-pointer select-none hover:bg-slate-100 transition-colors" tabindex="0" role="button" aria-expanded="\${isExpanded ? 'true' : 'false'}" aria-controls="theme-content-\${esc(theme.id)}" onclick="toggleThemeCard('\${jsq(theme.id)}')">
              <div class="flex items-center gap-3 min-w-0">
                <div class="bg-rose-100 text-rose-600 font-bold px-2.5 py-1 rounded-lg text-xs shrink-0 shadow-sm border border-rose-200/50">
                  \${songEsc(theme.week || '')}
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
                    <h3 class="font-black text-slate-800 text-base sm:text-lg min-w-0 break-words">\${songEsc(themeName)}</h3>
                    \${newBadgeHtml(theme.updatedAt)}
                  </div>
                  <div class="text-xs font-semibold text-slate-500 mt-0.5 flex items-center gap-x-1.5 gap-y-0.5 flex-wrap">
                    <span>\${songEsc(dateRangeStr)}</span>
                    \${theme.semester ? \`<span class="text-[0.6875rem] bg-slate-200/70 px-1.5 py-0.5 rounded text-slate-600">\${songEsc(tn(theme.semester))}</span>\` : ''}
                  </div>
                </div>
              </div>
              <div class="shrink-0 ml-2 w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-400 group-hover:text-slate-600 border border-slate-200/80 transition-all">
                <svg id="theme-arrow-\${esc(theme.id)}" class="w-4 h-4 transition-transform duration-300 \${isExpanded ? 'rotate-180' : ''}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
            
            <!-- 卡片內容區 -->
            <div id="theme-content-\${esc(theme.id)}" class="theme-card-content p-4 border-t border-slate-100 \${isExpanded ? '' : 'hidden'}">
              <div class="mb-2">
                <h4 class="theme-concept-label text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">\${state.lang === 'en' ? 'Theme Concept' : '主題概念'}</h4>
                <div class="theme-concept-text text-slate-700 text-sm leading-relaxed whitespace-pre-wrap font-medium">\${themeConcept ? songEsc(themeConcept) : (state.lang === 'en' ? 'None' : '無')}</div>
              </div>
              \${goalsHtml}
              \${imagesHtml}
            </div>
          </div>
        \`;
        // 該學期的最後一張卡片＝最早一週：下方接「主題架構圖」
        const nextTheme = filtered[index + 1];
        if (!nextTheme || nextTheme.semester !== theme.semester) html += themeOverviewHtml(theme.semester);
      });
      listEl.innerHTML = html;
      setThemeView(themeViewRead(localStorage), true);
      
      // Update global expand state tracking to match reality (everything expanded initially)
      allThemesExpanded = true;
      document.getElementById('toggleAllThemesIcon').textContent = '➖';
      document.getElementById('toggleAllThemesText').textContent = t('themes.collapseAll');
    }

    // 系統設定管理
    // ==========================================
    // THEMES ADMIN (主題活動管理)
    // ==========================================
    function renderAdminThemesList() {
      const tbody = document.getElementById('adminThemesListBody');
      const empty = document.getElementById('adminThemesEmpty');
      if (!tbody || !empty) return;
      
      const themes = [...(state.themes || [])];
      themes.sort(sortThemesDesc);
      if (themes.length === 0) {
        tbody.innerHTML = '';
        empty.classList.remove('hidden');
        return;
      }
      empty.classList.add('hidden');
      
      tbody.innerHTML = themes.map(t => {
        const dateStr = (t.startDate ? (t.startDate + (t.endDate ? (' ~ ' + t.endDate) : '')) : (t.dateRange || '-'));
        const nameStr = t.themeName || t.name || '-';
        return \`
        <tr class="hover:bg-slate-50/80 transition-colors">
          <td class="px-4 py-3 font-bold text-slate-700">
            <div class="text-xs text-slate-500">\${songEsc(t.semester || '-')}</div>
            <div>\${songEsc(t.week || '-')}</div>
          </td>
          <td class="px-4 py-3 font-medium text-slate-600">\${songEsc(dateStr)}</td>
          <td class="admin-cards-main admin-cards-full px-4 py-3 font-medium text-slate-800">\${songEsc(nameStr)}</td>
          <td class="admin-cards-ops px-4 py-3 text-center">
            <div class="flex items-center justify-center gap-1.5">
              \${actBtnHtml('edit', "editTheme('" + jsq(t.id) + "')")}
              \${actBtnHtml('copy', "copyThemeInAdmin('" + jsq(t.id) + "')", { title: '複製（帶入這筆的內容新增一筆新主題，原本的不會改變）' })}
              \${actBtnHtml('del', "confirmDeleteTheme('" + jsq(t.id) + "')")}
            </div>
          </td>
        </tr>
      \`;
      }).join('');
    }

    function populateModalThemeSemesters(selectedVal) {
      const select = document.getElementById('modalThemeSemester');
      if (!select) return;
      select.innerHTML = '';
      
      const semesters = (state.themeSemesters && state.themeSemesters.length > 0) 
        ? state.themeSemesters 
        : ['115 學年上學期', '115 學年下學期'];
      
      semesters.forEach(sem => {
        const opt = document.createElement('option');
        opt.value = sem;
        opt.textContent = sem;
        select.appendChild(opt);
      });
      
      if (selectedVal && !semesters.includes(selectedVal)) {
        const opt = document.createElement('option');
        opt.value = selectedVal;
        opt.textContent = selectedVal;
        select.appendChild(opt);
      }
      
      if (selectedVal) {
        select.value = selectedVal;
      } else if (select.options.length > 0) {
        select.selectedIndex = 0;
      }
    }

    // ---------- 主題活動表單的模式（新增／編輯既有／以舊主題為範本新增）----------
    const themeFormState = { mode: 'new', baseId: '', baseTitle: '', baseline: null };
    const THEME_FORM_FIELDS = [['semester', '學期'], ['week', '週別'], ['startDate', '起始日'], ['endDate', '截止日'], ['themeName', '主題名稱'], ['themeConcept', '主題概念', true], ['goals', '活動目標與課程目標', true], ['photos', '成果照片／連結', true]];
    const THEME_FORM_CFG = {
      card: 'themeModalBox', banner: 'themeFormModeBanner', text: 'themeFormModeText', save: 'btnSaveTheme', asNew: 'btnSaveThemeAsNew',
      texts: {
        new: function() { return '➕ 新增主題活動：儲存後會建立一筆新的主題活動'; },
        edit: function(nm) { return '✏️ 正在編輯既有主題活動「' + nm + '」：按「更新原主題活動」會修改這筆原本的內容'; },
        copy: function(nm) { return '📄 以「' + nm + '」為範本新增：原主題活動不會改變，請先填好新的週別與日期'; }
      },
      saveLabels: { new: '➕ 新增這筆主題活動', edit: '💾 更新原主題活動', copy: '➕ 新增這筆主題活動' }
    };

    function themeFormSnapshot() {
      const v = function(id) { return (document.getElementById(id) || {}).value || ''; };
      const goals = [];
      document.querySelectorAll('.theme-goal-row').forEach(function(row) {
        const a = row.querySelector('.goal-activity').value.trim(), c = row.querySelector('.goal-course').value.trim();
        if (a || c) goals.push([a, c]);
      });
      return { semester: v('modalThemeSemester').trim(), week: v('modalThemeWeek').trim(), startDate: v('modalThemeStartDate'), endDate: v('modalThemeEndDate'),
        themeName: v('modalThemeName').trim(), themeConcept: v('modalThemeConcept').trim(), goals: goals.length ? JSON.stringify(goals) : '', photos: v('modalThemeResults').trim() };
    }

    function themeModalOpen() { const m = document.getElementById('themeModal'); return !!m && !m.classList.contains('hidden'); }

    function themeFormDirty() {
      if (!themeModalOpen()) return false;
      return formFieldDiff(THEME_FORM_FIELDS, themeFormState.baseline || {}, themeFormSnapshot()).length > 0;
    }

    function setThemeFormMode(mode, t) {
      themeFormState.mode = mode;
      themeFormState.baseId = t && t.id !== undefined ? String(t.id) : '';
      themeFormState.baseTitle = t ? String(t.themeName || t.name || '') : '';
      formModeApply(THEME_FORM_CFG, mode, themeFormState.baseTitle);
      themeFormState.baseline = themeFormSnapshot();
    }

    function themeSaveLabel() { return THEME_FORM_CFG.saveLabels[themeFormState.mode] || THEME_FORM_CFG.saveLabels.new; }

    // 以舊主題為範本新增：帶入學期、主題名稱、概念、目標；沒有編號；週別與日期清空（要重填）；成果照片清空（那是原本那一週的成果）
    function copyThemeInAdmin(id) {
      const t = state.themes.find(x => String(x.id) === String(id));
      if (!t) return;
      if (themeModalOpen() && !confirmDiscardTheme()) return;
      editTheme(id, true);
      document.getElementById('modalThemeId').value = '';
      document.getElementById('modalThemeWeek').value = '';
      document.getElementById('modalThemeStartDate').value = '';
      document.getElementById('modalThemeEndDate').value = '';
      document.getElementById('modalThemeResults').value = '';
      document.getElementById('modalThemeTitle').textContent = '複製主題活動';
      setThemeFormMode('copy', t);
    }

    function confirmDiscardTheme() {
      if (!themeFormDirty()) return true;
      return confirm('目前表單有尚未儲存的內容，確定要放棄嗎？');
    }

    function openThemeModal() {
      if (themeModalOpen() && !confirmDiscardTheme()) return;
      document.getElementById('modalThemeForm').reset();
      document.getElementById('modalThemeId').value = '';
      document.getElementById('modalThemeGoalsContainer').innerHTML = '';
      addThemeGoalRow(); // Add one default empty row
      
      document.getElementById('modalThemeTitle').textContent = '新增主題活動';
      
      populateModalThemeSemesters();

      document.getElementById('themeModal').classList.remove('hidden');
      document.getElementById('themeModal').classList.add('flex');
      setThemeFormMode('new');
    }

    // 使用者按 ✕／取消／點背景：有未儲存的內容先確認；程式內部（儲存完成後關閉）改呼叫 closeThemeModalNow()
    function closeThemeModal() {
      if (!confirmDiscardTheme()) return;
      closeThemeModalNow();
    }

    function closeThemeModalNow() {
      document.getElementById('themeModal').classList.add('hidden');
      document.getElementById('themeModal').classList.remove('flex');
      themeFormState.baseline = null;
    }

    function addThemeGoalRow(activity = '', course = '') {
      const container = document.getElementById('modalThemeGoalsContainer');
      const row = document.createElement('div');
      row.className = 'flex gap-2 items-start theme-goal-row';
      row.innerHTML = \`
        <textarea aria-label="活動目標" class="goal-activity flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:bg-white transition-colors" rows="2" placeholder="活動目標...">\${esc(activity)}</textarea>
        <textarea aria-label="課程目標" class="goal-course flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:bg-white transition-colors" rows="2" placeholder="課程目標...">\${esc(course)}</textarea>
        <button type="button" onclick="this.parentElement.remove()" class="mt-1 w-8 h-8 shrink-0 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100 flex items-center justify-center tap-bounce font-bold">×</button>
      \`;
      container.appendChild(row);
    }

    function editTheme(id, forCopy) {
      const t = state.themes.find(x => String(x.id) === String(id));
      if (!t) return;
      if (!forCopy && themeModalOpen() && !confirmDiscardTheme()) return;
      document.getElementById('modalThemeTitle').textContent = '編輯主題活動';
      document.getElementById('modalThemeId').value = t.id;
      populateModalThemeSemesters(t.semester || '');
      document.getElementById('modalThemeWeek').value = t.week || '';
      document.getElementById('modalThemeStartDate').value = t.startDate || '';
      document.getElementById('modalThemeEndDate').value = t.endDate || '';
      document.getElementById('modalThemeName').value = t.themeName || t.name || '';
      document.getElementById('modalThemeConcept').value = t.themeConcept || t.concept || '';
      const photos = t.photos || t.results || [];
      document.getElementById('modalThemeResults').value = photos.join('\\n');
      
      const container = document.getElementById('modalThemeGoalsContainer');
      container.innerHTML = '';
      if (t.goals && t.goals.length > 0) {
        t.goals.forEach(g => addThemeGoalRow(g.activity, g.course));
      } else {
        addThemeGoalRow();
      }
      
      document.getElementById('themeModal').classList.remove('hidden');
      document.getElementById('themeModal').classList.add('flex');
      if (!forCopy) setThemeFormMode('edit', t);
    }

    // forceNew＝true（「另存為新主題活動」）：一律建立新編號，原主題活動完全不動
    function saveThemeData(forceNew) {
      const id = forceNew ? new Date().getTime().toString() : (document.getElementById('modalThemeId').value || new Date().getTime().toString());
      const semester = document.getElementById('modalThemeSemester').value.trim();
      const week = document.getElementById('modalThemeWeek').value.trim();
      const startDate = document.getElementById('modalThemeStartDate').value;
      const endDate = document.getElementById('modalThemeEndDate').value;
      const name = document.getElementById('modalThemeName').value.trim();
      const concept = document.getElementById('modalThemeConcept').value.trim();
      
      const resultsText = document.getElementById('modalThemeResults').value.trim();
      const results = resultsText ? resultsText.split('\\n').map(s => s.trim()).filter(Boolean) : [];
      
      const goals = [];
      document.querySelectorAll('.theme-goal-row').forEach(row => {
        const act = row.querySelector('.goal-activity').value.trim();
        const crs = row.querySelector('.goal-course').value.trim();
        if (act || crs) {
          goals.push({ activity: act, course: crs });
        }
      });
      
      if (!semester || !week || !name) {
        alert('學期、週別與主題名稱為必填項目！');
        return;
      }

      const isUpdate = !forceNew && themeFormState.mode === 'edit' && !!document.getElementById('modalThemeId').value;
      if (isUpdate) {
        const diffs = formFieldDiff(THEME_FORM_FIELDS, themeFormState.baseline, themeFormSnapshot());
        if (diffs.length === 0) { showToast('沒有任何變更，原主題活動維持不變', 'ℹ️'); return; }
        if (!formDiffConfirm('主題活動', themeFormState.baseTitle, diffs, '另存為新主題活動')) return;
      }
      
      const themeData = { 
        id: id, 
        semester: semester, 
        week: week, 
        startDate: startDate, 
        endDate: endDate, 
        dateRange: (startDate ? (startDate + (endDate ? (' ~ ' + endDate) : '')) : ''),
        themeName: name, 
        name: name,
        themeConcept: concept, 
        concept: concept, 
        goals: goals, 
        photos: results,
        results: results
      };
      
      showToast('儲存中...', '⏳');
      const btn = document.getElementById('btnSaveTheme');
      btn.disabled = true;
      btn.textContent = '儲存中...';
      
      callBackend('saveTheme', { data: themeData, password: state.adminPassword }, res => {
        btn.disabled = false;
        btn.textContent = themeSaveLabel();
        if (res && res.success) {
          showToast((isUpdate ? '已更新原主題活動「' : '已新增主題活動「') + name + '」', '✅');
          closeThemeModalNow();
          // Update local state optimistically
          const idx = state.themes.findIndex(x => String(x.id) === String(id));
          if (idx >= 0) {
            state.themes[idx] = themeData;
          } else {
            state.themes.unshift(themeData);
          }
          state.themes.sort(sortThemesDesc);
          
          if (!state.themeSemesters.includes(semester)) {
            state.themeSemesters.push(semester);
            state.themeSemesters.sort().reverse(); // Keep newer semesters first if sorted
          }
          
          renderAdminThemesList();
          renderThemes(); // Update frontend
        } else {
          alert('儲存失敗：' + (res ? (res.error || res.message) : '未知錯誤'));
        }
      }, err => {
        btn.disabled = false;
        btn.textContent = themeSaveLabel();
        alert('網路錯誤，請稍後再試！');
      });
    }

    function confirmDeleteTheme(id) {
      if (!confirm('確定要刪除這筆主題活動嗎？')) return;
      showToast('刪除中...', '⏳');
      callBackend('deleteTheme', { id, password: state.adminPassword }, res => {
        if (res && res.success) {
          showToast('已刪除！', '🗑️');
          state.themes = state.themes.filter(x => String(x.id) !== String(id));
          renderAdminThemesList();
          renderThemes();
        } else {
          alert('刪除失敗：' + (res ? (res.error || res.message) : '未知錯誤'));
        }
      }, err => {
        alert('網路錯誤，請稍後再試！');
      });
    }
    
    function settingsFolderWanted() {
      return (state.settings && (state.settings.activityFolderUrl || (state.settings.activityFolderId ? 'https://drive.google.com/drive/folders/' + state.settings.activityFolderId : ''))) || '';
    }
    function loadSettingsToForm() {
      const actFolderInput = document.getElementById('setting-activityFolderUrl');
      if (actFolderInput) {
        actFolderInput.value = settingsFolderWanted();
        adminFormBaseline.settingsFolder = actFolderInput.value;
      }
    }
    function refreshSettingsForm() {
      const inp = document.getElementById('setting-activityFolderUrl');
      if (inp && adminFormBaseline.settingsFolder === inp.value && inp.value !== settingsFolderWanted()) loadSettingsToForm();
    }

    function saveSystemSettings() {
      const newPwd = document.getElementById('setting-newPassword').value.trim();
      
      const actFolderUrl = document.getElementById('setting-activityFolderUrl').value.trim();

      const newSettings = {};
      if (newPwd) {
        if (newPwd.length < 10) { showToast('新密碼至少需要 10 個字元！', '⚠️'); return; }
        newSettings.ADMIN_PASSWORD = newPwd;
      }
      
      if (actFolderUrl) {
        newSettings.ACTIVITY_FOLDER_URL = actFolderUrl;
        state.settings.activityFolderUrl = actFolderUrl;
      }

      try {
        localStorage.setItem('nobel_a_settings_custom', JSON.stringify(state.settings));
      } catch (err) {}

      showToast('儲存系統設定中...', '⏳');
      callBackend('updateSettings', { settings: newSettings, password: state.adminPassword }, res => {
        if (res && res.success) {
          if (res.passwordChanged) {
            // 密碼已變更：所有登入（含目前這個）都失效，需以新密碼重新登入
            const npInput = document.getElementById('setting-newPassword');
            if (npInput) npInput.value = '';
            clearAdminSession();
            showToast(res.message || '密碼已更新，請以新密碼重新登入。', '🔑');
            return;
          }
          showToast(res.message || '設定已儲存！', '✅');
          loadAppData();
        } else if (!(res && res.authExpired)) {
          showToast('儲存失敗：' + friendlyErr(res && res.error), '❌');
        }
      }, err => {
        showToast('儲存失敗：' + friendlyErr(err, '連線逾時'), '❌');
      });
    }



    // 全域 Toast 通知
    // 彈出視窗（role="dialog"）：開啟時記下是誰開的、焦點移進視窗；關閉時焦點還給原本的按鈕（無障礙 2.4.3）
    function dialogIsOpen(el) {
      return !!el && !(el.classList && el.classList.contains('hidden'));
    }
    function dialogToggled(el, isOpen, doc, st) {
      if (isOpen) {
        if (st.has(el)) return;
        const prev = doc.activeElement;
        st.set(el, (prev && prev !== doc.body) ? prev : null);
        const items = Array.prototype.filter.call(el.querySelectorAll('button, [href], input:not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])'), function(x) { return x.offsetParent !== null; });
        if (items.length) items[0].focus();
        else { el.setAttribute('tabindex', '-1'); el.focus(); }
      } else {
        if (!st.has(el)) return;
        const op = st.get(el);
        st.delete(el);
        if (op && doc.contains(op) && op.focus) op.focus();
      }
    }
    // 視窗開著時：Tab 只在視窗內循環（不跑到背後的頁面）；Esc 關閉最上層視窗（2.1.2／2.4.3）
    const DIALOG_FOCUSABLE = 'button, [href], input:not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])';
    const DIALOG_OWN_ESC = ['photoViewerModal', 'fullDriveLinksModal', 'albumPhotosModal', 'spotlightHistoryModal'];   // 這幾個另有自己的 Esc 處理
    function dialogFocusables(dlg) {
      return Array.prototype.filter.call(dlg.querySelectorAll(DIALOG_FOCUSABLE), function(x) { return x.offsetParent !== null && !x.disabled; });
    }
    function dialogTrapTab(e, dlg, doc) {
      if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return false;
      const items = dialogFocusables(dlg);
      if (!items.length) { e.preventDefault(); return true; }
      const first = items[0], last = items[items.length - 1], cur = doc.activeElement;
      const inside = !!cur && dlg.contains(cur) && cur !== dlg;
      if (e.shiftKey) {
        if (!inside || cur === first) { e.preventDefault(); last.focus(); return true; }
      } else if (!inside || cur === last) { e.preventDefault(); first.focus(); return true; }
      return false;
    }
    function dialogCloseButton(dlg) {
      const list = dlg.querySelectorAll('[onclick*="close"], [data-close]');
      return list.length ? list[0] : null;
    }
    function dialogKeydown(e, doc) {
      const open = Array.prototype.filter.call(doc.querySelectorAll('[role="dialog"]'), function(d) { return dialogIsOpen(d) && !(d.parentElement && d.parentElement.closest('[role="dialog"]')); });   // 巢狀的內層 dialog 不單獨算
      if (!open.length) return false;
      const top = open[open.length - 1];
      if (e.key === 'Tab') return dialogTrapTab(e, top, doc);
      if (e.key === 'Escape' && DIALOG_OWN_ESC.indexOf(top.id) < 0) {
        const b = dialogCloseButton(top);
        if (b) { e.preventDefault(); b.click(); return true; }
      }
      return false;
    }
    function initDialogFocus() {
      if (typeof MutationObserver === 'undefined') return;
      document.addEventListener('keydown', function(e) { dialogKeydown(e, document); });
      const st = new Map();
      Array.prototype.forEach.call(document.querySelectorAll('[role="dialog"]'), function(el) {
        new MutationObserver(function() {
          const open = dialogIsOpen(el);
          if (open === st.has(el)) return;
          dialogToggled(el, open, document, st);
        }).observe(el, { attributes: true, attributeFilter: ['class'] });
      });
    }

    // 錯誤／警告類提示：報讀軟體立刻唸（role=alert），顯示時間也較長
    function isErrorToastIcon(icon) {
      return icon === '❌' || icon === '⚠️' || icon === '⚠' || icon === '🔒';
    }

    // 把後端或網路的錯誤內容整理成使用者看得懂的文字：中文說明原樣顯示；含程式錯誤字串（TypeError、at 函式名稱…）的改成白話
    function friendlyErr(raw, fallback) {
      let m = (raw && typeof raw === 'object') ? (raw.message || '') : raw;
      m = String(m === undefined || m === null ? '' : m).trim();
      if (!m) return fallback || '未知錯誤，請稍後再試';
      if (/(Exception|TypeError|ReferenceError|SyntaxError|RangeError)\\b|Cannot read propert|is not a function|is not defined|undefined|\\bat \\S+ \\(|Code:\\d+|Service invoked too many times|^Error:/i.test(m)) {
        return '系統發生問題，請稍後再試；若持續發生請截圖給管理員';
      }
      return m;
    }

    // 欄位名稱：沒有 <label>、aria-label 的文字欄位，用 placeholder 當名稱（報讀軟體才唸得出來）；切換語言後 placeholder 變了就跟著更新
    function ensureControlNames(root) {
      const list = (root || document).querySelectorAll('input,select,textarea');
      Array.prototype.forEach.call(list, function(el) {
        const type = String(el.getAttribute('type') || '').toLowerCase();
        if (type === 'hidden' || type === 'file' || type === 'checkbox' || type === 'radio' || type === 'button' || type === 'submit') return;
        const auto = el.hasAttribute('data-auto-name');
        if (!auto && (el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') || (el.labels && el.labels.length))) return;
        const ph = el.getAttribute('placeholder') || el.getAttribute('title');
        if (!ph) return;
        if (el.getAttribute('aria-label') !== ph) el.setAttribute('aria-label', ph);
        el.setAttribute('data-auto-name', '1');
      });
    }
    function startControlNames() {
      ensureControlNames(document.body);
      if (typeof MutationObserver === 'undefined') return;
      let queued = false;
      new MutationObserver(function() {
        if (queued) return;
        queued = true;
        (window.requestAnimationFrame || window.setTimeout)(function() { queued = false; ensureControlNames(document.body); });
      }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['placeholder'] });
    }

    // 鍵盤操作：role="button" 的非按鈕區塊（日期格、相簿卡片、主題卡標題列…）按 Enter 或空白鍵等同點擊
    function kbdActivate(e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
      const el = e.target;
      if (!el || !el.getAttribute || el.getAttribute('role') !== 'button') return;
      if (/^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(el.tagName) || el.isContentEditable) return;
      e.preventDefault();
      el.click();
    }
    document.addEventListener('keydown', kbdActivate);

    function showToast(msg, icon = '✨') {
      const toast = document.getElementById('toast');
      const msgEl = document.getElementById('toastMsg');
      const iconEl = document.getElementById('toastIcon');
      const isErr = isErrorToastIcon(icon);
      toast.setAttribute('role', isErr ? 'alert' : 'status');
      toast.setAttribute('aria-live', isErr ? 'assertive' : 'polite');
      msgEl.textContent = msg;
      iconEl.textContent = icon;
      toast.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-3');
      toast.classList.add('opacity-100', 'translate-y-0');
      clearTimeout(window.toastTimer);
      window.toastTimer = setTimeout(() => {
        toast.classList.remove('opacity-100', 'translate-y-0');
        toast.classList.add('opacity-0', 'pointer-events-none', 'translate-y-3');
      }, isErr ? 6000 : 4000);   // 錯誤訊息多留 2 秒（原本一律 3 秒，來不及讀）
    }

    function showLoading(show) {
      const el = document.getElementById('loadingOverlay');
      if (el) {
        if (show) el.classList.remove('hidden');
        else el.classList.add('hidden');
      }
    }
    try { document.documentElement.classList.toggle('can-speak', speechSupported()); } catch (e) {}
    try { document.getElementById('storyAudio').addEventListener('ended', function() { const got = gameAward('story', ''); if (got) showToast(t('story.gotStamp'), '🎉'); }); } catch (e) {}
    initDialogFocus();
    startControlNames();
    startStickerize();
  </script>
</body>
</html>
`;

// ---------- Tailwind 樣式：建置時產生，直接放進 index.html（2026-10-23，紅隊檢查 L-3）----------
// 以前網頁載入 cdn.tailwindcss.com 的腳本，在手機上即時分析整個頁面再產生樣式；那個網站出問題或被入侵，我們的網頁就跟著壞或被控制。
// 現在用固定版本（package.json／package-lock.json 鎖定 3.4.17）的 tailwindcss 在這裡掃描剛產生的網頁內容、產生需要的樣式，放在 </head> 之前
// （不使用 --minify：它會把 rgb(253 186 116 / 0.8) 轉成 hsla(...)，顏色多出 1～2 的取整誤差；不壓縮只多約 20 KB，gzip 後約 13 KB）
// （與原本 CDN 腳本把樣式附加在 <head> 最後面的位置相同，所以與頁面自己的 <style> 之間的優先順序不變）。
// 注意：同一個元素上若有兩個「同一類、改同一個屬性」的類別（例如 rounded-xl 與 rounded-none），誰生效取決於樣式表裡的排列順序，
// CDN 與建置版的排列順序不同；tests/tailwindbuild.test.js 會擋下這種寫法。
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
function buildTailwindCss(html) {
  let cli;
  try { cli = require.resolve('tailwindcss/lib/cli.js'); }
  catch (e) { console.error('找不到 tailwindcss 套件：請先執行 npm ci（或 npm install）再建置。'); process.exit(1); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '3of3-tw-'));
  try {
    const contentFile = path.join(dir, 'content.html'), inputFile = path.join(dir, 'input.css'), outFile = path.join(dir, 'out.css');
    fs.writeFileSync(contentFile, html);
    fs.writeFileSync(inputFile, '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
    execFileSync(process.execPath, [cli, '-c', path.resolve('tailwind.config.js'), '--content', contentFile, '-i', inputFile, '-o', outFile], { stdio: ['ignore', 'ignore', 'pipe'] });
    return fs.readFileSync(outFile, 'utf8').trim();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
const twCss = buildTailwindCss(htmlContent);
if (htmlContent.split('</head>').length !== 2) throw new Error('index.html 樣板裡應該剛好有一個 </head>');
const finalHtml = htmlContent.replace('</head>', () => '<style id="tailwind-build">' + twCss + '</style>\n</head>');

fs.writeFileSync('index.html', finalHtml);
fs.writeFileSync('Index.html', finalHtml);
console.log('index.html and Index.html generated! Size:', fs.statSync('index.html').size, '（含 Tailwind 樣式', Math.round(twCss.length / 1024) + ' KB）');
