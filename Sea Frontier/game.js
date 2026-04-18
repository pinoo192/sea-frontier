// Sea Frontier Game Logic

// Rank configuration
let rankConfig = [];

// Загрузка конфигурации званий
fetch('rankConfig.json')
  .then(response => response.json())
  .then(data => {
    rankConfig = [];
    data.categories.forEach(category => {
      category.levels.forEach(level => {
        rankConfig.push({
          name: level.rank,
          xp: level.xp,
          bonus: level.bonus,
          privileges: level.privileges,
          slots: level.rank.includes('Матрос') || level.rank.includes('Старшина') || level.rank.includes('Мичман') ? 1 :
                 level.rank.includes('Лейтенант') || level.rank.includes('Капитан-лейтенант') ? 2 : 3
        });
      });
    });
    // Сортировка по XP
    rankConfig.sort((a, b) => a.xp - b.xp);
  })
  .catch(error => console.error('Ошибка загрузки конфигурации званий:', error));

// Current language
let currentLanguage = 'ru';
const translations = {
  ru: {},
  en: {},
  zh: {}
};

// Load translations
async function loadTranslations() {
  try {
    const [ruRes, enRes, zhRes] = await Promise.all([
      fetch('ru.json').then(r => r.json()),
      fetch('en.json').then(r => r.json()),
      fetch('zh.json').then(r => r.json())
    ]);
    translations.ru = ruRes;
    translations.en = enRes;
    translations.zh = zhRes;
  } catch (error) {
    console.error('Failed to load translations:', error);
  }
}

// Set language
function setLanguage(lang) {
  currentLanguage = lang;
  localStorage.setItem('seaFrontierLanguage', lang);
  applyTranslations();
}

