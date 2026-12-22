import {
  CURRICULA,
  getCurriculum,
  generateQuiz,
  generateSingleQuestion,
  generateUniqueQuizzesForPlayers,
  generateTargetedPracticeQuiz,
  computeGrade,
} from './data/curriculum.js';
import { createMotionWorld } from './motion_world.js';

const TOTAL_QUESTIONS = 10;
const DEFAULT_READING_SECONDS = 3;
const READING_SECONDS_BY_DIFFICULTY = {
  simple: 5,
  standard: 3,
  extension: 1,
};
const QUESTION_SECONDS = 30;
const PENALTY_PER_SECOND = 3;
const MAX_POINTS_PER_Q = 100;
const POINTS_PER_COIN = 10;
const LEGACY_STORAGE_KEY = 'math_sprint_profile_v1';
const ACCOUNTS_STORAGE_KEY = 'math_sprint_accounts_v1';
const SESSION_STORAGE_KEY = 'math_sprint_session_v1';
const GUEST_STORAGE_KEY = 'math_sprint_guest_v1';

const PROFILE_ICONS = [
  { id: 'classic', icon: '👤', label: 'Classic' },
  { id: 'rocket', icon: '🚀', label: 'Rocket' },
  { id: 'bolt', icon: '⚡', label: 'Bolt' },
  { id: 'star', icon: '🌟', label: 'Star' },
  { id: 'fox', icon: '🦊', label: 'Fox' },
  { id: 'owl', icon: '🦉', label: 'Owl' },
  { id: 'panda', icon: '🐼', label: 'Panda' },
  { id: 'lion', icon: '🦁', label: 'Lion' },
  { id: 'gamer', icon: '🎮', label: 'Gamer' },
  { id: 'brain', icon: '🧠', label: 'Brain' },
];

const SHOP_ICONS = [
  { id: 'cat', icon: '🐱', label: 'Cool Cat', price: 20 },
  { id: 'ninja', icon: '🥷', label: 'Ninja', price: 25 },
  { id: 'frog', icon: '🐸', label: 'Leap Frog', price: 30 },
  { id: 'skateboard', icon: '🛹', label: 'Skater', price: 35 },
  { id: 'robot', icon: '🤖', label: 'Mecha Bot', price: 40 },
  { id: 'headphones', icon: '🎧', label: 'Beat Drop', price: 45 },
  { id: 'penguin', icon: '🐧', label: 'Frost Penguin', price: 55 },
  { id: 'alien', icon: '👽', label: 'Alien', price: 60 },
  { id: 'octopus', icon: '🐙', label: 'OctoBrain', price: 70 },
  { id: 'wizard', icon: '🧙', label: 'Wizard', price: 80 },
  { id: 'shark', icon: '🦈', label: 'Apex Shark', price: 85 },
  { id: 'wolf', icon: '🐺', label: 'Cyber Wolf', price: 95 },
  { id: 'unicorn', icon: '🦄', label: 'Unicorn', price: 100 },
  { id: 'wrangler', icon: '🤠', label: 'Math Wrangler', price: 110 },
  { id: 'saucer', icon: '🛸', label: 'Star Saucer', price: 120 },
  { id: 'inferno', icon: '🔥', label: 'Inferno', price: 125 },
  { id: 'compass', icon: '🧭', label: 'Navigator', price: 135 },
  { id: 'abacus', icon: '🧮', label: 'Grand Abacus', price: 150 },
  { id: 'microscope', icon: '🔬', label: 'Lab Genius', price: 160 },
  { id: 'dragon', icon: '🐉', label: 'Dragon', price: 175 },
  { id: 'magnet', icon: '🧲', label: 'Score Magnet', price: 190 },
  { id: 'dino', icon: '🦖', label: 'T-Rex', price: 210 },
  { id: 'ghost', icon: '👻', label: 'Neon Ghost', price: 225 },
  { id: 'vampire', icon: '🧛', label: 'Count Calc', price: 240 },
  { id: 'crown', icon: '👑', label: 'Legend Crown', price: 250 },
  { id: 'superhero', icon: '🦸', label: 'Math Hero', price: 275 },
  { id: 'genie', icon: '🧞', label: 'Number Genie', price: 300 },
  { id: 'mermaid', icon: '🧜', label: 'Siren Sage', price: 325 },
  { id: 'sword', icon: '⚔️', label: 'Duelist Blades', price: 350 },
  { id: 'shield', icon: '🛡️', label: 'Iron Aegis', price: 375 },
  { id: 'tornado', icon: '🌪️', label: 'Vortex', price: 400 },
  { id: 'comet', icon: '☄️', label: 'Hyper Comet', price: 425 },
  { id: 'volcano', icon: '🌋', label: 'Magma Core', price: 450 },
  { id: 'alchemy', icon: '⚗️', label: 'Alchemist', price: 475 },
  { id: 'crystalball', icon: '🔮', label: 'Oracle Orb', price: 500, tier: 'epic' },
  { id: 'dna', icon: '🧬', label: 'Quantum DNA', price: 525, tier: 'epic' },
  { id: 'atom', icon: '⚛️', label: 'Atomic Ace', price: 550, tier: 'epic' },
  { id: 'infinity', icon: '♾️', label: 'Infinity Sigil', price: 575, tier: 'epic' },
  { id: 'saturn', icon: '🪐', label: 'Ringed Titan', price: 600, tier: 'epic' },
  { id: 'trident', icon: '🔱', label: 'Poseidon Trident', price: 650, tier: 'epic' },
  { id: 'nazar', icon: '🧿', label: 'Mystic Eye', price: 700, tier: 'epic' },
  { id: 'eagle', icon: '🦅', label: 'Apex Falcon', price: 750, tier: 'epic' },
  { id: 'peacock', icon: '🦚', label: 'Prism Peacock', price: 800, tier: 'mythic' },
  { id: 'flamingo', icon: '🦩', label: 'Neon Flamingo', price: 825, tier: 'mythic' },
  { id: 'leopard', icon: '🐆', label: 'Night Leopard', price: 850, tier: 'mythic' },
  { id: 'nebula', icon: '🌌', label: 'Nebula Core', price: 900, tier: 'mythic' },
  { id: 'invader', icon: '👾', label: 'Boss Invader', price: 950, tier: 'mythic' },
  { id: 'diamond', icon: '💎', label: 'Apex Diamond', price: 1000, tier: 'mythic' },
];

const SHOP_THEMES = [
  {
    id: 'gaming',
    name: 'Neon Arcade',
    icon: '🎮',
    price: 0,
    desc: 'Default purple neon arcade with crisp white text',
    swatches: ['#05030b', '#ec4899', '#bae6fd'],
  },
  {
    id: 'cyber-ice',
    name: 'Cyber Ice',
    icon: '❄️',
    price: 60,
    desc: 'Deep arctic navy with glowing cyan & frost blue accents',
    swatches: ['#030b16', '#22d3ee', '#3b82f6'],
  },
  {
    id: 'solar-gold',
    name: 'Solar Gold',
    icon: '☀️',
    price: 100,
    desc: 'Midnight obsidian with molten amber & flame gold',
    swatches: ['#0d0803', '#f59e0b', '#ea580c'],
  },
  {
    id: 'emerald-matrix',
    name: 'Emerald Matrix',
    icon: '🧪',
    price: 140,
    desc: 'Obsidian green grid with hyper-mint terminal glow',
    swatches: ['#020c06', '#10b981', '#06b6d4'],
  },
  {
    id: 'crimson-boss',
    name: 'Crimson Boss',
    icon: '🌋',
    price: 180,
    desc: 'Volcanic charcoal & neon crimson-orange boss energy',
    swatches: ['#120307', '#f43f5e', '#f97316'],
  },
  {
    id: 'royal-galaxy',
    name: 'Royal Galaxy',
    icon: '🌌',
    price: 240,
    desc: 'Deep starlight indigo with violet & aurora teal sheen',
    swatches: ['#07041a', '#8b5cf6', '#14b8a6'],
  },
];

const DYNAMIC_TIERS = ['simple', 'standard', 'extension'];
const DYNAMIC_STEP_THRESHOLD = 2;

const state = {
  selectedCountryId: 'nz',
  selectedYearId: 'y9',
  selectedTopic: 'Number',
  selectedDifficulty: 'mixed',
  selectedGroupDifficultyMode: 'whole', // 'whole' | 'individual'
  selectedGroupQuestionMode: 'same', // 'same' | 'unique'
  soundEnabled: true,
  questions: [],
  currentIndex: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  results: [],
  answered: false,
  inReadingTime: false,
  dynamicActive: false,
  dynamicLevel: 'standard',
  dynamicRightStreak: 0,
  dynamicWrongStreak: 0,
  questionStartMs: 0,
  timerHandle: null,
  audioCtx: null,
  resetArmed: false,
  authProvider: 'google',
  practiceSubtopics: null,
  lastMissedSubtopics: [],
  playMode: 'solo', // 'solo' | 'duel' | 'group'
  mpRole: null,     // 'host' | 'guest' | null
  mp: {
    code: null,
    playerId: null,
    isHost: false,
    hostPlays: true,
    difficultyMode: 'whole',
    playerDifficulties: {},
    lastLobbySignature: '',
    room: null,
    pollHandle: null,
    gameVersion: 0,
    playerName: '',
  },
};

// DOM references
const screens = {
  mode: document.getElementById('screen-mode'),
  mpRole: document.getElementById('screen-mp-role'),
  join: document.getElementById('screen-join'),
  setup: document.getElementById('screen-setup'),
  lobby: document.getElementById('screen-lobby'),
  game: document.getElementById('screen-game'),
  hostWatch: document.getElementById('screen-host-watch'),
  results: document.getElementById('screen-results'),
};

