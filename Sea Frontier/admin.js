проверь// Admin Panel Backend Logic

// Mock admin state
const adminState = {
  user: {
    name: 'Администратор',
    role: 'admin'
  },
  gameConfig: {
    oilPerSecond: 0.1,
    storageCapacity: 100,
    winOilReward: 50,
    lossOilReward: 5,
    winStarsReward: 1,
    lossStarsReward: 0,
    pirateLossMin: 10,
    pirateLossMax: 25
  },
  upgrades: [
    { id: 'storage', name: 'Улучшить хранилище', baseCost: 10, growth: 'x2', effect: '+50 oil' },
    { id: 'generator', name: 'Улучшить генератор', baseCost: 15, growth: 'x2', effect: '+0.05 oil/сек' },
    { id: 'workers', name: 'Нанять рабочих', baseCost: 20, growth: 'x2', effect: '+0.1 oil/сек' },
    { id: 'pump', name: 'Улучшить насос', baseCost: 25, growth: 'x2', effect: '+0.02 oil/сек' }
  ],
  events: [
    { name: 'Авария', probability: 40, duration: 15, effect: 'Остановка добычи' },
    { name: 'Нападение пиратов', probability: 30, duration: 'Бой', effect: 'Победа: +oil, Поражение: -oil' },
    { name: 'Шторм', probability: 20, duration: 30, effect: 'Остановка добычи' },
    { name: 'Утечка нефти', probability: 10, duration: 20, effect: 'Потеря 10 oil' }
  ],
  shop: [
    { name: 'Удвоить oil', priceOil: 100, priceStars: 5, priceTon: 0.1, category: 'Ресурсы', discount: 0 },
    { name: 'Пропуск события', priceOil: 50, priceStars: 3, priceTon: 0.05, category: 'Инструменты', discount: 0 }
  ],
  categories: ['Ресурсы', 'Инструменты', 'Прочее'],
  tokens: ['TON', 'USDT', 'NOT'],
  donationGoal: 100,
  donationCollected: 47.5,
  conversionRatio: '1 TON = 1000 OIL',
  gameSettings: {
    battleClassic: true,
    battleExtended: false,
    pirateSystem: true,
    alliances: true,
    moveTimer: 30,
    matchTimer: 10,
    eventTimer: 60
  },
  ranks: [], // Будет загружен из rankConfig.json
  users: [
    { id: 1, name: 'Капитан Джек', rank: 'Адмирал', oil: 1543.2, stars: 23, registered: '2025-03-15', active: true },
    { id: 2, name: 'Пират Рыжий', rank: 'Капитан', oil: 876.5, stars: 12, registered: '2025-03-18', active: true }
  ],
  actionLog: [
    '[2026-04-14 10:30] Администратор изменил скорость добычи oil на 0.15',
    '[2026-04-14 10:25] Модератор заблокировал аккаунт ID:2 (Пират Рыжий)',
    '[2026-04-14 10:20] Администратор добавил новый товар "Броня для платформы"'
  ],
  battleBalance: {
    shipBasePower: 100,
    talismanMultiplier: 1.2,
    critChance: 15,
    critMultiplier: 2.0,
    formula: 'Сила = (Базовая сила + Улучшения) × (1 + Бонус звания/100) × Талисман × (Крит? Множитель : 1)'
  },
  tournamentSettings: {
    size: 32,
    frequency: 'weekly',
    minRank: 'Старшина 1-й статьи',
    prizes: [
      { round: 'Финал', oil: 500, stars: 10, special: 'Титул чемпиона' },
      { round: 'Полуфинал', oil: 250, stars: 5, special: '' },
      { round: 'Четвертьфинал', oil: 100, stars: 2, special: '' },
      { round: '1/8 финала', oil: 50, stars: 1, special: '' }
    ]
  },
  rewardsSettings: {
    baseWinReward: 50,
    powerDiffMultiplier: 0.1,
    maxPowerBonus: 50,
    lossPenalty: 5,
    formula: 'Награда = Базовая награда + min(Макс. бонус, (Сила победителя - Сила проигравшего) × Множитель)'
  },
  aiSettings: {
    levels: [
      { level: 'easy', power: 80, rewardOil: 20, rewardStars: 1 },
      { level: 'medium', power: 120, rewardOil: 40, rewardStars: 2 },
      { level: 'hard', power: 180, rewardOil: 70, rewardStars: 3 }
    ]
  }
};