// Apply translations to UI
function applyTranslations() {
  const trans = translations[currentLanguage];
  if (!trans) return;
  
  // Update settings modal language selector
  const langSelect = document.getElementById('language-select');
  if (langSelect) {
    langSelect.value = currentLanguage;
  }
  
  // Update top panel
  const rankButton = document.getElementById('rank-button');
  if (rankButton) rankButton.textContent = trans.topPanel.rankButton;
  
  const playerName = document.getElementById('player-name');
  if (playerName && playerName.textContent === 'Игрок') playerName.textContent = trans.topPanel.playerInfo.name;
  
  const playerRank = document.getElementById('player-rank');
  if (playerRank && playerRank.textContent === 'Матрос') playerRank.textContent = trans.topPanel.playerInfo.rank;
  
  const playerCountry = document.getElementById('player-country');
  if (playerCountry && playerCountry.textContent === 'Россия') playerCountry.textContent = trans.topPanel.playerInfo.country;
  
  const xpText = document.getElementById('xp-text');
  if (xpText) {
    const xpValue = xpText.textContent.split(' ')[0];
    xpText.textContent = `${xpValue} / 1000`;
  }
  
  // Update balances
  const oilAmountEl = document.getElementById('oil-amount');
  if (oilAmountEl) {
    const oilLabel = document.querySelector('#balances .balance-item:nth-child(1) span:nth-child(1)');
    if (oilLabel && oilLabel.textContent === 'Oil:') oilLabel.textContent = trans.topPanel.balances.oil;
  }
  
  const tonAmountEl = document.getElementById('ton-amount');
  if (tonAmountEl) {
    const tonLabel = document.querySelector('#balances .balance-item:nth-child(2) span:nth-child(1)');
    if (tonLabel && tonLabel.textContent === 'TON:') tonLabel.textContent = trans.topPanel.balances.ton;
  }
  
  // Update oil platform
  const collectOilButton = document.getElementById('collect-oil');
  if (collectOilButton) collectOilButton.textContent = trans.oilPlatform.collectButton;
  
  const upgradesButton = document.getElementById('upgrades-button');
  if (upgradesButton) upgradesButton.textContent = trans.oilPlatform.upgradesButton;
  
  // Update fortune wheel
  const fortuneWheelButton = document.getElementById('fortune-wheel');
  if (fortuneWheelButton) fortuneWheelButton.textContent = trans.fortuneWheel;
  
  // Update bottom menu
  const friendsButton = document.getElementById('friends-button');
  if (friendsButton) friendsButton.textContent = trans.bottomMenu.friends;
  
  const questsButton = document.getElementById('quests-button');
  if (questsButton) questsButton.textContent = trans.bottomMenu.quests;
  
  const shopButton = document.getElementById('shop-button');
  if (shopButton) shopButton.textContent = trans.bottomMenu.shop;
  
  const playButton = document.getElementById('play-button');
  if (playButton) playButton.textContent = trans.bottomMenu.play;
  
  const dropButton = document.getElementById('drop-button');
  if (dropButton) dropButton.textContent = trans.bottomMenu.drop;
  
  const aboutButton = document.getElementById('about-button');
  if (aboutButton) aboutButton.textContent = trans.bottomMenu.about;
  
  // Update event container
  const eventContainer = document.getElementById('event-container');
  if (eventContainer) {
    const eventTitle = eventContainer.querySelector('h3');
    if (eventTitle) eventTitle.textContent = trans.eventContainer.title;
    
    const eventCloseButton = document.getElementById('event-close');
    if (eventCloseButton) eventCloseButton.textContent = trans.eventContainer.closeButton;
  }
  
  // Update wheel container
  const wheelContainer = document.getElementById('wheel-container');
  if (wheelContainer) {
    const wheelTitle = wheelContainer.querySelector('h3');
    if (wheelTitle) wheelTitle.textContent = trans.wheelContainer.title;
    
    const spinWheelButton = document.getElementById('spin-wheel');
    if (spinWheelButton) spinWheelButton.textContent = trans.wheelContainer.spinButton;
    
    const wheelCloseButton = document.getElementById('wheel-close');
    if (wheelCloseButton) wheelCloseButton.textContent = trans.wheelContainer.closeButton;
  }
  
  // Update battle mode
  const battleMode = document.getElementById('battle-mode');
  if (battleMode) {
    const classicBattleButton = document.getElementById('classic-battle');
    if (classicBattleButton) classicBattleButton.textContent = trans.battleMode.classic;
    
    const extendedBattleButton = document.getElementById('extended-battle');
    if (extendedBattleButton) extendedBattleButton.textContent = trans.battleMode.extended;
    
    const onlineBattleButton = document.getElementById('online-battle');
    if (onlineBattleButton) onlineBattleButton.textContent = trans.battleMode.online;
    
    const tournamentBattleButton = document.getElementById('tournament-battle');
    if (tournamentBattleButton) tournamentBattleButton.textContent = trans.battleMode.tournament;
    
    const backButton = document.getElementById('back-to-main');
    if (backButton) backButton.textContent = trans.battleMode.back;
  }
  
  // Update alliance container
  const allianceContainer = document.getElementById('alliance-container');
  if (allianceContainer) {
    const allianceTitle = allianceContainer.querySelector('h3');
    if (allianceTitle) allianceTitle.textContent = trans.allianceContainer.title;
    
    const createAllianceButton = document.getElementById('create-alliance');
    if (createAllianceButton) createAllianceButton.textContent = trans.allianceContainer.createButton;
    
    const joinAllianceButton = document.getElementById('join-alliance');
    if (joinAllianceButton) joinAllianceButton.textContent = trans.allianceContainer.joinButton;
    
    const leaveAllianceButton = document.getElementById('leave-alliance');
    if (leaveAllianceButton) leaveAllianceButton.textContent = trans.allianceContainer.leaveButton;
    
    const allianceBenefitsTitle = allianceContainer.querySelector('#alliance-benefits h4');
    if (allianceBenefitsTitle) allianceBenefitsTitle.textContent = trans.allianceContainer.benefitsTitle;
  }
  
  // Update multiplayer container
  const multiplayerContainer = document.getElementById('multiplayer-container');
  if (multiplayerContainer) {
    const multiplayerTitle = multiplayerContainer.querySelector('h3');
    if (multiplayerTitle) multiplayerTitle.textContent = trans.multiplayerContainer.title;
    
    const playersOnlineTitle = multiplayerContainer.querySelector('#player-list h4');
    if (playersOnlineTitle) playersOnlineTitle.textContent = trans.multiplayerContainer.playersOnline;
    
    const challengePlayerButton = document.getElementById('challenge-player');
    if (challengePlayerButton) challengePlayerButton.textContent = trans.multiplayerContainer.challengeButton;
    
    const sendTradeButton = document.getElementById('send-trade');
    if (sendTradeButton) sendTradeButton.textContent = trans.multiplayerContainer.tradeButton;
    
    const tradeSystem = multiplayerContainer.querySelector('#trade-system');
    if (tradeSystem) {
      const tradeSystemTitle = tradeSystem.querySelector('h4');
      if (tradeSystemTitle) tradeSystemTitle.textContent = trans.multiplayerContainer.systemTitle;
      
      const sendTradeOfferButton = document.getElementById('send-trade-offer');
      if (sendTradeOfferButton) sendTradeOfferButton.textContent = trans.multiplayerContainer.tradeOfferButton;
    }
  }
  
  // Update battle container
  const battleContainer = document.getElementById('battle-container');
  if (battleContainer) {
    const battleTitle = battleContainer.querySelector('h3');
    if (battleTitle) battleTitle.textContent = trans.battleContainer.title;
    
    const classicModeButton = document.getElementById('classic-mode');
    if (classicModeButton) classicModeButton.textContent = trans.battleContainer.gameModes.classic;
    
    const extendedModeButton = document.getElementById('extended-mode');
    if (extendedModeButton) extendedModeButton.textContent = trans.battleContainer.gameModes.extended;
    
    const fieldSizeLabel = document.querySelector('#field-size-selector label');
    if (fieldSizeLabel) fieldSizeLabel.textContent = trans.battleContainer.fieldSizeSelector.label;
    
    const size10Button = document.getElementById('size-10');
    if (size10Button) size10Button.textContent = trans.battleContainer.fieldSizeSelector.size10;
    
    const size12Button = document.getElementById('size-12');
    if (size12Button) size12Button.textContent = trans.battleContainer.fieldSizeSelector.size12;
    
    const autoPlaceButton = document.getElementById('auto-place');
    if (autoPlaceButton) autoPlaceButton.textContent = trans.battleContainer.battleControls.autoPlace;
    
    const startBattleButton = document.getElementById('start-battle');
    if (startBattleButton) startBattleButton.textContent = trans.battleContainer.battleControls.startBattle;
    
    const surrenderButton = document.getElementById('surrender');
    if (surrenderButton) surrenderButton.textContent = trans.battleContainer.battleControls.surrender;
  }
  
  // Update settings modal
  const settingsModal = document.getElementById('settings-modal');
  if (settingsModal) {
    const settingsTitle = settingsModal.querySelector('h3');
    if (settingsTitle) settingsTitle.textContent = trans.settingsModal.title;
    
    const soundLabel = settingsModal.querySelector('label[for="sound-toggle"]');
    if (soundLabel) soundLabel.textContent = trans.settingsModal.sound;
    
    const vibrationLabel = settingsModal.querySelector('label[for="vibration-toggle"]');
    if (vibrationLabel) vibrationLabel.textContent = trans.settingsModal.vibration;
    
    const closeSettingsButton = document.getElementById('close-settings');
    if (closeSettingsButton) closeSettingsButton.textContent = trans.settingsModal.closeButton;
  }
  
  // Update wallet modal
  const walletModal = document.getElementById('wallet-modal');
  if (walletModal) {
    const walletTitle = walletModal.querySelector('h3');
    if (walletTitle) walletTitle.textContent = trans.walletModal.title;
    
    const buyOilTonTitle = walletModal.querySelector('#wallet-modal h4:nth-child(2)');
    if (buyOilTonTitle) buyOilTonTitle.textContent = trans.walletModal.buyOilTon;
    
    const buyOilStarsTitle = walletModal.querySelector('#wallet-modal h4:nth-child(4)');
    if (buyOilStarsTitle) buyOilStarsTitle.textContent = trans.walletModal.buyOilStars;
    
    const transactionHistoryTitle = walletModal.querySelector('#wallet-modal h4:nth-child(6)');
    if (transactionHistoryTitle) transactionHistoryTitle.textContent = trans.walletModal.transactionHistory;
    
    const withdrawButton = document.getElementById('withdraw-button');
    if (withdrawButton) withdrawButton.textContent = trans.walletModal.withdrawButton;
    
    const closeWalletButton = document.getElementById('close-wallet');
    if (closeWalletButton) closeWalletButton.textContent = trans.walletModal.closeButton;
  }
  
  // Update chest modal
  const chestModal = document.getElementById('chest-modal');
  if (chestModal) {
    const chestTitle = chestModal.querySelector('h3');
    if (chestTitle) chestTitle.textContent = trans.chestModal.title;
    
    const claimQuestsButton = document.getElementById('claim-quests');
    if (claimQuestsButton) claimQuestsButton.textContent = trans.chestModal.claimButton;
    
    const closeChestButton = document.getElementById('close-chest');
    if (closeChestButton) closeChestButton.textContent = trans.chestModal.closeButton;
  }
  
  // Update raffle modal
  const raffleModal = document.getElementById('raffle-modal');
  if (raffleModal) {
    const raffleTitle = raffleModal.querySelector('h3');
    if (raffleTitle) raffleTitle.textContent = trans.raffleModal.title;
    
    const buyTicketButton = document.getElementById('buy-ticket');
    if (buyTicketButton) buyTicketButton.textContent = trans.raffleModal.buyTicketButton;
    
    const raffleHistoryButton = document.getElementById('raffle-history');
    if (raffleHistoryButton) raffleHistoryButton.textContent = trans.raffleModal.historyButton;
    
    const closeRaffleButton = document.getElementById('close-raffle');
    if (closeRaffleButton) closeRaffleButton.textContent = trans.raffleModal.closeButton;
  }
  
  // Update stats modal
  const statsModal = document.getElementById('stats-modal');
  if (statsModal) {
    const statsTitle = statsModal.querySelector('h3');
    if (statsTitle) statsTitle.textContent = trans.statsModal.title;
    
    const closeStatsButton = document.getElementById('close-stats');
    if (closeStatsButton) closeStatsButton.textContent = trans.statsModal.closeButton;
  }
  
  // Update friends modal
  const friendsModal = document.getElementById('friends-modal');
  if (friendsModal) {
    const friendsTitle = friendsModal.querySelector('h3');
    if (friendsTitle) friendsTitle.textContent = trans.friendsModal.title;
    
    const referralSystemTitle = friendsModal.querySelector('#friends-modal h4:nth-child(2)');
    if (referralSystemTitle) referralSystemTitle.textContent = trans.friendsModal.referralSystem;
    
    const referralLinkLabel = friendsModal.querySelector('#referral-link-label');
    if (referralLinkLabel) referralLinkLabel.textContent = trans.friendsModal.referralLinkLabel;
    
    const copyReferralButton = document.getElementById('copy-referral');
    if (copyReferralButton) copyReferralButton.textContent = trans.friendsModal.copyButton;
    
    const yourReferralsTitle = friendsModal.querySelector('#friends-modal h4:nth-child(5)');
    if (yourReferralsTitle) yourReferralsTitle.textContent = trans.friendsModal.yourReferrals;
    
    const yourBonusTitle = friendsModal.querySelector('#friends-modal h4:nth-child(8)');
    if (yourBonusTitle) yourBonusTitle.textContent = trans.friendsModal.yourBonus;
    
    const referralRewardLabel = friendsModal.querySelector('#friends-modal div:nth-child(9) div:nth-child(1)');
    if (referralRewardLabel) referralRewardLabel.textContent = trans.friendsModal.referralRewardLabel;
    
    const activeReferralsLabel = friendsModal.querySelector('#friends-modal div:nth-child(9) div:nth-child(2)');
    if (activeReferralsLabel) activeReferralsLabel.textContent = trans.friendsModal.activeReferralsLabel;
    
    const closeFriendsButton = document.getElementById('close-friends');
    if (closeFriendsButton) closeFriendsButton.textContent = trans.friendsModal.closeButton;
  }
  
  // Update upgrades container
  const upgradesContainer = document.getElementById('upgrades-container');
  if (upgradesContainer) {
    const upgradesTitle = upgradesContainer.querySelector('h3');
    if (upgradesTitle) upgradesTitle.textContent = trans.upgradesContainer.title;
    
    const upgradeStorageButton = document.getElementById('upgrade-storage');
    if (upgradeStorageButton) upgradeStorageButton.textContent = trans.upgradesContainer.upgradeStorage;
    
    const upgradeGeneratorButton = document.getElementById('upgrade-generator');
    if (upgradeGeneratorButton) upgradeGeneratorButton.textContent = trans.upgradesContainer.upgradeGenerator;
    
    const hireWorkersButton = document.getElementById('upgrade-workers');
    if (hireWorkersButton) hireWorkersButton.textContent = trans.upgradesContainer.hireWorkers;
    
    const upgradePumpButton = document.getElementById('upgrade-pump');
    if (upgradePumpButton) upgradePumpButton.textContent = trans.upgradesContainer.upgradePump;
    
    const closeUpgradesButton = document.getElementById('close-upgrades');
    if (closeUpgradesButton) closeUpgradesButton.textContent = trans.upgradesContainer.closeButton;
  }
}

