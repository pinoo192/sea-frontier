// Функции для морского боя

// Инициализация поля
function initField() {
  const size = battleState.fieldSize;
  battleState.playerField = Array(size * size).fill(0);
  battleState.enemyField = Array(size * size).fill(0);
  battleState.playerShipsLeft = Object.values(battleState.ships).reduce((a, b) => a + b, 0);
  battleState.enemyShipsLeft = battleState.playerShipsLeft;
  battleState.currentPlayerTurn = true;
  battleState.gameStarted = false;
  battleState.selectedShip = null;
  battleState.lastShotResult = null;
}

// Автоматическая расстановка кораблей
function autoPlaceShips() {
  const size = battleState.fieldSize;
  battleState.playerField = Array(size * size).fill(0);
  
  for (const [lengthStr, count] of Object.entries(battleState.ships)) {
    const length = parseInt(lengthStr);
    for (let i = 0; i < count; i++) {
      let placed = false;
      while (!placed) {
        const x = Math.floor(Math.random() * size);
        const y = Math.floor(Math.random() * size);
        const horizontal = Math.random() < 0.5;
        
        if (canPlaceShip(x, y, length, horizontal)) {
          placeShip(x, y, length, horizontal);
          placed = true;
        }
      }
    }
  }
}

// Проверка возможности размещения корабля
function canPlaceShip(x, y, length, horizontal) {
  const size = battleState.fieldSize;
  
  if (horizontal) {
    if (x + length > size) return false;
    for (let i = 0; i < length; i++) {
      const index = (y * size) + (x + i);
      if (battleState.playerField[index] !== CELL.empty) return false;
      // Проверка соседних клеток
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + i + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
            const nIndex = (ny * size) + nx;
            if (battleState.playerField[nIndex] === CELL.ship) return false;
          }
        }
      }
    }
  } else {
    if (y + length > size) return false;
    for (let i = 0; i < length; i++) {
      const index = ((y + i) * size) + x;
      if (battleState.playerField[index] !== CELL.empty) return false;
      // Проверка соседних клеток
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + i + dy;
          if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
            const nIndex = (ny * size) + nx;
            if (battleState.playerField[nIndex] === CELL.ship) return false;
          }
        }
      }
    }
  }
  
  return true;
}

// Размещение корабля
function placeShip(x, y, length, horizontal) {
  const size = battleState.fieldSize;
  if (horizontal) {
    for (let i = 0; i < length; i++) {
      battleState.playerField[(y * size) + (x + i)] = CELL.ship;
    }
  } else {
    for (let i = 0; i < length; i++) {
      battleState.playerField[((y + i) * size) + x] = CELL.ship;
    }
  }
}

// Обработка клика по клетке противника
function handleEnemyCellClick(index) {
  if (!battleState.gameStarted || !battleState.currentPlayerTurn || battleState.enemyField[index] !== CELL.empty) {
    return;
  }
  
  // Атака
  if (battleState.enemyField[index] === CELL.ship) {
    battleState.enemyField[index] = CELL.hit;
    battleState.score += 10;
    
    // Проверка уничтожения корабля
    if (isShipSunk(battleState.enemyField, index)) {
      markSurroundingsAsMiss(battleState.enemyField, index);
      battleState.enemyShipsLeft--;
      battleState.score += 50;
      battleState.lastShotResult = 'sunk';
      
      if (battleState.enemyShipsLeft === 0) {
        endGame(true);
        return;
      }
    } else {
      battleState.lastShotResult = 'hit';
    }
  } else {
    battleState.enemyField[index] = CELL.miss;
    battleState.currentPlayerTurn = false;
    battleState.lastShotResult = 'miss';
    // Ход противника
    setTimeout(enemyTurn, 1000);
  }
  
  updateBattleUI();
}

// Проверка уничтожения корабля
function isShipSunk(field, index) {
  const size = battleState.fieldSize;
  const y = Math.floor(index / size);
  const x = index % size;
  
  // Проверка по горизонтали
  let length = 1;
  let tempX = x - 1;
  while (tempX >= 0 && field[(y * size) + tempX] === CELL.hit) {
    length++;
    tempX--;
  }
  tempX = x + 1;
  while (tempX < size && field[(y * size) + tempX] === CELL.hit) {
    length++;
    tempX++;
  }
  
  if (length >= 4) return true;
  
  // Проверка по вертикали
  length = 1;
  let tempY = y - 1;
  while (tempY >= 0 && field[(tempY * size) + x] === CELL.hit) {
    length++;
    tempY--;
  }
  tempY = y + 1;
  while (tempY < size && field[(tempY * size) + x] === CELL.hit) {
    length++;
    tempY++;
  }
  
  return length >= 4;
}