const els = {
  appShell: document.querySelector('.app-shell'),
  homeBoltBtn: document.getElementById('home-bolt-btn'),
  shopBtn: document.getElementById('shop-btn'),
  profileBtn: document.getElementById('profile-btn'),
  topbarProfileIcon: document.getElementById('topbar-profile-icon'),
  topbarProfileLabel: document.getElementById('topbar-profile-label'),
  topbarCoinsChip: document.getElementById('topbar-coins-chip'),
  topbarCoinsText: document.getElementById('topbar-coins-text'),
  soundToggle: document.getElementById('sound-toggle'),

  modeSoloBtn: document.getElementById('mode-solo-btn'),
  modeDuelBtn: document.getElementById('mode-duel-btn'),
  modeGroupBtn: document.getElementById('mode-group-btn'),

  mpRoleBackBtn: document.getElementById('mp-role-back-btn'),
  mpRoleBadge: document.getElementById('mp-role-badge'),
  mpRoleTitle: document.getElementById('mp-role-title'),
  mpRoleSub: document.getElementById('mp-role-sub'),
  mpHostBtn: document.getElementById('mp-host-btn'),
  mpJoinOpenBtn: document.getElementById('mp-join-open-btn'),

  joinBackBtn: document.getElementById('join-back-btn'),
  joinModeBadge: document.getElementById('join-mode-badge'),
  joinSub: document.getElementById('join-sub'),
  joinProfilePill: document.getElementById('join-profile-pill'),
  joinProfileName: document.getElementById('join-profile-name'),
  joinNameField: document.getElementById('join-name-field'),
  joinSigninShortcutBtn: document.getElementById('join-signin-shortcut-btn'),
  joinForm: document.getElementById('join-form'),
  joinNameInput: document.getElementById('join-name-input'),
  joinCodeInput: document.getElementById('join-code-input'),
  joinError: document.getElementById('join-error'),
  joinSubmitBtn: document.getElementById('join-submit-btn'),

  setupBackModeBtn: document.getElementById('setup-back-mode-btn'),
  setupModeBadge: document.getElementById('setup-mode-badge'),
  hostNamePanel: document.getElementById('host-name-panel'),
  hostProfilePill: document.getElementById('host-profile-pill'),
  hostProfileName: document.getElementById('host-profile-name'),
  hostNameInputWrap: document.getElementById('host-name-input-wrap'),
  hostSigninShortcutBtn: document.getElementById('host-signin-shortcut-btn'),
  hostNameInput: document.getElementById('host-name-input'),
  hostNameError: document.getElementById('host-name-error'),

  lobbyLeaveBtn: document.getElementById('lobby-leave-btn'),
  lobbyModeBadge: document.getElementById('lobby-mode-badge'),
  lobbyCodeText: document.getElementById('lobby-code-text'),
  copyCodeBtn: document.getElementById('copy-code-btn'),
  lobbySettingsSummary: document.getElementById('lobby-settings-summary'),
  lobbyPlayersCount: document.getElementById('lobby-players-count'),
  lobbyPlayersList: document.getElementById('lobby-players-list'),
  lobbyHostControls: document.getElementById('lobby-host-controls'),
  lobbyHostRoleWrap: document.getElementById('lobby-host-role-wrap'),
  hostRolePlayBtn: document.getElementById('host-role-play-btn'),
  hostRoleWatchBtn: document.getElementById('host-role-watch-btn'),
  lobbyHostHint: document.getElementById('lobby-host-hint'),
  lobbyStartBtn: document.getElementById('lobby-start-btn'),
  lobbyGuestWait: document.getElementById('lobby-guest-wait'),
  lobbyGuestWaitPill: document.getElementById('lobby-guest-wait-pill'),

  countryGrid: document.getElementById('country-grid'),
  yearGrid: document.getElementById('year-grid'),
  topicGrid: document.getElementById('topic-grid'),
  groupDiffModeWrap: document.getElementById('group-diff-mode-wrap'),
  groupDiffModeGrid: document.getElementById('group-diff-mode-grid'),
  groupDiffDefaultHint: document.getElementById('group-diff-default-hint'),
  difficultyGrid: document.getElementById('difficulty-grid'),
  groupQuestionModeBlock: document.getElementById('group-question-mode-block'),
  groupQmodeGrid: document.getElementById('group-qmode-grid'),
  selectionText: document.getElementById('selection-text'),
  startBtn: document.getElementById('start-btn'),

  quitBtn: document.getElementById('quit-btn'),
  motionWorldCanvas: document.getElementById('sprint-motion-canvas'),
  motionWorldStatus: document.getElementById('motion-world-status'),
  motionWorldSpeed: document.getElementById('motion-world-speed'),
  questionCounter: document.getElementById('question-counter'),
  progressPips: document.getElementById('progress-pips'),
  liveScore: document.getElementById('live-score'),
  duelVsBar: document.getElementById('duel-vs-bar'),
  gameLayout: document.getElementById('game-layout'),
  groupLeaderboardCard: document.getElementById('group-leaderboard-card'),
  lbYourRank: document.getElementById('lb-your-rank'),
  lbSubmissionStatus: document.getElementById('lb-submission-status'),
  groupLeaderboardList: document.getElementById('group-leaderboard-list'),
  potentialPts: document.getElementById('potential-pts'),
  timerFill: document.getElementById('timer-fill'),
  qPrompt: document.getElementById('q-prompt'),
  optionsGrid: document.getElementById('options-grid'),
  feedbackBox: document.getElementById('feedback-box'),
  feedbackStatus: document.getElementById('feedback-status'),
  feedbackExplanation: document.getElementById('feedback-explanation'),
  nextBtn: document.getElementById('next-btn'),
  mpWaitBanner: document.getElementById('mp-wait-banner'),
  mpWaitText: document.getElementById('mp-wait-text'),
  hostForceNextBtn: document.getElementById('host-force-next-btn'),

  mpResultsCard: document.getElementById('mp-results-card'),
  mpResultsTitle: document.getElementById('mp-results-title'),
  mpWinnerBanner: document.getElementById('mp-winner-banner'),
  mpStandingsList: document.getElementById('mp-standings-list'),
  mpPlayAgainBtn: document.getElementById('mp-play-again-btn'),
  mpHomeBtn: document.getElementById('mp-home-btn'),
  mpJoinerWaitMsg: document.getElementById('mp-joiner-wait-msg'),

  watchQuitBtn: document.getElementById('watch-quit-btn'),
  watchRoomBadge: document.getElementById('watch-room-badge'),
  watchQuestionCounter: document.getElementById('watch-question-counter'),
  watchProgressPips: document.getElementById('watch-progress-pips'),
  watchForceNextBtn: document.getElementById('watch-force-next-btn'),
  watchSettingsTag: document.getElementById('watch-settings-tag'),
  watchStatusHeading: document.getElementById('watch-status-heading'),
  watchQuestionPreview: document.getElementById('watch-question-preview'),
  watchSubmissionPill: document.getElementById('watch-submission-pill'),
  watchPlayerCount: document.getElementById('watch-player-count'),
  watchLeaderboardList: document.getElementById('watch-leaderboard-list'),

  resultsHero: document.getElementById('results-hero'),
  resultsCoinsCard: document.getElementById('results-coins-card'),
  resultsCoinsTitle: document.getElementById('results-coins-title'),
  resultsCoinsDesc: document.getElementById('results-coins-desc'),
  resultsSigninBtn: document.getElementById('results-signin-btn'),
  resultsStatsGrid: document.getElementById('results-stats-grid'),
  resultsAdviceCard: document.getElementById('results-advice-card'),
  resultsReviewCard: document.getElementById('results-review-card'),

  gradeOrb: document.getElementById('grade-orb'),
  finalGrade: document.getElementById('final-grade'),
  finalTier: document.getElementById('final-tier'),
  practiceModeBadge: document.getElementById('practice-mode-badge'),
  coinsEarnedBadge: document.getElementById('coins-earned-badge'),
  pbDailyBadge: document.getElementById('pb-daily-badge'),
  pbAlltimeBadge: document.getElementById('pb-alltime-badge'),
  finalScoreHeading: document.getElementById('final-score-heading'),
  finalSummary: document.getElementById('final-summary'),
  resultsContext: document.getElementById('results-context'),
  statAccuracy: document.getElementById('stat-accuracy'),
  statAvgTime: document.getElementById('stat-avg-time'),
  statFastest: document.getElementById('stat-fastest'),
  statStreak: document.getElementById('stat-streak'),
  adviceSubtitle: document.getElementById('advice-subtitle'),
  adviceList: document.getElementById('advice-list'),
  reviewList: document.getElementById('review-list'),
  copyReportBtn: document.getElementById('copy-report-btn'),
  practiceMissedBtn: document.getElementById('practice-missed-btn'),
  playAgainBtn: document.getElementById('play-again-btn'),
  changeTopicBtn: document.getElementById('change-topic-btn'),

  authModal: document.getElementById('auth-modal'),
  authMainView: document.getElementById('auth-main-view'),
  closeAuthBtn: document.getElementById('close-auth-btn'),
  authForm: document.getElementById('auth-form'),
  authEmailInput: document.getElementById('auth-email-input'),
  authPasswordInput: document.getElementById('auth-password-input'),
  authUsernameInput: document.getElementById('auth-username-input'),
  authError: document.getElementById('auth-error'),
  authSubmitBtn: document.getElementById('auth-submit-btn'),
  authGoogleBtn: document.getElementById('auth-google-btn'),
  authAppleBtn: document.getElementById('auth-apple-btn'),
  authProviderView: document.getElementById('auth-provider-view'),
  authProviderBackBtn: document.getElementById('auth-provider-back-btn'),
  closeAuthProviderBtn: document.getElementById('close-auth-provider-btn'),
  authProviderLogo: document.getElementById('auth-provider-logo'),
  authProviderTitle: document.getElementById('auth-provider-title'),
  authProviderSub: document.getElementById('auth-provider-sub'),
  authSavedWrap: document.getElementById('auth-saved-wrap'),
  authSavedList: document.getElementById('auth-saved-list'),
  authProviderForm: document.getElementById('auth-provider-form'),
  authProviderEmailLabel: document.getElementById('auth-provider-email-label'),
  authProviderEmail: document.getElementById('auth-provider-email'),
  authProviderUsername: document.getElementById('auth-provider-username'),
  authProviderError: document.getElementById('auth-provider-error'),
  authProviderSubmitBtn: document.getElementById('auth-provider-submit-btn'),

  profileModal: document.getElementById('profile-modal'),
  closeProfileBtn: document.getElementById('close-profile-btn'),
  profileModalIcon: document.getElementById('profile-modal-icon'),
  profileAccountBar: document.getElementById('profile-account-bar'),
  profileProviderBadge: document.getElementById('profile-provider-badge'),
  profileAccountEmail: document.getElementById('profile-account-email'),
  signoutBtn: document.getElementById('signout-btn'),
  profileIconGrid: document.getElementById('profile-icon-grid'),
  studentNameInput: document.getElementById('student-name-input'),
  saveNameBtn: document.getElementById('save-name-btn'),
  profileCoinStatus: document.getElementById('profile-coin-status'),
  profCoins: document.getElementById('prof-coins'),
  profBestScore: document.getElementById('prof-best-score'),
  profBestGrade: document.getElementById('prof-best-grade'),
  profTotalRuns: document.getElementById('prof-total-runs'),
  profAvgScore: document.getElementById('prof-avg-score'),
  profileRecordsList: document.getElementById('profile-records-list'),
  resetProfileBtn: document.getElementById('reset-profile-btn'),

  shopModal: document.getElementById('shop-modal'),
  closeShopBtn: document.getElementById('close-shop-btn'),
  shopBalancePill: document.getElementById('shop-balance-pill'),
  shopSigninBanner: document.getElementById('shop-signin-banner'),
  shopOpenProfileBtn: document.getElementById('shop-open-profile-btn'),
  shopThemesGrid: document.getElementById('shop-themes-grid'),
  shopIconsGrid: document.getElementById('shop-icons-grid'),
};

// ============================================================================
// Profile & Daily / All-Time Personal Best Storage
// ============================================================================
function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getComboKey(countryId, yearId, topic, difficulty) {
  return `${countryId}|${yearId}|${topic}|${difficulty}`;
}

function createEmptyProfile() {
  return {
    avatar: PROFILE_ICONS[0].icon,
    coins: 0,
    ownedIcons: [],
    ownedThemes: ['gaming'],
    activeTheme: 'gaming',
    totalRuns: 0,
    totalScoreSum: 0,
    allTimeBests: {},
    dailyBests: {},
  };
}

function normalizeProfile(raw) {
  const parsed = raw || {};
  const ownedIcons = Array.isArray(parsed.ownedIcons) ? parsed.ownedIcons : [];
  const validAvatars = new Set([
    ...PROFILE_ICONS.map((item) => item.icon),
    ...ownedIcons,
  ]);
  const validThemeIds = new Set(SHOP_THEMES.map((t) => t.id));
  const ownedThemes = Array.isArray(parsed.ownedThemes)
    ? Array.from(new Set(['gaming', ...parsed.ownedThemes.filter((id) => validThemeIds.has(id))]))
    : ['gaming'];
  const activeTheme =
    validThemeIds.has(parsed.activeTheme) && ownedThemes.includes(parsed.activeTheme)
      ? parsed.activeTheme
      : 'gaming';

  return {
    avatar: validAvatars.has(parsed.avatar) ? parsed.avatar : PROFILE_ICONS[0].icon,
    coins: Math.max(0, Math.floor(Number(parsed.coins) || 0)),
    ownedIcons,
    ownedThemes,
    activeTheme,
    totalRuns: Number(parsed.totalRuns) || 0,
    totalScoreSum: Number(parsed.totalScoreSum) || 0,
    allTimeBests: parsed.allTimeBests || {},
    dailyBests: parsed.dailyBests || {},
  };
}

function loadAccountsMap() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveAccountsMap(accounts) {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return { currentAccountId: null };
    const parsed = JSON.parse(raw);
    return { currentAccountId: parsed?.currentAccountId || null };
  } catch {
    return { currentAccountId: null };
  }
}

function saveSession(session) {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

function getCurrentAccount() {
  const { currentAccountId } = loadSession();
  if (!currentAccountId) return null;
  const accounts = loadAccountsMap();
  return accounts[currentAccountId] || null;
}

function consumeLegacyMigrationProfile() {
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.migratedToAccount) return null;
    const hasProgress =
      (Number(parsed.coins) || 0) > 0 ||
      (Number(parsed.totalRuns) || 0) > 0 ||
      (Array.isArray(parsed.ownedIcons) && parsed.ownedIcons.length > 0);
    if (!hasProgress) return null;
    localStorage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify({ ...parsed, migratedToAccount: true })
    );
    return normalizeProfile(parsed);
  } catch {
    return null;
  }
}

function loadProfile() {
  const acct = getCurrentAccount();
  if (acct) {
    return normalizeProfile(acct.profile);
  }
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return createEmptyProfile();
    return normalizeProfile(JSON.parse(raw));
  } catch {
    return createEmptyProfile();
  }
}

function saveProfile(profile) {
  const clean = normalizeProfile(profile);
  const { currentAccountId } = loadSession();
  if (currentAccountId) {
    const accounts = loadAccountsMap();
    if (accounts[currentAccountId]) {
      accounts[currentAccountId].profile = clean;
      saveAccountsMap(accounts);
      return;
    }
  }
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota errors
  }
}