// Sound effects system
class SoundManager {
  constructor() {
    this.enabled = true;
    this.audioContext = null;
    this.masterGain = null;
    this.sounds = new Map();
    
    // Initialize audio context on first user interaction
    document.addEventListener('click', () => this.initAudioContext(), { once: true });
    document.addEventListener('keydown', () => this.initAudioContext(), { once: true });
  }
  
  initAudioContext() {
    if (this.audioContext) return;
    
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);
      this.masterGain.gain.value = 0.5; // Global volume
      
      // Pre-create common sounds
      this.createButtonSound();
      this.createSuccessSound();
      this.createErrorSound();
      this.createLevelUpSound();
    } catch (e) {
      console.error('Failed to initialize audio context:', e);
    }
  }
  
  // Create a simple synthesized sound
  createSound(type, duration = 0.1, frequency = 440, attack = 0.01, release = 0.05) {
    if (!this.audioContext) return;
    
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
    
    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(1, this.audioContext.currentTime + attack);
    gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duration - release);
    
    oscillator.connect(gainNode);
    gainNode.connect(this.masterGain);
    
    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + duration);
    
    return { oscillator, gainNode };
  }
  
  createButtonSound() {
    this.sounds.set('button', () => {
      if (!this.enabled) return;
      this.createSound('sine', 0.05, 800, 0.005, 0.01);
    });
  }
  
  createSuccessSound() {
    this.sounds.set('success', () => {
      if (!this.enabled) return;
      this.createSound('sine', 0.1, 600, 0.01, 0.02);
      setTimeout(() => {
        this.createSound('sine', 0.1, 800, 0.01, 0.02);
      }, 100);
    });
  }
  
  createErrorSound() {
    this.sounds.set('error', () => {
      if (!this.enabled) return;
      this.createSound('sawtooth', 0.1, 200, 0.01, 0.05);
    });
  }
  
  createLevelUpSound() {
    this.sounds.set('levelup', () => {
      if (!this.enabled) return;
      // Rising arpeggio
      const notes = [400, 500, 600, 800];
      notes.forEach((freq, i) => {
        setTimeout(() => {
          this.createSound('sine', 0.1, freq, 0.01, 0.02);
        }, i * 100);
      });
    });
  }
  
  play(soundName) {
    if (!this.enabled || !this.sounds.has(soundName)) return;
    this.sounds.get(soundName)();
  }
  
  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}