// Пометка клеток вокруг уничтоженного корабля как промах
function markSurroundingsAsMiss(field, index) {
  const size = battleState.fieldSize;
  const y = Math.floor(index / size);
  const x = index % size;
  
  // Найти все части корабля
  const shipCells = [];
  const visited = new Set();
  
  function findShipCells(cx, cy) {
    const cIndex = (cy * size) + cx;
    if (cx < 0 || cx >= size || cy < 0 || cy >= size || visited.has(cIndex) || field[cIndex] !== CELL.hit) return;
    
    visited.add(cIndex);
    shipCells.push(cIndex);
    
    findShipCells(cx + 1, cy);
    findShipCells(cx - 1, cy);
    findShipCells(cx, cy + 1);
    findShipCells(cx, cy - 1);
  }
  
  findShipCells(x, y);
  
  // Пометить окружающие клетки
  for (const cellIndex of shipCells) {
    const cy = Math.floor(cellIndex / size);
    const cx = cellIndex % size;
    
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
          const nIndex = (ny * size) + nx;
          if (field[nIndex] === CELL.empty) {
            field[nIndex] = CELL.miss;
          }
        }
      }
    }
  }
}

// Ход противника
function enemyTurn() {
  if (!battleState.gameStarted || battleState.currentPlayerTurn) return;
  
  const size = battleState.fieldSize;
  let index = -1;
  
  // Улучшенная стратегия бота
  // Сначала ищем попадания, чтобы добить корабль
  const hitCells = battleState.playerField.map((cell, i) => cell === CELL.hit ? i : -1).filter(i => i >= 0);
  
  if (hitCells.length > 0) {
    // Пытаемся найти направление корабля
    const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // right, down, left, up
    let foundDirection = false;
    
    for (const hitCell of hitCells) {
      const y = Math.floor(hitCell / size);
      const x = hitCell % size;
      
      for (const [dx, dy] of directions) {
        const nx = x + dx;
        const ny = y + dy;
        
        if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
          const nIndex = ny * size + nx;
          if (battleState.playerField[nIndex] === CELL.empty) {
            // Проверяем, есть ли попадание в противоположном направлении
            const ox = x - dx;
            const oy = y - dy;
            if (ox >= 0 && ox < size && oy >= 0 && oy < size) {
              const oIndex = oy * size + ox;
              if (battleState.playerField[oIndex] === CELL.hit) {
                index = nIndex;
                foundDirection = true;
                break;
              }
            }
          }
        }
        
        if (foundDirection) break;
      }
      
      if (foundDirection) break;
    }
  }
  
  // Если направление не найдено, ищем соседние пустые клетки у попаданий
  if (index === -1 && hitCells.length > 0) {
    const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    
    for (const hitCell of hitCells) {
      const y = Math.floor(hitCell / size);
      const x = hitCell % size;
      
      for (const [dx, dy] of directions) {
        const nx = x + dx;
        const ny = y + dy;
        
        if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
          const nIndex = ny * size + nx;
          if (battleState.playerField[nIndex] === CELL.empty) {
            index = nIndex;
            break;
          }
        }
      }
      
      if (index !== -1) break;
    }
  }
  
  // Если нет попаданий или не удалось найти подходящую клетку, используем стратегию "рыболовной сетки"
  if (index === -1) {
    const parity = Math.floor(Math.random() * 2); // 0 или 1
    const candidates = [];
    
    for (let i = 0; i < size * size; i++) {
      if (battleState.playerField[i] === CELL.empty) {
        const y = Math.floor(i / size);
        const x = i % size;
        
        // Выбираем клетки в шахматном порядке
        if ((x + y) % 2 === parity) {
          candidates.push(i);
        }
      }
    }
    
    if (candidates.length > 0) {
      index = candidates[Math.floor(Math.random() * candidates.length)];
    } else {
      // Если остались только клетки с другим паритетом
      for (let i = 0; i < size * size; i++) {
        if (battleState.playerField[i] === CELL.empty) {
          candidates.push(i);
        }
      }
      index = candidates[Math.floor(Math.random() * candidates.length)];
    }
  }
  
  // Атака
  if (battleState.playerField[index] === CELL.ship) {
    battleState.playerField[index] = CELL.hit;
    
    if (isShipSunk(battleState.playerField, index)) {
      markSurroundingsAsMiss(battleState.playerField, index);
      battleState.playerShipsLeft--;
      
      if (battleState.playerShipsLeft === 0) {
        endGame(false);
        return;
      }
    }
    
    // Дополнительный ход при попадании
    battleState.currentPlayerTurn = false;
    setTimeout(enemyTurn, 1000);
  } else {
    battleState.playerField[index] = CELL.miss;
    battleState.currentPlayerTurn = true;
  }
  
  updateBattleUI();
}