// Initialize admin panel
function initAdminPanel() {
  // Set username
  document.getElementById('admin-username').textContent = adminState.user.name;

  // Populate economy form
  document.getElementById('oil-per-second').value = adminState.gameConfig.oilPerSecond;
  document.getElementById('storage-capacity').value = adminState.gameConfig.storageCapacity;
  document.getElementById('win-oil-reward').value = adminState.gameConfig.winOilReward;
  document.getElementById('loss-oil-reward').value = adminState.gameConfig.lossOilReward;
  document.getElementById('win-stars-reward').value = adminState.gameConfig.winStarsReward;
  document.getElementById('loss-stars-reward').value = adminState.gameConfig.lossStarsReward;
  document.getElementById('pirate-loss-min').value = adminState.gameConfig.pirateLossMin;
  document.getElementById('pirate-loss-max').value = adminState.gameConfig.pirateLossMax;

  // Populate upgrades table
  const upgradesTable = document.getElementById('upgrades-table');
  // Keep header, remove all rows except first (header)
  while (upgradesTable.rows.length > 1) {
    upgradesTable.deleteRow(1);
  }
  
  adminState.upgrades.forEach(upgrade => {
    const row = upgradesTable.insertRow();
    row.dataset.upgrade = upgrade.id;
    row.innerHTML = `
      <td>${upgrade.name}</td>
      <td><input type="number" value="${upgrade.baseCost}" class="upgrade-cost"></td>
      <td><input type="text" value="${upgrade.growth}" class="upgrade-growth"></td>
      <td><input type="text" value="${upgrade.effect}" class="upgrade-effect"></td>
      <td><button class="btn btn-danger delete-upgrade">Удалить</button></td>
    `;
  });

  // Populate events table
  const eventsTable = document.querySelector('#events table');
  // Keep header, remove all rows except header
  while (eventsTable.rows.length > 1) {
    eventsTable.deleteRow(1);
  }
  
  adminState.events.forEach(event => {
    const row = eventsTable.insertRow();
    row.innerHTML = `
      <td>${event.name}</td>
      <td><input type="number" value="${event.probability}" min="0" max="100">%</td>
      <td><input type="text" value="${event.duration}" ${typeof event.duration === 'number' ? 'min="1"' : ''}> ${typeof event.duration === 'number' ? 'мин' : ''}</td>
      <td>${event.effect}</td>
    `;
  });

  // Populate shop table
  const shopTable = document.getElementById('shop-table');
  // Keep header, remove all rows except header
  while (shopTable.rows.length > 1) {
    shopTable.deleteRow(1);
  }
  
  adminState.shop.forEach(item => {
    const row = shopTable.insertRow();
    row.innerHTML = `
      <td>${item.name}</td>
      <td><input type="number" value="${item.priceOil}"></td>
      <td><input type="number" value="${item.priceStars}"></td>
      <td><input type="number" value="${item.priceTon}"></td>
      <td>
        <select class="shop-category">
          ${adminState.categories.map(cat => `<option ${cat === item.category ? 'selected' : ''}>${cat}</option>`).join('')}
        </select>
      </td>
      <td><input type="number" value="${item.discount}" min="0" max="100">%</td>
      <td><button class="btn btn-danger delete-shop-item">Удалить</button></td>
    `;
  });

  // Populate categories
  const categoriesList = document.getElementById('categories-list');
  categoriesList.innerHTML = '';
  adminState.categories.forEach(cat => {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = cat;
    categoriesList.appendChild(tag);
  });

  // Populate users table
  const usersTable = document.getElementById('users-table');
  // Keep header, remove all rows except header
  while (usersTable.rows.length > 1) {
    usersTable.deleteRow(1);
  }
  
  adminState.users.forEach(user => {
    const row = usersTable.insertRow();
    row.innerHTML = `
      <td>${user.id}</td>
      <td>${user.name}</td>
      <td>${user.rank}</td>
      <td>${user.oil}</td>
      <td>${user.stars}</td>
      <td>${user.registered}</td>
      <td>${user.active ? 'Активен' : 'Заблокирован'}</td>
      <td>
        <button class="btn btn-warning user-action" data-action="view" data-user="${user.id}">Просмотр</button>
        <button class="btn btn-danger user-action" data-action="ban" data-user="${user.id}">${user.active ? 'Блокировка' : 'Разблокировать'}</button>
      </td>
    `;
  });

  // Populate donation settings
  document.getElementById('donation-goal').value = adminState.donationGoal;
  document.getElementById('donation-collected').value = adminState.donationCollected;
  document.getElementById('donation-progress').style.width = `${(adminState.donationCollected / adminState.donationGoal) * 100}%`;
  document.getElementById('conversion-ratio').value = adminState.conversionRatio;

  // Populate tokens
  const tokensList = document.getElementById('tokens-list');
  tokensList.innerHTML = '';
  adminState.tokens.forEach(token => {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = token;
    tokensList.appendChild(tag);
  });

  // Populate game settings
  document.getElementById('battle-classic').checked = adminState.gameSettings.battleClassic;
  document.getElementById('battle-extended').checked = adminState.gameSettings.battleExtended;
  document.getElementById('pirate-system').checked = adminState.gameSettings.pirateSystem;
  document.getElementById('alliances').checked = adminState.gameSettings.alliances;
  document.getElementById('move-timer').value = adminState.gameSettings.moveTimer;
  document.getElementById('match-timer').value = adminState.gameSettings.matchTimer;
  document.getElementById('event-timer').value = adminState.gameSettings.eventTimer;

  // Populate action log
  const actionLog = document.getElementById('action-log');
  actionLog.innerHTML = '';
  adminState.actionLog.forEach(log => {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = log;
    actionLog.appendChild(entry);
  });

  // Initialize battle tab
  initBattleTab();
}