// Initialize sound manager
const soundManager = new SoundManager();

// Game state
const state = {
  oil: 0,
  oilPerSecond: 0.5,
  storage: 200,
  upgrades: {
    storage: 1,
    generator: 1,
    workers: 1,
    pump: 1
  },
  friends: [],
  referralCode: 'player' + Math.floor(Math.random() * 1000),
  referralRewards: 0,
  telegramPremium: false,
  xp: 0,
  rank: 'Матрос',
  rankLevel: 1,
  rankProgress: 0,
  nextRankXp: 1000,
  talismanSlots: 1,
  oilBonusPercent: 0,
  rankHistory: [],
  tonBalance: 0,
  walletAddress: null
};

// Upgrade costs and effects
const upgradeConfig = {
  storage: { cost: level => 10 * Math.pow(1.5, level), effect: level => 100 * level },
  generator: { cost: level => 15 * Math.pow(1.5, level), effect: level => 0.1 * level },
  workers: { cost: level => 20 * Math.pow(1.5, level), effect: level => 0.2 * level },
  pump: { cost: level => 25 * Math.pow(1.5, level), effect: level => 0.05 * level }
};

// DOM elements
const oilAmountEl = document.getElementById('oil-amount');
const tonAmountEl = document.getElementById('ton-amount');
const walletTonEl = document.getElementById('wallet-ton');
const walletAddressEl = document.getElementById('wallet-address');
const upgradeButtons = {
  storage: document.getElementById('upgrade-storage'),
  generator: document.getElementById('upgrade-generator'),
  workers: document.getElementById('upgrade-workers'),
  pump: document.getElementById('upgrade-pump')
};
const rankInfoButton = document.getElementById('rank-info-button');