async function hashPassword(email, password) {
  const payload = `${email.trim().toLowerCase()}::${password}`;
  if (window.crypto?.subtle && window.TextEncoder) {
    const buf = await window.crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(payload)
    );
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv_${(h >>> 0).toString(16)}`;
}

function formatProviderBadge(provider) {
  if (provider === 'google') return '🔵 Google Account';
  if (provider === 'apple') return '🍎 Apple Account';
  return '📧 Email Account';
}

function applyActiveTheme() {
  const profile = loadProfile();
  document.documentElement.setAttribute('data-theme', profile.activeTheme || 'gaming');
}

function updateTopbarProfile() {
  const profile = loadProfile();
  const savedName = getSavedProfileName();
  const signedIn = Boolean(savedName);
  const coinStr = `${profile.coins.toLocaleString()} Coin${profile.coins === 1 ? '' : 's'}`;

  els.topbarProfileIcon.textContent = signedIn ? profile.avatar : '👤';
  els.topbarProfileLabel.textContent = signedIn ? savedName : 'Sign In';
  els.topbarCoinsChip.classList.toggle('hidden', !signedIn);
  els.topbarCoinsText.textContent = profile.coins.toLocaleString();
  els.profileBtn.title = signedIn
    ? `${savedName}’s Profile • ${coinStr}`
    : 'Sign in with Email, Google or Apple to earn coins & set your username';
  els.profileModalIcon.textContent = profile.avatar;
}

const PROVIDER_SVGS = {
  google: `<svg class="oauth-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 5.04c1.64 0 3.11.56 4.27 1.66l3.2-3.2C17.53 1.7 14.94.6 12 .6 7.42.6 3.47 3.23 1.56 7.06l3.73 2.9C6.18 7.16 8.85 5.04 12 5.04z"/><path fill="#4285F4" d="M23.49 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.44a5.5 5.5 0 0 1-2.39 3.61l3.69 2.86c2.16-1.99 3.75-4.92 3.75-8.66z"/><path fill="#FBBC05" d="M5.29 14.04A7.19 7.19 0 0 1 4.92 12c0-.71.13-1.4.37-2.04l-3.73-2.9A11.4 11.4 0 0 0 .6 12c0 1.84.44 3.58 1.22 5.12l3.47-3.08z"/><path fill="#34A853" d="M12 23.4c3.08 0 5.66-1.02 7.55-2.77l-3.69-2.86c-1.02.68-2.33 1.09-3.86 1.09-3.15 0-5.82-2.12-6.77-4.98l-3.47 3.08C3.47 20.77 7.42 23.4 12 23.4z"/></svg>`,
  apple: `<svg class="oauth-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.36 12.76c-.02-2.21 1.8-3.28 1.88-3.33-1.03-1.5-2.63-1.71-3.19-1.73-1.35-.14-2.66.8-3.35.8-.7 0-1.76-.78-2.9-.76-1.48.02-2.86.87-3.62 2.2-1.56 2.7-.4 6.68 1.11 8.86.74 1.07 1.61 2.27 2.76 2.23 1.11-.04 1.54-.72 2.88-.72 1.34 0 1.72.72 2.89.69 1.2-.02 1.95-1.08 2.68-2.15.86-1.25 1.2-2.46 1.22-2.53-.03-.01-2.34-.9-2.36-3.56zM14.17 6.3c.61-.75 1.03-1.77.91-2.8-.88.04-1.97.59-2.6 1.33-.56.65-1.06 1.7-.93 2.71.99.08 2.01-.5 2.62-1.24z"/></svg>`,
};

function showAuthMainView() {
  els.authMainView.classList.remove('hidden');
  els.authProviderView.classList.add('hidden');
  els.authError.classList.add('hidden');
  els.authProviderError.classList.add('hidden');
}

function openAuthModal() {
  els.authEmailInput.value = '';
  els.authPasswordInput.value = '';
  els.authUsernameInput.value = '';
  showAuthMainView();
  els.authModal.classList.remove('hidden');
  els.authEmailInput.focus();
}

function closeAuthModal() {
  els.authModal.classList.add('hidden');
}

function openProviderAuthView(provider) {
  state.authProvider = provider;
  const isGoogle = provider === 'google';
  els.authProviderLogo.className = `auth-provider-logo ${provider}`;
  els.authProviderLogo.innerHTML = PROVIDER_SVGS[provider];
  els.authProviderTitle.textContent = isGoogle ? 'Continue with Google' : 'Continue with Apple';
  els.authProviderSub.textContent = isGoogle
    ? 'Enter your Google account email and choose your player username'
    : 'Enter your Apple ID email and choose your player username';
  els.authProviderEmailLabel.textContent = isGoogle ? 'Google Email' : 'Apple ID Email';
  els.authProviderEmail.placeholder = isGoogle ? 'you@gmail.com' : 'you@icloud.com';
  els.authProviderSubmitBtn.textContent = isGoogle
    ? 'Sign In with Google →'
    : 'Sign In with Apple →';

  els.authProviderEmail.value = '';
  els.authProviderUsername.value = '';
  els.authProviderError.classList.add('hidden');

  const savedAccounts = Object.values(loadAccountsMap()).filter(
    (acct) => acct.provider === provider
  );
  els.authSavedList.innerHTML = '';
  els.authSavedWrap.classList.toggle('hidden', savedAccounts.length === 0);
  savedAccounts.forEach((acct) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'auth-saved-chip';
    chip.textContent = `${acct.profile?.avatar || '👤'} ${acct.username} • ${acct.email}`;
    chip.addEventListener('click', () => {
      completeSignIn(acct.id);
    });
    els.authSavedList.appendChild(chip);
  });

  els.authMainView.classList.add('hidden');
  els.authProviderView.classList.remove('hidden');
  els.authProviderEmail.focus();
}

function completeSignIn(accountId) {
  saveSession({ currentAccountId: accountId });
  applyActiveTheme();
  updateTopbarProfile();
  syncMultiplayerNameUI();

  if (!els.shopModal.classList.contains('hidden')) {
    renderShopModal();
  }
  if (screens.results.classList.contains('active') && !els.resultsSigninBtn.classList.contains('hidden')) {
    const acct = getCurrentAccount();
    els.resultsSigninBtn.classList.add('hidden');
    if (acct) {
      els.resultsCoinsTitle.textContent = `✓ Signed in as ${acct.username}`;
      els.resultsCoinsDesc.textContent = `Your future games will save coins to ${acct.username}’s account!`;
    }
  }

  closeAuthModal();
  playTone('correct');
}

function signOutAccount() {
  saveSession({ currentAccountId: null });
  applyActiveTheme();
  updateTopbarProfile();
  syncMultiplayerNameUI();
  if (!els.shopModal.classList.contains('hidden')) {
    renderShopModal();
  }
  closeProfileModal();
}

async function handleEmailAuthSubmit(e) {
  e.preventDefault();
  els.authError.classList.add('hidden');

  const email = els.authEmailInput.value.trim().toLowerCase();
  const password = els.authPasswordInput.value;
  const username = els.authUsernameInput.value.trim().slice(0, 24);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    els.authError.textContent = 'Please enter a valid email address.';
    els.authError.classList.remove('hidden');
    els.authEmailInput.focus();
    return;
  }
  if (!password || password.length < 4) {
    els.authError.textContent = 'Please enter a password (at least 4 characters).';
    els.authError.classList.remove('hidden');
    els.authPasswordInput.focus();
    return;
  }
  if (!username) {
    els.authError.textContent = 'Please enter a username for your profile & multiplayer games.';
    els.authError.classList.remove('hidden');
    els.authUsernameInput.focus();
    return;
  }

  const passwordHash = await hashPassword(email, password);
  const accounts = loadAccountsMap();
  const accountId = `email:${email}`;
  const existing = accounts[accountId];

  if (existing) {
    if (existing.passwordHash !== passwordHash) {
      els.authError.textContent = 'Incorrect password for this email account.';
      els.authError.classList.remove('hidden');
      els.authPasswordInput.focus();
      return;
    }
    existing.username = username;
    accounts[accountId] = existing;
  } else {
    accounts[accountId] = {
      id: accountId,
      provider: 'email',
      email,
      passwordHash,
      username,
      profile: consumeLegacyMigrationProfile() || createEmptyProfile(),
    };
  }

  saveAccountsMap(accounts);
  completeSignIn(accountId);
}

function handleProviderAuthSubmit(e) {
  e.preventDefault();
  els.authProviderError.classList.add('hidden');

  const provider = state.authProvider || 'google';
  const email = els.authProviderEmail.value.trim().toLowerCase();
  const username = els.authProviderUsername.value.trim().slice(0, 24);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    els.authProviderError.textContent = `Please enter a valid ${provider === 'google' ? 'Google' : 'Apple ID'} email.`;
    els.authProviderError.classList.remove('hidden');
    els.authProviderEmail.focus();
    return;
  }
  if (!username) {
    els.authProviderError.textContent = 'Please enter a username for your profile & multiplayer games.';
    els.authProviderError.classList.remove('hidden');
    els.authProviderUsername.focus();
    return;
  }

  const accounts = loadAccountsMap();
  const accountId = `${provider}:${email}`;
  const existing = accounts[accountId];

  if (existing) {
    existing.username = username;
    accounts[accountId] = existing;
  } else {
    accounts[accountId] = {
      id: accountId,
      provider,
      email,
      passwordHash: null,
      username,
      profile: consumeLegacyMigrationProfile() || createEmptyProfile(),
    };
  }

  saveAccountsMap(accounts);
  completeSignIn(accountId);
}

function renderProfileIconGrid() {
  const profile = loadProfile();
  const ownedSet = new Set(profile.ownedIcons);
  const availableIcons = [
    ...PROFILE_ICONS,
    ...SHOP_ICONS.filter((item) => ownedSet.has(item.icon)),
  ];

  els.profileIconGrid.innerHTML = '';
  availableIcons.forEach((item) => {
    const isSelected = profile.avatar === item.icon;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `profile-icon-btn${isSelected ? ' selected' : ''}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(isSelected));
    btn.setAttribute('aria-label', item.label);
    btn.title = item.label;
    btn.innerHTML = `
      <span class="profile-icon-emoji" aria-hidden="true">${item.icon}</span>
      <span class="profile-icon-name">${item.label}</span>
    `;
    btn.addEventListener('click', () => {
      const current = loadProfile();
      current.avatar = item.icon;
      saveProfile(current);
      renderProfileIconGrid();
      updateTopbarProfile();
    });
    els.profileIconGrid.appendChild(btn);
  });
}

function renderShopModal() {
  const profile = loadProfile();
  const savedName = getSavedProfileName();
  const isSignedIn = Boolean(savedName);

  els.shopBalancePill.textContent = `🪙 ${profile.coins.toLocaleString()} Coin${profile.coins === 1 ? '' : 's'}`;
  els.shopSigninBanner.classList.toggle('hidden', isSignedIn);

  // Render Themes
  els.shopThemesGrid.innerHTML = '';
  SHOP_THEMES.forEach((theme) => {
    const owned = profile.ownedThemes.includes(theme.id);
    const active = profile.activeTheme === theme.id;
    const canAfford = isSignedIn && profile.coins >= theme.price;

    const card = document.createElement('div');
    card.className = `shop-item-card${active ? ' is-active' : ''}`;
    card.innerHTML = `
      <div>
        <div class="shop-theme-top">
          <span class="shop-theme-title-row">
            <span aria-hidden="true">${theme.icon}</span>
            <span>${theme.name}</span>
          </span>
          <span class="shop-swatches">
            ${theme.swatches.map((hex) => `<span class="shop-swatch" style="background: ${hex}"></span>`).join('')}
          </span>
        </div>
        <p class="shop-item-desc">${theme.desc}</p>
      </div>
      <button type="button" class="shop-action-btn"></button>
    `;

    const btn = card.querySelector('.shop-action-btn');
    if (active) {
      btn.classList.add('equipped');
      btn.disabled = true;
      btn.textContent = '✓ Applied';
    } else if (owned) {
      btn.classList.add('apply');
      btn.textContent = 'Apply Theme';
      btn.addEventListener('click', () => {
        const current = loadProfile();
        current.activeTheme = theme.id;
        saveProfile(current);
        applyActiveTheme();
        playTone('correct');
        renderShopModal();
      });
    } else {
      btn.classList.add('buy');
      btn.disabled = !canAfford;
      btn.textContent = !isSignedIn
        ? `🔒 ${theme.price} 🪙 (Sign In)`
        : profile.coins < theme.price
          ? `Buy • ${theme.price} 🪙`
          : `Buy • ${theme.price} 🪙`;
      btn.addEventListener('click', () => {
        const current = loadProfile();
        if (!getSavedProfileName() || current.coins < theme.price) return;
        current.coins -= theme.price;
        if (!current.ownedThemes.includes(theme.id)) {
          current.ownedThemes.push(theme.id);
        }
        current.activeTheme = theme.id;
        saveProfile(current);
        applyActiveTheme();
        updateTopbarCoins();
        playTone('finish');
        renderShopModal();
      });
    }

    els.shopThemesGrid.appendChild(card);
  });

  // Render Extra Profile Icons
  els.shopIconsGrid.innerHTML = '';
  SHOP_ICONS.forEach((item) => {
    const owned = profile.ownedIcons.includes(item.icon);
    const active = profile.avatar === item.icon;
    const canAfford = isSignedIn && profile.coins >= item.price;

    const card = document.createElement('div');
    card.className = `shop-item-card shop-icon-card${active ? ' is-active' : ''}${item.tier ? ` tier-${item.tier}` : ''}`;
    card.innerHTML = `
      ${item.tier ? `<span class="shop-tier-tag ${item.tier}">${item.tier === 'mythic' ? 'Mythic' : 'Epic'}</span>` : ''}
      <span class="shop-icon-preview" aria-hidden="true">${item.icon}</span>
      <span class="shop-icon-title">${item.label}</span>
      <button type="button" class="shop-action-btn"></button>
    `;

    const btn = card.querySelector('.shop-action-btn');
    if (active) {
      btn.classList.add('equipped');
      btn.disabled = true;
      btn.textContent = '✓ Equipped';
    } else if (owned) {
      btn.classList.add('apply');
      btn.textContent = 'Equip Icon';
      btn.addEventListener('click', () => {
        const current = loadProfile();
        current.avatar = item.icon;
        saveProfile(current);
        updateTopbarProfile();
        playTone('correct');
        renderShopModal();
      });
    } else {
      btn.classList.add('buy');
      btn.disabled = !canAfford;
      btn.textContent = !isSignedIn ? `🔒 ${item.price} 🪙` : `Buy • ${item.price} 🪙`;
      btn.addEventListener('click', () => {
        const current = loadProfile();
        if (!getSavedProfileName() || current.coins < item.price) return;
        current.coins -= item.price;
        if (!current.ownedIcons.includes(item.icon)) {
          current.ownedIcons.push(item.icon);
        }
        current.avatar = item.icon;
        saveProfile(current);
        updateTopbarProfile();
        updateTopbarCoins();
        playTone('finish');
        renderShopModal();
      });
    }

    els.shopIconsGrid.appendChild(card);
  });
}

function openShopModal() {
  renderShopModal();
  els.shopModal.classList.remove('hidden');
}

function closeShopModal() {
  els.shopModal.classList.add('hidden');
}

function updateTopbarCoins() {
  updateTopbarProfile();
}

function awardCoinsForScore(score) {
  const potentialCoins = Math.max(0, Math.floor(score / POINTS_PER_COIN));
  const savedName = getSavedProfileName();
  const profile = loadProfile();

  if (!savedName) {
    return {
      awarded: false,
      coinsEarned: 0,
      potentialCoins,
      totalCoins: profile.coins,
      playerName: '',
    };
  }

  profile.coins += potentialCoins;
  saveProfile(profile);
  updateTopbarCoins();
  return {
    awarded: true,
    coinsEarned: potentialCoins,
    potentialCoins,
    totalCoins: profile.coins,
    playerName: savedName,
  };
}

function getSelectedCurriculum() {
  return getCurriculum(state.selectedCountryId);
}

function getDifficultyObj(id = state.selectedDifficulty) {
  const curr = getSelectedCurriculum();
  return curr.difficulties.find((d) => d.id === id) || curr.difficulties[3];
}

function getSelectedYearObj() {
  const curr = getSelectedCurriculum();
  return curr.years.find((y) => y.id === state.selectedYearId) || curr.years[0];
}

function recordSprintResult(score, gradeLetter, accuracyCount) {
  const profile = loadProfile();
  const todayKey = getTodayKey();
  const curr = getSelectedCurriculum();
  const yr = getSelectedYearObj();
  const diffObj = getDifficultyObj();
  const comboKey = getComboKey(curr.id, yr.id, state.selectedTopic, diffObj.id);

  profile.totalRuns += 1;
  profile.totalScoreSum += score;

  if (!profile.dailyBests[todayKey]) {
    profile.dailyBests[todayKey] = {};
  }

  const prevDaily = profile.dailyBests[todayKey][comboKey];
  const isNewDailyBest = !prevDaily || score > prevDaily.score;
  if (isNewDailyBest) {
    profile.dailyBests[todayKey][comboKey] = {
      score,
      grade: gradeLetter,
      accuracy: accuracyCount,
    };
  }

  const prevAllTime = profile.allTimeBests[comboKey];
  const isNewAllTimeBest = !prevAllTime || score > prevAllTime.score;
  if (isNewAllTimeBest) {
    profile.allTimeBests[comboKey] = {
      countryId: curr.id,
      countryFlag: curr.flag,
      countryLabel: curr.label,
      yearId: yr.id,
      yearLabel: yr.label,
      topic: state.selectedTopic,
      difficulty: diffObj.id,
      difficultyLabel: diffObj.label,
      score,
      grade: gradeLetter,
      accuracy: accuracyCount,
      date: todayKey,
    };
  }

  saveProfile(profile);
  return { isNewDailyBest, isNewAllTimeBest };
}

function renderProfileModal() {
  const acct = getCurrentAccount();
  if (!acct) {
    closeProfileModal();
    openAuthModal();
    return;
  }

  const profile = loadProfile();
  const todayKey = getTodayKey();
  const savedName = getSavedProfileName();
  els.profileModalIcon.textContent = profile.avatar;
  els.profileProviderBadge.textContent = formatProviderBadge(acct.provider);
  els.profileAccountEmail.textContent = acct.email;
  renderProfileIconGrid();
  els.studentNameInput.value = savedName;
  els.profCoins.textContent = `${profile.coins.toLocaleString()} Coin${profile.coins === 1 ? '' : 's'}`;
  els.profileCoinStatus.className = 'profile-coin-status signed-in';
  els.profileCoinStatus.textContent = `✓ Signed in as ${savedName} — shown on your profile & in 1 vs 1 / Group matches.`;

  const entries = Object.entries(profile.allTimeBests);
  els.profTotalRuns.textContent = String(profile.totalRuns);

  if (entries.length === 0 || profile.totalRuns === 0) {
    els.profBestScore.textContent = '—';
    els.profBestGrade.textContent = '—';
    els.profAvgScore.textContent = '—';
    els.profileRecordsList.innerHTML = `
      <div class="empty-records">
        No completed sprints yet! Finish a 10-question sprint to record your first All-Time Personal Best.
      </div>
    `;
    return;
  }

  const bestOverall = entries.reduce(
    (best, [, rec]) => (rec.score > best.score ? rec : best),
    entries[0][1]
  );
  const avg = Math.round(profile.totalScoreSum / profile.totalRuns);

  els.profBestScore.textContent = `${bestOverall.score} pts`;
  els.profBestGrade.textContent = bestOverall.grade;
  els.profAvgScore.textContent = `${avg} pts`;

  const sorted = entries.sort((a, b) => b[1].score - a[1].score);
  els.profileRecordsList.innerHTML = '';

  sorted.forEach(([comboKey, rec]) => {
    const todayRec = profile.dailyBests[todayKey]?.[comboKey];
    const row = document.createElement('div');
    row.className = 'record-row';
    row.innerHTML = `
      <div>
        <div class="record-combo">${rec.countryFlag || '🇳🇿'} ${rec.countryLabel || 'New Zealand'} • ${rec.yearLabel} • ${rec.topic} • ${rec.difficultyLabel}</div>
        <div class="record-meta">Set on ${rec.date} • Accuracy ${rec.accuracy}/${TOTAL_QUESTIONS}</div>
      </div>
      <div class="record-scores">
        <span class="rec-pill">👑 All-Time: ${rec.score} pts (${rec.grade})</span>
        <span class="rec-pill today">${todayRec ? `🔥 Today: ${todayRec.score} pts` : 'Today: —'}</span>
      </div>
    `;
    els.profileRecordsList.appendChild(row);
  });
}