// Initialize battle tab functionality
function initBattleTab() {
  // Tab navigation
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tabs-container').forEach(c => c.classList.remove('active'));
      
      tab.classList.add('active');
      document.getElementById(tab.dataset.tab).classList.add('active');
    });
  });

  // Populate battle balance
  document.getElementById('ship-base-power').value = adminState.battleBalance.shipBasePower;
  document.getElementById('talisman-multiplier').value = adminState.battleBalance.talismanMultiplier;
  document.getElementById('crit-chance').value = adminState.battleBalance.critChance;
  document.getElementById('crit-multiplier').value = adminState.battleBalance.critMultiplier;
  document.getElementById('battle-formula').value = adminState.battleBalance.formula;

  // Populate tournament settings
  document.getElementById('tournament-size').value = adminState.tournamentSettings.size;
  document.getElementById('tournament-frequency').value = adminState.tournamentSettings.frequency;
  document.getElementById('min-rank-for-tournament').value = adminState.tournamentSettings.minRank;

  // Populate tournament prizes
  const prizesTable = document.getElementById('tournament-prizes');
  // Keep header, remove all rows except header
  while (prizesTable.rows.length > 1) {
    prizesTable.deleteRow(1);
  }
  
  adminState.tournamentSettings.prizes.forEach(prize => {
    const row = prizesTable.insertRow();
    row.innerHTML = `
      <td>${prize.round}</td>
      <td><input type="number" value="${prize.oil}" class="prize-oil"></td>
      <td><input type="number" value="${prize.stars}" class="prize-stars"></td>
      <td><input type="text" value="${prize.special}" class="prize-special"></td>
    `;
  });

  // Populate rewards settings
  document.getElementById('base-win-reward').value = adminState.rewardsSettings.baseWinReward;
  document.getElementById('power-diff-multiplier').value = adminState.rewardsSettings.powerDiffMultiplier;
  document.getElementById('max-power-bonus').value = adminState.rewardsSettings.maxPowerBonus;
  document.getElementById('loss-penalty').value = adminState.rewardsSettings.lossPenalty;
  document.getElementById('reward-formula').value = adminState.rewardsSettings.formula;

  // Populate AI settings
  const aiTable = document.getElementById('ai-levels');
  // Keep header, remove all rows except header
  while (aiTable.rows.length > 1) {
    aiTable.deleteRow(1);
  }
  
  adminState.aiSettings.levels.forEach(level => {
    const row = aiTable.insertRow();
    row.dataset.level = level.level;
    row.innerHTML = `
      <td>${getLevelName(level.level)}</td>
      <td><input type="number" value="${level.power}" class="ai-power"></td>
      <td><input type="number" value="${level.rewardOil}" class="ai-reward-oil"></td>
      <td><input type="number" value="${level.rewardStars}" class="ai-reward-stars"></td>
      <td><button class="btn btn-danger delete-ai-level">Удалить</button></td>
    `;
  });
}