// Initialize TON Connect
let tonConnectUI = null;

function initTonConnect() {
  if (window.TonConnectUI) {
    tonConnectUI = new TonConnectUI.TonConnectUI({
      manifestUrl: 'https://your-domain.com/tonconnect-manifest.json',
      buttonRootId: 'ton-connect-button' // будет добавлен в modal
    });
  }
}

// Update UI
function updateUI() {
  oilAmountEl.textContent = state.oil.toFixed(1);
  tonAmountEl.textContent = state.tonBalance.toFixed(2);
  if (walletTonEl) walletTonEl.textContent = state.tonBalance.toFixed(2);
  if (walletAddressEl) walletAddressEl.textContent = state.walletAddress ? state.walletAddress.slice(0, 6) + '...' + state.walletAddress.slice(-4) : '-';
  
  if (state.oil >= state.storage) {
    oilAmountEl.style.color = 'red';
    oilAmountEl.style.fontWeight = 'bold';
  } else {
    oilAmountEl.style.color = '';
    oilAmountEl.style.fontWeight = '';
  }
  
  // Update upgrade buttons
  for (const [upgrade, button] of Object.entries(upgradeButtons)) {
    const level = state.upgrades[upgrade];
    const cost = upgradeConfig[upgrade].cost(level);
    const canAfford = state.oil >= cost;
    button.disabled = !canAfford;
    button.style.opacity = canAfford ? '1' : '0.5';
  }
  
  // Update rank UI
  const rankBadge = document.getElementById('rank-badge');
  const rankProgress = document.getElementById('rank-progress');
  const rankXp = document.getElementById('rank-xp');
  
  if (rankBadge) rankBadge.textContent = state.rank + ' Lvl ' + state.rankLevel;
  if (rankProgress) rankProgress.style.width = ((state.xp / state.nextRankXp) * 100) + '%';
  if (rankXp) rankXp.textContent = `${state.xp} / ${state.nextRankXp} XP`;
  
  // Update rank info button
  if (rankInfoButton) {
    rankInfoButton.onclick = () => {
      window.open('rank.html', 'rankInfo', 'width=800,height=600');
    };
  }
}