function openProfileModal() {
  if (!getCurrentAccount()) {
    openAuthModal();
    return;
  }
  state.resetArmed = false;
  els.resetProfileBtn.textContent = 'Reset Stats';
  renderProfileModal();
  els.profileModal.classList.remove('hidden');
}

function closeProfileModal() {
  els.profileModal.classList.add('hidden');
}

// ============================================================================
// Screen & Audio Helpers
// ============================================================================
const motionWorld = createMotionWorld({
  canvas: els.motionWorldCanvas,
  statusEl: els.motionWorldStatus,
  speedEl: els.motionWorldSpeed,
});

function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove('active'));
  screens[name].classList.add('active');
  if (name === 'game') {
    motionWorld.start();
  } else {
    motionWorld.stop();
    els.appShell.classList.remove('wide-group');
  }
}

function isMultiplayer() {
  return state.playMode === 'duel' || state.playMode === 'group';
}

function copyTextWithFallback(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return fallbackCopy(text);
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } finally {
    document.body.removeChild(ta);
  }
  return Promise.resolve();
}

function playTone(type) {
  if (!state.soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!state.audioCtx) state.audioCtx = new AudioCtx();
    const ctx = state.audioCtx;
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === 'wrong') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.22);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (type === 'finish') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554.37, now + 0.09);
      osc.frequency.setValueAtTime(659.25, now + 0.18);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.start(now);
      osc.stop(now + 0.42);
    }
  } catch {
    // Ignore audio errors
  }
}

// ============================================================================
// Setup Selectors (Country, Year, Topic, Difficulty)
// ============================================================================
function renderCountrySelector() {
  els.countryGrid.innerHTML = '';
  CURRICULA.forEach((c) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `country-btn${c.id === state.selectedCountryId ? ' selected' : ''}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(c.id === state.selectedCountryId));
    btn.innerHTML = `
      <span class="country-flag" aria-hidden="true">${c.flag}</span>
      <div>
        <span class="country-name">${c.label}</span>
      </div>
    `;
    btn.addEventListener('click', () => {
      if (state.selectedCountryId === c.id) return;
      state.selectedCountryId = c.id;
      const newCurr = getSelectedCurriculum();
      state.selectedYearId = newCurr.years[0].id;
      state.selectedTopic = newCurr.years[0].topics[0];
      renderCountrySelector();
      renderYearSelector();
      renderTopicSelector();
      renderDifficultySelector();
      updateSelectionSummary();
    });
    els.countryGrid.appendChild(btn);
  });
}

function renderYearSelector() {
  const curr = getSelectedCurriculum();
  els.yearGrid.classList.toggle('cols-4', curr.years.length === 4);
  els.yearGrid.innerHTML = '';
  curr.years.forEach((yr) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `year-btn${yr.id === state.selectedYearId ? ' selected' : ''}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(yr.id === state.selectedYearId));
    btn.innerHTML = `
      <span class="yr-phase">${yr.phase}</span>
      <span class="yr-label">${yr.label}</span>
      <span class="yr-sub">${yr.topics.length} ${curr.id === 'au' ? 'topics' : 'strands'}</span>
    `;
    btn.addEventListener('click', () => {
      state.selectedYearId = yr.id;
      if (!yr.topics.includes(state.selectedTopic)) {
        state.selectedTopic = yr.topics[0];
      }
      renderYearSelector();
      renderTopicSelector();
      updateSelectionSummary();
    });
    els.yearGrid.appendChild(btn);
  });
}

function renderTopicSelector() {
  const curr = getSelectedCurriculum();
  const yr = getSelectedYearObj();
  els.topicGrid.innerHTML = '';
  yr.topics.forEach((topic) => {
    const topicDesc = curr.topicDescriptions?.[yr.id]?.[topic] || '';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `topic-btn${topic === state.selectedTopic ? ' selected' : ''}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(topic === state.selectedTopic));
    btn.innerHTML = `
      <div class="topic-top">
        <span class="topic-icon" aria-hidden="true">${curr.topicIcons[topic] || '📘'}</span>
        <span>${topic}</span>
      </div>
      ${topicDesc ? `<span class="topic-desc">${topicDesc}</span>` : ''}
    `;
    btn.addEventListener('click', () => {
      state.selectedTopic = topic;
      renderTopicSelector();
      updateSelectionSummary();
    });
    els.topicGrid.appendChild(btn);
  });
}

function renderDifficultySelector() {
  const curr = getSelectedCurriculum();
  els.difficultyGrid.innerHTML = '';
  curr.difficulties.forEach((d) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `diff-btn${d.id === state.selectedDifficulty ? ' selected' : ''}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(d.id === state.selectedDifficulty));
    btn.innerHTML = `
      <div class="diff-top">
        <span aria-hidden="true">${d.icon}</span>
        <span>${d.label}</span>
      </div>
      ${d.desc ? `<span class="diff-desc">${d.desc}</span>` : ''}
    `;
    btn.addEventListener('click', () => {
      state.selectedDifficulty = d.id;
      renderDifficultySelector();
      updateSelectionSummary();
    });
    els.difficultyGrid.appendChild(btn);
  });
}

const GROUP_DIFFICULTY_MODES = [
  {
    id: 'whole',
    icon: '🎯',
    label: 'Game Difficulty',
    desc: 'Every player plays at the same difficulty level',
  },
  {
    id: 'individual',
    icon: '🎚️',
    label: 'Individual Difficulty',
    desc: 'Set a different difficulty for each player in the lobby',
  },
];

function renderGroupDifficultyModeSelector() {
  els.groupDiffModeGrid.innerHTML = '';
  GROUP_DIFFICULTY_MODES.forEach((m) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `diff-btn${m.id === state.selectedGroupDifficultyMode ? ' selected' : ''}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(m.id === state.selectedGroupDifficultyMode));
    btn.innerHTML = `
      <div class="diff-top">
        <span aria-hidden="true">${m.icon}</span>
        <span>${m.label}</span>
      </div>
      <span class="diff-desc">${m.desc}</span>
    `;
    btn.addEventListener('click', () => {
      state.selectedGroupDifficultyMode = m.id;
      const isGroupHost = state.playMode === 'group' && state.mpRole === 'host';
      els.groupDiffDefaultHint.classList.toggle('hidden', !(isGroupHost && m.id === 'individual'));
      renderGroupDifficultyModeSelector();
      updateSelectionSummary();
    });
    els.groupDiffModeGrid.appendChild(btn);
  });
}

const GROUP_QUESTION_MODES = [
  {
    id: 'same',
    icon: '🤝',
    label: 'Same Questions',
    desc: 'Every player gets the exact same 10 questions together',
  },
  {
    id: 'unique',
    icon: '🎲',
    label: 'Different Questions Each',
    desc: 'Each player gets a different question set from this topic',
  },
];

function renderGroupQuestionModeSelector() {
  els.groupQmodeGrid.innerHTML = '';
  GROUP_QUESTION_MODES.forEach((m) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `diff-btn${m.id === state.selectedGroupQuestionMode ? ' selected' : ''}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(m.id === state.selectedGroupQuestionMode));
    btn.innerHTML = `
      <div class="diff-top">
        <span aria-hidden="true">${m.icon}</span>
        <span>${m.label}</span>
      </div>
      <span class="diff-desc">${m.desc}</span>
    `;
    btn.addEventListener('click', () => {
      state.selectedGroupQuestionMode = m.id;
      renderGroupQuestionModeSelector();
      updateSelectionSummary();
    });
    els.groupQmodeGrid.appendChild(btn);
  });
}

function updateSelectionSummary() {
  const curr = getSelectedCurriculum();
  const yr = getSelectedYearObj();
  const diffObj = getDifficultyObj();
  const isGroupHost = state.playMode === 'group' && state.mpRole === 'host';
  const diffSummary =
    isGroupHost && state.selectedGroupDifficultyMode === 'individual'
      ? `Individual Difficulty (Default: ${diffObj.label})`
      : diffObj.label;
  const groupSuffix = isGroupHost
    ? ` • ${state.selectedGroupQuestionMode === 'unique' ? 'Different Questions Each' : 'Same Questions'}`
    : '';
  const levelLabel = curr.id === 'au' ? yr.label : `${yr.label} (${yr.phase})`;
  els.selectionText.textContent = `${curr.flag} ${curr.label} • ${levelLabel} — ${state.selectedTopic} • ${diffSummary}${groupSuffix}`;
}

// ============================================================================
// Gameplay Loop
// ============================================================================
function getSprintTierBadge(score, answeredCount) {
  if (answeredCount === 0) {
    return {
      text: 'Grade Pace: —',
      color: '',
    };
  }
  const projectedScore = Math.min(
    TOTAL_QUESTIONS * MAX_POINTS_PER_Q,
    Math.round((score / answeredCount) * TOTAL_QUESTIONS)
  );
  const grade = computeGrade(projectedScore);
  const icons = {
    A: '🏆',
    B: '⚡',
    C: '🔥',
    D: '🌊',
    F: '🏁',
  };
  return {
    text: `${icons[grade.letter]} Grade ${grade.letter} Pace`,
    color: grade.color,
  };
}

function stopTimer() {
  if (state.timerHandle) {
    clearInterval(state.timerHandle);
    state.timerHandle = null;
  }
}

function startSprint(practiceSubtopics = null) {
  stopTimer();
  const curr = getSelectedCurriculum();
  const yr = getSelectedYearObj();
  const diffObj = getDifficultyObj();
  const isPractice = Array.isArray(practiceSubtopics) && practiceSubtopics.length > 0;
  state.practiceSubtopics = isPractice ? [...practiceSubtopics] : null;

  state.questions = isPractice
    ? generateTargetedPracticeQuiz(
        curr.id,
        yr.id,
        state.selectedTopic,
        state.practiceSubtopics,
        diffObj.id,
        TOTAL_QUESTIONS
      )
    : generateQuiz(curr.id, yr.id, state.selectedTopic, diffObj.id, TOTAL_QUESTIONS);

  state.currentIndex = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.results = [];
  resetDynamicState(diffObj.id === 'dynamic');

  configureGameChromeForMode();
  motionWorld.reset();
  showScreen('game');
  renderQuestion();
}

function configureGameChromeForMode() {
  const mp = isMultiplayer();
  const isGroup = state.playMode === 'group';
  const isDuel = state.playMode === 'duel';

  els.duelVsBar.classList.toggle('hidden', !isDuel);
  els.groupLeaderboardCard.classList.toggle('hidden', !isGroup);
  els.gameLayout.classList.toggle('has-leaderboard', isGroup);
  els.appShell.classList.toggle('wide-group', isGroup);
  els.nextBtn.classList.toggle('hidden', mp);
  els.mpWaitBanner.classList.toggle('hidden', !mp);
}

function renderProgressPips() {
  els.progressPips.innerHTML = '';
  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    const pip = document.createElement('span');
    pip.className = 'pip';
    if (i < state.results.length) {
      pip.classList.add(state.results[i].isCorrect ? 'correct' : 'wrong');
    } else if (i === state.currentIndex) {
      pip.classList.add('current');
    }
    els.progressPips.appendChild(pip);
  }
}

function updateLiveHud() {
  els.questionCounter.textContent = `Question ${state.currentIndex + 1} / ${TOTAL_QUESTIONS}`;
  els.liveScore.innerHTML = `${state.score} <small>pts</small>`;
  const pace = getSprintTierBadge(state.score, state.results.length);
  els.motionWorldSpeed.textContent = pace.text;
  els.motionWorldSpeed.style.color = pace.color || '';
  renderProgressPips();
}

function getQuestionReadingSeconds(q = state.questions[state.currentIndex]) {
  const qDiff = q?.difficulty;
  if (qDiff && READING_SECONDS_BY_DIFFICULTY[qDiff] != null) {
    return READING_SECONDS_BY_DIFFICULTY[qDiff];
  }
  return READING_SECONDS_BY_DIFFICULTY[state.selectedDifficulty] || DEFAULT_READING_SECONDS;
}

function updateTimerDisplay() {
  const readingSeconds = getQuestionReadingSeconds();
  const elapsedMs = performance.now() - state.questionStartMs;
  const elapsedSinceShowSec = elapsedMs / 1000;

  // Phase 1: Difficulty-based reading time (Simple 5s, Standard 3s, Extension 1s) — 30s bar stays full
  if (elapsedSinceShowSec < readingSeconds) {
    state.inReadingTime = true;
    els.potentialPts.textContent = `+${MAX_POINTS_PER_Q} pts`;

    els.timerFill.style.width = '100%';
    els.timerFill.className = 'timer-fill reading';
    return;
  }

  if (state.inReadingTime) {
    state.inReadingTime = false;
    els.optionsGrid.querySelectorAll('.option-btn').forEach((btn) => {
      btn.disabled = false;
      btn.classList.remove('reading-locked');
    });
  }

  // Phase 2: 30-second answer timer (-3 pts/sec)
  const answerElapsedSec = elapsedSinceShowSec - readingSeconds;
  const remainingSec = Math.max(0, QUESTION_SECONDS - answerElapsedSec);

  if (remainingSec <= 0) {
    handleTimeout();
    return;
  }

  const wholeSecRemaining = Math.ceil(remainingSec);
  const elapsedWholeSec = Math.min(QUESTION_SECONDS - 1, Math.floor(answerElapsedSec));
  const currentPts = Math.max(0, MAX_POINTS_PER_Q - elapsedWholeSec * PENALTY_PER_SECOND);

  els.potentialPts.textContent = `+${currentPts} pts`;

  const pct = (remainingSec / QUESTION_SECONDS) * 100;
  els.timerFill.style.width = `${pct}%`;
  els.timerFill.className = 'timer-fill';
  if (wholeSecRemaining <= 7) {
    els.timerFill.classList.add('danger');
  } else if (wholeSecRemaining <= 15) {
    els.timerFill.classList.add('warn');
  }
}