// Helper to get level name
function getLevelName(levelKey) {
  const names = {
    'easy': 'Легкий',
    'medium': 'Средний',
    'hard': 'Сложный'
  };
  return names[levelKey] || levelKey;
}

// Save economy settings
function saveEconomy() {
  adminState.gameConfig.oilPerSecond = parseFloat(document.getElementById('oil-per-second').value);
  adminState.gameConfig.storageCapacity = parseInt(document.getElementById('storage-capacity').value);
  adminState.gameConfig.winOilReward = parseInt(document.getElementById('win-oil-reward').value);
  adminState.gameConfig.lossOilReward = parseInt(document.getElementById('loss-oil-reward').value);
  adminState.gameConfig.winStarsReward = parseInt(document.getElementById('win-stars-reward').value);
  adminState.gameConfig.lossStarsReward = parseInt(document.getElementById('loss-stars-reward').value);
  adminState.gameConfig.pirateLossMin = parseInt(document.getElementById('pirate-loss-min').value);
  adminState.gameConfig.pirateLossMax = parseInt(document.getElementById('pirate-loss-max').value);

  // In real implementation, send to server
  alert('Настройки экономики сохранены!');
  addToActionLog(`Изменены параметры экономики: oil/сек=${adminState.gameConfig.oilPerSecond}, вместимость=${adminState.gameConfig.storageCapacity}`);
}

// Save upgrades
function saveUpgrades() {
  // Collect data from table
  const table = document.getElementById('upgrades-table');
  const upgrades = [];
  
  for (let i = 1; i < table.rows.length; i++) {
    const row = table.rows[i];
    const id = row.dataset.upgrade || `custom${i}`;
    const name = row.cells[0].textContent.trim() || row.querySelector('.upgrade-name')?.value || 'Новый модуль';
    const cost = parseInt(row.querySelector('.upgrade-cost').value);
    const growth = row.querySelector('.upgrade-growth').value;
    const effect = row.querySelector('.upgrade-effect').value;
    
    upgrades.push({ id, name, baseCost: cost, growth, effect });
  }
  
  adminState.upgrades = upgrades;
  alert('Настройки апгрейдов сохранены!');
  addToActionLog(`Обновлены настройки апгрейдов: ${upgrades.length} модулей`);
}

// Save events
function saveEvents() {
  const table = document.querySelector('#events table');
  const events = [];
  
  for (let i = 1; i < table.rows.length; i++) {
    const row = table.rows[i];
    const name = row.cells[0].textContent.trim() || row.querySelector('.event-name')?.value || 'Новое событие';
    const probability = parseInt(row.querySelector('input').value);
    const durationInput = row.querySelectorAll('input')[1];
    const duration = durationInput ? (durationInput.value || '0') : 'Бой';
    
    events.push({ name, probability, duration, effect: row.cells[3].textContent || row.cells[3].querySelector('input')?.value || '' });
  }
  
  adminState.events = events;
  alert('Настройки событий сохранены!');
  addToActionLog(`Обновлены настройки событий: ${events.length} событий`);
}

// Save shop
function saveShop() {
  const table = document.getElementById('shop-table');
  const shop = [];
  
  for (let i = 1; i < table.rows.length; i++) {
    const row = table.rows[i];
    const name = row.cells[0].textContent.trim() || row.querySelector('.shop-item-name')?.value || 'Новый товар';
    const priceOil = parseInt(row.querySelectorAll('input')[0].value);
    const priceStars = parseInt(row.querySelectorAll('input')[1].value);
    const priceTon = parseFloat(row.querySelectorAll('input')[2].value);
    const category = row.querySelector('.shop-category').value;
    const discount = parseInt(row.querySelectorAll('input')[3].value);
    
    shop.push({ name, priceOil, priceStars, priceTon, category, discount });
  }
  
  adminState.shop = shop;
  alert('Настройки магазина сохранены!');
  addToActionLog(`Обновлены настройки магазина: ${shop.length} товаров`);
}