// Завершение игры
function endGame(playerWon) {
  battleState.gameStarted = false;
  battleState.active = false;
  
  if (playerWon) {
    battleState.score += battleState.playerShipsLeft * 20;
    battleState.highScore = Math.max(battleState.highScore, battleState.score);
    alert('Победа! Вы потопили весь флот противника!');
  } else {
    alert('Поражение! Все ваши корабли потоплены!');
  }
  
  // Возврат в основное меню
  document.getElementById('battle-container').style.display = 'none';
  document.getElementById('game-container').style.display = 'block';
}

// Начало онлайн боя
function startOnlineBattle() {
  // Псевдокод для подключения к серверу
  battleState.mode = 'online';
  battleState.active = true;
  
  // Поиск случайного противника
  findRandomOpponent().then(opponent => {
    battleState.opponent = opponent;
    document.getElementById('battle-container').style.display = 'block';
    document.getElementById('game-container').style.display = 'none';
    initField();
    updateBattleUI();
    
    // Уведомление о начале боя
    alert(`Начинаем бой с ${opponent.name}!`);
  }).catch(error => {
    alert('Не удалось найти противника: ' + error);
  });
}

// Поиск случайного противника
function findRandomOpponent() {
  return new Promise((resolve, reject) => {
    // Имитация задержки поиска
    setTimeout(() => {
      const opponents = [
        { id: 1, name: 'Алексей', rank: 'Капитан' },
        { id: 2, name: 'Марина', rank: 'Майор' },
        { id: 3, name: 'Игорь', rank: 'Лейтенант' },
        { id: 4, name: 'Елена', rank: 'Сержант' },
        { id: 5, name: 'Дмитрий', rank: 'Рядовой' }
      ];
      const randomIndex = Math.floor(Math.random() * opponents.length);
      resolve(opponents[randomIndex]);
    }, 1000);
  });
}

// Начало турнира до 3 побед
function startTournamentBattle() {
  battleState.mode = 'tournament';
  battleState.tournamentWins = 0;
  battleState.tournamentLosses = 0;
  battleState.active = true;
  
  // Создание турнирной таблицы
  createTournamentTable().then(() => {
    document.getElementById('battle-container').style.display = 'block';
    document.getElementById('game-container').style.display = 'none';
    startTournamentMatch();
  }).catch(error => {
    alert('Не удалось начать турнир: ' + error);
  });
}

// Создание турнирной таблицы
function createTournamentTable() {
  return new Promise((resolve, reject) => {
    // Имитация создания турнира
    setTimeout(() => {
      battleState.tournamentPlayers = [];
      // Добавление 8 случайных участников
      const playerNames = ['Алексей', 'Марина', 'Игорь', 'Елена', 'Дмитрий', 'Ольга', 'Сергей', 'Наталья'];
      for (let i = 0; i < 8; i++) {
        battleState.tournamentPlayers.push({
          id: i + 1,
          name: playerNames[i],
          rank: getRandomRank(),
          eliminated: false
        });
      }
      resolve();
    }, 500);
  });
}

// Получение случайного звания
function getRandomRank() {
  const ranks = ['Рядовой', 'Ефрейтор', 'Младший сержант', 'Сержант', 'Старший сержант', 'Старшина', 'Прапорщик', 'Старший прапорщик', 'Мичман', 'Старший мичман', 'Младший лейтенант', 'Лейтенант', 'Старший лейтенант', 'Капитан-лейтенант', 'Капитан 3-го ранга', 'Капитан 2-го ранга', 'Капитан 1-го ранга', 'Контр-адмирал', 'Вице-адмирал', 'Адмирал'];
  return ranks[Math.floor(Math.random() * ranks.length)];
}

// Начало матча в турнире
function startTournamentMatch() {
  // Поиск следующего неисключенного игрока
  const opponent = battleState.tournamentPlayers.find(p => !p.eliminated && p.id !== state.userId);
  
  if (!opponent) {
    endTournament();
    return;
  }
  
  battleState.opponent = opponent;
  initField();
  updateBattleUI();
  
  alert(`Турнирный матч: Вы против ${opponent.name} (${opponent.rank})`);
}