// Game loop
function gameLoop() {
  state.oil += state.oilPerSecond;
  if (state.oil > state.storage) state.oil = state.storage;
  updateUI();
  
  // Check for rank up
  if (rankConfig.length > 0 && state.xp >= state.nextRankXp) {
    const currentRankIndex = rankConfig.findIndex(r => r.name === state.rank);
    const nextRank = rankConfig[currentRankIndex + 1];
    
    if (nextRank) {
      state.rank = nextRank.name;
      state.rankLevel = currentRankIndex + 2;
      state.talismanSlots = nextRank.slots;
      state.oilBonusPercent = nextRank.bonus;
      state.nextRankXp = nextRank.xp;
      
      // Add to rank history
      state.rankHistory.push({
        rank: nextRank.name,
        date: new Date().toLocaleDateString()
      });
      
      // Play promotion animation
      const rankBadge = document.getElementById('rank-badge');
      if (rankBadge) {
        rankBadge.style.animation = 'none';
        setTimeout(() => {
          rankBadge.style.animation = 'glow 1s ease-in-out';
        }, 10);
      }
      
      updateUI();
    }
  }
}

// Save game
function saveGame() {
  localStorage.setItem('seaFrontierSave', JSON.stringify(state));
}

// Load game
function loadGame() {
  const saved = localStorage.getItem('seaFrontierSave');
  if (saved) {
    const savedState = JSON.parse(saved);
    Object.assign(state, savedState);
    // Восстановление истории званий
    if (!state.rankHistory) state.rankHistory = [];
    // Восстановление друзей
    if (!state.friends) state.friends = [];
    // Восстановление реферального кода
    if (!state.referralCode) state.referralCode = 'player' + Math.floor(Math.random() * 1000);
    // Восстановление премиум статуса
    if (typeof state.telegramPremium === 'undefined') state.telegramPremium = false;
    // Восстановление TON данных
    if (typeof state.tonBalance === 'undefined') state.tonBalance = 0;
    if (typeof state.walletAddress === 'undefined') state.walletAddress = null;
  } else {
    // Проверка реферального кода при первом запуске
    checkReferralCode();
  }
}

function checkReferralCode() {
  // Проверка URL параметров для реферального кода
  const urlParams = new URLSearchParams(window.location.search);
  const ref = urlParams.get('start');
  
  if (ref && ref !== state.referralCode) {
    // В реальной реализации здесь будет запрос к серверу для получения информации о пользователе
    // Для демонстрации предположим, что у приглашенного пользователя нет премиум аккаунта
    const isFriendPremium = false; // В реальной реализации это будет получено с сервера
    
    // Добавляем реферала
    addReferral(ref, `Друг-${ref}`, isFriendPremium);
  }
}

// Upgrade functions
function upgrade(upgradeType) {
  const level = state.upgrades[upgradeType];
  const cost = upgradeConfig[upgradeType].cost(level);
  
  if (state.oil < cost) return;
  
  state.oil -= cost;
  state.upgrades[upgradeType]++;
  
  // Apply effect
  if (upgradeType === 'storage') {
    state.storage = upgradeConfig.storage.effect(state.upgrades.storage);
  } else if (upgradeType === 'generator') {
    state.oilPerSecond += upgradeConfig.generator.effect(1);
  } else if (upgradeType === 'workers') {
    state.oilPerSecond += upgradeConfig.workers.effect(1);
  } else if (upgradeType === 'pump') {
    state.oilPerSecond += upgradeConfig.pump.effect(1);
  }
  
  updateUI();
  saveGame();
}

// Battle system
const battleState = {
  active: false,
  mode: 'classic', // 'classic' or 'extended'
  fieldSize: 10, // 10 or 12
  playerField: Array(100).fill(0), // 0: empty, 1: ship, 2: hit, 3: miss
  enemyField: Array(100).fill(0),
  ships: { // length, count
    4: 1,
    3: 2,
    2: 3,
    1: 4
  },
  playerShipsLeft: 10,
  enemyShipsLeft: 10,
  currentPlayerTurn: true,
  gameStarted: false,
  selectedShip: null,
  shipOrientation: 'horizontal', // 'horizontal' or 'vertical'
  timer: null,
  timeLeft: 10,
  arsenal: [], // спецдействия в расширенном режиме
  talismans: [], // активные талисманы
  score: 0,
  highScore: 0,
  lastShotResult: null // 'hit', 'miss', 'sunk'
};

// Cell types
const CELL = {
  empty: 0,
  ship: 1,
  hit: 2,
  miss: 3,
  shipSunk: 4
};

// Referral system functions
function initReferralSystem() {
  // Check if Telegram WebApp is available
  if (window.Telegram && Telegram.WebApp) {
    // Get user data from Telegram
    const user = Telegram.WebApp.initDataUnsafe?.user;
    if (user) {
      state.telegramPremium = user.is_premium || false;
      state.referralCode = user.id.toString();
      
      // Update referral link
      const referralLink = document.getElementById('referral-link');
      if (referralLink) {
        referralLink.value = `https://t.me/seafrontier_bot?start=${state.referralCode}`;
      }
      
      // Update UI based on premium status
      updateReferralUI();
    }
    
    // Enable Stars transaction
    document.getElementById('buy-oil-stars').addEventListener('click', () => {
      const stars = 50;
      if (Telegram.WebApp.isVersionAtLeast('6.1')) {
        Telegram.WebApp.requestTransaction({
          slug: 'buy_oil',
          title: 'Покупка Oil за звёзды',
          description: `Покупка 200 Oil за ${stars} звезд`,
          currency: 'XTR',
          amount: stars
        }).then(transaction => {
          state.oil += 200;
          updateUI();
          saveGame();
          alert('Покупка успешна! Получено 200 Oil.');
        }).catch(err => {
          console.error('Stars payment failed:', err);
          alert('Платёж отменён или не удался.');
        });
      } else {
        alert('Обновите Telegram, чтобы использовать звёзды.');
      }
    });
  }
  
  // Update UI in any case
  updateReferralUI();
}