// Save donation settings
function saveDonations() {
  adminState.donationGoal = parseFloat(document.getElementById('donation-goal').value);
  adminState.donationCollected = parseFloat(document.getElementById('donation-collected').value);
  adminState.conversionRatio = document.getElementById('conversion-ratio').value;

  // Update progress bar
  document.getElementById('donation-progress').style.width = `${(adminState.donationCollected / adminState.donationGoal) * 100}%`;

  alert('Настройки донатов сохранены!');
  addToActionLog(`Обновлены настройки донатов: цель=${adminState.donationGoal}, собрано=${adminState.donationCollected}`);
}

// Save game settings
function saveSettings() {
  adminState.gameSettings.battleClassic = document.getElementById('battle-classic').checked;
  adminState.gameSettings.battleExtended = document.getElementById('battle-extended').checked;
  adminState.gameSettings.pirateSystem = document.getElementById('pirate-system').checked;
  adminState.gameSettings.alliances = document.getElementById('alliances').checked;
  adminState.gameSettings.moveTimer = parseInt(document.getElementById('move-timer').value);
  adminState.gameSettings.matchTimer = parseInt(document.getElementById('match-timer').value);
  adminState.gameSettings.eventTimer = parseInt(document.getElementById('event-timer').value);

  alert('Настройки игры сохранены!');
  addToActionLog(`Обновлены настройки игры: классический бой=${adminState.gameSettings.battleClassic}, пираты=${adminState.gameSettings.pirateSystem}`);
}

// Save battle balance settings
function saveBattleBalance() {
  adminState.battleBalance.shipBasePower = parseInt(document.getElementById('ship-base-power').value);
  adminState.battleBalance.talismanMultiplier = parseFloat(document.getElementById('talisman-multiplier').value);
  adminState.battleBalance.critChance = parseInt(document.getElementById('crit-chance').value);
  adminState.battleBalance.critMultiplier = parseFloat(document.getElementById('crit-multiplier').value);
  adminState.battleBalance.formula = document.getElementById('battle-formula').value;

  alert('Настройки баланса боёв сохранены!');
  addToActionLog(`Обновлены настройки баланса боёв: базовая сила=${adminState.battleBalance.shipBasePower}, шанс крита=${adminState.battleBalance.critChance}%`);
}

// Save tournament settings
function saveTournamentSettings() {
  adminState.tournamentSettings.size = parseInt(document.getElementById('tournament-size').value);
  adminState.tournamentSettings.frequency = document.getElementById('tournament-frequency').value;
  adminState.tournamentSettings.minRank = document.getElementById('min-rank-for-tournament').value;

  // Collect prizes
  const prizesTable = document.getElementById('tournament-prizes');
  adminState.tournamentSettings.prizes = [];
  
  for (let i = 1; i < prizesTable.rows.length; i++) {
    const row = prizesTable.rows[i];
    adminState.tournamentSettings.prizes.push({
      round: row.cells[0].textContent.trim(),
      oil: parseInt(row.querySelector('.prize-oil').value),
      stars: parseInt(row.querySelector('.prize-stars').value),
      special: row.querySelector('.prize-special').value
    });
  }

  alert('Настройки турниров сохранены!');
  addToActionLog(`Обновлены настройки турниров: размер=${adminState.tournamentSettings.size}, частота=${adminState.tournamentSettings.frequency}`);
}

// Save rewards settings
function saveRewardsSettings() {
  adminState.rewardsSettings.baseWinReward = parseInt(document.getElementById('base-win-reward').value);
  adminState.rewardsSettings.powerDiffMultiplier = parseFloat(document.getElementById('power-diff-multiplier').value);
  adminState.rewardsSettings.maxPowerBonus = parseInt(document.getElementById('max-power-bonus').value);
  adminState.rewardsSettings.lossPenalty = parseInt(document.getElementById('loss-penalty').value);
  adminState.rewardsSettings.formula = document.getElementById('reward-formula').value;

  alert('Настройки наград сохранены!');
  addToActionLog(`Обновлены настройки наград: базовая награда=${adminState.rewardsSettings.baseWinReward}, макс. бонус=${adminState.rewardsSettings.maxPowerBonus}`);
}