function resetDynamicState(isDynamic) {
  state.dynamicActive = Boolean(isDynamic);
  state.dynamicLevel = 'standard';
  state.dynamicRightStreak = 0;
  state.dynamicWrongStreak = 0;
}

function updateDynamicDifficultyAfterAnswer(isCorrect) {
  if (!state.dynamicActive) return;
  const idx = DYNAMIC_TIERS.indexOf(state.dynamicLevel);
  if (isCorrect) {
    state.dynamicWrongStreak = 0;
    state.dynamicRightStreak += 1;
    if (state.dynamicRightStreak >= DYNAMIC_STEP_THRESHOLD && idx < DYNAMIC_TIERS.length - 1) {
      state.dynamicLevel = DYNAMIC_TIERS[idx + 1];
      state.dynamicRightStreak = 0;
    }
  } else {
    state.dynamicRightStreak = 0;
    state.dynamicWrongStreak += 1;
    if (state.dynamicWrongStreak >= DYNAMIC_STEP_THRESHOLD && idx > 0) {
      state.dynamicLevel = DYNAMIC_TIERS[idx - 1];
      state.dynamicWrongStreak = 0;
    }
  }
}

function renderQuestion() {
  stopTimer();
  state.answered = false;
  state.inReadingTime = true;

  if (state.dynamicActive && state.currentIndex > 0) {
    const curr = getSelectedCurriculum();
    const yr = getSelectedYearObj();
    const seenPrompts = new Set(state.results.map((r) => r.question?.prompt).filter(Boolean));
    state.questions[state.currentIndex] = generateSingleQuestion(
      curr.id,
      yr.id,
      state.selectedTopic,
      state.dynamicLevel,
      seenPrompts,
      state.practiceSubtopics
    );
  }

  const q = state.questions[state.currentIndex];

  updateLiveHud();
  motionWorld.onNewQuestion();
  els.qPrompt.textContent = q.prompt;
  els.feedbackBox.className = 'feedback-box hidden';
  els.nextBtn.textContent =
    state.currentIndex === TOTAL_QUESTIONS - 1 ? 'See Final Grade & Advice →' : 'Next Question →';

  els.optionsGrid.innerHTML = '';
  q.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option-btn reading-locked';
    btn.disabled = true;
    btn.innerHTML = `
      <span class="option-key">${idx + 1}</span>
      <span class="option-text"></span>
    `;
    btn.querySelector('.option-text').textContent = optText;
    btn.addEventListener('click', () => handleAnswer(idx));
    els.optionsGrid.appendChild(btn);
  });

  state.questionStartMs = performance.now();
  updateTimerDisplay();
  state.timerHandle = setInterval(updateTimerDisplay, 80);
}

function lockOptionsAndReveal(chosenIndex, correctIndex) {
  const buttons = Array.from(els.optionsGrid.querySelectorAll('.option-btn'));
  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === correctIndex) btn.classList.add('correct');
    if (chosenIndex !== null && idx === chosenIndex && chosenIndex !== correctIndex) {
      btn.classList.add('wrong');
    }
  });
}

function handleAnswer(chosenIndex) {
  if (state.answered || state.inReadingTime) return;
  const readingSeconds = getQuestionReadingSeconds();
  const elapsedSinceShowSec = (performance.now() - state.questionStartMs) / 1000;
  if (elapsedSinceShowSec < readingSeconds) return;
  state.answered = true;
  stopTimer();

  const answeredInReading = false;
  const answerElapsedSec = Math.max(0, Math.min(QUESTION_SECONDS, elapsedSinceShowSec - readingSeconds));
  const elapsedWholeSec = Math.min(QUESTION_SECONDS - 1, Math.floor(answerElapsedSec));

  const q = state.questions[state.currentIndex];
  const isCorrect = chosenIndex === q.correctIndex;
  const points = isCorrect ? Math.max(0, MAX_POINTS_PER_Q - elapsedWholeSec * PENALTY_PER_SECOND) : 0;

  if (isCorrect) {
    state.score += points;
    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    playTone('correct');
    motionWorld.triggerBoost(points, state.streak);
  } else {
    state.streak = 0;
    playTone('wrong');
    motionWorld.triggerCrash(false);
  }
  updateDynamicDifficultyAfterAnswer(isCorrect);

  state.results.push({
    question: q,
    chosenAnswer: q.options[chosenIndex],
    isCorrect,
    timedOut: false,
    timeSec: answeredInReading ? 0 : answerElapsedSec,
    points,
  });

  lockOptionsAndReveal(chosenIndex, q.correctIndex);
  updateLiveHud();

  els.feedbackBox.className = `feedback-box ${isCorrect ? 'is-correct' : 'is-wrong'}`;
  els.feedbackStatus.textContent = isCorrect
    ? answeredInReading
      ? `✓ Correct during reading time! +${points} points`
      : `✓ Correct in ${answerElapsedSec.toFixed(1)}s! +${points} points`
    : `✗ Incorrect — 0 points (Correct answer: ${q.correctAnswer})`;
  els.feedbackExplanation.textContent = q.explanation;

  if (isMultiplayer()) {
    submitMultiplayerAnswer(state.currentIndex, points, isCorrect);
  }
}

function handleTimeout() {
  if (state.answered) return;
  state.answered = true;
  stopTimer();

  const q = state.questions[state.currentIndex];
  state.streak = 0;
  playTone('wrong');
  motionWorld.triggerCrash(true);
  updateDynamicDifficultyAfterAnswer(false);

  els.potentialPts.textContent = '+0 pts';
  els.timerFill.style.width = '0%';
  els.timerFill.className = 'timer-fill danger';

  state.results.push({
    question: q,
    chosenAnswer: null,
    isCorrect: false,
    timedOut: true,
    timeSec: QUESTION_SECONDS,
    points: 0,
  });

  lockOptionsAndReveal(null, q.correctIndex);
  updateLiveHud();

  els.feedbackBox.className = 'feedback-box is-wrong';
  els.feedbackStatus.textContent = `⏱ Time’s up! 0 points (Correct answer: ${q.correctAnswer})`;
  els.feedbackExplanation.textContent = q.explanation;

  if (isMultiplayer()) {
    submitMultiplayerAnswer(state.currentIndex, 0, false);
  }
}

function advanceQuestion() {
  if (isMultiplayer()) return;
  if (state.currentIndex + 1 < TOTAL_QUESTIONS) {
    state.currentIndex += 1;
    renderQuestion();
  } else {
    finishSprint();
  }
}

function finishSprint() {
  stopTimer();
  playTone('finish');

  const curr = getSelectedCurriculum();
  const yr = getSelectedYearObj();
  const diffObj = getDifficultyObj();
  const grade = computeGrade(state.score);
  const correctItems = state.results.filter((r) => r.isCorrect);
  const isPractice = Array.isArray(state.practiceSubtopics) && state.practiceSubtopics.length > 0;
  const mp = isMultiplayer();

  let isNewDailyBest = false;
  let isNewAllTimeBest = false;

  if (!isPractice) {
    const pbRes = recordSprintResult(
      state.score,
      grade.letter,
      correctItems.length
    );
    isNewDailyBest = pbRes.isNewDailyBest;
    isNewAllTimeBest = pbRes.isNewAllTimeBest;
  }

  const coinResult = awardCoinsForScore(state.score);
  renderCoinsResult(coinResult);

  els.finalGrade.textContent = grade.letter;
  els.finalGrade.style.color = grade.color;
  els.gradeOrb.style.borderColor = grade.color;
  els.finalTier.textContent = grade.tier;
  els.finalTier.style.color = grade.color;

  els.practiceModeBadge.classList.toggle('hidden', !isPractice);
  els.pbDailyBadge.classList.toggle('hidden', !isNewDailyBest);
  els.pbAlltimeBadge.classList.toggle('hidden', !isNewAllTimeBest);

  els.finalScoreHeading.textContent = `${state.score} / 1,000 pts`;
  els.finalSummary.textContent = isPractice
    ? `${grade.summary} (Targeted Practice — full-strand Personal Bests unchanged)`
    : grade.summary;
  const levelLabel = curr.id === 'au' ? yr.label : `${yr.label} (${yr.phase})`;
  els.resultsContext.textContent = isPractice
    ? `🎯 Practice: ${curr.flag} ${curr.label} • ${yr.label} • ${state.selectedTopic} (${state.practiceSubtopics.join(', ')})`
    : `${curr.flag} ${curr.label} • ${levelLabel} • ${state.selectedTopic} • ${diffObj.label}`;

  const avgTime =
    state.results.length > 0
      ? state.results.reduce((sum, r) => sum + r.timeSec, 0) / state.results.length
      : 0;
  const fastest =
    correctItems.length > 0
      ? `${Math.min(...correctItems.map((r) => r.timeSec)).toFixed(1)}s`
      : '—';

  els.statAccuracy.textContent = `${correctItems.length} / ${TOTAL_QUESTIONS}`;
  els.statAvgTime.textContent = `${avgTime.toFixed(1)}s`;
  els.statFastest.textContent = fastest;
  els.statStreak.textContent = `${state.bestStreak}`;

  if (!mp) {
    renderAdvice();
  } else {
    els.adviceList.innerHTML = '';
  }
  renderReview();
  configureResultsActionsForMode(mp);
  showScreen('results');
}

function renderCoinsResult(coinResult) {
  if (coinResult.awarded) {
    els.coinsEarnedBadge.textContent = `🪙 +${coinResult.coinsEarned} Coin${coinResult.coinsEarned === 1 ? '' : 's'}`;
    els.coinsEarnedBadge.classList.remove('hidden');
    els.resultsCoinsCard.classList.remove('locked');
    els.resultsCoinsTitle.textContent =
      coinResult.coinsEarned > 0
        ? `+${coinResult.coinsEarned} Coin${coinResult.coinsEarned === 1 ? '' : 's'} Earned!`
        : '0 Coins Earned (Score 10+ pts for 1 coin)';
    els.resultsCoinsDesc.textContent = `Saved to ${coinResult.playerName}’s profile • Total Balance: ${coinResult.totalCoins.toLocaleString()} Coin${coinResult.totalCoins === 1 ? '' : 's'} (1 coin per 10 pts)`;
    els.resultsSigninBtn.classList.add('hidden');
  } else {
    els.coinsEarnedBadge.classList.add('hidden');
    els.resultsCoinsCard.classList.add('locked');
    els.resultsCoinsTitle.textContent = '🔒 Sign In to Earn Coins';
    els.resultsCoinsDesc.textContent =
      coinResult.potentialCoins > 0
        ? `This ${state.score} pt game is worth +${coinResult.potentialCoins} coin${coinResult.potentialCoins === 1 ? '' : 's'} (1 coin per 10 pts) — sign in to save coins to your account.`
        : 'Sign in with Email, Google, or Apple to earn 1 coin per 10 points from every game mode.';
    els.resultsSigninBtn.classList.remove('hidden');
  }
}

function renderAdvice() {
  const missed = state.results.filter((r) => !r.isCorrect);
  els.adviceList.innerHTML = '';

  if (missed.length === 0) {
    state.lastMissedSubtopics = [];
    els.practiceMissedBtn.classList.add('hidden');
    els.adviceSubtitle.textContent = '10/10 answered correctly!';
    const slowCorrect = state.results.filter((r) => r.isCorrect && r.timeSec >= 16);
    const perfectCard = document.createElement('div');
    perfectCard.className = 'advice-item advice-perfect';
    perfectCard.innerHTML = `
      <div class="advice-header">
        <strong>Flawless Accuracy!</strong>
      </div>
      <p>You answered every question in ${state.selectedTopic} accurately. ${
        slowCorrect.length > 0
          ? `To boost your score even higher, practise faster recall on: ${[
              ...new Set(slowCorrect.map((r) => r.question.subtopic)),
            ].join(', ')}.`
          : 'Try stepping up to Extension difficulty, another strand, or the next year level!'
      }</p>
    `;
    els.adviceList.appendChild(perfectCard);
    return;
  }

  els.adviceSubtitle.textContent = `Targeted advice from the ${missed.length} question${
    missed.length > 1 ? 's' : ''
  } you missed or got wrong`;

  const bySubtopic = new Map();
  missed.forEach((r) => {
    const key = r.question.subtopic;
    if (!bySubtopic.has(key)) {
      bySubtopic.set(key, {
        subtopic: key,
        advice: r.question.advice,
        wrongCount: 0,
        timeoutCount: 0,
      });
    }
    const entry = bySubtopic.get(key);
    if (r.timedOut) entry.timeoutCount += 1;
    else entry.wrongCount += 1;
  });

  const sorted = Array.from(bySubtopic.values()).sort(
    (a, b) => b.wrongCount + b.timeoutCount - (a.wrongCount + a.timeoutCount)
  );

  state.lastMissedSubtopics = sorted.map((item) => item.subtopic);
  els.practiceMissedBtn.classList.remove('hidden');
  els.practiceMissedBtn.textContent =
    sorted.length === 1
      ? `🎯 Practise Missed Topic (${sorted[0].subtopic})`
      : `🎯 Practise All ${sorted.length} Missed Topics`;

  sorted.forEach((item) => {
    const totalMissed = item.wrongCount + item.timeoutCount;
    const tagParts = [];
    if (item.wrongCount > 0) tagParts.push(`${item.wrongCount} wrong`);
    if (item.timeoutCount > 0) tagParts.push(`${item.timeoutCount} timed out`);

    const card = document.createElement('div');
    card.className = 'advice-item';
    card.innerHTML = `
      <div class="advice-header">
        <strong>${item.subtopic}</strong>
        <span class="miss-count">${totalMissed} missed (${tagParts.join(', ')})</span>
      </div>
      <p>${item.advice}</p>
      <div class="advice-footer">
        <button type="button" class="practice-chip-btn">🎯 Practise This Topic →</button>
      </div>
    `;
    card.querySelector('.practice-chip-btn').addEventListener('click', () => {
      if (isMultiplayer()) {
        leaveMultiplayerRoom();
        state.playMode = 'solo';
        state.mpRole = null;
      }
      startSprint([item.subtopic]);
    });
    els.adviceList.appendChild(card);
  });

  const totalTimeouts = missed.filter((r) => r.timedOut).length;
  if (totalTimeouts >= 2) {
    const speedCard = document.createElement('div');
    speedCard.className = 'advice-item advice-tip';
    speedCard.innerHTML = `
      <div class="advice-header">
        <strong>⏱ Pacing &amp; Estimation Strategy</strong>
      </div>
      <p>You ran out of time on ${totalTimeouts} questions. Practise quick mental estimation first to eliminate impossible options before doing full calculations.</p>
    `;
    els.adviceList.appendChild(speedCard);
  }
}

