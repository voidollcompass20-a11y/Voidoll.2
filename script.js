const field = document.getElementById('field');
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const bestEl = document.getElementById('best');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const overlay = document.getElementById('overlay');
const resultText = document.getElementById('resultText');
const restartBtn = document.getElementById('restartBtn');

// Элементы меню
const settingsMenu = document.getElementById('settingsMenu');
const gameUI = document.getElementById('gameUI');
const setTime = document.getElementById('setTime');
const setSpeed = document.getElementById('setSpeed');
const setBombs = document.getElementById('setBombs');
const setItems = document.getElementById('setItems');

let score = 0;
let timeLeft = 0;
let running = false;
let spawnTimer = null;
let gameTimer = null;
let speedUpTimer = null;

let bombChance = 0.2;
let durationMin = 4;
let durationMax = 7;

let best = Number(localStorage.getItem('snowBestV3') || 0);
bestEl.textContent = best;

const snowSymbols = ['❄️'];
const mixSymbols = ['❄️', '❄️', '⭐', '🎁'];
const bombSymbol = '💥';

// --- ЗВУК ---
let audioCtx = null;
function playSound(freqStart, freqEnd, type = 'sine') {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, audioCtx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
  } catch (e) {}
}

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function spawn() {
  if (!running) return;
  const flake = document.createElement('div');
  flake.className = 'snowflake';
  
  const isBomb = Math.random() < bombChance;
  
  if (isBomb) {
    flake.textContent = bombSymbol;
    flake.style.filter = 'drop-shadow(0 0 12px #ff0000)';
  } else {
    const currentItems = setItems.value === 'snow' ? snowSymbols : mixSymbols;
    flake.textContent = currentItems[Math.floor(Math.random() * currentItems.length)];
    flake.style.filter = 'drop-shadow(0 0 8px #bde4ff)';
  }

  flake.style.left = random(0, 92) + '%';
  const duration = random(durationMin, durationMax);
  flake.style.animationDuration = duration + 's';
  flake.style.fontSize = random(32, 48) + 'px';

  flake.addEventListener('click', () => {
    if (!running) return;
    if (isBomb) {
      playSound(300, 50, 'sawtooth');
      score = Math.max(0, score - 3);
      scoreEl.textContent = score;
      field.style.backgroundColor = 'rgba(255, 0, 0, 0.2)';
      setTimeout(() => field.style.backgroundColor = 'rgba(255,255,255,0.06)', 100);
    } else {
      playSound(800, 1200, 'sine');
      score++;
      scoreEl.textContent = score;
    }
    flake.remove();
  });

  flake.addEventListener('animationend', () => flake.remove());
  field.appendChild(flake);
}

function startGame() {
  if (running) return;
  
  // Читаем настройки
  timeLeft = Number(setTime.value);
  bombChance = Number(setBombs.value);
  
  if (setSpeed.value === 'slow') { durationMin = 6; durationMax = 9; }
  if (setSpeed.value === 'normal') { durationMin = 4; durationMax = 7; }
  if (setSpeed.value === 'fast') { durationMin = 2; durationMax = 4; }

  // Скрываем меню, показываем игру
  settingsMenu.classList.add('hidden');
  gameUI.classList.remove('hidden');
  overlay.classList.add('hidden');
  
  running = true;
  score = 0;
  scoreEl.textContent = '0';
  field.innerHTML = '';
  timeEl.textContent = timeLeft === 0 ? '∞' : timeLeft;

  let currentSpawnRate = 800;
  spawnTimer = setInterval(spawn, currentSpawnRate);
  spawn();

  // Таймер
  if (timeLeft > 0) {
    gameTimer = setInterval(() => {
      timeLeft--;
      timeEl.textContent = timeLeft;
      if (timeLeft <= 0) endGame();
    }, 1000);
  }

  // Ускорение каждые 10 секунд (только если не бесконечный режим)
  if (timeLeft !== 0 || setSpeed.value !== 'slow') {
    speedUpTimer = setInterval(() => {
      if (durationMin > 1.5) {
        durationMin -= 0.5;
        durationMax -= 0.5;
        currentSpawnRate = Math.max(300, currentSpawnRate - 100);
        clearInterval(spawnTimer);
        spawnTimer = setInterval(spawn, currentSpawnRate);
      }
    }, 10000);
  }
}

function endGame() {
  running = false;
  clearInterval(spawnTimer);
  clearInterval(gameTimer);
  clearInterval(speedUpTimer);
  field.innerHTML = '';
  
  if (score > best) {
    best = score;
    localStorage.setItem('snowBestV3', best);
    bestEl.textContent = best;
    resultText.textContent = `🏆 Новый рекорд: ${score}! Отличная реакция!`;
  } else {
    resultText.textContent = `Твой счёт: ${score}. Рекорд: ${best}.`;
  }

  overlay.classList.remove('hidden');
}

startBtn.addEventListener('click', startGame);
stopBtn.addEventListener('click', endGame);
restartBtn.addEventListener('click', () => {
  overlay.classList.add('hidden');
  gameUI.classList.add('hidden');
  settingsMenu.classList.remove('hidden');
});