function updateReferralUI() {
  const referralReward = document.getElementById('referral-reward');
  const activeReferrals = document.getElementById('active-referrals');
  const referralList = document.getElementById('referral-list');
  
  if (referralReward) {
    referralReward.textContent = state.referralRewards;
  }
  
  if (activeReferrals) {
    activeReferrals.textContent = state.friends.length;
  }
  
  if (referralList) {
    referralList.innerHTML = '';
    if (state.friends.length === 0) {
      referralList.innerHTML = '<div style="padding: 10px; color: #666;">Пока нет друзей</div>';
    } else {
      state.friends.forEach(friend => {
        const friendEl = document.createElement('div');
        friendEl.style.margin = '5px 0';
        friendEl.style.padding = '5px';
        friendEl.style.borderBottom = '1px solid #eee';
        
        // Показываем статус премиум
        const premiumStatus = friend.premium ? ' (Premium)' : '';
        friendEl.innerHTML = `<span>${friend.name}</span><span style="float: right; color: ${friend.premium ? 'gold' : '#666'}">${premiumStatus}</span>`;
        
        referralList.appendChild(friendEl);
      });
    }
  }
}

function copyReferralLink() {
  const referralLink = document.getElementById('referral-link');
  if (referralLink) {
    referralLink.select();
    document.execCommand('copy');
    
    // Simple feedback
    const button = document.getElementById('copy-referral');
    if (button) {
      const originalText = button.textContent;
      button.textContent = 'Скопировано!';
      setTimeout(() => { button.textContent = originalText; }, 2000);
    }
  }
}

function addReferral(friendId, friendName, isFriendPremium = false) {
  // Check if already added
  if (state.friends.some(friend => friend.id === friendId)) {
    return false;
  }
  
  // Add to friends list
  state.friends.push({
    id: friendId,
    name: friendName,
    joined: new Date().toISOString(),
    premium: isFriendPremium
  });
  
  // Calculate reward based on friend's Telegram Premium status
  const baseReward = 50;
  const premiumBonus = isFriendPremium ? 1.5 : 1.0; // 50% bonus if friend has premium
  const reward = Math.floor(baseReward * premiumBonus);
  
  state.referralRewards += reward;
  state.oil += reward;
  
  // Update UI
  updateUI();
  updateReferralUI();
  saveGame();
  
  return true;
}

// TON Purchase
function initTonPurchase() {
  document.getElementById('buy-oil-ton').addEventListener('click', async () => {
    if (!tonConnectUI || !tonConnectUI.connected) {
      alert('Подключите TON кошелек сначала.');
      return;
    }
    
    const transaction = {
      validUntil: Math.floor(Date.now() / 1000) + 600,
      messages: [
        {
          address: 'UQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMOD', // замените на ваш кошелек
          amount: '100000000' // 0.1 TON
        }
      ]
    };
    
    try {
      const result = await tonConnectUI.sendTransaction(transaction);
      // В реальном приложении проверьте транзакцию на сервере
      state.oil += 100;
      updateUI();
      saveGame();
      alert('TON транзакция успешна! Получено 100 Oil.');
    } catch (error) {
      console.error('TON transaction failed:', error);
      alert('Транзакция отменена или не удалась.');
    }
  });
}