function renderReview() {
  els.reviewList.innerHTML = '';
  state.results.forEach((r, idx) => {
    const item = document.createElement('div');
    item.className = 'review-item';

    const statusBadge = r.isCorrect
      ? `<span class="review-badge ok">+${r.points} pts (${r.timeSec.toFixed(1)}s)</span>`
      : `<span class="review-badge bad">0 pts (${r.timedOut ? 'Timed out' : 'Wrong'})</span>`;

    const yourAnsText = r.timedOut ? 'No answer (30s)' : r.chosenAnswer;

    item.innerHTML = `
      <div class="review-top">
        <strong>Q${idx + 1} • ${r.question.subtopic} (${r.question.difficulty || 'standard'})</strong>
        ${statusBadge}
      </div>
      <p class="review-q"></p>
      <div class="review-meta">
        Your answer: <strong></strong> • Correct: <strong></strong>
      </div>
      <p class="review-expl"></p>
    `;

    item.querySelector('.review-q').textContent = r.question.prompt;
    const strongs = item.querySelectorAll('.review-meta strong');
    strongs[0].textContent = yourAnsText;
    strongs[1].textContent = r.question.correctAnswer;
    item.querySelector('.review-expl').textContent = r.question.explanation;
    els.reviewList.appendChild(item);
  });
}

function copyResultsReport() {
  const curr = getSelectedCurriculum();
  const yr = getSelectedYearObj();
  const diffObj = getDifficultyObj();
  const grade = computeGrade(state.score);
  const correctCount = state.results.filter((r) => r.isCorrect).length;
  const missedTopics = [...new Set(state.results.filter((r) => !r.isCorrect).map((r) => r.question.subtopic))];
  const playerLabel = getSavedProfileName() || 'Guest';

  const levelLabel = curr.id === 'au' ? yr.label : `${yr.label} (${yr.phase})`;
  const lines = [
    `Maths Raceway — ${curr.label} (${curr.syllabusName}) Results (${playerLabel})`,
    `Level: ${levelLabel} | Topic: ${state.selectedTopic} | Difficulty: ${diffObj.label}`,
    `Score: ${state.score} / 1000 | Grade: ${grade.letter} (${grade.tier})`,
    `Accuracy: ${correctCount}/${TOTAL_QUESTIONS}`,
    missedTopics.length > 0
      ? `Skills to practise: ${missedTopics.join(', ')}`
      : `Skills to practise: None — 100% accuracy!`,
  ];

  navigator.clipboard?.writeText(lines.join('\n')).then(() => {
    els.copyReportBtn.textContent = '✓ Copied!';
    setTimeout(() => {
      els.copyReportBtn.textContent = '📋 Copy Results';
    }, 1800);
  });
}

// ============================================================================
// Multiplayer API, Lobby, Live Sync & Standings
// ============================================================================
function stopPolling() {
  if (state.mp.pollHandle) {
    clearInterval(state.mp.pollHandle);
    state.mp.pollHandle = null;
  }
}

async function apiJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function getSavedProfileName() {
  const acct = getCurrentAccount();
  if (!acct) return '';
  return String(acct.username || '').trim().slice(0, 24);
}

function syncMultiplayerNameUI() {
  const savedName = getSavedProfileName();
  const hasSavedName = Boolean(savedName);

  // Host setup UI
  els.hostProfilePill.classList.toggle('hidden', !hasSavedName);
  els.hostNameInputWrap.classList.toggle('hidden', hasSavedName);
  els.hostNameError.classList.add('hidden');
  if (hasSavedName) {
    els.hostProfileName.textContent = savedName;
  }

  // Join UI
  els.joinProfilePill.classList.toggle('hidden', !hasSavedName);
  els.joinNameField.classList.toggle('hidden', hasSavedName);
  if (hasSavedName) {
    els.joinProfileName.textContent = savedName;
    els.joinSub.textContent = 'Enter the code shared by the host.';
  } else {
    els.joinSub.textContent = 'Enter a display name and the code shared by the host.';
  }
}

function openMpRoleScreen(mode) {
  state.playMode = mode;
  state.mpRole = null;
  const isGroup = mode === 'group';
  els.mpRoleBadge.textContent = isGroup ? '🏆 Group Mode • Up to 30 Players' : '⚔️ 1 vs 1 Mode';
  els.mpRoleTitle.textContent = isGroup ? 'Group Sprint' : '1 vs 1 Sprint';
  els.mpRoleSub.textContent = isGroup
    ? 'Host up to 30 players with a shared code and live leaderboard, or enter a code to join.'
    : 'Host a head-to-head match to get a code, or enter a code to join.';
  showScreen('mpRole');
}

function openSetupForCurrentMode() {
  const hosting = isMultiplayer() && state.mpRole === 'host';
  const isGroup = state.playMode === 'group';
  els.setupModeBadge.classList.toggle('hidden', !hosting);
  els.hostNamePanel.classList.toggle('hidden', !hosting);
  els.groupDiffModeWrap.classList.toggle('hidden', !(hosting && isGroup));
  els.groupDiffDefaultHint.classList.toggle(
    'hidden',
    !(hosting && isGroup && state.selectedGroupDifficultyMode === 'individual')
  );
  els.groupQuestionModeBlock.classList.toggle('hidden', !(hosting && isGroup));

  if (hosting) {
    els.setupModeBadge.textContent = isGroup ? '👑 Hosting Group (Up to 30)' : '👑 Hosting 1 vs 1';
    syncMultiplayerNameUI();
    els.startBtn.textContent = 'Confirm & Get Room Code →';
  } else {
    els.startBtn.textContent = 'Start Sprint →';
  }

  updateSelectionSummary();
  showScreen('setup');
}

function openJoinScreen() {
  state.mpRole = 'guest';
  const isGroup = state.playMode === 'group';
  els.joinModeBadge.textContent = isGroup ? '🏆 Join Group Sprint' : '⚔️ Join 1 vs 1';
  syncMultiplayerNameUI();
  els.joinCodeInput.value = '';
  els.joinError.classList.add('hidden');
  els.joinError.textContent = '';
  showScreen('join');
  if (!getSavedProfileName() && !els.joinNameInput.value.trim()) {
    els.joinNameInput.focus();
  } else {
    els.joinCodeInput.focus();
  }
}

async function createHostRoom() {
  els.hostNameError.classList.add('hidden');
  const savedName = getSavedProfileName();
  const hostName = savedName || els.hostNameInput.value.trim();

  if (!hostName) {
    els.hostNameError.textContent = 'Please enter a display name before creating the room.';
    els.hostNameError.classList.remove('hidden');
    els.hostNameInput.focus();
    els.hostNameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const curr = getSelectedCurriculum();
  const yr = getSelectedYearObj();
  const diffObj = getDifficultyObj();
  const difficultyMode = state.playMode === 'group' ? state.selectedGroupDifficultyMode : 'whole';
  const isIndividualDiff = difficultyMode === 'individual';
  const questions = generateQuiz(curr.id, yr.id, state.selectedTopic, diffObj.id, TOTAL_QUESTIONS);

  els.startBtn.disabled = true;
  els.startBtn.textContent = 'Creating Room...';
  try {
    const data = await apiJson('/api/rooms', {
      method: 'POST',
      body: JSON.stringify({
        mode: state.playMode,
        questionMode:
          state.playMode === 'group' && (isIndividualDiff || state.selectedGroupQuestionMode === 'unique')
            ? 'unique'
            : 'same',
        hostName,
        countryId: curr.id,
        countryFlag: curr.flag,
        countryLabel: curr.label,
        yearId: yr.id,
        yearLabel: yr.label,
        topic: state.selectedTopic,
        difficulty: isIndividualDiff ? 'individual' : diffObj.id,
        difficultyLabel: isIndividualDiff ? 'Individual Difficulty' : diffObj.label,
        questions,
      }),
    });

    state.mp = {
      code: data.code,
      playerId: data.playerId,
      isHost: true,
      hostPlays: true,
      difficultyMode,
      playerDifficulties: { [data.playerId]: diffObj.id },
      lastLobbySignature: '',
      room: data.room,
      pollHandle: null,
      gameVersion: data.room.gameVersion,
      playerName: hostName,
    };
    state.questions = data.room.questions || questions;
    renderLobby(data.room);
    showScreen('lobby');
    startPolling(data.code);
  } catch (err) {
    alert(err.message || 'Could not create room.');
  } finally {
    els.startBtn.disabled = false;
    els.startBtn.textContent = 'Confirm & Get Room Code →';
  }
}

async function handleJoinSubmit(e) {
  e.preventDefault();
  els.joinError.classList.add('hidden');
  const savedName = getSavedProfileName();
  const name = savedName || els.joinNameInput.value.trim();
  const code = els.joinCodeInput.value.trim().toUpperCase();

  if (!name) {
    els.joinError.textContent = 'Please enter a display name before joining.';
    els.joinError.classList.remove('hidden');
    els.joinNameInput.focus();
    return;
  }
  if (!/^[A-Z0-9]{6}$/.test(code)) {
    els.joinError.textContent = 'Please enter a valid code.';
    els.joinError.classList.remove('hidden');
    return;
  }

  els.joinSubmitBtn.disabled = true;
  els.joinSubmitBtn.textContent = 'Joining...';
  try {
    const data = await apiJson(`/api/rooms/${encodeURIComponent(code)}/join`, {
      method: 'POST',
      body: JSON.stringify({ name, expectedMode: state.playMode }),
    });

    const room = data.room;
    state.playMode = room.mode;
    state.selectedCountryId = room.countryId || state.selectedCountryId;
    state.selectedYearId = room.yearId || state.selectedYearId;
    state.selectedTopic = room.topic || state.selectedTopic;
    state.selectedDifficulty = room.difficulty || state.selectedDifficulty;

    state.mp = {
      code: data.code,
      playerId: data.playerId,
      isHost: false,
      hostPlays: true,
      difficultyMode: room.difficulty === 'individual' ? 'individual' : 'whole',
      playerDifficulties: {},
      lastLobbySignature: '',
      room,
      pollHandle: null,
      gameVersion: room.gameVersion,
      playerName: name,
    };
    state.questions = room.questions || [];

    renderLobby(room);
    showScreen('lobby');
    startPolling(data.code);
  } catch (err) {
    els.joinError.textContent = err.message || 'Could not join room.';
    els.joinError.classList.remove('hidden');
  } finally {
    els.joinSubmitBtn.disabled = false;
    els.joinSubmitBtn.textContent = 'Join Room →';
  }
}

function renderLobby(room) {
  const isGroup = room.mode === 'group';
  const hostPlays = room.hostPlays !== false;
  const isIndividualDiff =
    isGroup && (room.difficulty === 'individual' || state.mp.difficultyMode === 'individual');
  const showDiffPickers = isGroup && state.mp.isHost && isIndividualDiff;
  if (state.mp.isHost) {
    state.mp.hostPlays = hostPlays;
    state.mp.difficultyMode = isIndividualDiff ? 'individual' : 'whole';
  }

  const ordered = [...room.players].sort((a, b) => Number(b.isHost) - Number(a.isHost));
  const defaultDiff =
    room.difficulty && room.difficulty !== 'individual'
      ? room.difficulty
      : state.selectedDifficulty || 'mixed';
  ordered.forEach((p) => {
    if (!state.mp.playerDifficulties[p.id]) {
      state.mp.playerDifficulties[p.id] = defaultDiff;
    }
  });

  const qModeLabel = isGroup
    ? isIndividualDiff
      ? state.mp.isHost
        ? ` • ${state.selectedGroupQuestionMode === 'unique' ? '🎲 Different Questions Each' : '🤝 Same Questions (by Difficulty)'}`
        : ''
      : ` • ${room.questionMode === 'unique' ? '🎲 Different Questions Each' : '🤝 Same Questions'}`
    : '';
  els.lobbyModeBadge.textContent = isGroup ? '🏆 Group Lobby (Max 30)' : '⚔️ 1 vs 1 Lobby';
  els.lobbyCodeText.textContent = room.code;
  els.lobbySettingsSummary.textContent = `${room.countryFlag} ${room.countryLabel} • ${room.yearLabel} • ${room.topic} • ${room.difficultyLabel}${qModeLabel}`;
  els.lobbyPlayersCount.textContent = `Players Joined (${room.activeCount} / ${room.maxPlayers})`;

  const lobbySig = [
    room.code,
    room.status,
    room.activeCount,
    hostPlays,
    showDiffPickers,
    ...ordered.map((p) => `${p.id}:${p.name}:${p.isHost}:${state.mp.playerDifficulties[p.id] || ''}`),
  ].join('|');

  if (lobbySig !== state.mp.lastLobbySignature) {
    state.mp.lastLobbySignature = lobbySig;
    els.lobbyPlayersList.innerHTML = '';
    els.lobbyPlayersList.classList.toggle('per-player-list', showDiffPickers);

    if (isGroup && !hostPlays) {
      const hostBannerChip = document.createElement('div');
      hostBannerChip.className = `lobby-player-chip${state.mp.isHost ? ' is-self' : ''}`;
      hostBannerChip.innerHTML = `
        <span></span>
        <span class="player-tag host">📺 Leaderboard Screen</span>
      `;
      const hostDisplayName = room.hostName || 'Host';
      hostBannerChip.querySelector('span').textContent = state.mp.isHost
        ? `${hostDisplayName} (You • Hosting Only)`
        : `${hostDisplayName} (Host)`;
      els.lobbyPlayersList.appendChild(hostBannerChip);
    }

    const curr = getSelectedCurriculum();
    ordered.forEach((p) => {
      const chip = document.createElement('div');
      const isSelf = p.id === state.mp.playerId;
      chip.className = `lobby-player-chip${isSelf ? ' is-self' : ''}${showDiffPickers ? ' has-diff-picker' : ''}`;

      if (showDiffPickers) {
        const assignedDiff = state.mp.playerDifficulties[p.id] || defaultDiff;
        const info = document.createElement('div');
        info.className = 'lobby-player-info';
        info.innerHTML = `
          <span class="lobby-player-name"></span>
          <span class="player-tag${p.isHost ? ' host' : ''}">${p.isHost ? '👑 Host' : 'Ready'}</span>
        `;
        info.querySelector('.lobby-player-name').textContent = isSelf ? `${p.name} (You)` : p.name;

        const pillsWrap = document.createElement('div');
        pillsWrap.className = 'lobby-diff-pills';
        pillsWrap.setAttribute('role', 'radiogroup');
        pillsWrap.setAttribute('aria-label', `Difficulty for ${p.name}`);

        curr.difficulties.forEach((d) => {
          const pill = document.createElement('button');
          pill.type = 'button';
          const selected = d.id === assignedDiff;
          pill.className = `lobby-diff-pill${selected ? ' selected' : ''}`;
          pill.setAttribute('role', 'radio');
          pill.setAttribute('aria-checked', String(selected));
          pill.textContent = `${d.icon} ${d.label}`;
          pill.addEventListener('click', () => {
            state.mp.playerDifficulties[p.id] = d.id;
            renderLobby(state.mp.room || room);
          });
          pillsWrap.appendChild(pill);
        });

        chip.appendChild(info);
        chip.appendChild(pillsWrap);
      } else {
        chip.innerHTML = `
          <span></span>
          <span class="player-tag${p.isHost ? ' host' : ''}">${p.isHost ? '👑 Host' : 'Ready'}</span>
        `;
        chip.querySelector('span').textContent = isSelf ? `${p.name} (You)` : p.name;
      }

      els.lobbyPlayersList.appendChild(chip);
    });

    if (!isGroup && room.activeCount < 2) {
      const emptySlot = document.createElement('div');
      emptySlot.className = 'lobby-player-chip is-empty';
      emptySlot.textContent = '⏳ Waiting for opponent to join...';
      els.lobbyPlayersList.appendChild(emptySlot);
    } else if (isGroup && !hostPlays && room.activeCount === 0) {
      const emptySlot = document.createElement('div');
      emptySlot.className = 'lobby-player-chip is-empty';
      emptySlot.textContent = '⏳ Waiting for players to join...';
      els.lobbyPlayersList.appendChild(emptySlot);
    }
  }

  if (state.mp.isHost) {
    els.lobbyHostControls.classList.remove('hidden');
    els.lobbyGuestWait.classList.add('hidden');
    els.lobbyHostRoleWrap.classList.toggle('hidden', !isGroup);
    els.hostRolePlayBtn.classList.toggle('selected', hostPlays);
    els.hostRolePlayBtn.setAttribute('aria-checked', String(hostPlays));
    els.hostRoleWatchBtn.classList.toggle('selected', !hostPlays);
    els.hostRoleWatchBtn.setAttribute('aria-checked', String(!hostPlays));

    const minPlayers = isGroup && !hostPlays ? 1 : 2;
    const canStart = room.activeCount >= minPlayers;
    els.lobbyStartBtn.disabled = !canStart;
    if (canStart) {
      els.lobbyStartBtn.textContent =
        isGroup && !hostPlays ? 'Start Live Leaderboard →' : 'Start Game →';
      els.lobbyHostHint.textContent = isGroup
        ? isIndividualDiff
          ? `${room.activeCount} player${room.activeCount === 1 ? '' : 's'} ready — set each player’s difficulty above, then press Start!`
          : hostPlays
            ? `${room.activeCount} players ready — press Start whenever you are ready!`
            : `${room.activeCount} player${room.activeCount === 1 ? '' : 's'} ready — you will run the Live Leaderboard display!`
        : 'Opponent joined! Press Start when you are ready.';
    } else {
      els.lobbyStartBtn.textContent = 'Start Game →';
      els.lobbyHostHint.textContent = 'Waiting for at least 1 player to join...';
    }
  } else {
    els.lobbyHostControls.classList.add('hidden');
    els.lobbyGuestWait.classList.remove('hidden');
    els.lobbyGuestWaitPill.textContent =
      isGroup && !hostPlays
        ? `⏳ ${room.hostName || 'Host'} is running the Live Leaderboard • Waiting to start...`
        : '⏳ Waiting for host to start the sprint...';
  }
}

async function setHostParticipationMode(hostPlays) {
  if (!state.mp.code || !state.mp.isHost) return;
  state.mp.hostPlays = hostPlays;
  try {
    const data = await apiJson(`/api/rooms/${encodeURIComponent(state.mp.code)}/host-mode`, {
      method: 'POST',
      body: JSON.stringify({
        playerId: state.mp.playerId,
        hostPlays,
      }),
    });
    if (data.room) {
      renderLobby(data.room);
    }
  } catch (err) {
    alert(err.message || 'Could not update host mode.');
  }
}

function startPolling(code) {
  stopPolling();
  state.mp.pollHandle = setInterval(async () => {
    if (!state.mp.code || state.mp.code !== code) return;
    try {
      const url = `/api/rooms/${encodeURIComponent(code)}?playerId=${encodeURIComponent(
        state.mp.playerId || ''
      )}&version=${state.mp.gameVersion || 0}`;
      const data = await apiJson(url);
      if (data.room) {
        handleRoomSnapshot(data.room);
      }
    } catch {
      // Ignore transient polling failures
    }
  }, 500);
}

function handleRoomSnapshot(room) {
  state.mp.room = room;
  if (Array.isArray(room.questions) && room.questions.length > 0) {
    state.questions = room.questions;
  }

  if (room.status === 'closed') {
    stopPolling();
    stopTimer();
    alert('The host closed this room.');
    resetMultiplayerState();
    showScreen('mode');
    return;
  }

  if (screens.lobby.classList.contains('active')) {
    if (room.status === 'lobby') {
      renderLobby(room);
      return;
    }
    if (room.status === 'playing') {
      beginMultiplayerMatch(room);
      return;
    }
  }

  if (screens.results.classList.contains('active')) {
    if (room.status === 'playing' && room.gameVersion !== state.mp.gameVersion) {
      beginMultiplayerMatch(room);
      return;
    }
    if (room.status === 'finished') {
      renderMultiplayerResults(room);
      return;
    }
  }

  if (screens.hostWatch.classList.contains('active')) {
    if (room.status === 'playing') {
      if (room.gameVersion !== state.mp.gameVersion) {
        state.mp.gameVersion = room.gameVersion;
      }
      renderHostWatchView(room);
      return;
    }
    if (room.status === 'finished') {
      finishHostWatchSprint(room);
      return;
    }
  }

  if (screens.game.classList.contains('active')) {
    if (room.status === 'playing' && room.gameVersion !== state.mp.gameVersion) {
      beginMultiplayerMatch(room);
      return;
    }

    updateMultiplayerGameplayWidgets(room);

    if (room.status === 'playing' && room.currentIndex !== state.currentIndex) {
      state.currentIndex = room.currentIndex;
      renderQuestion();
      return;
    }

    if (room.status === 'finished') {
      finishSprint();
    }
  }
}

function renderHostWatchView(room) {
  els.watchRoomBadge.textContent = `📺 Room: ${room.code}`;
  els.watchQuestionCounter.textContent = `Question ${(room.currentIndex || 0) + 1} / ${TOTAL_QUESTIONS}`;
  els.watchSettingsTag.textContent = `${room.countryFlag} ${room.countryLabel} • ${room.yearLabel} • ${room.topic} • ${room.difficultyLabel}`;
  els.watchPlayerCount.textContent = `${room.activeCount} Player${room.activeCount === 1 ? '' : 's'}`;

  els.watchProgressPips.innerHTML = '';
  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    const pip = document.createElement('span');
    pip.className = 'pip';
    if (i < (room.currentIndex || 0)) pip.classList.add('correct');
    else if (i === (room.currentIndex || 0)) pip.classList.add('current');
    els.watchProgressPips.appendChild(pip);
  }

  if (room.questionMode === 'unique') {
    els.watchQuestionPreview.textContent = `Players are answering different ${room.topic} questions for Question ${(room.currentIndex || 0) + 1}.`;
  } else if (room.currentPrompt) {
    els.watchQuestionPreview.textContent = `${room.currentSubtopic ? `${room.currentSubtopic}: ` : ''}${room.currentPrompt}`;
  } else {
    els.watchQuestionPreview.textContent = room.currentSubtopic || `${room.topic} Sprint`;
  }

  els.watchSubmissionPill.textContent = room.roundAdvancing
    ? room.currentIndex + 1 >= TOTAL_QUESTIONS
      ? '✓ Everyone answered! Loading final leaderboard...'
      : '✓ Everyone answered! Moving to next question...'
    : `⏳ ${room.submittedCount} / ${room.activeCount} players answered this question`;
  els.watchForceNextBtn.classList.toggle('hidden', Boolean(room.roundAdvancing));

  const sorted = [...room.players].filter((p) => !p.left);
  els.watchLeaderboardList.innerHTML = '';
  sorted.forEach((p, idx) => {
    const row = document.createElement('div');
    row.className = `watch-row${idx === 0 ? ' is-leader' : ''}`;
    const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
    row.innerHTML = `
      <span class="mp-group-rank">${medal}</span>
      <span class="mp-group-name"></span>
      <span class="mp-group-acc">${p.correctCount}/${TOTAL_QUESTIONS} correct</span>
      <span class="watch-state-badge ${p.submittedCurrent ? 'done' : ''}">${
        p.submittedCurrent ? '✓ Submitted' : '⏳ Thinking'
      }</span>
      <span class="mp-group-score">${p.score} pts</span>
    `;
    row.querySelector('.mp-group-name').textContent = p.name;
    els.watchLeaderboardList.appendChild(row);
  });
}