// Save AI settings
function saveAiSettings() {
  const aiTable = document.getElementById('ai-levels');
  adminState.aiSettings.levels = [];
  
  for (let i = 1; i < aiTable.rows.length; i++) {
    const row = aiTable.rows[i];
    const levelKey = row.dataset.level;
    adminState.aiSettings.levels.push({
      level: levelKey,
      power: parseInt(row.querySelector('.ai-power').value),
      rewardOil: parseInt(row.querySelector('.ai-reward-oil').value),
      rewardStars: parseInt(row.querySelector('.ai-reward-stars').value)
    });
  }

  alert('Настройки ИИ сохранены!');
  addToActionLog(`Обновлены настройки ИИ: ${adminState.aiSettings.levels.length} уровней сложности`);
}

// Add to action log
function addToActionLog(action) {
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
  const logEntry = `[${now}] ${adminState.user.name} ${action}`;
  
  adminState.actionLog.unshift(logEntry);
  
  // Keep only last 100 entries
  if (adminState.actionLog.length > 100) {
    adminState.actionLog = adminState.actionLog.slice(0, 100);
  }
  
  // Update UI
  const actionLog = document.getElementById('action-log');
  const entry = document.createElement('div');
  entry.className = 'log-entry';
  entry.textContent = logEntry;
  actionLog.insertBefore(entry, actionLog.firstChild);
}

// Add category
function addCategory() {
  const input = document.getElementById('new-category');
  const name = input.value.trim();
  
  if (name && !adminState.categories.includes(name)) {
    adminState.categories.push(name);
    
    // Update UI
    const list = document.getElementById('categories-list');
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = name;
    list.appendChild(tag);
    
    input.value = '';
    addToActionLog(`Добавлена новая категория: ${name}`);
  }
}

// Add token
function addToken() {
  const input = document.getElementById('new-token');
  const name = input.value.trim().toUpperCase();
  
  if (name && !adminState.tokens.includes(name)) {
    adminState.tokens.push(name);
    
    // Update UI
    const list = document.getElementById('tokens-list');
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = name;
    list.appendChild(tag);
    
    input.value = '';
    addToActionLog(`Добавлен новый токен: ${name}`);
  }
}

// Publish token
function publishToken() {
  if (adminState.donationCollected >= adminState.donationGoal) {
    if (confirm('Вы уверены, что хотите опубликовать токен OIL? Это необратимо.')) {
      alert('Токен OIL опубликован и запущен в обращение!');
      addToActionLog('Опубликован токен OIL');
    }
  } else {
    alert(`Нельзя опубликовать токен: цель донатов не достигнута (требуется ${adminState.donationGoal}, собрано ${adminState.donationCollected})`);
  }
}

// Reset season
function resetSeason() {
  if (confirm('Вы уверены, что хотите сбросить сезон? Это повлияет на всех игроков.')) {
    // In real implementation, call server API
    alert('Сезон сброшен!');
    addToActionLog('Сброшен сезон игры');
  }
}

// Mass give resources
function massGiveResources() {
  const oil = prompt('Сколько oil начислить всем игрокам?', '100');
  if (oil && !isNaN(oil)) {
    if (confirm(`Начислить ${oil} oil всем игрокам?`)) {
      alert(`Массовое начисление: ${oil} oil выдано всем игрокам!`);
      addToActionLog(`Массовое начисление ресурсов: ${oil} oil`);
    }
  }
}

// Export users
function exportUsers() {
  // In real implementation, generate CSV
  alert('Экспорт пользователей в CSV...');
  addToActionLog('Экспорт базы пользователей');
}

// Export analytics
function exportAnalytics() {
  alert('Экспорт аналитики в Excel...');
  addToActionLog('Экспорт аналитических данных');
}

// Send notification
function sendNotification() {
  const type = document.getElementById('notification-type').value;
  const title = document.getElementById('notification-title').value;
  const message = document.getElementById('notification-message').value;
  const sendToAll = document.getElementById('send-to-all').checked;
  
  if (!title || !message) {
    alert('Заполните заголовок и сообщение!');
    return;
  }
  
  alert(`Уведомление отправлено!\nТип: ${type}\nЗаголовок: ${title}\nСообщение: ${message}\nОтправка: ${sendToAll ? 'всем' : 'выбранным'}`);
  
  addToActionLog(`Отправлено уведомление: ${title} (${sendToAll ? 'всем' : 'выборочно'})`);
}