// Завершение турнира
function endTournament() {
  let message = 'Турнир завершен!';
  if (battleState.tournamentWins >= 3) {
    message += '\nПоздравляем! Вы выиграли турнир!';
  } else {
    message += '\nВы проиграли турнир.';
  }
  
  message += `\nПобед: ${battleState.tournamentWins}, Поражений: ${battleState.tournamentLosses}`;
  
  alert(message);
  
  // Возврат в основное меню
  document.getElementById('battle-container').style.display = 'none';
  document.getElementById('game-container').style.display = 'block';
}

// Обработка результата турнирного матча
function handleTournamentResult(playerWon) {
  if (playerWon) {
    battleState.tournamentWins++;
  } else {
    battleState.tournamentLosses++;
  }
  
  // Проверка условия победы (3 победы)
  if (battleState.tournamentWins >= 3) {
    battleState.opponent.eliminated = true;
    endTournament();
    return;
  }
  
  // Проверка условия поражения (2 поражения)
  if (battleState.tournamentLosses >= 2) {
    battleState.opponent.eliminated = true;
    endTournament();
    return;
  }
  
  // Продолжение турнира
  setTimeout(startTournamentMatch, 2000);
}

// Обновление интерфейса боя
function updateBattleUI() {
  const playerFieldEl = document.getElementById('player-field');
  const enemyFieldEl = document.getElementById('enemy-field');
  
  // Очистка полей
  playerFieldEl.innerHTML = '';
  enemyFieldEl.innerHTML = '';
  
  const size = battleState.fieldSize;
  
  // Обновление стиля сетки
  playerFieldEl.style.setProperty('--field-size', size);
  enemyFieldEl.style.setProperty('--field-size', size);
  
  // Заполнение поля игрока
  for (let i = 0; i < size * size; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    
    if (battleState.playerField[i] === CELL.ship) {
      cell.classList.add('ship');
    } else if (battleState.playerField[i] === CELL.hit) {
      cell.classList.add('hit');
    } else if (battleState.playerField[i] === CELL.miss) {
      cell.classList.add('miss');
    }
    
    playerFieldEl.appendChild(cell);
  }
  
  // Заполнение поля противника
  for (let i = 0; i < size * size; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    
    if (battleState.enemyField[i] === CELL.hit) {
      cell.classList.add('hit');
    } else if (battleState.enemyField[i] === CELL.miss) {
      cell.classList.add('miss');
    } else if (battleState.enemyField[i] === CELL.empty) {
      // Доступна для клика только во время хода игрока
      if (battleState.currentPlayerTurn && battleState.gameStarted) {
        cell.style.cursor = 'pointer';
        cell.addEventListener('click', () => handleEnemyCellClick(i));
      }
    }
    
    enemyFieldEl.appendChild(cell);
  }
}

// Переключение режима игры
function switchGameMode(mode) {
  battleState.mode = mode;
  battleState.fieldSize = 10;
  
  // Активация режима расширенного боя
  if (mode === 'extended') {
    // Генерация случайных спецдействий
    battleState.arsenal = generateRandomArsenal();
    // Активация бонусов званий
    applyRankBonuses();
  } else {
    battleState.arsenal = [];
  }
  
  initField();
  updateBattleUI();
}

// Генерация случайного арсенала
function generateRandomArsenal() {
  const actions = ['doubleShot', 'radar', 'repair'];
  const arsenal = [];
  for (let i = 0; i < 3; i++) {
    arsenal.push(actions[Math.floor(Math.random() * actions.length)]);
  }
  return arsenal;
}

// Применение бонусов званий
function applyRankBonuses() {
  // Увеличение урона
  if (state.rank.includes('Лейтенант')) {
    // Логика увеличения урона
  }
  // Увеличение защиты
  if (state.rank.includes('Капитан')) {
    // Логика увеличения защиты
  }
}

// Управление таймером хода
function startTurnTimer() {
  if (battleState.timer) clearInterval(battleState.timer);
  battleState.timeLeft = 10;
  
  battleState.timer = setInterval(() => {
    battleState.timeLeft--;
    
    if (battleState.timeLeft <= 0) {
      clearInterval(battleState.timer);
      battleState.currentPlayerTurn = false;
      setTimeout(enemyTurn, 1000);
    }
    
    // Обновление отображения таймера
    const timerEl = document.getElementById('turn-timer');
    if (timerEl) {
      timerEl.textContent = `Время: ${battleState.timeLeft}s`;
    }
  }, 1000);
}