function finishHostWatchSprint(room) {
  stopTimer();
  playTone('finish');
  state.mp.room = room;
  els.resultsHero.classList.add('hidden');
  els.resultsStatsGrid.classList.add('hidden');
  els.resultsAdviceCard.classList.add('hidden');
  els.resultsReviewCard.classList.add('hidden');
  configureResultsActionsForMode(true);
  showScreen('results');
}

function beginMultiplayerMatch(room) {
  stopTimer();
  state.mp.room = room;
  state.mp.gameVersion = room.gameVersion;
  if (Array.isArray(room.questions) && room.questions.length > 0) {
    state.questions = room.questions;
  }

  if (state.mp.isHost && room.hostPlays === false) {
    renderHostWatchView(room);
    showScreen('hostWatch');
    return;
  }

  state.practiceSubtopics = null;
  state.currentIndex = room.currentIndex || 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.results = [];
  resetDynamicState(room.difficulty === 'dynamic' || Boolean(state.questions[0]?.isDynamicSeed));

  configureGameChromeForMode();
  motionWorld.reset();
  updateMultiplayerGameplayWidgets(room);
  showScreen('game');
  renderQuestion();
}

async function submitMultiplayerAnswer(questionIndex, points, isCorrect) {
  if (!state.mp.code || !state.mp.playerId) return;
  els.mpWaitText.textContent = '⏳ Submitting answer...';
  els.hostForceNextBtn.classList.toggle('hidden', !state.mp.isHost);

  try {
    const data = await apiJson(`/api/rooms/${encodeURIComponent(state.mp.code)}/answer`, {
      method: 'POST',
      body: JSON.stringify({
        playerId: state.mp.playerId,
        questionIndex,
        points,
        isCorrect,
      }),
    });
    if (data.room) {
      handleRoomSnapshot(data.room);
    }
  } catch {
    els.mpWaitText.textContent = '⏳ Waiting for other players...';
  }
}

function updateMultiplayerGameplayWidgets(room) {
  if (!room) return;
  const activePlayers = room.players.filter((p) => !p.left);

  if (room.mode === 'duel') {
    const self = activePlayers.find((p) => p.id === state.mp.playerId) || activePlayers[0];
    const opp = activePlayers.find((p) => p.id !== state.mp.playerId) || activePlayers[1];
    els.duelVsBar.innerHTML = `
      <div class="duel-side">
        <div>
          <div class="duel-name"></div>
          <div class="duel-badge ${self?.submittedCurrent ? 'done' : ''}">${
            self?.submittedCurrent ? '✓ Submitted' : 'Thinking...'
          }</div>
        </div>
        <span class="duel-score">${self ? self.score : 0} pts</span>
      </div>
      <span class="duel-vs-mid">VS</span>
      <div class="duel-side right">
        <div>
          <div class="duel-name"></div>
          <div class="duel-badge ${opp?.submittedCurrent ? 'done' : ''}">${
            opp ? (opp.submittedCurrent ? '✓ Submitted' : 'Thinking...') : 'Left match'
          }</div>
        </div>
        <span class="duel-score">${opp ? opp.score : 0} pts</span>
      </div>
    `;
    const names = els.duelVsBar.querySelectorAll('.duel-name');
    names[0].textContent = self ? `${self.name} (You)` : 'You';
    names[1].textContent = opp ? opp.name : 'Opponent';
  }

  if (room.mode === 'group') {
    const sorted = [...activePlayers];
    const selfIdx = sorted.findIndex((p) => p.id === state.mp.playerId);
    els.lbYourRank.textContent = selfIdx >= 0 ? `Rank #${selfIdx + 1} of ${sorted.length}` : `${sorted.length} players`;
    els.lbSubmissionStatus.textContent = `${room.submittedCount} / ${room.activeCount} answered this question`;
    els.groupLeaderboardList.innerHTML = '';

    sorted.forEach((p, idx) => {
      const isSelf = p.id === state.mp.playerId;
      const row = document.createElement('div');
      row.className = `lb-row${isSelf ? ' is-self' : ''}`;
      const topClass = idx === 0 ? ' top1' : idx === 1 ? ' top2' : idx === 2 ? ' top3' : '';
      row.innerHTML = `
        <span class="lb-pos${topClass}">#${idx + 1}</span>
        <span class="lb-name"></span>
        <span class="lb-score">${p.score}</span>
        <span class="lb-tick">${p.submittedCurrent ? '✓' : '⏳'}</span>
      `;
      row.querySelector('.lb-name').textContent = isSelf ? `${p.name} (You)` : p.name;
      els.groupLeaderboardList.appendChild(row);
    });
  }

  if (state.answered) {
    if (room.roundAdvancing) {
      els.mpWaitText.textContent =
        state.currentIndex + 1 >= TOTAL_QUESTIONS
          ? '✓ Everyone submitted! Loading final results...'
          : '✓ Everyone submitted! Next question starting...';
      els.hostForceNextBtn.classList.add('hidden');
    } else {
      const noun = room.mode === 'duel' ? 'opponent' : 'other players';
      els.mpWaitText.textContent = `⏳ Waiting for ${noun}... (${room.submittedCount} / ${room.activeCount} submitted)`;
      els.hostForceNextBtn.classList.toggle('hidden', !state.mp.isHost);
    }
  }
}

function configureResultsActionsForMode(mp) {
  const isWatchHost = Boolean(mp && state.mp.isHost && state.mp.room && state.mp.room.hostPlays === false);
  els.resultsHero.classList.toggle('hidden', isWatchHost);
  els.resultsCoinsCard.classList.toggle('hidden', isWatchHost);
  els.resultsStatsGrid.classList.toggle('hidden', isWatchHost);
  els.resultsAdviceCard.classList.toggle('hidden', mp);
  els.resultsReviewCard.classList.toggle('hidden', isWatchHost);
  els.mpResultsCard.classList.toggle('hidden', !mp);

  if (mp) {
    els.practiceMissedBtn.classList.add('hidden');
    els.playAgainBtn.classList.add('hidden');
    els.changeTopicBtn.classList.add('hidden');
    els.mpHomeBtn.classList.remove('hidden');
    els.mpPlayAgainBtn.classList.toggle('hidden', !state.mp.isHost);
    els.mpJoinerWaitMsg.classList.toggle('hidden', state.mp.isHost);
    if (state.mp.room) {
      renderMultiplayerResults(state.mp.room);
    }
  } else {
    els.mpPlayAgainBtn.classList.add('hidden');
    els.mpHomeBtn.classList.add('hidden');
    els.mpJoinerWaitMsg.classList.add('hidden');
    els.playAgainBtn.classList.remove('hidden');
    els.changeTopicBtn.classList.remove('hidden');
  }
}

