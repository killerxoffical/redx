/* ==========================================================================
   PP RED-X — Unified Web & Android App Portal
   Connected to PP RED-X Firebase Auth + Realtime Database
   ========================================================================== */

(() => {
  const FB_API_KEY = 'AIzaSyCq3GEWdNgutOvq7VSUJ9YaP7oknXY35_Q';
  const FB_DB_BASE = 'https://yt-auto-upload5-default-rtdb.firebaseio.com/pp_lhp';
  const FB_AUTH_BASE = 'https://identitytoolkit.googleapis.com/v1';
  const WORKER_API = 'https://ppmod-api.tredarskvt.workers.dev';
  const ADMIN_TG_HANDLE = '@Blackmoney54';
  const ADMIN_TG_URL = 'https://t.me/Blackmoney54';
  const SESSION_KEY = 'pp_redx_web_session_v1';
  const CATALOG_CACHE_KEY = 'pp_redx_catalog_cache_v1';
  const GW_CACHE_KEY = 'pp_redx_gw_cache_v1';
  const RL_KEY = 'pp_redx_rl_v1';
  let userEventSource = null;

  function checkClientRateLimit(action, maxAttempts = 5, windowSec = 120) {
    try {
      const all = JSON.parse(localStorage.getItem(RL_KEY) || '{}');
      const now = Math.floor(Date.now() / 1000);
      const list = (all[action] || []).filter((t) => now - t < windowSec);
      if (list.length >= maxAttempts) {
        const wait = Math.max(1, windowSec - (now - list[0]));
        return { ok: false, waitSec: wait };
      }
      list.push(now);
      all[action] = list;
      localStorage.setItem(RL_KEY, JSON.stringify(all));
      return { ok: true, waitSec: 0 };
    } catch {
      return { ok: true, waitSec: 0 };
    }
  }

  const ICONS = {
    key: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>',
    phone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    clock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    eye: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
    store: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    user: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    mail: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    monitor: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    wallet: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>'
  };

  const GAME_ICON_MAP = {
    all_offerwall: 'assets/all_games_logo.png',
    all: 'assets/all_games_logo.png',
    ballsort: 'assets/ic_g_bs.png',
    monkeyhop: 'assets/ic_g_mh.png',
    sandwichtower: 'assets/ic_g_st.png',
    dragondown: 'assets/ic_g_dd.png',
    deepseadiver: 'assets/ic_g_ds.png',
    forestcleaner: 'assets/ic_g_fc.png',
    flowscapes: 'assets/ic_g_fs.png',
    oneshotpool: 'assets/ic_g_osp.png',
    pandaclimbing: 'assets/ic_g_pc.png',
    penguinfrost: 'assets/ic_g_pf.png',
    crazyaim: 'assets/ic_g_ca.png',
    shootsnakes: 'assets/ic_g_ss.png',
    wavehold: 'assets/ic_g_wh.png',
    gossipharbor: 'assets/ic_g_gh.png',
    grabatoy: 'assets/ic_g_gt.png',
    wildfish: 'assets/ic_g_wf.png',
    rockethit: 'assets/ic_g_rh.png',
    potionsort: 'assets/ic_g_bs.png',
    pinjam: 'assets/ic_g_pin.png',
    pinpull: 'assets/ic_g_pin.png',
    colorcube: 'assets/ic_g_cc.png',
    colormatch: 'assets/ic_g_cmt.png',
    tile: 'assets/ic_g_tt.png',
    tiletriple: 'assets/ic_g_tt.png',
    chaoscruiser: 'assets/ic_g_chaoscruiser.png',
    cryptominer: 'assets/ic_g_cryptominer.png'
  };

  const GAME_BANNER_MAP = {
    all_offerwall: 'assets/all_games_banner.jpg',
    ballsort: 'https://play-lh.googleusercontent.com/oWcZxQQHMt61iorvo66R3PoIIfE1By7Z5e8LGc8ZRVBm_Tu-fr1c0IYx4pIdic3N6B8c3wo-Osjgucvc6y3i3Kg=w1056',
    monkeyhop: 'https://play-lh.googleusercontent.com/jUWyW8wg6JtnEReqbos031rvzdcLuYRWvCMjB_ir1BJcDWshTV5-suuPbV2doqIupOjhq6TZ5HBYpau7nl2-=w1056',
    sandwichtower: 'https://play-lh.googleusercontent.com/7ToIdHUJI5-LQQE8b9sw0kZmzmDXHPY_10TeE3JNS8DFKYxUm2aNdRkty20lkxT935u8nXmgwyX0GIGaOQGZqw=w1056',
    dragondown: 'https://play-lh.googleusercontent.com/pBrlfWW5DGJ0b75mU3UJjFI1AvOUuxNCqBP5F-TlGuSZTMGz1f8V6PY8lq4czodIleWrTUWLWTE2d_4YMRmNIWU=w1056',
    deepseadiver: 'https://play-lh.googleusercontent.com/k-1-xdAEKLQsbgE0THfc6ew0nRM7zHYMEYykF30x2Us8Pb-TivQDVVgqd6Q5vKlhnx8ZkwvXK2Wpb91umfOG=w1056',
    forestcleaner: 'https://play-lh.googleusercontent.com/iypXRvK8bmctLkQTodrxxfYcoUeVrpahbU_tsy0_v5dFlZh07OxXm_cpjqsYDlkGGXZ_Bo5AimIifEg4b9m4zA=w1056',
    flowscapes: 'https://play-lh.googleusercontent.com/T2hCLJzHagKglOLeh8wRNzRHokuu7a2hZ4upCNbRRmHwuYbBfY_ZM-ntSVPAeGkEKQjb0Fpr600FafXCnz06=w1056',
    oneshotpool: 'https://play-lh.googleusercontent.com/LINkc2Qjf8MzdcU_igtCOk1Gc3m9q_1JCtQ5m6hgEzf_ESwOxfs9TEGIRrHr1lNH6DpqWVguvGWYFmTDOht0=w1056',
    pandaclimbing: 'https://play-lh.googleusercontent.com/IZx3-VPHqpepTCmLXFtK4YTYdggOs5kZkC4pCTE9sAsl12WKyxZj19bT_ar_RbehfceVLDentQmCp7U8mDKWWik=w1056',
    penguinfrost: 'https://play-lh.googleusercontent.com/g5O8TfVFWXQzYeKWqVDNfp7DXRAmR7eykQAKcONjdxebbsAbEg2kBHi1KggZB_8mxeN1m1f51NTfk4vzbEIIZA=w1056',
    crazyaim: 'https://play-lh.googleusercontent.com/WtNel1AqYeWTgPOHMAeDHjSWSRuLraKMkKCT1gjwNs6BnKMQEDcFjxLwPAGU7PpRJH1xYUhE4dQr7U7c45cJtg=w1056',
    shootsnakes: 'https://play-lh.googleusercontent.com/jKduj8FGykiE59VAJ5jc03BR7Z4IXDQnDioG2R9qeaIidPjltPBmNrV9zby_-B-LnVv1mvmCIEdPac1gy9Z2=w1056',
    wavehold: 'https://play-lh.googleusercontent.com/zLGYrHvgQNFOnt1nkJWeXXVNITbPFRynx3GzvtwJtc0VmLlHVTj6UiRH8Hb7c6ZuyihZIN3LRFq2O9kMGGMK7g=w1056',
    gossipharbor: 'https://play-lh.googleusercontent.com/W1NmS0cARyAgrN5dPntQfM2yIDCKcO_m5oxTgfTG17-RgdJAkKRpDnTlZc3jwSeXVPckPLKugMUfZ3WHzJU6LA=w1056',
    grabatoy: 'https://play-lh.googleusercontent.com/9TC02Y0WayCoUuI3KTcLgWKBpHfpLNzXYppKvgKXAEc1yn6l-OD0K3GLbjTvbLTMQMn1JKKMnwmhP9dVnQnC83c=w1056',
    wildfish: 'https://play-lh.googleusercontent.com/xzAASsj8BHJ2PVA1_trTO-h55gTfYGdS0qan1c97zVoqPtwBWp0waEmCD1M0CaFTmsCbbSNvPAFE1av26J-TcQ=w1056',
    rockethit: 'https://play-lh.googleusercontent.com/y0HxBPqubzBnlBIbjTchuYMF2KaMgxW0nKsRaGTr6iR4BPlY3097v-kF9hKknsBwdwJo1sfIYcdih2oC_ggY=w1056',
    pinjam: 'https://play-lh.googleusercontent.com/1HEBZwfweP2X2qf-nIc0tt_7Cf9qAfOyWDHMpkWXtwU_R47537WSk_qCQWMzZibiHYTGHTtpCB4pOKm5otVeZA=w1056',
    pinpull: 'https://play-lh.googleusercontent.com/1HEBZwfweP2X2qf-nIc0tt_7Cf9qAfOyWDHMpkWXtwU_R47537WSk_qCQWMzZibiHYTGHTtpCB4pOKm5otVeZA=w1056',
    chaoscruiser: 'https://play-lh.googleusercontent.com/RYqaTC2rDSBm9AsXRvOyeOPyHzsTI9ipfEB0PTxMqxoW0n4Oq0ZbbPP8Yhg15tbcNYzIi57lSqZSTr0_wM_fcTM=w1056',
    cryptominer: 'https://play-lh.googleusercontent.com/8UkFotn0akaUvpR76k2YTHolmS0NDMcho4aug7CMv1vmDbwR0HvrQBXSsQ0Lt8vBwhRziwlfHe5ie1r4lV7u=w1056',
    tile: 'https://play-lh.googleusercontent.com/V5cI5lLuashEijp7XPU89P5-15OBE2H4dlT_USr_2LXW1kJAwA1MWEit9GICYWMCpv8igQ1__yzETkqv-huZ9Tg=w1056',
    tiletriple: 'https://play-lh.googleusercontent.com/V5cI5lLuashEijp7XPU89P5-15OBE2H4dlT_USr_2LXW1kJAwA1MWEit9GICYWMCpv8igQ1__yzETkqv-huZ9Tg=w1056'
  };

  function resolveBanner(key, text) {
    if (key === 'all') return { banner: GAME_BANNER_MAP.all_offerwall, hasBanner: true };
    if (GAME_BANNER_MAP[key]) return { banner: GAME_BANNER_MAP[key], hasBanner: true };
    for (const [k, url] of Object.entries(GAME_BANNER_MAP)) {
      if (k.length >= 4 && text.includes(k)) return { banner: url, hasBanner: true };
    }
    return { banner: '', hasBanner: false };
  }

  function getGameAssets(id, title = '') {
    const key = String(id || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
    let icon = GAME_ICON_MAP[key] || '';
    const text = `${key} ${String(title || '').toLowerCase()}`;
    if (!icon) {
      if (text.includes('all') && (text.includes('game') || text.includes('offerwall') || text.includes('package'))) icon = 'assets/all_games_logo.png';
      else if (text.includes('chaos') || text.includes('cruiser')) icon = 'assets/ic_g_chaoscruiser.png';
      else if (text.includes('crypto') || text.includes('miner')) icon = 'assets/ic_g_cryptominer.png';
      else if (text.includes('pin')) icon = 'assets/ic_g_pin.png';
      else if (text.includes('monkey')) icon = 'assets/ic_g_mh.png';
      else if (text.includes('ball')) icon = 'assets/ic_g_bs.png';
      else if (text.includes('sandwich')) icon = 'assets/ic_g_st.png';
      else if (text.includes('dragon')) icon = 'assets/ic_g_dd.png';
      else if (text.includes('diver') || text.includes('sea')) icon = 'assets/ic_g_ds.png';
      else if (text.includes('forest')) icon = 'assets/ic_g_fc.png';
      else if (text.includes('flow')) icon = 'assets/ic_g_fs.png';
      else if (text.includes('pool') || text.includes('oneshot')) icon = 'assets/ic_g_osp.png';
      else if (text.includes('panda')) icon = 'assets/ic_g_pc.png';
      else if (text.includes('penguin')) icon = 'assets/ic_g_pf.png';
      else if (text.includes('crazy')) icon = 'assets/ic_g_ca.png';
      else if (text.includes('snake')) icon = 'assets/ic_g_ss.png';
      else if (text.includes('wave')) icon = 'assets/ic_g_wh.png';
      else if (text.includes('gossip')) icon = 'assets/ic_g_gh.png';
      else if (text.includes('grab') || text.includes('toy')) icon = 'assets/ic_g_gt.png';
      else if (text.includes('fish')) icon = 'assets/ic_g_wf.png';
      else if (text.includes('rocket')) icon = 'assets/ic_g_rh.png';
      else if (text.includes('color') && text.includes('match')) icon = 'assets/ic_g_cmt.png';
      else if (text.includes('color') || text.includes('candy') || text.includes('cube')) icon = 'assets/ic_g_cc.png';
      else if (text.includes('tile') || text.includes('tower')) icon = 'assets/ic_g_tt.png';
      else icon = 'assets/ic_pp_watermark.png';
    }
    const { banner, hasBanner } = resolveBanner(key, text, icon);
    return { icon, banner, hasBanner };
  }

  function generateSecureKey() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    const part1 = Array.from(bytes.slice(0, 4), (b) => chars[b % chars.length]).join('');
    const part2 = Array.from(bytes.slice(4, 8), (b) => chars[b % chars.length]).join('');
    return `PPREDX-${part1}-${part2}`;
  }

  const FALLBACK_PRODUCTS = [
    {
      id: 'all_offerwall',
      name: 'ALL GAME PACKAGE (FULL PASS)',
      category: 'ALL GAMES',
      subtitle: '1 License unlocks ALL Offerwall games in PP RED-X',
      durationDays: 30,
      priceBDT: 500,
      status: 'active',
      os: 'Android (Root / Spoof)',
      plans: [{ days: 30, price: 500, label: '30 Days All-Games Package' }]
    },
    {
      id: 'ballsort',
      name: 'Ball Sort: Relaxing Puzzle',
      category: 'SINGLE GAME',
      subtitle: '1-Tap Auto Complete • Auto-Loop • Level Bypass',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'monkeyhop',
      name: 'Monkey Hop',
      category: 'SINGLE GAME',
      subtitle: '1-Tap Instant Level Complete (0.1s) • Real Tracking',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'sandwichtower',
      name: 'Sandwich Tower: Fun Game',
      category: 'SINGLE GAME',
      subtitle: 'Auto-Win Loop • Ad-Free Next Level • Level Bypass',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'dragondown',
      name: 'Dragon Down',
      category: 'SINGLE GAME',
      subtitle: 'Auto Coins & Gems Injector • Stage Bypass (Lv. 1–250)',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'deepseadiver',
      name: 'Deep Sea Diver',
      category: 'SINGLE GAME',
      subtitle: 'Coins • Oxygen Boost • Gems • Stage Bypass',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'forestcleaner',
      name: 'Forest Cleaner',
      category: 'SINGLE GAME',
      subtitle: 'Coin Injector • Level Bypass • Fast Milestone Tracking',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'flowscapes',
      name: 'FlowScapes: Color Flow Puzzle',
      category: 'SINGLE GAME',
      subtitle: 'Instant Level Complete • Auto-Loop • Milestone Ready',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'oneshotpool',
      name: 'OneShot Pool',
      category: 'SINGLE GAME',
      subtitle: 'Coin & Cue Unlocker • Fast Match Milestone Helper',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'pandaclimbing',
      name: 'Panda Climbing Game',
      category: 'SINGLE GAME',
      subtitle: 'Flowers & Coins Injector • 1-Coin Theme Unlocker',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'penguinfrost',
      name: 'Penguin Frost Fall',
      category: 'SINGLE GAME',
      subtitle: 'Coins • Energy Boost • Gems • Stage Bypass',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'crazyaim',
      name: 'Crazy Aim',
      category: 'SINGLE GAME',
      subtitle: 'Coins • Ammo Boost • Gems • Stage Bypass',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'shootsnakes',
      name: 'Shoot Snakes',
      category: 'SINGLE GAME',
      subtitle: 'Weapon Damage Multiplier • Live Memory Lock',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'wavehold',
      name: 'Wavehold: Last Stand',
      category: 'SINGLE GAME',
      subtitle: 'Wave Clear • Coins • Gems • Upgrades',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'gossipharbor',
      name: 'Gossip Harbor',
      category: 'LEAGUE HACK',
      subtitle: 'Energy • Coins • Gems • Level Bypass • Smart AI',
      durationDays: 7,
      priceBDT: 300,
      status: 'active',
      os: 'Android (Root)',
      plans: [
        { days: 7, price: 300, label: '7 Days League Hack' },
        { days: 30, price: 650, label: '30 Days League Hack' }
      ]
    },
    {
      id: 'grabatoy',
      name: 'Grab A Toy',
      category: 'SINGLE GAME',
      subtitle: 'Auto-Complete & Reward Helper',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'wildfish',
      name: 'Wild Fish Explorer',
      category: 'SINGLE GAME',
      subtitle: 'Coins & Depth Bypass • Offerwall Ready',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'rockethit',
      name: 'Rocket Hit',
      category: 'SINGLE GAME',
      subtitle: 'Stage Bypass • Coin Booster • Auto-Tap',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'potionsort',
      name: 'Potion Sort: Color Water Sort',
      category: 'SINGLE GAME',
      subtitle: '0.01s Level Complete • Energy Hack • Auto-Win Loop',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android (Root)',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'chaoscruiser',
      name: 'Chaos Cruiser',
      category: 'SINGLE GAME',
      subtitle: 'Auto Coins • Fuel Lock • Boost • Level Bypass',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android (Root)',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'cryptominer',
      name: 'Crypto Miner Tycoon',
      category: 'SINGLE GAME',
      subtitle: 'Auto Coins • Gems • Surge • Level Bypass',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android (Root)',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'pinjam',
      name: 'Pin Jam',
      category: 'SINGLE GAME',
      subtitle: 'Auto Coins • Boosters • Stage Bypass • Auto-Tap',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android (Root)',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    },
    {
      id: 'tiletriple',
      name: 'Tile Triple Puzzle',
      category: 'SINGLE GAME',
      subtitle: '1-Tap Level Bypass • Ad-Free Win • Instant Complete',
      durationDays: 30,
      priceBDT: 200,
      status: 'active',
      os: 'Android (Root)',
      plans: [{ days: 30, price: 200, label: '30 Days Single Game' }]
    }
  ];

  const state = {
    authenticated: false,
    view: 'landing', // 'landing' | 'dashboard'
    rememberMe: true,
    authMode: 'signin', // 'signin' | 'signup'
    uid: '',
    idToken: '',
    refreshToken: '',
    tokenExpiresAt: 0,
    route: 'profile',
    selectedProductId: 'all_offerwall',
    selectedCategoryId: 'redx',
    lang: 'EN-US',
    userDoc: null,
    catalogProducts: [...FALLBACK_PRODUCTS],
    appUpdate: null,
    gatewayNumbers: {
      bKash: '',
      Nagad: '',
      Rocket: ''
    },
    addCredit: {
      step: 1,
      amount: 200,
      method: 'bKash',
      senderNumber: '',
      trxId: ''
    },
    storeFilter: {
      category: 'ALL',
      search: '',
      sort: 'popular'
    },
    productConfig: {
      days: 30
    },
    paymentFilter: {
      method: 'all',
      status: 'all',
      search: '',
      pageSize: 10
    },
    roadmapAnimated: true
  };

  /* ========================================================================
     DOM & Formatting Helpers
     ======================================================================== */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function formatBDT(val) {
    return `৳ ${Number(val || 0).toFixed(2)}`;
  }

  function formatDate(sec) {
    if (!sec) return '—';
    const d = new Date(sec > 1e12 ? sec : sec * 1000);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  }

  function showToast(msg) {
    const stack = $('#toastStack');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function copyText(text, label = 'Copied') {
    if (!text) return;
    navigator.clipboard?.writeText(text).then(
      () => showToast(`${label}: ${text}`),
      () => showToast(`${label}: ${text}`)
    );
  }

  function openModal(title, html) {
    const modal = $('#appModal');
    const body = $('#appModalBody');
    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <h2 id="appModalTitle" class="card-title">${title}</h2>
        <button type="button" class="btn btn-ghost btn-sm" id="closeAppModalBtn" aria-label="Close modal">✕</button>
      </div>
      <div>${html}</div>
    `;
    modal.classList.remove('hidden');
    $('#closeAppModalBtn', body).addEventListener('click', closeModal);
  }

  function closeModal() {
    $('#appModal').classList.add('hidden');
    $('#authModal').classList.add('hidden');
    $('#mobileDrawer').classList.add('hidden');
  }

  function openTermsModal(onAgree = null) {
    openModal('Terms & Conditions — PP RED-X OFFICIAL', `
      <div style="font-size:13.5px;color:var(--color-text-tertiary);line-height:1.65;display:flex;flex-direction:column;gap:10px;max-height:56vh;overflow-y:auto;padding-right:4px;">
        <div><strong style="color:#fff;">1. Non-Refundable Deposit Policy:</strong> All wallet deposits (bKash, Nagad, Rocket, Binance Pay / USDT) are final and strictly non-refundable once credited to your wallet. Wallet balance never expires and can be used anytime to buy keys.</div>
        <div><strong style="color:#fff;">2. Rooted Device Requirement (Root Service):</strong> PP RED-X Official is a root-based utility suite. A rooted Android device (Magisk / KernelSU) or rooted emulator (BlueStacks / LDPlayer) is required for memory, bypass, and HWID spoof features.</div>
        <div><strong style="color:#fff;">3. License Pricing &amp; Duration:</strong> Single Game is ৳200 (30 days), All-Game Package is ৳500 (30 days), and Play Point League Hack is ৳300 (7 days) or ৳650 (30 days).</div>
        <div><strong style="color:#fff;">4. Single-Device HWID Lock:</strong> Each account binds to 1 physical/emulator device ID. You can reset your HWID once every 15 days in Profile. Sharing accounts or reselling keys is prohibited.</div>
        <div><strong style="color:#fff;">5. Gmail Requirement:</strong> Only valid <code>@gmail.com</code> accounts are accepted. Temporary/disposable emails are blocked.</div>
        <div><strong style="color:#fff;">5. Support:</strong> For Binance Pay or technical help, contact Telegram Admin <a href="${ADMIN_TG_URL}" target="_blank" rel="noopener" style="color:var(--color-accent-text);">${ADMIN_TG_HANDLE}</a>.</div>
      </div>
      ${onAgree ? `
        <div style="margin-top:16px;display:flex;gap:10px;justify-content:flex-end;">
          <button type="button" class="btn btn-secondary btn-sm" id="declineTermsBtn">Cancel</button>
          <button type="button" class="btn btn-primary" id="agreeTermsBtn">I Agree &amp; Continue</button>
        </div>
      ` : ''}
    `);
    if (onAgree) {
      $('#declineTermsBtn')?.addEventListener('click', closeModal);
      $('#agreeTermsBtn')?.addEventListener('click', () => {
        closeModal();
        onAgree();
      });
    }
  }

  function openForgotPasswordModal(prefillEmail = '') {
    openModal('Reset Password', `
      <p class="card-subtitle" style="margin:0 0 14px;">Enter your account email and Firebase will send a password reset link.</p>
      <form id="forgotPassForm" style="display:flex;flex-direction:column;gap:12px;">
        <div class="field">
          <label class="field-label" for="resetEmailInput">Account Email</label>
          <input class="input" id="resetEmailInput" type="email" value="${prefillEmail}" placeholder="example@gmail.com" required />
        </div>
        <button type="submit" class="btn btn-primary btn-block" id="sendResetBtn">Send Reset Email</button>
      </form>
    `);
    $('#forgotPassForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rl = checkClientRateLimit('forgot_pw', 3, 180);
      if (!rl.ok) {
        showToast(`Too many reset requests. Wait ${rl.waitSec}s.`);
        return;
      }
      const email = $('#resetEmailInput').value.trim().toLowerCase();
      const btn = $('#sendResetBtn');
      btn.disabled = true;
      btn.textContent = 'Sending...';
      try {
        await fbAuthRequest('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email });
        closeModal();
        showToast(`Password reset email sent to ${email}!`);
      } catch (err) {
        showToast(err.message);
        btn.disabled = false;
        btn.textContent = 'Send Reset Email';
      }
    });
  }

  function saveSession() {
    try {
      if (!state.authenticated) {
        localStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_KEY);
        return;
      }
      const payload = JSON.stringify({
        uid: state.uid,
        idToken: state.idToken,
        refreshToken: state.refreshToken,
        tokenExpiresAt: state.tokenExpiresAt,
        route: state.route,
        view: state.view,
        rememberMe: state.rememberMe
      });
      if (state.rememberMe) {
        localStorage.setItem(SESSION_KEY, payload);
        sessionStorage.removeItem(SESSION_KEY);
      } else {
        sessionStorage.setItem(SESSION_KEY, payload);
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }

  async function loadPublicGatewayConfig(force = false) {
    try {
      if (!force) {
        const cached = JSON.parse(sessionStorage.getItem(GW_CACHE_KEY) || 'null');
        if (cached && Date.now() - cached.ts < 5 * 60 * 1000 && cached.numbers) {
          state.gatewayNumbers = cached.numbers;
          return;
        }
      }
      const res = await fetch(`${WORKER_API}/api/cache/public-data?_t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      const cfg = data?.config || {};
      state.gatewayNumbers = {
        bKash: cfg.bkashNumber || cfg.bkash || cfg.bkashNum || '',
        Nagad: cfg.nagadNumber || cfg.nagad || cfg.nagadNum || '',
        Rocket: cfg.rocketNumber || cfg.rocket || cfg.rocketNum || ''
      };
      sessionStorage.setItem(GW_CACHE_KEY, JSON.stringify({ ts: Date.now(), numbers: state.gatewayNumbers }));
    } catch {
      // Ignore if offline
    }
  }

  /* ========================================================================
     Firebase Auth & RTDB Client
     ======================================================================== */
  async function fbAuthRequest(endpoint, body) {
    const res = await fetch(`${FB_AUTH_BASE}/${endpoint}?key=${FB_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      const msg = data?.error?.message || 'Authentication failed.';
      throw new Error(msg.replace(/_/g, ' '));
    }
    return data;
  }

  async function ensureFreshToken() {
    const nowSec = Math.floor(Date.now() / 1000);
    if (state.idToken && nowSec < state.tokenExpiresAt - 60) {
      return state.idToken;
    }
    if (!state.refreshToken) throw new Error('Session expired. Please sign in again.');
    const res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FB_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: state.refreshToken })
    });
    const data = await res.json();
    if (!res.ok || !data.id_token) throw new Error('Session expired. Please sign in again.');
    state.idToken = data.id_token;
    state.refreshToken = data.refresh_token || state.refreshToken;
    state.tokenExpiresAt = nowSec + Number(data.expires_in || 3600);
    saveSession();
    return state.idToken;
  }

  async function rtdb(path, method = 'GET', body = null, useAuth = true) {
    let url = `${FB_DB_BASE}${path}.json`;
    if (useAuth && state.idToken) {
      const tok = await ensureFreshToken();
      url += `?auth=${encodeURIComponent(tok)}`;
    }
    const opts = { method, headers: { 'Content-Type': 'application/json' } };
    if (body !== null) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || `Database error (${res.status})`);
    }
    return res.json();
  }

  async function syncCatalogFromFirebase(force = false) {
    try {
      if (!force) {
        const cached = JSON.parse(sessionStorage.getItem(CATALOG_CACHE_KEY) || 'null');
        if (cached && Date.now() - cached.ts < 5 * 60 * 1000 && Array.isArray(cached.products)) {
          state.catalogProducts = cached.products;
          state.appUpdate = cached.appUpdate || null;
          return;
        }
      }
      const [gamesRaw, appUpdRaw] = await Promise.all([
        rtdb('/games', 'GET', null, Boolean(state.idToken)).catch(() => null),
        rtdb('/app_update', 'GET', null, Boolean(state.idToken)).catch(() => null)
      ]);
      if (appUpdRaw && typeof appUpdRaw === 'object') {
        state.appUpdate = appUpdRaw;
      }
      const ow30 = 500;

      const list = [
        {
          id: 'all_offerwall',
          name: 'ALL GAME PACKAGE (FULL PASS)',
          category: 'ALL GAMES',
          subtitle: '1 License unlocks ALL Offerwall games in PP RED-X',
          durationDays: 30,
          priceBDT: ow30,
          status: 'active',
          os: 'Android (Root / Spoof)',
          plans: [{ days: 30, price: ow30, label: '30 Days All-Games Package' }]
        }
      ];

      if (gamesRaw && typeof gamesRaw === 'object') {
        Object.entries(gamesRaw).forEach(([gid, g]) => {
          if (!g || g.enabled === false) return;
          const rawCat = String(g.category || '').toLowerCase();
          const isLeague = rawCat === 'league' || rawCat === 'play_league' || gid === 'gossipharbor';
          list.push({
            id: gid,
            name: g.title || gid,
            category: isLeague ? 'LEAGUE HACK' : 'SINGLE GAME',
            subtitle: g.subtitle || 'PP RED-X Mod Panel & Bypass',
            durationDays: isLeague ? 7 : 30,
            priceBDT: isLeague ? 300 : 200,
            status: 'active',
            os: g.access_mode ? `Android (${g.access_mode})` : 'Android',
            iconUrl: g.icon_url || '',
            plans: isLeague
              ? [
                  { days: 7, price: 300, label: '7 Days League Hack' },
                  { days: 30, price: 650, label: '30 Days League Hack' }
                ]
              : [{ days: 30, price: 200, label: '30 Days Single Game' }]
          });
        });

        DEFAULT_PRODUCTS.forEach((dp) => {
          if (dp.id === 'all_offerwall') return;
          if (!Object.prototype.hasOwnProperty.call(gamesRaw, dp.id)) {
            list.push(dp);
          }
        });
      }

      if (list.length > 1) {
        state.catalogProducts = list;
      }
      sessionStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify({
        ts: Date.now(),
        products: state.catalogProducts,
        appUpdate: state.appUpdate
      }));
    } catch {
      // Keep fallback catalog if public read is restricted
    }
  }

  async function pruneDeletedLicenses(uObj) {
    const gl = uObj?.game_licenses;
    if (!gl || typeof gl !== 'object') return uObj;
    const entries = Object.entries(gl);
    if (!entries.length) return uObj;

    let changed = false;
    const nextGl = { ...gl };
    await Promise.all(entries.map(async ([gid, info]) => {
      const key = String(info?.key || info?.license_key || '').trim();
      if (!key || key === 'DIRECT-ACTIVATED' || info?.source === 'web_wallet') return;
      try {
        const licObj = await rtdb(`/licenses/${key}`, 'GET');
        if (!licObj || typeof licObj !== 'object' || licObj.active === false) {
          delete nextGl[gid];
          changed = true;
        }
      } catch {
        // Keep on transient network error
      }
    }));

    if (changed) {
      uObj.game_licenses = nextGl;
      await rtdb(`/users/${state.uid}/game_licenses`, 'PUT', nextGl).catch(() => {});
    }
    return uObj;
  }

  function stopRealtimeUserStream() {
    if (userEventSource) {
      userEventSource.close();
      userEventSource = null;
    }
  }

  async function startRealtimeUserStream() {
    stopRealtimeUserStream();
    if (!state.authenticated || !state.uid || typeof EventSource === 'undefined') return;
    try {
      const tok = await ensureFreshToken();
      const streamUrl = `${FB_DB_BASE}/users/${state.uid}.json?auth=${encodeURIComponent(tok)}`;
      userEventSource = new EventSource(streamUrl);
      const handleUpdate = async (e) => {
        try {
          const payload = JSON.parse(e.data || 'null');
          if (!payload || payload.data === undefined) return;
          const activeEl = document.activeElement;
          const isTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');
          if (payload.path === '/' && payload.data && typeof payload.data === 'object') {
            state.userDoc = await pruneDeletedLicenses(payload.data);
            if (!isTyping) syncShell();
          } else if (state.userDoc) {
            await syncUserDoc();
            if (!isTyping) syncShell();
          }
        } catch {
          // Ignore malformed keep-alive frames
        }
      };
      userEventSource.addEventListener('put', handleUpdate);
      userEventSource.addEventListener('patch', handleUpdate);
    } catch {
      // Fallback safely if EventSource fails
    }
  }

  async function syncUserDoc() {
    if (!state.uid) return;
    const nowSec = Math.floor(Date.now() / 1000);
    let uObj = await rtdb(`/users/${state.uid}`, 'GET');
    if (!uObj || typeof uObj !== 'object') {
      const email = ($('#loginEmail')?.value || '').trim().toLowerCase();
      const name = ($('#loginName')?.value || email.split('@')[0] || 'User').trim();
      uObj = {
        uid: state.uid,
        email,
        display_name: name,
        bound_device_id: '',
        device_model: '',
        app_version: 'Web Portal',
        active: true,
        banned: false,
        ban_reason: '',
        allow_reset: false,
        free_resets: 1,
        wallet_balance_bdt: 0,
        created_at: nowSec,
        last_login: nowSec,
        game_licenses: {},
        deposits: {},
        wallet_history: {}
      };
      await rtdb(`/users/${state.uid}`, 'PUT', uObj);
    } else {
      if (uObj.banned || uObj.active === false) {
        throw new Error(uObj.ban_reason ? `Account Banned: ${uObj.ban_reason}` : 'This account has been disabled by Admin.');
      }
      await rtdb(`/users/${state.uid}/last_login`, 'PUT', nowSec);
    }
    state.userDoc = await pruneDeletedLicenses(uObj);
  }

  let licenseCountdownTimer = null;

  function formatRemainingDHMS(expSec) {
    const exp = Number(expSec || 0);
    if (exp === 0) return 'Lifetime';
    const diff = exp - Math.floor(Date.now() / 1000);
    if (diff <= 0) return 'Expired';
    const d = Math.floor(diff / 86400);
    const h = Math.floor((diff % 86400) / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s`;
  }

  function shortDeviceName(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    // Strip ALL-CAPS manufacturer prefix like "INFINIX MOBILITY LIMITED Infinix X689B"
    const m = s.match(/^(?:[A-Z0-9&.,-]{2,}\s+){2,}([A-Z][a-z].*)$/);
    if (m && m[1]) return m[1].trim();
    return s.replace(/^(INFINIX MOBILITY LIMITED|TECNO MOBILE LIMITED|ITEL MOBILE LIMITED|SAMSUNG ELECTRONICS|XIAOMI CORPORATION|HUAWEI TECHNOLOGIES)\s+/i, '').trim();
  }

  function getUserLicensesArray() {
    const gl = state.userDoc?.game_licenses || {};
    return Object.entries(gl).map(([gid, info]) => {
      const prod = state.catalogProducts.find((p) => p.id === gid);
      const exp = Number(info?.expires_at || 0);
      const nowSec = Math.floor(Date.now() / 1000);
      const active = exp === 0 || exp > nowSec;
      const devLabel = shortDeviceName(state.userDoc?.device_model) || (state.userDoc?.bound_device_id ? 'Android Device' : 'Unbound');
      return {
        gid,
        product: gid === 'all_offerwall' || gid === 'all' ? 'FULL OFFERWALL PACKAGE' : (prod?.name || gid.toUpperCase()),
        key: info?.key || info?.license_key || 'DIRECT-ACTIVATED',
        device: devLabel,
        expiresAt: exp,
        validity: formatRemainingDHMS(exp),
        status: active ? 'Active' : 'Expired'
      };
    });
  }

  function getPaymentsArray() {
    const deps = Object.entries(state.userDoc?.deposits || {}).map(([id, d]) => ({
      id,
      type: 'Deposit',
      method: d.method || 'bKash',
      amount: Number(d.amount || 0),
      ref: d.trx_id || '—',
      date: formatDate(d.created_at),
      status: d.status || 'PENDING'
    }));
    const hist = Object.entries(state.userDoc?.wallet_history || {}).map(([id, h]) => ({
      id,
      type: 'Purchase',
      method: 'Wallet',
      amount: Number(h.amount || 0),
      ref: h.license_key || h.item || '—',
      date: formatDate(h.created_at),
      status: 'Confirmed'
    }));
    return [...deps, ...hist].sort((a, b) => String(b.id).localeCompare(String(a.id)));
  }

  /* ========================================================================
     Landing Page Render
     ======================================================================== */
  function renderLanding() {
    const grid = $('#landingProductsGrid');
    grid.innerHTML = state.catalogProducts.slice(0, 4).map((p) => {
      const assets = getGameAssets(p.id, p.name);
      const iconSrc = p.iconUrl || assets.icon;
      return `
      <article class="product-card">
        <div class="product-art">
          <div class="product-art-bg ${assets.hasBanner ? 'has-banner' : 'product-art-bg-fallback'}"${assets.hasBanner ? ` style="background-image:url('${assets.banner}');"` : ''}></div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="badge badge-accent">${p.category}</span>
            <span class="badge">${p.durationDays} Days</span>
          </div>
          <div class="product-logo-row">
            <img src="${iconSrc}" alt="${p.name}" class="product-game-logo" />
            <div style="font-weight:800;color:#fff;font-size:15px;line-height:1.25;">${p.name}</div>
          </div>
        </div>
        <div class="product-body">
          <div style="font-size:12px;color:var(--color-text-tertiary);">${p.subtitle}</div>
          <div class="product-price">${formatBDT(p.priceBDT)} <span style="font-size:12px;font-weight:500;color:var(--color-text-tertiary);">/ ${p.durationDays}d</span></div>
          <button type="button" class="btn btn-store-view landing-buy-btn" data-id="${p.id}">
            → View Package
          </button>
        </div>
      </article>
    `;
    }).join('');

    $$('.landing-buy-btn', grid).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedProductId = btn.dataset.id;
        state.route = 'store-detail';
        enterDashboardOrLogin();
      });
    });

    const faqs = [
      ['Can I use my PP RED-X Android app account here?', 'Yes! Both the PP RED-X Android app and this web dashboard share the exact same Firebase account.'],
      ['Can I deposit now and buy a key later?', 'Yes. Deposit via bKash, Nagad, Rocket, or USDT to keep balance in your wallet and buy keys anytime from the Store.'],
      ['If I buy or redeem a key here, will it unlock in the app?', 'Yes. Keys purchased or redeemed on this web dashboard immediately update your Firebase account and unlock inside the RED-X app.'],
      ['How do I reset my bound device (HWID)?', 'Go to Profile → Connected device and click Reset HWID to unbind your old phone/emulator before logging in on a new one.']
    ];
    $('#landingFaqGrid').innerHTML = faqs.map(([q, a]) => `
      <article class="card">
        <h3 class="card-title" style="font-size:16px;">${q}</h3>
        <p class="card-subtitle" style="margin-top:8px;line-height:1.55;">${a}</p>
      </article>
    `).join('');
  }

  /* ========================================================================
     Auth & Shell Sync
     ======================================================================== */
  function syncShell() {
    const isAuth = state.authenticated && state.userDoc;
    const showDash = isAuth && state.view === 'dashboard';
    $('#landingView').classList.toggle('hidden', showDash);
    $('#dashboardView').classList.toggle('hidden', !showDash);

    // Update landing header buttons when already signed in
    const loginBtn = $('#landingLoginBtn');
    const dashBtn = $('#landingDashBtn');
    if (loginBtn) loginBtn.classList.toggle('hidden', isAuth);
    if (dashBtn) dashBtn.textContent = isAuth ? 'Go to Dashboard' : 'Dashboard';

    if (!showDash) return;

    const u = state.userDoc;
    const name = u.display_name || u.email?.split('@')[0] || 'User';
    const initials = name.slice(0, 2).toUpperCase();

    $('#walletBalanceDisplay').textContent = formatBDT(u.wallet_balance_bdt || 0);
    $('#headerAvatarInitials').textContent = initials;
    $('#dropdownAvatarInitials').textContent = initials;
    $('#dropdownUsername').textContent = name;
    $('#dropdownEmail').textContent = u.email || '';

    $$('.primary-nav .nav-tab').forEach((btn) => {
      const r = btn.dataset.route;
      const active =
        r === state.route ||
        (r === 'store' && state.route === 'store-detail') ||
        (r === 'downloads' && state.route === 'download-category') ||
        (r === 'add-credit' && state.route === 'payments');
      btn.classList.toggle('is-active', active);
    });

    renderRoute();
  }

  function parseDeepLinkFromUrl() {
    try {
      const hash = String(window.location.hash || '').replace(/^#/, '');
      const search = String(window.location.search || '').replace(/^\?/, '');
      const params = new URLSearchParams(hash.includes('=') ? hash : search);
      const pid = params.get('product');
      if (pid) return { type: 'product', id: pid };
      const aid = params.get('app');
      if (aid) return { type: 'app', id: aid };
    } catch {}
    return null;
  }

  function getShareUrl(type, id) {
    return `${window.location.origin}${window.location.pathname}#${type}=${encodeURIComponent(id)}`;
  }

  async function copyShareLink(type, id) {
    const url = getShareUrl(type, id);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast('Share link copied! Recipients go straight here after login.');
    } catch {
      showToast(url);
    }
  }

  function updateUrlHashForRoute() {
    try {
      if (state.view === 'dashboard' && state.route === 'store-detail' && state.selectedProductId) {
        history.replaceState(null, '', `#product=${encodeURIComponent(state.selectedProductId)}`);
      } else if (state.view === 'dashboard' && state.route === 'other-app-detail' && state.selectedOtherAppId) {
        history.replaceState(null, '', `#app=${encodeURIComponent(state.selectedOtherAppId)}`);
      } else if (window.location.hash && (window.location.hash.startsWith('#product=') || window.location.hash.startsWith('#app='))) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch {}
  }

  function applyDeepLink(link) {
    if (!link) return false;
    state.pendingDeepLink = null;
    if (link.type === 'product') {
      const prod = state.catalogProducts.find((x) => x.id === link.id);
      if (prod) {
        state.selectedProductId = prod.id;
        state.productConfig.days = prod.plans?.[0]?.days || 30;
        navigate('store-detail');
        return true;
      }
      state.storeFilter.category = 'ALL';
      navigate('store');
      return true;
    }
    if (link.type === 'app') {
      const apps = getOtherAppsList();
      const found = apps.find((x) => (x.id || x.name) === link.id);
      if (found) {
        state.selectedOtherAppId = found.id || found.name;
        navigate('other-app-detail');
        return true;
      }
      state.storeFilter.category = 'OTHER APPS';
      navigate('store');
      return true;
    }
    return false;
  }

  function navigate(route) {
    state.view = 'dashboard';
    state.route = route;
    saveSession();
    updateUrlHashForRoute();
    closeAllDropdowns();
    $('#mobileDrawer').classList.add('hidden');
    syncShell();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function enterDashboardOrLogin() {
    if (state.authenticated && state.userDoc) {
      state.view = 'dashboard';
      saveSession();
      syncShell();
    } else {
      $('#authModal').classList.remove('hidden');
    }
  }

  function closeAllDropdowns() {
    $('#notifMenu')?.classList.add('hidden');
    $('#accountMenu')?.classList.add('hidden');
  }

  function renderRoute() {
    const root = $('#dashContent');
    switch (state.route) {
      case 'profile': renderProfile(root); break;
      case 'add-credit': renderAddCredit(root); break;
      case 'payments': renderPayments(root); break;
      case 'store': renderStore(root); break;
      case 'store-detail': renderStoreDetail(root); break;
      case 'other-app-detail': renderOtherAppDetail(root); break;
      case 'other-apps': renderOtherApps(root); break;
      case 'downloads': renderDownloads(root); break;
      case 'download-category': renderDownloadCategory(root); break;
      case 'roadmap': renderRoadmap(root); break;
      case 'release-notes': renderReleaseNotes(root); break;
      default: renderProfile(root);
    }
  }

  /* ========================================================================
     A. PROFILE (/dashboard)
     ======================================================================== */
  function renderProfile(root) {
    const u = state.userDoc;
    const name = u.display_name || u.email?.split('@')[0] || 'User';
    const initials = name.slice(0, 2).toUpperCase();
    const licenses = getUserLicensesArray();
    const nowSec = Math.floor(Date.now() / 1000);
    const lastResetAt = Number(u.last_hwid_reset_at || 0);
    const cooldownSec = 15 * 86400;
    const secRemaining = Math.max(0, (lastResetAt + cooldownSec) - nowSec);
    const canResetNow = secRemaining === 0;
    const daysLeftReset = Math.ceil(secRemaining / 86400);
    const hwid = u.bound_device_id || '';

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">My account</h1>
          <p class="page-subtitle">Manage your PP RED-X profile, wallet, device HWID &amp; licenses.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="refreshSyncBtn">↻ Sync with App</button>
      </div>

      <div class="grid-2" style="margin-bottom:20px;">
        <!-- 1. Personal Information -->
        <section class="card" id="updateprofile">
          <div class="card-title-row">
            <span class="card-title-icon">${ICONS.user}</span>
            <h2 class="card-title">Personal information</h2>
          </div>
          <p class="card-subtitle">Your account details and information.</p>

          <div style="display:flex;align-items:center;gap:16px;margin:20px 0;">
            <div class="profile-hex">${initials}</div>
            <div>
              <div style="font-weight:700;color:#fff;font-size:16px;">${name}</div>
              <div style="font-size:13px;color:var(--color-text-tertiary);">${u.email || ''}</div>
              <div style="font-size:12px;color:var(--color-text-muted);margin-top:2px;">Member Since ${formatDate(u.created_at)}</div>
            </div>
          </div>

          <div class="grid-2" style="gap:14px;">
            <div class="field">
              <label class="field-label" for="profUser">Username</label>
              <div class="input-wrap">
                <span class="input-leading-icon">${ICONS.user}</span>
                <input class="input input-with-icon" id="profUser" type="text" value="${name}" readonly />
              </div>
            </div>
            <div class="field">
              <label class="field-label" for="profEmail">Email</label>
              <div class="input-wrap">
                <span class="input-leading-icon">${ICONS.mail}</span>
                <input class="input input-with-icon" id="profEmail" type="email" value="${u.email || ''}" readonly />
              </div>
            </div>
          </div>

          <div class="divider"></div>
          <div class="card-title-row" style="margin-bottom:2px;">
            <span class="card-title-icon">${ICONS.lock}</span>
            <h3 class="card-title" style="font-size:16px;">Change Password</h3>
          </div>
          <p class="card-subtitle" style="margin-bottom:14px;">Set a new password for both Web and PP RED-X App.</p>

          <form id="changePasswordForm" style="display:flex;flex-direction:column;gap:14px;">
            <div class="field">
              <label class="field-label" for="newPass">New Password</label>
              <div class="input-wrap">
                <span class="input-leading-icon">${ICONS.lock}</span>
                <input class="input input-with-icon input-with-action" id="newPass" type="password" placeholder="Enter new password" />
                <button type="button" class="input-action-btn toggle-pw" data-target="newPass" aria-label="Show password">${ICONS.eye}</button>
              </div>
            </div>
            <div class="field">
              <label class="field-label" for="confirmPass">Confirm Password</label>
              <div class="input-wrap">
                <span class="input-leading-icon">${ICONS.lock}</span>
                <input class="input input-with-icon input-with-action" id="confirmPass" type="password" placeholder="Confirm new password" />
                <button type="button" class="input-action-btn toggle-pw" data-target="confirmPass" aria-label="Show password">${ICONS.eye}</button>
              </div>
            </div>
            <button type="submit" class="btn btn-secondary btn-block" id="updatePwBtn" disabled>Update password</button>
          </form>
        </section>

        <!-- 2. Wallet & Account Security -->
        <section class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div class="card-title-row">
              <span class="card-title-icon">${ICONS.shield}</span>
              <h2 class="card-title">Wallet &amp; Account security</h2>
            </div>
            <p class="card-subtitle">Keep balance in your wallet and buy RED-X keys anytime.</p>

            <div class="card-muted" style="margin-top:18px;display:flex;justify-content:space-between;align-items:center;">
              <div>
                <div style="font-size:12px;color:var(--color-text-tertiary);">AVAILABLE WALLET BALANCE</div>
                <div style="font-size:28px;font-weight:800;color:#fff;margin-top:4px;">${formatBDT(u.wallet_balance_bdt || 0)}</div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="profAddCreditBtn">+ Deposit</button>
            </div>

            <div class="card-muted" style="margin-top:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:13px;color:var(--color-text-tertiary);">App &amp; Web Account Sync</span>
                <span class="badge badge-success">Active</span>
              </div>
              <div style="font-weight:700;color:#fff;margin-top:6px;">UID: ${u.uid || state.uid}</div>
              <div style="font-size:13px;color:var(--color-text-tertiary);">Use the same email and password inside the PP RED-X APK.</div>
            </div>
          </div>

          <div class="card-muted" style="margin-top:16px;">
            <div style="font-weight:700;color:#fff;">Ready to unlock games?</div>
            <div style="font-size:12px;color:var(--color-text-tertiary);margin:4px 0 12px;">
              Buy All-Games Package (৳500 / 30d) or Single Game (৳200 / 30d) using your wallet balance.
            </div>
            <button type="button" class="btn btn-outline-accent btn-block" id="profOpenStoreBtn">Browse RED-X Store →</button>
          </div>
        </section>

        <!-- 3. Connected Device -->
        <section class="card">
          <div class="card-title-row">
            <span class="card-title-icon">${ICONS.monitor}</span>
            <h2 class="card-title">Connected device</h2>
          </div>
          <p class="card-subtitle">Your bound Android phone or emulator hardware ID.</p>

          <div class="hwid-grid">
            <div class="card-muted">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <div style="display:flex;align-items:center;gap:8px;">
                  ${ICONS.phone}
                  <strong style="color:#fff;">${shortDeviceName(u.device_model) || 'Not Bound Yet'}</strong>
                </div>
                <span class="badge ${hwid ? 'badge-success' : 'badge-warning'}">
                  ${hwid ? 'Linked' : 'Unbound'}
                </span>
              </div>
              <div class="field">
                <label class="field-label" for="hwidField">Bound Device ID (HWID)</label>
                <div style="display:flex;gap:8px;">
                  <input class="input" id="hwidField" type="text" value="${hwid || '—'}" readonly />
                  <button type="button" class="btn btn-secondary btn-sm" id="copyHwidBtn" ${hwid ? '' : 'disabled'}>Copy</button>
                </div>
              </div>
            </div>

            <div class="card-muted" style="display:flex;flex-direction:column;justify-content:space-between;text-align:center;">
              <div style="font-size:12px;color:var(--color-text-tertiary);">HWID Reset (15-Day Rule)</div>
              <div style="font-size:26px;font-weight:800;color:var(--color-accent-primary);margin:8px 0;">${canResetNow ? '1 Ready' : `${daysLeftReset}d left`}</div>
              <button type="button" class="btn btn-primary btn-block btn-sm" id="resetHwidBtn" ${(!hwid || !canResetNow) ? 'disabled' : ''}>
                ${canResetNow ? 'Reset HWID' : `Wait ${daysLeftReset}d`}
              </button>
            </div>
          </div>
          <p style="margin:12px 0 0;font-size:12px;color:var(--color-text-muted);">
            You can reset your bound HWID once every 15 days. Contact @Blackmoney54 for emergency support.
          </p>
        </section>

        <!-- 4. Redeem Product -->
        <section class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
              <div>
                <div class="card-title-row">
                  <span class="card-title-icon">${ICONS.key}</span>
                  <h2 class="card-title">Redeem product</h2>
                </div>
                <p class="card-subtitle">Activate an existing PP RED-X key on your account.</p>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" id="howRedeemBtn">How does it work?</button>
            </div>

            <form id="redeemForm" style="margin-top:18px;display:flex;flex-direction:column;gap:12px;">
              <div class="field">
                <label class="field-label" for="redeemKeyInput">Enter Your Product Key</label>
                <div class="input-wrap">
                  <span class="input-leading-icon">${ICONS.key}</span>
                  <input class="input input-with-icon" id="redeemKeyInput" type="text" placeholder="Enter your activation key (e.g. PPREDX-XXXX)" style="text-transform:uppercase;" />
                </div>
              </div>
              <button type="submit" class="btn btn-primary btn-block" id="activateProductBtn" disabled>Activate product</button>
            </form>
          </div>

          <div class="card-muted" style="margin-top:16px;">
            <div style="font-weight:700;color:#fff;font-size:13px;">Instant App Unlock</div>
            <div style="font-size:12px;color:var(--color-text-tertiary);margin-top:2px;">
              Redeemed keys immediately sync to your PP RED-X Android app.
            </div>
          </div>
        </section>
      </div>

      <!-- 5. My Licenses Table -->
      <section class="card" id="keys_activated">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <img src="assets/gift_key_box.png" alt="Licenses" style="width:38px;height:38px;object-fit:contain;flex-shrink:0;" />
            <div>
              <h2 class="card-title">My RED-X licenses</h2>
              <p class="card-subtitle">Active game unlocks synced with your Android app</p>
            </div>
          </div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Product / Game</th>
                <th>License key</th>
                <th>Device</th>
                <th>Validity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${licenses.length === 0 ? `
                <tr>
                  <td colspan="6" style="text-align:center;color:var(--color-text-tertiary);padding:24px;">
                    No active licenses yet. Redeem a key above or buy a package from the Store.
                  </td>
                </tr>
              ` : licenses.map((lic) => {
                const licIcon = getGameAssets(lic.gid, lic.product).icon;
                return `
                <tr>
                  <td data-label="Product">
                    <div style="display:flex;align-items:center;gap:10px;text-align:left;">
                      <img src="${licIcon}" alt="${lic.product}" style="width:32px;height:32px;border-radius:8px;object-fit:cover;border:1px solid var(--color-border-pill);flex-shrink:0;" />
                      <div>
                        <div style="font-weight:700;color:#fff;">${lic.product}</div>
                        <div style="font-size:12px;color:var(--color-text-tertiary);">Subscription</div>
                      </div>
                    </div>
                  </td>
                  <td data-label="License Key">
                    <div style="display:inline-flex;align-items:center;gap:8px;">
                      <code style="background:var(--color-surface-muted);padding:4px 8px;border-radius:6px;border:1px solid var(--color-border-input);color:#fff;white-space:nowrap;">${lic.key}</code>
                      <button type="button" class="btn btn-secondary btn-sm copy-lic-btn" data-key="${lic.key}">Copy</button>
                    </div>
                  </td>
                  <td data-label="Device"><span style="display:inline-flex;align-items:center;gap:6px;">${ICONS.phone} ${lic.device}</span></td>
                  <td data-label="Validity"><span style="display:inline-flex;align-items:center;gap:6px;">${ICONS.clock} <span class="lic-countdown" data-exp="${lic.expiresAt}" style="font-variant-numeric:tabular-nums;">${lic.validity}</span></span></td>
                  <td data-label="Status">
                    <span class="badge ${lic.status === 'Active' ? 'badge-success' : 'badge-danger'}">
                      ● ${lic.status}
                    </span>
                  </td>
                  <td data-label="Actions">
                    <button type="button" class="btn btn-outline-accent btn-sm" onclick="window.__goDownloads()">Open App / Downloads</button>
                  </td>
                </tr>
              `;
              }).join('')}
            </tbody>
          </table>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;font-size:13px;color:var(--color-text-tertiary);">
          <span>Your licenses are linked to your PP RED-X account.</span>
          <strong>${licenses.length} ${licenses.length === 1 ? 'license' : 'licenses'}</strong>
        </div>
      </section>
    `;

    window.__goDownloads = () => navigate('downloads');
    $('#profAddCreditBtn', root).addEventListener('click', () => navigate('add-credit'));
    $('#profOpenStoreBtn', root).addEventListener('click', () => navigate('store'));

    $('#refreshSyncBtn', root).addEventListener('click', async () => {
      try {
        await syncUserDoc();
        showToast('Synced with PP RED-X server.');
        syncShell();
      } catch (err) {
        showToast(err.message);
      }
    });

    $$('.toggle-pw', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = $(`#${btn.dataset.target}`, root);
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        btn.innerHTML = showing ? ICONS.eye : ICONS.eyeOff;
        btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
      });
    });

    const newPass = $('#newPass', root);
    const confirmPass = $('#confirmPass', root);
    const updatePwBtn = $('#updatePwBtn', root);
    const checkPw = () => {
      updatePwBtn.disabled = !(newPass.value.length >= 6 && newPass.value === confirmPass.value);
    };
    newPass.addEventListener('input', checkPw);
    confirmPass.addEventListener('input', checkPw);

    $('#changePasswordForm', root).addEventListener('submit', async (e) => {
      e.preventDefault();
      updatePwBtn.disabled = true;
      try {
        const tok = await ensureFreshToken();
        const res = await fbAuthRequest('accounts:update', {
          idToken: tok,
          password: newPass.value,
          returnSecureToken: true
        });
        state.idToken = res.idToken || tok;
        state.refreshToken = res.refreshToken || state.refreshToken;
        saveSession();
        newPass.value = '';
        confirmPass.value = '';
        showToast('Password updated for both Web and App!');
      } catch (err) {
        showToast(err.message);
      }
    });

    $('#copyHwidBtn', root).addEventListener('click', () => copyText(hwid, 'Device ID copied'));
    $('#resetHwidBtn', root).addEventListener('click', async () => {
      if (!hwid || !canResetNow) return;
      try {
        const ts = Math.floor(Date.now() / 1000);
        await rtdb(`/users/${state.uid}/bound_device_id`, 'PUT', '');
        await rtdb(`/users/${state.uid}/bound_hw_root`, 'PUT', '');
        await rtdb(`/users/${state.uid}/bound_hw_unpriv`, 'PUT', '');
        await rtdb(`/users/${state.uid}/device_model`, 'PUT', '');
        await rtdb(`/users/${state.uid}/last_hwid_reset_at`, 'PUT', ts);
        await syncUserDoc();
        showToast('HWID reset complete! Next reset available in 15 days.');
        renderProfile(root);
      } catch (err) {
        showToast(err.message);
      }
    });

    const redeemInput = $('#redeemKeyInput', root);
    const activateBtn = $('#activateProductBtn', root);
    if (state.pendingRedeemKey) {
      redeemInput.value = state.pendingRedeemKey;
      state.redeemDraft = state.pendingRedeemKey;
      state.pendingRedeemKey = '';
      activateBtn.disabled = redeemInput.value.trim().length < 4;
    } else if (state.redeemDraft) {
      redeemInput.value = state.redeemDraft;
      activateBtn.disabled = redeemInput.value.trim().length < 4;
    }
    if (licenseCountdownTimer) {
      clearInterval(licenseCountdownTimer);
      licenseCountdownTimer = null;
    }
    const tickCountdowns = () => {
      const nodes = $$('.lic-countdown[data-exp]', root);
      if (!nodes.length || !document.body.contains(root)) {
        if (licenseCountdownTimer) { clearInterval(licenseCountdownTimer); licenseCountdownTimer = null; }
        return;
      }
      nodes.forEach((el) => {
        el.textContent = formatRemainingDHMS(el.dataset.exp);
      });
    };
    if ($$('.lic-countdown[data-exp]', root).length) {
      licenseCountdownTimer = setInterval(tickCountdowns, 1000);
    }
    redeemInput.addEventListener('input', () => {
      state.redeemDraft = redeemInput.value;
      activateBtn.disabled = redeemInput.value.trim().length < 4;
    });

    $('#redeemForm', root).addEventListener('submit', async (e) => {
      e.preventDefault();
      const rl = checkClientRateLimit('redeem_key', 6, 120);
      if (!rl.ok) {
        showToast(`Too many redeem attempts. Wait ${rl.waitSec}s.`);
        return;
      }
      const key = redeemInput.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (!key) return;
      activateBtn.disabled = true;
      activateBtn.textContent = 'Activating...';
      try {
        const lic = await rtdb(`/licenses/${key}`, 'GET');
        if (!lic || typeof lic !== 'object') {
          throw new Error('Redeem key not found. Check your code.');
        }
        if (lic.active === false) {
          throw new Error('This license key has been disabled.');
        }
        const usedMap = lic.used_devices || {};
        const maxDev = Math.max(1, Number(lic.max_devices || 1));
        const usedByOther = lic.redeemed === true && lic.redeemed_by && lic.redeemed_by !== state.uid && maxDev <= 1;
        if (usedByOther || (lic.redeemed && Object.keys(usedMap).length >= maxDev && !usedMap[state.uid])) {
          throw new Error('This key has already been redeemed by another account.');
        }

        const nowSec = Math.floor(Date.now() / 1000);
        const days = Number(lic.duration_days || 30);
        const expiresAt = days > 0 ? nowSec + days * 86400 : 0;
        const allowed = Array.isArray(lic.allowed_games)
          ? lic.allowed_games
          : String(lic.allowed_games || 'all_offerwall').split(',').map((s) => s.trim()).filter(Boolean);

        const nextGameLicenses = { ...(u.game_licenses || {}) };
        allowed.forEach((gid) => {
          nextGameLicenses[gid] = {
            key,
            activated_at: nowSec,
            expires_at: expiresAt,
            duration_days: days
          };
        });

        await rtdb(`/licenses/${key}/redeemed`, 'PUT', true);
        await rtdb(`/licenses/${key}/redeemed_by`, 'PUT', state.uid);
        await rtdb(`/licenses/${key}/redeemed_email`, 'PUT', u.email || '');
        await rtdb(`/licenses/${key}/redeemed_at`, 'PUT', nowSec);
        await rtdb(`/licenses/${key}/used_devices/${state.uid}`, 'PUT', {
          uid: state.uid,
          email: u.email || '',
          redeemed_at: nowSec
        });
        await rtdb(`/users/${state.uid}/game_licenses`, 'PUT', nextGameLicenses);

        state.redeemDraft = '';
        await syncUserDoc();
        showToast(`Key ${key} activated! Unlocked in PP RED-X App.`);
        renderProfile(root);
      } catch (err) {
        showToast(err.message);
        activateBtn.disabled = false;
        activateBtn.textContent = 'Activate product';
      }
    });

    $('#howRedeemBtn', root).addEventListener('click', () => {
      openModal('How key redemption works', `
        <p style="color:var(--color-text-tertiary);font-size:14px;line-height:1.6;margin-top:0;">
          1. Enter your <code>PPREDX-XXXX-XXXX</code> key (or buy one from Store using your Wallet).<br/>
          2. Click <strong>Activate product</strong>.<br/>
          3. Your game license saves directly to your Firebase account and unlocks automatically in the PP RED-X Android app.
        </p>
      `);
    });

    $$('.copy-lic-btn', root).forEach((b) => b.addEventListener('click', () => copyText(b.dataset.key, 'License key copied')));
  }

  /* ========================================================================
     B. ADD CREDIT / DEPOSIT (/dashboard/add-credit)
     ======================================================================== */
  function renderAddCredit(root) {
    const ac = state.addCredit;
    const suggested = [50, 100, 200, 500, 1000, 2000];
    const methods = [
      { id: 'bKash', label: 'bKash Personal (Auto-Verify)', icon: 'assets/pay_bkash.png' },
      { id: 'Nagad', label: 'Nagad Personal (Auto-Verify)', icon: 'assets/pay_nagad.png' },
      { id: 'Rocket', label: 'Rocket Personal (Auto-Verify)', icon: 'assets/pay_rocket.png' },
      { id: 'Binance', label: 'Binance Pay / USDT (Telegram Admin)', icon: 'assets/pay_binance.svg' },
      { id: 'TelegramStars', label: 'Telegram Stars (Telegram Admin)', icon: 'assets/pay_tg_stars.svg' }
    ];
    const payNumber = state.gatewayNumbers[ac.method] || '';
    const isAdminContact = ac.method === 'Binance' || ac.method === 'TelegramStars';

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Add credit (Deposit)</h1>
          <p class="page-subtitle">Deposit to your wallet now and buy RED-X keys anytime.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="viewPayHistBtn">View history →</button>
      </div>

      <div class="stepper">
        <div class="step-item ${ac.step === 1 ? 'is-active' : ac.step > 1 ? 'is-done' : ''}">
          <span class="step-num">1</span>
          <div><strong>Amount</strong><div class="step-sub" style="font-size:12px;color:var(--color-text-tertiary);">Select BDT amount</div></div>
        </div>
        <div class="step-item ${ac.step === 2 ? 'is-active' : ac.step > 2 ? 'is-done' : ''}">
          <span class="step-num">2</span>
          <div><strong>Payment</strong><div class="step-sub" style="font-size:12px;color:var(--color-text-tertiary);">bKash / Nagad / Rocket / Binance / Stars</div></div>
        </div>
        <div class="step-item ${ac.step === 3 ? 'is-active' : ''}">
          <span class="step-num">3</span>
          <div><strong>Confirm</strong><div class="step-sub" style="font-size:12px;color:var(--color-text-tertiary);">${isAdminContact ? 'Telegram Pay' : 'Auto-Verify TrxID'}</div></div>
        </div>
      </div>

      <div class="grid-2" style="grid-template-columns:1.35fr 0.65fr;">
        <section class="card">
          ${ac.step === 1 ? `
            <h2 class="card-title">How much do you want to deposit?</h2>
            <p class="card-subtitle">Minimum deposit: ৳ 50.00</p>
            <div class="field" style="margin:18px 0;">
              <label class="field-label" for="creditAmountInput">Amount (BDT ৳)</label>
              <input class="input" id="creditAmountInput" type="number" min="50" step="10" value="${ac.amount}" style="font-size:20px;font-weight:800;" />
            </div>
            <div style="font-size:13px;font-weight:600;color:var(--color-text-tertiary);margin-bottom:10px;">Quick amounts</div>
            <div class="amount-grid">
              ${suggested.map((amt) => `
                <button type="button" class="choice-card amt-btn ${Number(ac.amount) === amt ? 'is-selected' : ''}" data-amt="${amt}">
                  <span>৳ ${amt}</span>
                  ${Number(ac.amount) === amt ? '<span style="color:var(--color-accent-primary);">✓</span>' : ''}
                </button>
              `).join('')}
            </div>
          ` : ac.step === 2 ? `
            <h2 class="card-title">Choose payment method</h2>
            <p class="card-subtitle">Select your preferred gateway. Numbers &amp; instructions appear on the next step.</p>
            <div style="display:flex;flex-direction:column;gap:10px;margin-top:18px;">
              ${methods.map((m) => `
                <button type="button" class="choice-card method-btn ${ac.method === m.id ? 'is-selected' : ''}" data-method="${m.id}">
                  <span style="display:flex;align-items:center;gap:10px;">
                    ${m.icon ? `<img src="${m.icon}" alt="${m.id}" style="width:26px;height:26px;border-radius:6px;object-fit:contain;" />` : `<span style="font-weight:800;color:var(--color-accent-primary);">${m.id === 'TelegramStars' ? '★' : 'USDT'}</span>`}
                    <span>${m.label}</span>
                  </span>
                  ${ac.method === m.id ? '<span style="color:var(--color-accent-primary);">●</span>' : ''}
                </button>
              `).join('')}
            </div>
          ` : isAdminContact ? `
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:4px;">
              ${methods.find((m) => m.id === ac.method)?.icon ? `<img src="${methods.find((m) => m.id === ac.method).icon}" alt="${ac.method}" style="width:32px;height:32px;border-radius:7px;object-fit:contain;" />` : ''}
              <h2 class="card-title">Pay via ${ac.method === 'TelegramStars' ? 'Telegram Stars' : 'Binance Pay / USDT'}</h2>
            </div>
            <p class="card-subtitle">Message our Telegram Admin to pay <strong>${formatBDT(ac.amount)}</strong> via ${ac.method === 'TelegramStars' ? 'Telegram Stars' : 'Binance Pay'} and get instant wallet credit.</p>
            <div class="card-muted" style="margin:16px 0;display:flex;flex-direction:column;gap:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                <div>
                  <div style="font-size:12px;color:var(--color-text-tertiary);">TELEGRAM ADMIN ID</div>
                  <div style="font-size:20px;font-weight:800;color:#fff;margin-top:2px;">${ADMIN_TG_HANDLE}</div>
                </div>
                <div style="display:flex;gap:8px;">
                  <button type="button" class="btn btn-secondary btn-sm" id="copyTgBtn">Copy ID</button>
                  <a href="${ADMIN_TG_URL}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Message on Telegram →</a>
                </div>
              </div>
              <div style="font-size:13px;color:var(--color-text-tertiary);line-height:1.6;">
                • Send your account email (<strong>${state.userDoc?.email || ''}</strong>) and deposit amount (<strong>${formatBDT(ac.amount)}</strong>) to <strong>${ADMIN_TG_HANDLE}</strong>.<br/>
                • Once you pay via ${ac.method === 'TelegramStars' ? 'Telegram Stars' : 'Binance Pay'}, your wallet balance updates immediately.
              </div>
            </div>
          ` : `
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:4px;">
              ${methods.find((m) => m.id === ac.method)?.icon ? `<img src="${methods.find((m) => m.id === ac.method).icon}" alt="${ac.method}" style="width:32px;height:32px;border-radius:7px;object-fit:contain;" />` : ''}
              <h2 class="card-title">Send Money via ${ac.method} (Auto-Approve)</h2>
            </div>
            <p class="card-subtitle">Send exact <strong>${formatBDT(ac.amount)}</strong> to the ${ac.method} Personal number below, then enter your TrxID.</p>

            <div class="card-muted" style="margin:16px 0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-color:var(--color-border-amber);">
              <div>
                <div style="font-size:11px;font-weight:700;color:var(--color-accent-text);text-transform:uppercase;">${ac.method} Send Money Number</div>
                <div style="font-size:22px;font-weight:800;color:#fff;margin-top:2px;" id="payNumDisplay">${payNumber || 'Contact @Blackmoney54 if offline'}</div>
              </div>
              ${payNumber ? `<button type="button" class="btn btn-secondary btn-sm" id="copyPayNumBtn">Copy Number</button>` : ''}
            </div>

            <div class="card-muted" style="display:flex;flex-direction:column;gap:12px;">
              <div class="field">
                <label class="field-label" for="depSenderInput">Sender Number</label>
                <input class="input" id="depSenderInput" type="text" value="${ac.senderNumber}" placeholder="01XXXXXXXXX" />
              </div>
              <div class="field">
                <label class="field-label" for="depTrxInput">Transaction ID (TrxID)</label>
                <input class="input" id="depTrxInput" type="text" value="${ac.trxId}" placeholder="e.g. BL94X28K90" style="text-transform:uppercase;" />
              </div>
              <button type="button" class="btn btn-primary btn-block" id="submitDepositBtn">Verify &amp; Auto-Credit Wallet</button>
            </div>
          `}
        </section>

        <aside class="card" style="height:fit-content;">
          <h2 class="card-title">Deposit summary</h2>
          <div class="divider"></div>
          <div style="display:flex;flex-direction:column;gap:10px;font-size:14px;">
            <div style="display:flex;justify-content:space-between;">
              <span style="color:var(--color-text-tertiary);">Current wallet</span>
              <strong>${formatBDT(state.userDoc?.wallet_balance_bdt || 0)}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;">
              <span style="color:var(--color-text-tertiary);">Deposit amount</span>
              <strong>${formatBDT(ac.amount)}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;">
              <span style="color:var(--color-text-tertiary);">Gateway</span>
              <strong>${ac.method}</strong>
            </div>
            <div class="divider" style="margin:6px 0;"></div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-weight:700;color:#fff;">Total to credit</span>
              <span style="font-size:22px;font-weight:800;color:var(--color-accent-primary);">${formatBDT(ac.amount)}</span>
            </div>
          </div>
          <div style="display:flex;gap:10px;margin-top:18px;">
            ${ac.step > 1 ? '<button type="button" class="btn btn-secondary btn-block" id="stepBackBtn">Back</button>' : ''}
            ${ac.step < 3 ? '<button type="button" class="btn btn-primary btn-block" id="stepNextBtn">Continue →</button>' : ''}
          </div>
          <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--color-border-subtle);font-size:12px;color:var(--color-text-tertiary);line-height:1.5;">
            <strong style="color:var(--color-status-warning);">Non-Refundable</strong> • PP RED-X is a <strong style="color:#fff;">Root Service</strong> (rooted Android / emulator required).
            <button type="button" id="depTermsBtn" style="background:none;border:none;padding:0;color:var(--color-accent-text);text-decoration:underline;cursor:pointer;font-size:12px;">Terms &amp; Conditions</button>
          </div>
        </aside>
      </div>
    `;

    $('#viewPayHistBtn', root).addEventListener('click', () => navigate('payments'));
    $('#depTermsBtn', root)?.addEventListener('click', openTermsModal);

    if (ac.step === 1) {
      $('#creditAmountInput', root).addEventListener('input', (e) => {
        ac.amount = Math.max(50, Number(e.target.value) || 50);
      });
      $$('.amt-btn', root).forEach((b) => {
        b.addEventListener('click', () => {
          ac.amount = Number(b.dataset.amt);
          renderAddCredit(root);
        });
      });
    }

    if (ac.step === 2) {
      $$('.method-btn', root).forEach((b) => {
        b.addEventListener('click', () => {
          ac.method = b.dataset.method;
          renderAddCredit(root);
        });
      });
    }

    if (ac.step === 3 && isAdminContact) {
      $('#copyTgBtn', root)?.addEventListener('click', () => copyText(ADMIN_TG_HANDLE, 'Telegram ID copied'));
    }

    if (ac.step === 3 && !isAdminContact) {
      $('#copyPayNumBtn', root)?.addEventListener('click', () => copyText(payNumber, `${ac.method} number copied`));
      $('#depSenderInput', root).addEventListener('input', (e) => { ac.senderNumber = e.target.value; });
      $('#depTrxInput', root).addEventListener('input', (e) => { ac.trxId = e.target.value.toUpperCase(); });
      $('#submitDepositBtn', root).addEventListener('click', async () => {
        const trx = ac.trxId.trim().toUpperCase();
        if (trx.length < 5) {
          showToast('Please enter a valid Transaction ID (TrxID).');
          return;
        }
        const alreadyUsedLocal = Object.values(state.userDoc?.deposits || {}).some(
          (d) => String(d?.trx_id || '').toUpperCase() === trx && d?.status === 'Confirmed'
        );
        if (alreadyUsedLocal) {
          showToast('This TrxID has already been used.');
          return;
        }
        const rl = checkClientRateLimit('verify_deposit', 5, 120);
        if (!rl.ok) {
          showToast(`Too many deposit checks. Wait ${rl.waitSec}s.`);
          return;
        }
        const btn = $('#submitDepositBtn', root);
        btn.disabled = true;
        btn.textContent = 'Verifying TrxID...';
        try {
          const depId = `DEP_${Date.now()}`;
          const nowSec = Math.floor(Date.now() / 1000);
          const u = state.userDoc;
          const gwRes = await fetch(`${WORKER_API}/api/gateway/verify-deposit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              depId,
              trxId: trx,
              amount: Number(ac.amount),
              coins: Number(ac.amount),
              method: ac.method,
              uid: state.uid,
              email: u.email || '',
              name: u.display_name || ''
            })
          });
          const gwData = await gwRes.json().catch(() => ({}));

          if (gwRes.ok && gwData.ok) {
            const newBal = Number((Number(u.wallet_balance_bdt || 0) + Number(ac.amount)).toFixed(2));
            await rtdb(`/users/${state.uid}/wallet_balance_bdt`, 'PUT', newBal);
            await rtdb(`/users/${state.uid}/deposits/${depId}`, 'PUT', {
              id: depId,
              uid: state.uid,
              email: u.email || '',
              method: ac.method,
              amount: Number(ac.amount),
              sender: ac.senderNumber.trim(),
              trx_id: trx,
              status: 'Confirmed',
              created_at: nowSec
            });
            await syncUserDoc();
            ac.step = 1;
            ac.trxId = '';
            showToast(`Auto-approved! ${formatBDT(ac.amount)} added to your wallet.`);
            navigate('payments');
          } else {
            throw new Error(gwData.error || 'TrxID not matched yet. Wait 10s after Send Money and retry.');
          }
        } catch (err) {
          showToast(err.message);
          btn.disabled = false;
          btn.textContent = 'Verify & Auto-Credit Wallet';
        }
      });
    }

    $('#stepBackBtn', root)?.addEventListener('click', () => { ac.step = Math.max(1, ac.step - 1); renderAddCredit(root); });
    $('#stepNextBtn', root)?.addEventListener('click', () => { ac.step = Math.min(3, ac.step + 1); renderAddCredit(root); });
  }

  /* ========================================================================
     C. PAYMENT HISTORY (/dashboard/history/payments)
     ======================================================================== */
  function renderPayments(root) {
    const f = state.paymentFilter;
    const all = getPaymentsArray();
    const filtered = all.filter((p) => {
      if (f.method !== 'all' && p.method !== f.method) return false;
      if (f.status !== 'all' && p.status !== f.status) return false;
      if (f.search && !p.ref.toLowerCase().includes(f.search.toLowerCase()) && !p.id.toLowerCase().includes(f.search.toLowerCase())) return false;
      return true;
    });

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Payment &amp; Deposit history</h1>
          <p class="page-subtitle">Track your wallet deposits and key purchases</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="backToTopupBtn">+ Add Credit</button>
      </div>

      <section class="card">
        <div class="grid-3" style="margin-bottom:16px;">
          <select class="select" id="fMethod" aria-label="Filter by method">
            <option value="all">All methods</option>
            <option value="bKash" ${f.method === 'bKash' ? 'selected' : ''}>bKash</option>
            <option value="Nagad" ${f.method === 'Nagad' ? 'selected' : ''}>Nagad</option>
            <option value="Rocket" ${f.method === 'Rocket' ? 'selected' : ''}>Rocket</option>
            <option value="USDT" ${f.method === 'USDT' ? 'selected' : ''}>USDT</option>
            <option value="Wallet" ${f.method === 'Wallet' ? 'selected' : ''}>Wallet Purchase</option>
          </select>
          <select class="select" id="fStatus" aria-label="Filter by status">
            <option value="all">All statuses</option>
            <option value="Confirmed" ${f.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
            <option value="PENDING" ${f.status === 'PENDING' ? 'selected' : ''}>PENDING</option>
            <option value="Rejected" ${f.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
          </select>
          <input class="input" id="fSearch" type="search" value="${f.search}" placeholder="Search TrxID or license key..." />
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Type</th>
                <th>Method</th>
                <th>Amount</th>
                <th>TrxID / Key</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0 ? `
                <tr><td colspan="7" style="text-align:center;color:var(--color-text-tertiary);padding:24px;">No transactions found.</td></tr>
              ` : filtered.slice(0, f.pageSize).map((p) => `
                <tr>
                  <td data-label="ID"><strong>${p.id}</strong></td>
                  <td data-label="Type">${p.type}</td>
                  <td data-label="Method">${p.method}</td>
                  <td data-label="Amount"><strong>${formatBDT(p.amount)}</strong></td>
                  <td data-label="TrxID / Key">
                    <div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <code>${escHtml(p.ref)}</code>
                      ${p.type === 'Purchase' && p.ref && p.ref !== '—' ? `<button type="button" class="btn btn-secondary btn-sm copy-hist-key-btn" data-key="${escHtml(p.ref)}" style="padding:2px 8px;font-size:11px;">Copy</button>` : ''}
                    </div>
                  </td>
                  <td data-label="Date">${p.date}</td>
                  <td data-label="Status">
                    <span class="badge ${p.status === 'Confirmed' ? 'badge-success' : p.status === 'PENDING' ? 'badge-warning' : 'badge-danger'}">
                      ${p.status}
                    </span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;

    $('#backToTopupBtn', root).addEventListener('click', () => navigate('add-credit'));
    $$('.copy-hist-key-btn', root).forEach((b) => {
      b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(b.dataset.key); } catch {}
        showToast(`Copied ${b.dataset.key}`);
      });
    });
    $('#fMethod', root).addEventListener('change', (e) => { f.method = e.target.value; renderPayments(root); });
    $('#fStatus', root).addEventListener('change', (e) => { f.status = e.target.value; renderPayments(root); });
    $('#fSearch', root).addEventListener('input', (e) => { f.search = e.target.value; renderPayments(root); });
  }

  /* ========================================================================
     D. STORE & KEY PURCHASE
     ======================================================================== */
  function escHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function getOtherAppsList() {
    const rawMap = (state.appUpdate && state.appUpdate.other_apps) || {};
    return Object.values(rawMap).filter((a) => a && a.enabled !== false);
  }

  function renderOtherAppCardHtml(a) {
    const meta = [a.category || 'App', a.version, a.size].filter(Boolean).join(' • ');
    return `
      <article class="card other-app-card" style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="${escHtml(a.logo_url || 'assets/ic_pp_watermark.png')}" alt="${escHtml(a.name)}" style="width:56px;height:56px;border-radius:14px;object-fit:cover;background:#11151a;border:1px solid var(--color-border-subtle);flex-shrink:0;" onerror="this.src='assets/ic_pp_watermark.png'" />
          <div style="min-width:0;flex:1;">
            <strong style="font-size:16px;color:#fff;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(a.name || 'App')}</strong>
            <div style="font-size:12px;color:var(--color-text-muted);margin-top:3px;">${escHtml(meta)}</div>
          </div>
        </div>
        ${a.description ? `<p style="margin:0;font-size:13px;color:var(--color-text-secondary);line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${escHtml(a.description)}</p>` : ''}
        <button type="button" class="btn btn-store-view open-other-app-btn" data-id="${escHtml(a.id || a.name)}" style="margin-top:auto;">→ View App</button>
      </article>
    `;
  }

  function bindOtherAppCards(root) {
    $$('.open-other-app-btn', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedOtherAppId = b.dataset.id;
        navigate('other-app-detail');
      });
    });
  }

  function renderStore(root) {
    const sf = state.storeFilter;
    const freeApps = getOtherAppsList();
    const isOtherMode = sf.category === 'OTHER APPS';
    let items = isOtherMode ? [] : state.catalogProducts.filter((p) => {
      if (sf.category === 'SINGLE GAME' && p.category !== 'SINGLE GAME' && p.category !== 'ALL GAMES') return false;
      if (sf.category === 'LEAGUE HACK' && p.category !== 'LEAGUE HACK') return false;
      if (sf.search && !p.name.toLowerCase().includes(sf.search.toLowerCase())) return false;
      return true;
    });
    const filteredFreeApps = isOtherMode
      ? freeApps.filter((a) => !sf.search || String(a.name || '').toLowerCase().includes(sf.search.toLowerCase()))
      : [];

    if (sf.sort === 'az') items.sort((a, b) => a.name.localeCompare(b.name));
    if (sf.sort === 'low') items.sort((a, b) => a.priceBDT - b.priceBDT);
    if (sf.sort === 'high') items.sort((a, b) => b.priceBDT - a.priceBDT);

    const owCount = state.catalogProducts.filter((p) => p.category === 'SINGLE GAME' || p.category === 'ALL GAMES').length;
    const lgCount = state.catalogProducts.filter((p) => p.category === 'LEAGUE HACK').length;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title" style="display:flex;align-items:center;gap:10px;">${ICONS.store} PP RED-X Store</h1>
          <p class="page-subtitle">Buy Full Package or Single Game keys using your Wallet balance.</p>
        </div>
        <span class="badge badge-accent">${state.catalogProducts.length} products available</span>
      </div>

      <div class="store-cat-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-bottom:22px;">
        <button type="button" class="category-banner ${sf.category === 'ALL' ? 'is-active' : ''}" data-cat="ALL">
          <div class="cat-eyebrow" style="font-size:11px;font-weight:700;color:${sf.category === 'ALL' ? 'var(--color-accent-text)' : 'var(--color-text-tertiary)'};">CATEGORY</div>
          <div class="cat-title" style="font-size:16px;font-weight:800;color:#fff;margin-top:4px;">ALL PACKAGES</div>
          <div class="cat-count" style="font-size:12px;color:var(--color-text-tertiary);margin-top:4px;">${state.catalogProducts.length} total items</div>
        </button>

        <button type="button" class="category-banner ${sf.category === 'SINGLE GAME' ? 'is-active' : ''}" data-cat="SINGLE GAME">
          <div class="cat-eyebrow" style="font-size:11px;font-weight:700;color:${sf.category === 'SINGLE GAME' ? 'var(--color-accent-text)' : 'var(--color-text-tertiary)'};">OFFERWALL</div>
          <div class="cat-title" style="font-size:16px;font-weight:800;color:#fff;margin-top:4px;display:flex;align-items:center;gap:8px;">
            <img src="assets/all_games_logo.png" alt="Offerwall Games" style="width:22px;height:22px;border-radius:6px;object-fit:cover;flex-shrink:0;" />
            <span>OFFERWALL GAMES HACK</span>
          </div>
          <div class="cat-count" style="font-size:12px;color:var(--color-text-tertiary);margin-top:4px;">${owCount} games available</div>
        </button>

        <button type="button" class="category-banner ${sf.category === 'LEAGUE HACK' ? 'is-active' : ''}" data-cat="LEAGUE HACK">
          <div class="cat-eyebrow" style="font-size:11px;font-weight:700;color:${sf.category === 'LEAGUE HACK' ? 'var(--color-accent-text)' : 'var(--color-text-tertiary)'};">LEAGUE</div>
          <div class="cat-title" style="font-size:16px;font-weight:800;color:#fff;margin-top:4px;display:flex;align-items:center;gap:8px;">
            <img src="assets/pp_logo.png" alt="Play Point" style="width:22px;height:22px;border-radius:6px;object-fit:contain;flex-shrink:0;" />
            <span>PLAY POINT LEAGUE HACK</span>
          </div>
          <div class="cat-count" style="font-size:12px;color:var(--color-text-tertiary);margin-top:4px;">${lgCount} ${lgCount === 1 ? 'game' : 'games'} available</div>
        </button>

        <button type="button" class="category-banner ${isOtherMode ? 'is-active' : ''}" data-cat="OTHER APPS">
          <div class="cat-eyebrow" style="font-size:11px;font-weight:700;color:${isOtherMode ? 'var(--color-accent-text)' : 'var(--color-text-tertiary)'};">APPS</div>
          <div class="cat-title" style="font-size:16px;font-weight:800;color:#fff;margin-top:4px;display:flex;align-items:center;gap:8px;">
            <span style="display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:6px;background:rgba(249,115,22,0.18);color:var(--color-accent-text);font-size:13px;">⬇</span>
            <span>OTHER APPS</span>
          </div>
          <div class="cat-count" style="font-size:12px;color:var(--color-text-tertiary);margin-top:4px;">${freeApps.length} ${freeApps.length === 1 ? 'app' : 'apps'} available</div>
        </button>
      </div>

      <div class="card" style="padding:16px;margin-bottom:22px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;">
        <input class="input" id="storeSearch" type="search" value="${sf.search}" placeholder="${isOtherMode ? 'Search app...' : 'Search game or package...'}" style="max-width:320px;" />
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <select class="select" id="storeSort" style="width:auto;${isOtherMode ? 'display:none;' : ''}">
            <option value="popular" ${sf.sort === 'popular' ? 'selected' : ''}>Featured</option>
            <option value="az" ${sf.sort === 'az' ? 'selected' : ''}>Name: A to Z</option>
            <option value="low" ${sf.sort === 'low' ? 'selected' : ''}>Lowest price</option>
            <option value="high" ${sf.sort === 'high' ? 'selected' : ''}>Highest price</option>
          </select>
          <span style="font-size:13px;color:var(--color-text-tertiary);">${isOtherMode ? filteredFreeApps.length : items.length} found</span>
        </div>
      </div>

      ${isOtherMode ? `
      ${filteredFreeApps.length ? `
        <div class="grid-3">
          ${filteredFreeApps.map(renderOtherAppCardHtml).join('')}
        </div>
      ` : `
        <div class="card" style="text-align:center;padding:36px 20px;color:var(--color-text-tertiary);">
          No apps available yet.
        </div>
      `}
      ` : `
      <div class="grid-3">
        ${items.map((p) => {
          const assets = getGameAssets(p.id, p.name);
          const iconSrc = p.iconUrl || assets.icon;
          return `
          <article class="product-card">
            <div class="product-art">
              <div class="product-art-bg ${assets.hasBanner ? 'has-banner' : 'product-art-bg-fallback'}"${assets.hasBanner ? ` style="background-image:url('${assets.banner}');"` : ''}></div>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="badge badge-accent">${p.category}</span>
                <span class="badge">${p.durationDays} Days</span>
              </div>
              <div class="product-logo-row">
                <img src="${iconSrc}" alt="${p.name}" class="product-game-logo" />
                <div style="font-weight:800;color:#fff;font-size:16px;line-height:1.25;">${p.name}</div>
              </div>
            </div>
            <div class="product-body">
              <div style="font-size:13px;color:var(--color-text-tertiary);">${p.subtitle}</div>
              <div class="product-price">${formatBDT(p.priceBDT)} <span style="font-size:13px;font-weight:500;color:var(--color-text-tertiary);">/ ${p.durationDays} days</span></div>
              <button type="button" class="btn btn-store-view open-product-btn" data-id="${p.id}">→ View Product</button>
            </div>
          </article>
        `;
        }).join('')}
      </div>
      `}
    `;

    $$('.category-banner', root).forEach((b) => b.addEventListener('click', () => { sf.category = b.dataset.cat; renderStore(root); }));
    $('#storeSearch', root).addEventListener('input', (e) => { sf.search = e.target.value; renderStore(root); });
    $('#storeSort', root).addEventListener('change', (e) => { sf.sort = e.target.value; renderStore(root); });
    $$('.open-product-btn', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedProductId = b.dataset.id;
        const prod = state.catalogProducts.find((x) => x.id === state.selectedProductId);
        state.productConfig.days = prod?.plans?.[0]?.days || 30;
        navigate('store-detail');
      });
    });
    bindOtherAppCards(root);
  }

  function renderOtherAppDetail(root) {
    const apps = getOtherAppsList();
    const a = apps.find((x) => (x.id || x.name) === state.selectedOtherAppId) || apps[0];
    if (!a) {
      state.storeFilter.category = 'OTHER APPS';
      renderStore(root);
      return;
    }
    const ssList = Array.isArray(a.screenshots) ? a.screenshots.filter(Boolean) : [];
    const hasUrl = Boolean(a.download_url && a.download_url !== '#');
    const updatedText = a.updated_at ? formatDate(a.updated_at) : (a.created_at ? formatDate(a.created_at) : '');

    root.innerHTML = `
      <div class="page-head">
        <div>
          <button type="button" class="btn btn-secondary btn-sm" id="backOtherAppsBtn" style="margin-bottom:10px;">← Back to store</button>
          <div style="font-size:12px;color:var(--color-text-tertiary);">Store / OTHER APPS / ${escHtml(a.name || 'App')}</div>
          <h1 class="page-title" style="margin-top:6px;">${escHtml(a.name || 'App')}</h1>
        </div>
        ${a.category ? `<span class="badge badge-accent">${escHtml(a.category)}</span>` : ''}
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="other-app-hero">
          <div class="other-app-hero-main">
            <img src="${escHtml(a.logo_url || 'assets/ic_pp_watermark.png')}" alt="${escHtml(a.name)}" class="other-app-hero-icon" onerror="this.src='assets/ic_pp_watermark.png'" />
            <div style="min-width:0;flex:1;">
              <div style="font-size:20px;font-weight:800;color:#fff;line-height:1.25;word-break:break-word;">${escHtml(a.name || 'App')}</div>
              ${a.package_name ? `<div style="font-size:12px;color:var(--color-text-tertiary);margin-top:3px;word-break:break-all;">${escHtml(a.package_name)}</div>` : ''}
              <div class="other-app-hero-badges">
                ${a.category ? `<span class="badge">${escHtml(a.category)}</span>` : ''}
                ${a.version ? `<span class="badge badge-accent">${escHtml(a.version)}</span>` : ''}
                ${a.size ? `<span class="badge">${escHtml(a.size)}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="other-app-actions">
            ${hasUrl
              ? `<a href="${escHtml(a.download_url)}" target="_blank" rel="noopener" class="btn btn-primary btn-block" style="text-align:center;text-decoration:none;padding:12px 18px;font-size:15px;">⬇ Download APK</a>`
              : `<button type="button" class="btn btn-secondary btn-block" id="noApkBtn">Download Unavailable</button>`}
            <button type="button" class="btn btn-secondary btn-block" id="shareOtherAppBtn">🔗 Copy Share Link</button>
          </div>
        </div>
      </div>

      ${ssList.length ? `
        <div class="card" style="margin-bottom:18px;">
          <h2 class="card-title" style="margin-bottom:12px;">Screenshots</h2>
          <div style="display:flex;gap:12px;overflow-x:auto;padding-bottom:6px;">
            ${ssList.map((ss, idx) => `<img src="${escHtml(ss)}" alt="Screenshot ${idx + 1}" class="other-app-ss-img" data-src="${escHtml(ss)}" style="height:260px;width:auto;border-radius:12px;border:1px solid var(--color-border-subtle);object-fit:cover;flex-shrink:0;cursor:pointer;" />`).join('')}
          </div>
        </div>
      ` : ''}

      <div class="other-app-info-grid">
        <div class="card">
          <h2 class="card-title" style="margin-bottom:10px;">About this app</h2>
          <p style="margin:0;font-size:14px;color:var(--color-text-secondary);line-height:1.65;white-space:pre-line;">${escHtml(a.description || `${a.name || 'This app'} is available for Android devices.`)}</p>
        </div>
        <div class="card" style="height:fit-content;">
          <h2 class="card-title" style="margin-bottom:12px;">App info</h2>
          <div style="display:flex;flex-direction:column;gap:10px;font-size:13px;">
            ${a.version ? `<div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-tertiary);">Version</span><strong>${escHtml(a.version)}</strong></div>` : ''}
            ${a.size ? `<div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-tertiary);">Download Size</span><strong>${escHtml(a.size)}</strong></div>` : ''}
            ${a.category ? `<div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-tertiary);">Category</span><strong>${escHtml(a.category)}</strong></div>` : ''}
            ${a.package_name ? `<div style="display:flex;justify-content:space-between;gap:12px;"><span style="color:var(--color-text-tertiary);">Package</span><strong style="word-break:break-all;text-align:right;">${escHtml(a.package_name)}</strong></div>` : ''}
            ${updatedText ? `<div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-tertiary);">Updated</span><strong>${escHtml(updatedText)}</strong></div>` : ''}
          </div>
        </div>
      </div>
    `;

    $('#backOtherAppsBtn', root).addEventListener('click', () => {
      state.storeFilter.category = 'OTHER APPS';
      navigate('store');
    });
    $('#shareOtherAppBtn', root)?.addEventListener('click', () => copyShareLink('app', a.id || a.name));
    $('#noApkBtn', root)?.addEventListener('click', () => showToast('Download link not configured yet.'));
    $$('.other-app-ss-img', root).forEach((img) => {
      img.addEventListener('click', () => {
        openModal(a.name || 'Screenshot', `<div style="text-align:center;"><img src="${escHtml(img.dataset.src)}" alt="Screenshot" style="max-width:100%;max-height:72vh;border-radius:12px;" /></div>`);
      });
    });
  }

  function renderStoreDetail(root) {
    const p = state.catalogProducts.find((x) => x.id === state.selectedProductId) || state.catalogProducts[0];
    const activePlan = p.plans.find((pl) => pl.days === state.productConfig.days) || p.plans[0];
    const bal = Number(state.userDoc?.wallet_balance_bdt || 0);
    const assets = getGameAssets(p.id, p.name);

    root.innerHTML = `
      <div class="page-head">
        <div>
          <button type="button" class="btn btn-secondary btn-sm" id="backStoreBtn" style="margin-bottom:10px;">← Back to store</button>
          <div style="font-size:12px;color:var(--color-text-tertiary);">Store / ${p.category} / ${p.name}</div>
          <h1 class="page-title" style="margin-top:6px;">${p.name}</h1>
        </div>
        <span class="badge badge-success">● Instant App &amp; Key Sync</span>
      </div>

      <div class="grid-2" style="grid-template-columns:1.1fr 0.9fr;">
        <div class="card">
          <div class="product-art" style="height:220px;border-radius:var(--radius-md);margin-bottom:14px;">
            <div class="product-art-bg ${assets.hasBanner ? 'has-banner' : 'product-art-bg-fallback'}"${assets.hasBanner ? ` style="background-image:url('${assets.banner}');"` : ''}></div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge badge-accent">${p.category}</span>
              <span class="badge">${p.os}</span>
            </div>
            <div class="product-logo-row">
              <img src="${p.iconUrl || getGameAssets(p.id, p.name).icon}" alt="${p.name}" class="product-game-logo" style="width:64px;height:64px;" />
              <div>
                <div style="font-size:22px;font-weight:800;color:#fff;line-height:1.2;">${p.name}</div>
                <div style="font-size:13px;color:var(--color-text-tertiary);margin-top:4px;">${p.subtitle}</div>
              </div>
            </div>
          </div>
          <h2 class="card-title">Features &amp; How It Works</h2>
          <p class="card-subtitle">Tap Detail on any feature to see step-by-step usage.</p>
          <div class="feature-list">
            ${getProductFeatures(p).map((feat, i) => `
              <div class="feature-row">
                <div>
                  <div class="feature-title-orange">${i + 1}. ${feat.title}</div>
                  <div style="font-size:12px;color:var(--color-text-tertiary);margin-top:2px;">${feat.short}</div>
                </div>
                <button type="button" class="btn btn-secondary btn-sm feat-detail-btn" data-idx="${i}">Detail →</button>
              </div>
            `).join('')}
          </div>
        </div>

        <aside class="card" style="height:fit-content;">
          <h2 class="card-title">Configure your plan</h2>
          <p class="card-subtitle">Wallet Balance: <strong>${formatBDT(bal)}</strong></p>

          <div style="margin:16px 0 8px;font-size:13px;font-weight:600;color:var(--color-text-tertiary);">Access period</div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:18px;">
            ${p.plans.map((pl) => `
              <button type="button" class="choice-card plan-btn ${activePlan.days === pl.days ? 'is-selected' : ''}" data-days="${pl.days}">
                <span>${pl.label}</span>
                <span>${formatBDT(pl.price)}</span>
              </button>
            `).join('')}
          </div>

          <div class="card-muted" style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;">
            <span>${activePlan.days} days access</span>
            <strong style="font-size:22px;color:#fff;">${formatBDT(activePlan.price)}</strong>
          </div>

          ${bal < activePlan.price ? `
            <button type="button" class="btn btn-outline-accent btn-block" id="needDepositBtn">
              Insufficient Balance — Deposit Now
            </button>
          ` : `
            <button type="button" class="btn btn-primary btn-block" id="buyNowBtn">
              BUY KEY WITH WALLET (${formatBDT(activePlan.price)})
            </button>
          `}
          <button type="button" class="btn btn-secondary btn-block" id="shareProductBtn" style="margin-top:10px;">
            🔗 Copy Share Link
          </button>
        </aside>
      </div>
    `;

    $('#backStoreBtn', root).addEventListener('click', () => navigate('store'));
    $('#shareProductBtn', root)?.addEventListener('click', () => copyShareLink('product', p.id));
    $$('.feat-detail-btn', root).forEach((b) => {
      b.addEventListener('click', () => {
        const feats = getProductFeatures(p);
        const f = feats[Number(b.dataset.idx)];
        if (!f) return;
        openModal(f.title, `<p style="color:var(--color-text-tertiary);font-size:14px;line-height:1.65;margin:0;white-space:pre-line;">${f.detail}</p>`);
      });
    });
    $('#needDepositBtn', root)?.addEventListener('click', () => {
      state.addCredit.amount = Math.max(50, activePlan.price - bal);
      navigate('add-credit');
    });
    $$('.plan-btn', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.productConfig.days = Number(b.dataset.days);
        renderStoreDetail(root);
      });
    });

    $('#buyNowBtn', root)?.addEventListener('click', async () => {
      const btn = $('#buyNowBtn', root);
      btn.disabled = true;
      btn.textContent = 'Generating Key...';
      try {
        const u = state.userDoc;
        const curBal = Number(u.wallet_balance_bdt || 0);
        if (curBal < activePlan.price) throw new Error('Insufficient wallet balance.');

        const res = await fetch('https://pp-mod-auto-quest.onrender.com/api/redx/buy-key', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            idToken: state.idToken,
            productId: p.id,
            productName: p.name,
            days: activePlan.days,
            priceBDT: activePlan.price
          })
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || !data.ok) {
          throw new Error((data && data.error) || 'Purchase failed. Please try again.');
        }

        await syncUserDoc();
        btn.disabled = false;
        btn.textContent = `BUY KEY WITH WALLET (${formatBDT(activePlan.price)})`;

        openModal('Key Purchased! 🎉', `
          <div style="display:flex;flex-direction:column;gap:14px;">
            <p style="margin:0;color:var(--color-text-secondary);font-size:14px;line-height:1.5;">
              Your license key for <strong style="color:#fff;">${escHtml(p.name)}</strong> (${activePlan.days} Days) is ready. It is also saved in your <strong style="color:#fff;">Purchase History</strong>.
            </p>
            <div style="background:#0f1419;border:1px solid var(--color-border-amber);border-radius:12px;padding:14px;text-align:center;">
              <div style="font-size:11px;font-weight:700;color:var(--color-accent-text);text-transform:uppercase;letter-spacing:0.06em;">Your License Key</div>
              <div style="font-size:20px;font-weight:800;color:#fff;letter-spacing:0.05em;margin:6px 0 10px;word-break:break-all;">${escHtml(data.key)}</div>
              <button type="button" class="btn btn-secondary btn-sm" id="popupCopyKeyBtn">📋 Copy Key</button>
            </div>
            <p style="margin:0;font-size:12px;color:var(--color-text-tertiary);line-height:1.5;">
              Redeem this key in your Profile or inside the PP RED-X Android App to start your validity timer.
            </p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" style="flex:1;" id="popupRedeemNowBtn">Redeem Now →</button>
              <button type="button" class="btn btn-secondary" style="flex:1;" id="popupHistoryBtn">View History</button>
            </div>
          </div>
        `);

        $('#popupCopyKeyBtn')?.addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(data.key); } catch {}
          showToast(`Copied ${data.key}`);
        });
        $('#popupRedeemNowBtn')?.addEventListener('click', () => {
          closeModal();
          state.pendingRedeemKey = data.key;
          navigate('profile');
        });
        $('#popupHistoryBtn')?.addEventListener('click', () => {
          closeModal();
          navigate('payments');
        });
      } catch (err) {
        showToast(err.message);
        btn.disabled = false;
        btn.textContent = `BUY KEY WITH WALLET (${formatBDT(activePlan.price)})`;
      }
    });
  }

  function getProductFeatures(p) {
    if (p.id === 'league_hack') {
      return [
        { title: 'Play Point League Score Booster', short: 'Boost & sync verified Play Point League scores', detail: '1. Launch Play Point League from the PP RED-X app.\n2. Enable Score Booster inside the floating overlay.\n3. Scores submit directly with active league protection.' },
        { title: 'Auto-Play & Timing Helper', short: 'Precision drop/tap timing assistant', detail: 'Assists with consistent high-score runs during 7-day Play Point League tournaments.' },
        { title: 'Root & Anti-Detection Guard', short: 'Safe root memory isolation', detail: 'Runs inside RootMemWorker with clean session checks and single-device HWID binding.' }
      ];
    }
    const parts = String(p.subtitle || 'Auto Coins • Level Bypass • Smart AI').split('•').map((s) => s.trim()).filter(Boolean);
    const list = parts.map((title) => ({
      title,
      short: `Included in ${p.name}`,
      detail: `How to use "${title}":\n1. Open ${p.name} via PP RED-X.\n2. Tap the floating PP RED-X icon.\n3. Enable ${title} and apply your desired value or level target.`
    }));
    list.push({
      title: 'Root HWID Spoof & Live IP Monitor',
      short: 'Built-in device spoof & island IP check',
      detail: 'Use the built-in Hardware ID Spoof and Live IP indicator inside PP RED-X before starting a fresh offerwall run.'
    });
    return list;
  }

  function renderOtherApps(root) {
    const apps = getOtherAppsList();

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Other Apps</h1>
          <p class="page-subtitle">Explore Android apps &amp; tools.</p>
        </div>
        <span class="badge badge-accent">${apps.length} App${apps.length === 1 ? '' : 's'}</span>
      </div>

      ${apps.length ? `
        <div class="grid-3">
          ${apps.map(renderOtherAppCardHtml).join('')}
        </div>
      ` : `
        <div class="card" style="text-align:center;padding:36px 20px;color:var(--color-text-tertiary);">
          No apps available yet.
        </div>
      `}
    `;
    bindOtherAppCards(root);
  }

  /* ========================================================================
     E. DOWNLOADS, ROADMAP & RELEASE NOTES
     ======================================================================== */
  function renderDownloads(root) {
    const upd = state.appUpdate || {};
    const u = state.userDoc || {};
    const apkUrl = upd.apk_url || upd.download_url || '#';
    const ver = upd.version_name || 'Latest';
    const lastUpd = upd.updated_at ? formatDate(upd.updated_at) : 'Recently Updated';
    const lastUsed = u.last_login ? formatDate(u.last_login) : 'Today';

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Downloads</h1>
          <p class="page-subtitle">Download the PP RED-X Android APK and check release status.</p>
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" id="goRoadmapBtn">Roadmap</button>
          <button type="button" class="btn btn-secondary btn-sm" id="goNotesBtn">Release notes</button>
        </div>
      </div>

      <div class="grid-2">
        <article class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div style="display:flex;align-items:center;gap:10px;">
              <img src="assets/ic_pp_watermark.png" alt="PP RED-X" style="width:36px;height:36px;border-radius:8px;object-fit:contain;background:#14161a;padding:2px;" />
              <h2 class="card-title">PP RED-X Android APK</h2>
            </div>
            <span class="badge badge-accent">Version ${ver}</span>
          </div>
          <p class="card-subtitle" style="margin:12px 0 14px;">
            Install the official PP RED-X app and sign in with the exact same email &amp; password you use here.
          </p>
          <div class="card-muted" style="margin-bottom:16px;font-size:13px;display:flex;flex-direction:column;gap:6px;">
            <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-tertiary);">Last App Update</span><strong>${lastUpd}</strong></div>
            <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-tertiary);">Your Last Used / Login</span><strong>${lastUsed}</strong></div>
            <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-tertiary);">Bound Device</span><strong>${shortDeviceName(u.device_model) || 'Not Bound Yet'}</strong></div>
          </div>
          ${apkUrl !== '#'
            ? `<a href="${apkUrl}" target="_blank" rel="noopener" class="btn btn-primary">Download PP RED-X APK →</a>`
            : `<button type="button" class="btn btn-primary" id="dlFallbackBtn">Download PP RED-X APK →</button>`}
        </article>

        <article class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 class="card-title">Included Offerwall Suite</h2>
            <span class="badge badge-success">Root &amp; Spoof</span>
          </div>
          <p class="card-subtitle" style="margin:12px 0 18px;">
            Includes Live IP monitor, Hardware ID Spoofer, Auto-Win Loop, and Lua/Memory tools for all supported games.
          </p>
          <button type="button" class="btn btn-outline-accent" id="dlToStoreBtn">View Supported Games →</button>
        </article>
      </div>
    `;

    $('#goRoadmapBtn', root).addEventListener('click', () => navigate('roadmap'));
    $('#goNotesBtn', root).addEventListener('click', () => navigate('release-notes'));
    $('#dlToStoreBtn', root).addEventListener('click', () => navigate('store'));
    $('#dlFallbackBtn', root)?.addEventListener('click', () => showToast('APK download link will appear once published in Admin OTA.'));
  }

  function renderDownloadCategory(root) { renderDownloads(root); }

  function renderRoadmap(root) {
    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">PP RED-X Roadmap</h1>
          <p class="page-subtitle">What we have delivered and what is coming next.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="rmNotesBtn">Release notes</button>
      </div>
      <div class="grid-2">
        <article class="card">
          <span class="badge badge-success">Completed</span>
          <h3 class="card-title" style="margin-top:10px;">Unified Web &amp; App Account Sync</h3>
          <p class="card-subtitle" style="margin-top:6px;">Log in on Web or Android APK with shared Firebase Auth, Wallet Deposit, and instant Key Activation.</p>
        </article>
        <article class="card">
          <span class="badge badge-accent">In progress</span>
          <h3 class="card-title" style="margin-top:10px;">Auto-Deposit Verification &amp; New Games</h3>
          <p class="card-subtitle" style="margin-top:6px;">Expanding Offerwall game catalog and instant automated bKash/Nagad balance crediting.</p>
        </article>
      </div>
    `;
    $('#rmNotesBtn', root).addEventListener('click', () => navigate('release-notes'));
  }

  function renderReleaseNotes(root) {
    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Release notes</h1>
          <p class="page-subtitle">Recent PP RED-X updates and improvements.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="rnDlBtn">Go to downloads</button>
      </div>
      <article class="card">
        <span class="badge badge-success">Latest</span>
        <h2 class="card-title" style="margin-top:10px;">Web Portal + App Sync Launch</h2>
        <ul style="margin:10px 0 0;padding-left:18px;color:var(--color-text-tertiary);font-size:14px;line-height:1.7;">
          <li>Unified Firebase Auth login &amp; signup between Web and PP RED-X APK</li>
          <li>Wallet Deposit (bKash, Nagad, Rocket, USDT) + Save balance for later</li>
          <li>Instant Key Purchase &amp; Key Redemption synced directly to app licenses</li>
          <li>Self-service HWID Reset from Profile</li>
        </ul>
      </article>
    `;
    $('#rnDlBtn', root).addEventListener('click', () => navigate('downloads'));
  }

  /* ========================================================================
     Global Events & Session Restore
     ======================================================================== */
  function setAuthMode(mode) {
    state.authMode = mode;
    const isSignUp = mode === 'signup';
    $('#tabSignInBtn').className = `btn btn-sm ${!isSignUp ? 'btn-primary' : 'btn-secondary'}`;
    $('#tabSignUpBtn').className = `btn btn-sm ${isSignUp ? 'btn-primary' : 'btn-secondary'}`;
    $('#authNameWrap').classList.toggle('hidden', !isSignUp);
    $('#authSubmitBtn').textContent = isSignUp ? 'Create Account & Continue' : 'Sign In to Dashboard';
    $('#authErrorMsg').classList.add('hidden');
  }

  function bindEvents() {
    $('#landingLoginBtn').addEventListener('click', enterDashboardOrLogin);
    $('#landingDashBtn').addEventListener('click', enterDashboardOrLogin);
    $('#heroOpenDashBtn').addEventListener('click', enterDashboardOrLogin);
    $('#landingViewStoreBtn').addEventListener('click', () => { state.route = 'store'; enterDashboardOrLogin(); });
    $('#landingStartBtn').addEventListener('click', enterDashboardOrLogin);
    $('#footerTermsBtn')?.addEventListener('click', openTermsModal);

    $('#tabSignInBtn').addEventListener('click', () => setAuthMode('signin'));
    $('#tabSignUpBtn').addEventListener('click', () => setAuthMode('signup'));
    $('#closeAuthModalBtn').addEventListener('click', closeModal);
    $('#forgotPassBtn')?.addEventListener('click', () => openForgotPasswordModal($('#loginEmail').value.trim()));

    async function performAuthSubmit() {
      const email = $('#loginEmail').value.trim().toLowerCase();
      const password = $('#loginPassword').value;
      const errBox = $('#authErrorMsg');
      const submitBtn = $('#authSubmitBtn');
      errBox.classList.add('hidden');

      if (state.authMode === 'signup' && !email.endsWith('@gmail.com')) {
        $('#authModal').classList.remove('hidden');
        errBox.textContent = 'Only @gmail.com email addresses are allowed. Temp mail is blocked.';
        errBox.classList.remove('hidden');
        return;
      }

      const rl = checkClientRateLimit(`auth_${state.authMode}`, 6, 120);
      if (!rl.ok) {
        $('#authModal').classList.remove('hidden');
        errBox.textContent = `Too many attempts. Please wait ${rl.waitSec} seconds.`;
        errBox.classList.remove('hidden');
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = 'Connecting...';

      try {
        const ep = state.authMode === 'signup' ? 'accounts:signUp' : 'accounts:signInWithPassword';
        const authRes = await fbAuthRequest(ep, { email, password, returnSecureToken: true });
        state.uid = authRes.localId;
        state.idToken = authRes.idToken;
        state.refreshToken = authRes.refreshToken;
        state.tokenExpiresAt = Math.floor(Date.now() / 1000) + Number(authRes.expiresIn || 3600);
        state.rememberMe = Boolean($('#rememberMeCheck')?.checked ?? true);
        state.authenticated = true;
        state.view = 'dashboard';

        await Promise.all([syncUserDoc(), syncCatalogFromFirebase()]);
        saveSession();
        closeModal();
        showToast(state.authMode === 'signup' ? 'Account created! Ready for Web & App.' : 'Signed in to PP RED-X OFFICIAL!');
        if (state.pendingDeepLink) {
          applyDeepLink(state.pendingDeepLink);
        } else {
          syncShell();
        }
        startRealtimeUserStream();
      } catch (err) {
        $('#authModal').classList.remove('hidden');
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      } finally {
        submitBtn.disabled = false;
        setAuthMode(state.authMode);
      }
    }

    $('#authForm').addEventListener('submit', (e) => {
      e.preventDefault();
      openTermsModal(() => performAuthSubmit());
    });

    $$('.primary-nav .nav-tab').forEach((btn) => btn.addEventListener('click', () => navigate(btn.dataset.route)));
    $$('#accountMenu [data-route], #mobileDrawer [data-route]').forEach((btn) => btn.addEventListener('click', () => navigate(btn.dataset.route)));

    $('#quickAddCreditBtn').addEventListener('click', () => navigate('add-credit'));
    $('#dashBrandBtn').addEventListener('click', (e) => {
      e.preventDefault();
      state.view = 'landing';
      saveSession();
      syncShell();
    });
    $('#goToLandingBtn').addEventListener('click', () => {
      state.view = 'landing';
      saveSession();
      closeAllDropdowns();
      syncShell();
    });
    $('#mobileLandingBtn').addEventListener('click', () => {
      state.view = 'landing';
      saveSession();
      closeModal();
      syncShell();
    });
    $('#signOutBtn').addEventListener('click', () => {
      stopRealtimeUserStream();
      state.authenticated = false;
      state.view = 'landing';
      state.uid = '';
      state.idToken = '';
      state.refreshToken = '';
      state.userDoc = null;
      saveSession();
      closeAllDropdowns();
      showToast('Signed out.');
      syncShell();
    });

    $('#notifBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      const open = $('#notifMenu').classList.contains('hidden');
      closeAllDropdowns();
      $('#notifMenu').classList.toggle('hidden', !open);
    });

    $('#accountMenuBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      const open = $('#accountMenu').classList.contains('hidden');
      closeAllDropdowns();
      $('#accountMenu').classList.toggle('hidden', !open);
    });

    $('#openMobileMenuBtn').addEventListener('click', () => $('#mobileDrawer').classList.remove('hidden'));
    $('#closeMobileMenuBtn').addEventListener('click', () => $('#mobileDrawer').classList.add('hidden'));
    $('#mobileDrawer').addEventListener('click', (e) => {
      if (e.target === $('#mobileDrawer')) $('#mobileDrawer').classList.add('hidden');
    });
    $('#appModal').addEventListener('click', (e) => {
      if (e.target === $('#appModal')) closeModal();
    });
    $('#authModal').addEventListener('click', (e) => {
      if (e.target === $('#authModal')) closeModal();
    });
    $('#closePromoBtn').addEventListener('click', () => $('#floatingPromo').classList.add('hidden'));

    document.addEventListener('click', closeAllDropdowns);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllDropdowns();
        closeModal();
      }
    });
  }

  async function init() {
    bindEvents();
    const minSplash = new Promise((r) => setTimeout(r, 1400));
    const initialDeepLink = parseDeepLinkFromUrl();

    try {
      const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      const saved = JSON.parse(raw || 'null');
      if (saved && saved.uid && saved.refreshToken) {
        state.uid = saved.uid;
        state.idToken = saved.idToken || '';
        state.refreshToken = saved.refreshToken;
        state.tokenExpiresAt = saved.tokenExpiresAt || 0;
        state.route = saved.route || 'profile';
        state.view = saved.view || 'dashboard';
        state.rememberMe = saved.rememberMe !== false;
        state.authenticated = true;
      }
    } catch {
      state.authenticated = false;
      saveSession();
    }

    await Promise.all([
      syncCatalogFromFirebase(),
      loadPublicGatewayConfig(),
      state.authenticated ? syncUserDoc().catch(() => { state.authenticated = false; }) : Promise.resolve(),
      minSplash
    ]);

    renderLanding();
    if (initialDeepLink) {
      if (state.authenticated && state.userDoc) {
        applyDeepLink(initialDeepLink);
      } else {
        state.pendingDeepLink = initialDeepLink;
        syncShell();
        $('#authModal').classList.remove('hidden');
        showToast('Please sign in or create an account to view this item.');
      }
    } else {
      syncShell();
    }
    startRealtimeUserStream();
    $('#splashScreen')?.classList.add('is-done');

    window.addEventListener('hashchange', () => {
      const dl = parseDeepLinkFromUrl();
      if (!dl) return;
      if (state.authenticated && state.userDoc) {
        applyDeepLink(dl);
      } else {
        state.pendingDeepLink = dl;
        $('#authModal').classList.remove('hidden');
        showToast('Please sign in or create an account to view this item.');
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (!state.authenticated) return;
      if (document.visibilityState === 'hidden') {
        stopRealtimeUserStream();
      } else {
        startRealtimeUserStream();
      }
    });
  }

  function startAutoUpdateWatcher() {
    let baselineSig = null;
    let reloading = false;
    async function fetchAssetSig() {
      try {
        const [r1, r2] = await Promise.all([
          fetch(`app.js?t=${Date.now()}`, { method: 'HEAD', cache: 'no-store' }),
          fetch(`styles.css?t=${Date.now()}`, { method: 'HEAD', cache: 'no-store' })
        ]);
        if (!r1.ok || !r2.ok) return null;
        const s1 = r1.headers.get('etag') || r1.headers.get('last-modified') || r1.headers.get('content-length') || '';
        const s2 = r2.headers.get('etag') || r2.headers.get('last-modified') || r2.headers.get('content-length') || '';
        if (!s1 && !s2) return null;
        return `${s1}|${s2}`;
      } catch {
        return null;
      }
    }
    async function checkForSiteUpdate() {
      if (reloading || document.visibilityState === 'hidden') return;
      const sig = await fetchAssetSig();
      if (!sig) return;
      if (!baselineSig) {
        baselineSig = sig;
        return;
      }
      if (sig !== baselineSig) {
        reloading = true;
        showToast('New site update live — refreshing...');
        setTimeout(() => window.location.reload(), 900);
      }
    }
    checkForSiteUpdate();
    setInterval(checkForSiteUpdate, 30000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkForSiteUpdate();
    });
  }

  init();
  startAutoUpdateWatcher();
})();