// Event Listeners for referral system
document.addEventListener('DOMContentLoaded', () => {
  // Initialize referral system
  initReferralSystem();
  initTonConnect();
  initTonPurchase();
  
  // Load saved language or use default
  const savedLang = localStorage.getItem('seaFrontierLanguage') || 'ru';
  setLanguage(savedLang);
  
  // Initial translation load
  loadTranslations();
  
  // Friends button
  const friendsButton = document.getElementById('friends-button');
  if (friendsButton) {
    friendsButton.addEventListener('click', () => {
      soundManager.play('button');
      const friendsModal = document.getElementById('friends-modal');
      if (friendsModal) {
        friendsModal.style.display = 'block';
      }
    });
  }
  
  // Close friends modal
  const closeFriends = document.getElementById('close-friends');
  if (closeFriends) {
    closeFriends.addEventListener('click', () => {
      soundManager.play('button');
      const friendsModal = document.getElementById('friends-modal');
      if (friendsModal) {
        friendsModal.style.display = 'none';
      }
    });
  }
  
  // Copy referral link
  const copyReferral = document.getElementById('copy-referral');
  if (copyReferral) {
    copyReferral.addEventListener('click', () => {
      soundManager.play('success');
      copyReferralLink();
    });
  }
  
  // Language selector
  const langSelect = document.getElementById('language-select');
  if (langSelect) {
    langSelect.addEventListener('change', (e) => {
      soundManager.play('button');
      setLanguage(e.target.value);
    });
  }
  
  // Sound toggle
  const soundToggle = document.getElementById('sound-toggle');
  if (soundToggle) {
    soundToggle.addEventListener('change', () => {
      const isEnabled = soundManager.toggle();
      localStorage.setItem('seaFrontierSound', isEnabled ? 'on' : 'off');
    });
    
    // Load saved sound preference
    const savedSound = localStorage.getItem('seaFrontierSound');
    if (savedSound === 'off') {
      soundManager.enabled = false;
      soundToggle.checked = false;
    }
  }
  
  // Vibration toggle
  const vibrationToggle = document.getElementById('vibration-toggle');
  if (vibrationToggle) {
    vibrationToggle.addEventListener('change', () => {
      localStorage.setItem('seaFrontierVibration', vibrationToggle.checked ? 'on' : 'off');
    });
    
    // Load saved vibration preference
    const savedVibration = localStorage.getItem('seaFrontierVibration');
    if (savedVibration === 'off') {
      vibrationToggle.checked = false;
    }
  }
});

// Load game on start
loadGame();
setInterval(gameLoop, 100);

// === Обработка кнопки Топ и выпадающего меню ===

document.addEventListener('DOMContentLoaded', () => {
  const rankButton = document.getElementById('rank-button');
  const rankDropdown = document.getElementById('rank-dropdown');
  const rankOptions = document.querySelectorAll('.rank-option');

  if (rankButton && rankDropdown) {
    // Открытие/закрытие выпадающего меню
    rankButton.addEventListener('click', (e) => {
      e.stopPropagation(); // предотвращаем всплытие
      rankDropdown.style.display = rankDropdown.style.display === 'block' ? 'none' : 'block';
    });

    // Закрытие при клике вне меню
    document.addEventListener('click', () => {
      if (rankDropdown.style.display === 'block') {
        rankDropdown.style.display = 'none';
      }
    });

    // Обработка выбора периода и режима
    rankOptions.forEach(option => {
      option.addEventListener('click', (e) => {
        const period = e.target.getAttribute('data-period');
        const mode = e.target.getAttribute('data-mode');
        // Переход на страницу рейтинга с параметрами
        window.location.href = `rank.html?period=${period}&mode=${mode}`;
      });
    });
  }
});

// === Эффект переворота страницы ===

document.addEventListener('DOMContentLoaded', () => {
  // Проверяем, существует ли уже контейнер с эффектом переворота
  let pageFlipContainer = document.getElementById('page-flip-container');
  
  if (!pageFlipContainer) {
    // Создаем контейнер для эффекта переворота, если его нет
    pageFlipContainer = document.createElement('div');
    pageFlipContainer.id = 'page-flip-container';
    pageFlipContainer.className = 'page-flip';
    
    // Получаем текущий контейнер игры
    const gameContainer = document.getElementById('game-container');
    if (gameContainer) {
      // Перемещаем содержимое game-container внутрь front части
      const pageFlipInner = document.createElement('div');
      pageFlipInner.className = 'page-flip-inner';
      
      const pageFlipFront = document.createElement('div');
      pageFlipFront.className = 'page-flip-front';
      
      const pageFlipBack = document.createElement('div');
      pageFlipBack.className = 'page-flip-back';
      
      const pageFlipBackContent = document.createElement('div');
      pageFlipBackContent.className = 'page-flip-content';
      pageFlipBackContent.innerHTML = '<h2>Обратная сторона</h2><p>Здесь может быть дополнительная информация о игре, статистика или настройки.</p>';
      
      // Перемещаем все дочерние элементы game-container в front
      while (gameContainer.firstChild) {
        pageFlipFront.appendChild(gameContainer.firstChild);
      }
      
      // Создаем кнопку переворота
      const flipButton = document.createElement('button');
      flipButton.className = 'flip-button';
      flipButton.textContent = 'Перевернуть';
      flipButton.onclick = () => {
        pageFlipContainer.classList.toggle('flipped');
      };
      
      // Добавляем элементы в иерархию
      pageFlipFront.appendChild(flipButton);
      pageFlipBack.appendChild(pageFlipBackContent);
      
      pageFlipInner.appendChild(pageFlipFront);
      pageFlipInner.appendChild(pageFlipBack);
      pageFlipContainer.appendChild(pageFlipInner);
      
      // Вставляем новый контейнер в место старого
      gameContainer.parentNode.replaceChild(pageFlipContainer, gameContainer);
    }
  }
});