function renderMultiplayerResults(room) {
  const isDuel = room.mode === 'duel';
  const sorted = [...room.players];
  const topScore = sorted[0]?.score ?? 0;
  const leaders = sorted.filter((p) => p.score === topScore);

  els.mpResultsTitle.textContent = isDuel ? '⚔️ 1 vs 1 Match Standings' : '🏆 Final Group Leaderboard';
  if (leaders.length > 1) {
    els.mpWinnerBanner.textContent = `🤝 Tie Game! (${topScore} pts)`;
  } else if (leaders[0]?.id === state.mp.playerId) {
    els.mpWinnerBanner.textContent = `👑 You Won! (${topScore} pts)`;
  } else if (leaders[0]) {
    els.mpWinnerBanner.textContent = `👑 ${leaders[0].name} Wins! (${topScore} pts)`;
  }

  els.mpStandingsList.innerHTML = '';
  els.mpStandingsList.className = `mp-standings-list${isDuel ? ' duel-grid' : ''}`;

  sorted.forEach((p, idx) => {
    const isSelf = p.id === state.mp.playerId;
    const g = computeGrade(p.score);
    const isWinner = p.score === topScore;

    if (isDuel) {
      const card = document.createElement('div');
      card.className = `mp-duel-card${isWinner ? ' winner' : ''}${isSelf ? ' is-self' : ''}`;
      card.innerHTML = `
        <span class="mp-duel-rank">${isWinner ? (leaders.length > 1 ? '🤝 Tied #1' : '👑 Winner') : '#2 Place'}</span>
        <strong class="mp-duel-name"></strong>
        <span class="mp-duel-score">${p.score} pts</span>
        <span class="mp-duel-meta">Grade ${g.letter} • ${p.correctCount} / ${TOTAL_QUESTIONS} correct</span>
      `;
      card.querySelector('.mp-duel-name').textContent = isSelf ? `${p.name} (You)` : p.name;
      els.mpStandingsList.appendChild(card);
    } else {
      const row = document.createElement('div');
      row.className = `mp-group-row${isSelf ? ' is-self' : ''}`;
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
      row.innerHTML = `
        <span class="mp-group-rank">${medal}</span>
        <span class="mp-group-name"></span>
        <span class="mp-group-acc">${p.correctCount}/${TOTAL_QUESTIONS}</span>
        <span class="mp-group-grade" style="color: ${g.color}; border-color: ${g.color};">Grade ${g.letter}</span>
        <span class="mp-group-score">${p.score} pts</span>
      `;
      row.querySelector('.mp-group-name').textContent = isSelf ? `${p.name} (You)` : p.name;
      els.mpStandingsList.appendChild(row);
    }
  });
}

function buildPerPlayerDifficultyQuestions(room, curr, yr) {
  const competing = room.players.filter(
    (p) => !p.left && (room.hostPlays !== false || !p.isHost)
  );
  const isUnique = state.selectedGroupQuestionMode === 'unique';
  const usedPrompts = new Set();
  const cacheByDiff = {};
  const byPlayer = {};

  competing.forEach((p) => {
    const diffId = state.mp.playerDifficulties[p.id] || state.selectedDifficulty || 'mixed';
    if (isUnique) {
      const quiz = generateQuiz(curr.id, yr.id, state.selectedTopic, diffId, TOTAL_QUESTIONS, usedPrompts);
      quiz.forEach((q) => usedPrompts.add(q.prompt));
      if (diffId === 'dynamic' && quiz[0]) quiz[0].isDynamicSeed = true;
      byPlayer[p.id] = quiz;
    } else {
      if (!cacheByDiff[diffId]) {
        const quiz = generateQuiz(curr.id, yr.id, state.selectedTopic, diffId, TOTAL_QUESTIONS, usedPrompts);
        quiz.forEach((q) => usedPrompts.add(q.prompt));
        if (diffId === 'dynamic' && quiz[0]) quiz[0].isDynamicSeed = true;
        cacheByDiff[diffId] = quiz;
      }
      byPlayer[p.id] = cacheByDiff[diffId];
    }
  });

  return byPlayer;
}

async function startOrReplayHostGame() {
  if (!state.mp.code || !state.mp.isHost) return;
  const isReplay = screens.results.classList.contains('active');
  const btn = isReplay ? els.mpPlayAgainBtn : els.lobbyStartBtn;
  const prevText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Starting...';

  try {
    const room = state.mp.room;
    const curr = getSelectedCurriculum();
    const yr = getSelectedYearObj();
    const diffObj = getDifficultyObj();
    const isUniqueGroup = room && room.mode === 'group' && room.questionMode === 'unique';
    const isIndividualDiff =
      room &&
      room.mode === 'group' &&
      (state.mp.difficultyMode === 'individual' || room.difficulty === 'individual');

    let freshQuestions;
    let playerQuestions;
    if (isIndividualDiff) {
      playerQuestions = buildPerPlayerDifficultyQuestions(room, curr, yr);
    } else if (isUniqueGroup) {
      const playerIds = room.players.filter((p) => !p.left).map((p) => p.id);
      playerQuestions = generateUniqueQuizzesForPlayers(
        playerIds,
        curr.id,
        yr.id,
        state.selectedTopic,
        diffObj.id,
        TOTAL_QUESTIONS
      );
    } else if (isReplay) {
      freshQuestions = generateQuiz(curr.id, yr.id, state.selectedTopic, diffObj.id, TOTAL_QUESTIONS);
    }

    const data = await apiJson(`/api/rooms/${encodeURIComponent(state.mp.code)}/start`, {
      method: 'POST',
      body: JSON.stringify({
        playerId: state.mp.playerId,
        hostPlays: room?.mode === 'group' ? state.mp.hostPlays : true,
        questions: freshQuestions,
        playerQuestions,
      }),
    });
    if (data.room) {
      beginMultiplayerMatch(data.room);
    }
  } catch (err) {
    alert(err.message || 'Could not start game.');
  } finally {
    btn.disabled = false;
    btn.textContent = prevText;
  }
}

function resetMultiplayerState() {
  stopPolling();
  els.duelVsBar.innerHTML = '';
  els.groupLeaderboardList.innerHTML = '';
  els.watchLeaderboardList.innerHTML = '';
  state.mp = {
    code: null,
    playerId: null,
    isHost: false,
    hostPlays: true,
    difficultyMode: 'whole',
    playerDifficulties: {},
    lastLobbySignature: '',
    room: null,
    pollHandle: null,
    gameVersion: 0,
    playerName: '',
  };
}

function leaveMultiplayerRoom() {
  const { code, playerId } = state.mp;
  stopPolling();
  if (code && playerId) {
    fetch(`/api/rooms/${encodeURIComponent(code)}/leave`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId }),
    }).catch(() => {});
  }
  resetMultiplayerState();
}

// ============================================================================
// Event Listeners
// ============================================================================
els.homeBoltBtn.addEventListener('click', () => {
  closeProfileModal();
  closeShopModal();
  stopTimer();
  if (isMultiplayer() || state.mp.code) {
    leaveMultiplayerRoom();
  }
  state.playMode = 'solo';
  state.mpRole = null;
  showScreen('mode');
});

els.modeSoloBtn.addEventListener('click', () => {
  state.playMode = 'solo';
  state.mpRole = null;
  openSetupForCurrentMode();
});
els.modeDuelBtn.addEventListener('click', () => openMpRoleScreen('duel'));
els.modeGroupBtn.addEventListener('click', () => openMpRoleScreen('group'));

els.mpRoleBackBtn.addEventListener('click', () => showScreen('mode'));
els.mpHostBtn.addEventListener('click', () => {
  state.mpRole = 'host';
  openSetupForCurrentMode();
});
els.mpJoinOpenBtn.addEventListener('click', openJoinScreen);

els.joinBackBtn.addEventListener('click', () => showScreen('mpRole'));
els.joinCodeInput.addEventListener('input', () => {
  els.joinCodeInput.value = els.joinCodeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
});
els.joinForm.addEventListener('submit', handleJoinSubmit);

els.setupBackModeBtn.addEventListener('click', () => {
  if (isMultiplayer()) {
    showScreen('mpRole');
  } else {
    showScreen('mode');
  }
});

els.copyCodeBtn.addEventListener('click', () => {
  if (!state.mp.code) return;
  copyTextWithFallback(state.mp.code).then(() => {
    els.copyCodeBtn.textContent = '✓ Copied!';
    setTimeout(() => {
      els.copyCodeBtn.textContent = '📋 Copy Code';
    }, 1800);
  });
});
els.lobbyLeaveBtn.addEventListener('click', () => {
  leaveMultiplayerRoom();
  showScreen('mode');
});
els.hostRolePlayBtn.addEventListener('click', () => setHostParticipationMode(true));
els.hostRoleWatchBtn.addEventListener('click', () => setHostParticipationMode(false));
els.lobbyStartBtn.addEventListener('click', startOrReplayHostGame);

async function forceAdvanceCurrentRound() {
  if (!state.mp.code || !state.mp.isHost) return;
  try {
    const data = await apiJson(`/api/rooms/${encodeURIComponent(state.mp.code)}/advance`, {
      method: 'POST',
      body: JSON.stringify({ playerId: state.mp.playerId }),
    });
    if (data.room) handleRoomSnapshot(data.room);
  } catch {
    // Ignore errors
  }
}

els.hostForceNextBtn.addEventListener('click', forceAdvanceCurrentRound);
els.watchForceNextBtn.addEventListener('click', forceAdvanceCurrentRound);
els.watchQuitBtn.addEventListener('click', () => {
  leaveMultiplayerRoom();
  state.playMode = 'solo';
  state.mpRole = null;
  showScreen('mode');
});

els.mpPlayAgainBtn.addEventListener('click', startOrReplayHostGame);
els.mpHomeBtn.addEventListener('click', () => {
  leaveMultiplayerRoom();
  state.playMode = 'solo';
  state.mpRole = null;
  showScreen('mode');
});

els.soundToggle.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  els.soundToggle.setAttribute('aria-pressed', String(state.soundEnabled));
  els.soundToggle.textContent = state.soundEnabled ? '🔊 Sound On' : '🔇 Sound Off';
});

els.shopBtn.addEventListener('click', openShopModal);
els.closeShopBtn.addEventListener('click', closeShopModal);
els.shopModal.addEventListener('click', (e) => {
  if (e.target === els.shopModal) closeShopModal();
});
els.shopOpenProfileBtn.addEventListener('click', () => {
  closeShopModal();
  openAuthModal();
});

els.resultsSigninBtn.addEventListener('click', () => {
  openAuthModal();
});
els.hostSigninShortcutBtn.addEventListener('click', () => {
  openAuthModal();
});
els.joinSigninShortcutBtn.addEventListener('click', () => {
  openAuthModal();
});

els.closeAuthBtn.addEventListener('click', closeAuthModal);
els.closeAuthProviderBtn.addEventListener('click', closeAuthModal);
els.authModal.addEventListener('click', (e) => {
  if (e.target === els.authModal) closeAuthModal();
});
els.authForm.addEventListener('submit', handleEmailAuthSubmit);
els.authGoogleBtn.addEventListener('click', () => openProviderAuthView('google'));
els.authAppleBtn.addEventListener('click', () => openProviderAuthView('apple'));
els.authProviderBackBtn.addEventListener('click', () => {
  showAuthMainView();
  els.authEmailInput.focus();
});
els.authProviderForm.addEventListener('submit', handleProviderAuthSubmit);

els.profileBtn.addEventListener('click', () => {
  if (getCurrentAccount()) {
    openProfileModal();
  } else {
    openAuthModal();
  }
});
els.signoutBtn.addEventListener('click', signOutAccount);
els.closeProfileBtn.addEventListener('click', closeProfileModal);
els.profileModal.addEventListener('click', (e) => {
  if (e.target === els.profileModal) closeProfileModal();
});

els.saveNameBtn.addEventListener('click', () => {
  const acct = getCurrentAccount();
  if (!acct) return;
  const nextUsername = els.studentNameInput.value.trim().slice(0, 24);
  if (!nextUsername) {
    els.studentNameInput.focus();
    return;
  }
  const accounts = loadAccountsMap();
  if (accounts[acct.id]) {
    accounts[acct.id].username = nextUsername;
    saveAccountsMap(accounts);
  }
  renderProfileModal();
  updateTopbarProfile();
  updateTopbarCoins();
  syncMultiplayerNameUI();
  els.saveNameBtn.textContent = '✓ Saved';
  setTimeout(() => {
    els.saveNameBtn.textContent = 'Save';
  }, 1400);
});

els.resetProfileBtn.addEventListener('click', () => {
  if (!state.resetArmed) {
    state.resetArmed = true;
    els.resetProfileBtn.textContent = 'Confirm Reset?';
    return;
  }
  state.resetArmed = false;
  els.resetProfileBtn.textContent = 'Reset Stats';
  saveProfile(createEmptyProfile());
  applyActiveTheme();
  renderProfileModal();
  updateTopbarProfile();
  updateTopbarCoins();
  syncMultiplayerNameUI();
});

els.startBtn.addEventListener('click', () => {
  if (isMultiplayer() && state.mpRole === 'host') {
    createHostRoom();
  } else {
    startSprint(null);
  }
});
els.nextBtn.addEventListener('click', advanceQuestion);
els.quitBtn.addEventListener('click', () => {
  stopTimer();
  if (isMultiplayer()) {
    leaveMultiplayerRoom();
    state.playMode = 'solo';
    state.mpRole = null;
    showScreen('mode');
  } else {
    showScreen('setup');
  }
});
els.practiceMissedBtn.addEventListener('click', () => {
  if (state.lastMissedSubtopics.length > 0) {
    startSprint(state.lastMissedSubtopics);
  }
});
els.playAgainBtn.addEventListener('click', () => startSprint(null));
els.changeTopicBtn.addEventListener('click', () => openSetupForCurrentMode());
els.copyReportBtn.addEventListener('click', copyResultsReport);

// Keyboard support (1-4 to answer, Enter/Space for next in Solo, Escape closes modal)
document.addEventListener('keydown', (e) => {
  if (!els.authModal.classList.contains('hidden')) {
    if (e.key === 'Escape') closeAuthModal();
    return;
  }
  if (!els.shopModal.classList.contains('hidden')) {
    if (e.key === 'Escape') closeShopModal();
    return;
  }
  if (!els.profileModal.classList.contains('hidden')) {
    if (e.key === 'Escape') closeProfileModal();
    return;
  }
  if (!screens.game.classList.contains('active')) return;
  if (!state.answered && ['1', '2', '3', '4'].includes(e.key)) {
    const idx = Number(e.key) - 1;
    if (idx < state.questions[state.currentIndex].options.length) {
      handleAnswer(idx);
    }
  } else if (!isMultiplayer() && state.answered && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    advanceQuestion();
  }
});

// Initialize App (apply saved theme, selectors, profile icon & coins)
applyActiveTheme();
renderCountrySelector();
renderYearSelector();
renderTopicSelector();
renderDifficultySelector();
renderGroupDifficultyModeSelector();
renderGroupQuestionModeSelector();
updateSelectionSummary();
updateTopbarProfile();
updateTopbarCoins();