// Logout
function logout() {
  if (confirm('Вы действительно хотите выйти из админ-панели?')) {
    window.location.href = 'index.html';
  }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', initAdminPanel);

document.getElementById('save-economy').addEventListener('click', saveEconomy);
document.getElementById('save-upgrades').addEventListener('click', saveUpgrades);
document.getElementById('save-events').addEventListener('click', saveEvents);
document.getElementById('save-shop').addEventListener('click', saveShop);
document.getElementById('save-settings').addEventListener('click', saveSettings);
document.getElementById('add-category').addEventListener('click', addCategory);
document.getElementById('add-token').addEventListener('click', addToken);
document.getElementById('publish-token').addEventListener('click', publishToken);
document.getElementById('reset-season').addEventListener('click', resetSeason);
document.getElementById('mass-give-resources').addEventListener('click', massGiveResources);
document.getElementById('export-users').addEventListener('click', exportUsers);
document.getElementById('export-analytics').addEventListener('click', exportAnalytics);
document.getElementById('send-notification').addEventListener('click', sendNotification);
document.getElementById('logout-link').addEventListener('click', (e) => { e.preventDefault(); logout(); });

document.getElementById('apply-bulk-cost').addEventListener('click', () => {
  const change = parseFloat(document.getElementById('bulk-cost-change').value);
  document.querySelectorAll('.upgrade-cost').forEach(input => {
    const current = parseFloat(input.value);
    input.value = Math.round(current * (1 + change / 100));
  });
});

document.getElementById('add-upgrade').addEventListener('click', () => {
  const table = document.getElementById('upgrades-table');
  const newRow = table.insertRow();
  const id = `custom${table.rows.length}`;
  newRow.dataset.upgrade = id;
  newRow.innerHTML = `
    <td><input type="text" placeholder="Название модуля" class="upgrade-name"></td>
    <td><input type="number" value="10" class="upgrade-cost"></td>
    <td><input type="text" value="x2" class="upgrade-growth"></td>
    <td><input type="text" placeholder="+ эффект" class="upgrade-effect"></td>
    <td><button class="btn btn-danger delete-upgrade">Удалить</button></td>
  `;
});

document.getElementById('add-event').addEventListener('click', () => {
  const table = document.querySelector('#events table');
  const newRow = table.insertRow();
  newRow.innerHTML = `
    <td><input type="text" placeholder="Название события" class="event-name"></td>
    <td><input type="number" value="5" min="0" max="100">%</td>
    <td><input type="text" placeholder="Описание длительности"></td>
    <td><input type="text" placeholder="Награда/Штраф"></td>
  `;
});

document.getElementById('add-shop-item').addEventListener('click', () => {
  const table = document.getElementById('shop-table');
  const newRow = table.insertRow();
  newRow.innerHTML = `
    <td><input type="text" placeholder="Название товара" class="shop-item-name"></td>
    <td><input type="number" value="10"></td>
    <td><input type="number" value="1"></td>
    <td><input type="number" value="0.01"></td>
    <td><select class="shop-category">
      ${adminState.categories.map(cat => `<option>${cat}</option>`).join('')}
    </select></td>
    <td><input type="number" value="0" min="0" max="100">%</td>
    <td><button class="btn btn-danger delete-shop-item">Удалить</button></td>
  `;
});

document.getElementById('search-users').addEventListener('click', () => {
  const query = document.getElementById('user-search').value.trim().toLowerCase();
  if (!query) {
    alert('Введите поисковый запрос!');
    return;
  }
  
  // In real implementation, filter users
  alert(`Поиск пользователей по запросу: ${query}`);
  addToActionLog(`Поиск пользователей: ${query}`);
});

// Delete handlers
document.addEventListener('click', (e) => {
  // Delete upgrade
  if (e.target.classList.contains('delete-upgrade')) {
    const row = e.target.closest('tr');
    const name = row.querySelector('td')?.textContent || 'Новый модуль';
    if (confirm(`Вы уверены, что хотите удалить модуль "${name}"? Это повлияет на прогресс игроков.`)) {
      row.remove();
      addToActionLog(`Удалён модуль апгрейда: ${name}`);
    }
  }
  
  // Delete shop item
  if (e.target.classList.contains('delete-shop-item')) {
    const row = e.target.closest('tr');
    const name = row.querySelector('td')?.textContent || 'Новый товар';
    if (confirm(`Вы уверены, что хотите удалить товар "${name}"?`)) {
      row.remove();
      addToActionLog(`Удалён товар из магазина: ${name}`);
    }
  }
  
  // User actions
  if (e.target.classList.contains('user-action')) {
    const action = e.target.dataset.action;
    const userId = e.target.dataset.user;
    const userName = e.target.closest('tr').querySelector('td:nth-child(2)').textContent;
    
    if (action === 'view') {
      alert(`Просмотр профиля игрока ${userId} (${userName})`);
      addToActionLog(`Просмотр профиля игрока: ${userId} (${userName})`);
    } else if (action === 'ban') {
      const userRow = e.target.closest('tr');
      const isActive = userRow.querySelector('td:nth-child(7)').textContent === 'Активен';
      
      if (confirm(`Вы уверены, что хотите ${isActive ? 'заблокировать' : 'разблокировать'} игрока ${userName}?`)) {
        // Toggle status
        userRow.querySelector('td:nth-child(7)').textContent = isActive ? 'Заблокирован' : 'Активен';
        e.target.textContent = isActive ? 'Разблокировать' : 'Блокировка';
        addToActionLog(`${isActive ? 'Заблокирован' : 'Разблокирован'} аккаунт игрока: ${userId} (${userName})`);
      }
    }
  }
  
  // Delete AI level
  if (e.target.classList.contains('delete-ai-level')) {
    const row = e.target.closest('tr');
    const levelName = row.querySelector('td').textContent;
    if (confirm(`Вы уверены, что хотите удалить уровень сложности "${levelName}"?`)) {
      row.remove();
      addToActionLog(`Удалён уровень сложности ИИ: ${levelName}`);
    }
  }
});

// Upload handlers
document.getElementById('upload-avatar').addEventListener('click', () => {
  const file = document.getElementById('avatar-upload').files[0];
  if (file) {
    // In real implementation, upload to server
    alert(`Аватар ${file.name} загружен и добавлен в базу!`);
    addToActionLog(`Загружен аватар: ${file.name}`);
  } else {
    alert('Выберите файл для загрузки!');
  }
});

document.getElementById('upload-skin').addEventListener('click', () => {
  const file = document.getElementById('skin-upload').files[0];
  if (file) {
    alert(`Скин корабля ${file.name} загружен и добавлен в базу!`);
    addToActionLog(`Загружен скин корабля: ${file.name}`);
  } else {
    alert('Выберите файл для загрузки!');
  }
});

document.getElementById('upload-loading').addEventListener('click', () => {
  const file = document.getElementById('loading-upload').files[0];
  if (file) {
    alert(`Экран загрузки ${file.name} загружен и активирован!`);
    addToActionLog(`Загружен экран загрузки: ${file.name}`);
  } else {
    alert('Выберите файл для загрузки!');
  }
});

document.getElementById('upload-sound').addEventListener('click', () => {
  const file = document.getElementById('sound-upload').files[0];
  if (file) {
    alert(`Звуковой эффект ${file.name} загружен и добавлен в игру!`);
    addToActionLog(`Загружен звуковой эффект: ${file.name}`);
  } else {
    alert('Выберите файл для загрузки!');
  }
});

// Battle tab event listeners
document.getElementById('save-battle-balance').addEventListener('click', saveBattleBalance);
document.getElementById('save-tournament-settings').addEventListener('click', saveTournamentSettings);
document.getElementById('save-rewards-settings').addEventListener('click', saveRewardsSettings);
document.getElementById('save-ai-settings').addEventListener('click', saveAiSettings);

document.getElementById('add-ai-level').addEventListener('click', () => {
  const table = document.getElementById('ai-levels');
  const newRow = table.insertRow();
  const levelKey = `custom${table.rows.length}`;
  newRow.dataset.level = levelKey;
  newRow.innerHTML = `
    <td><input type="text" placeholder="Название уровня" class="ai-level-name"></td>
    <td><input type="number" value="100" class="ai-power"></td>
    <td><input type="number" value="30" class="ai-reward-oil"></td>
    <td><input type="number" value="2" class="ai-reward-stars"></td>
    <td><button class="btn btn-danger delete-ai-level">Удалить</button></td>
  `;
});