// Инициализация интерфейса боя
function initBattleUI() {
  // Добавление таймера хода
  const battleControls = document.getElementById('battle-controls');
  const timerEl = document.createElement('div');
  timerEl.id = 'turn-timer';
  timerEl.style.textAlign = 'center';
  timerEl.style.fontWeight = 'bold';
  timerEl.textContent = 'Время: 10s';
  battleControls.appendChild(timerEl);
  
  // Обработчики кнопок режимов
  document.getElementById('classic-mode').addEventListener('click', () => switchGameMode('classic'));
  document.getElementById('extended-mode').addEventListener('click', () => switchGameMode('extended'));
  
  // Обработчики выбора размера поля
  document.getElementById('size-10').addEventListener('click', () => {
    battleState.fieldSize = 10;
    document.getElementById('size-10').classList.add('active');
    document.getElementById('size-12').classList.remove('active');
    initField();
    updateBattleUI();
  });
  
  document.getElementById('size-12').addEventListener('click', () => {
    battleState.fieldSize = 12;
    document.getElementById('size-12').classList.add('active');
    document.getElementById('size-10').classList.remove('active');
    initField();
    updateBattleUI();
  });
  
  // Обработчик авто-расстановки
  document.getElementById('auto-place').addEventListener('click', () => {
    autoPlaceShips();
    updateBattleUI();
  });
  
  // Обработчик начала боя
  document.getElementById('start-battle').addEventListener('click', () => {
    if (battleState.playerShipsLeft === 0) {
      battleState.gameStarted = true;
      battleState.active = true;
      
      // Автоматическая расстановка кораблей противника
      const size = battleState.fieldSize;
      battleState.enemyField = Array(size * size).fill(0);
      autoPlaceShipsForEnemy();
      
      // Скрытие кнопок управления до начала боя
      document.getElementById('auto-place').style.display = 'none';
      document.getElementById('start-battle').style.display = 'none';
      
      // Запуск таймера, если это ход игрока
      if (battleState.currentPlayerTurn) {
        startTurnTimer();
      }
      
      updateBattleUI();
    } else {
      alert('Сначала расставьте все корабли!');
    }
  });
  
  // Обработчик сдачи
  document.getElementById('surrender').addEventListener('click', () => {
    if (confirm('Вы действительно хотите сдаться?')) {
      endGame(false);
    }
  });
}

// Автоматическая расстановка кораблей противника
function autoPlaceShipsForEnemy() {
  const size = battleState.fieldSize;
  battleState.enemyField = Array(size * size).fill(0);
  
  for (const [lengthStr, count] of Object.entries(battleState.ships)) {
    const length = parseInt(lengthStr);
    for (let i = 0; i < count; i++) {
      let placed = false;
      while (!placed) {
        const x = Math.floor(Math.random() * size);
        const y = Math.floor(Math.random() * size);
        const horizontal = Math.random() < 0.5;
        
        if (canPlaceShipEnemy(x, y, length, horizontal)) {
          placeShipEnemy(x, y, length, horizontal);
          placed = true;
        }
      }
    }
  }
}

// Проверка возможности размещения корабля противника
function canPlaceShipEnemy(x, y, length, horizontal) {
  const size = battleState.fieldSize;
  
  if (horizontal) {
    if (x + length > size) return false;
    for (let i = 0; i < length; i++) {
      const index = (y * size) + (x + i);
      if (battleState.enemyField[index] !== CELL.empty) return false;
      // Проверка соседних клеток
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + i + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
            const nIndex = (ny * size) + nx;
            if (battleState.enemyField[nIndex] === CELL.ship) return false;
          }
        }
      }
    }
  } else {
    if (y + length > size) return false;
    for (let i = 0; i < length; i++) {
      const index = ((y + i) * size) + x;
      if (battleState.enemyField[index] !== CELL.empty) return false;
      // Проверка соседних клеток
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + i + dy;
          if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
            const nIndex = (ny * size) + nx;
            if (battleState.enemyField[nIndex] === CELL.ship) return false;
          }
        }
      }
    }
  }
  
  return true;
}

// Размещение корабля противника
function placeShipEnemy(x, y, length, horizontal) {
  const size = battleState.fieldSize;
  if (horizontal) {
    for (let i = 0; i < length; i++) {
      battleState.enemyField[(y * size) + (x + i)] = CELL.ship;
    }
  } else {
    for (let i = 0; i < length; i++) {
      battleState.enemyField[((y + i) * size) + x] = CELL.ship;
    }
  }
}