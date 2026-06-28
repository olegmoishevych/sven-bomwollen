import './style.css';

type Point = { x: number; y: number };
type GamePhase = 'ready' | 'playing' | 'won' | 'lost';

interface SheepState extends Point {
  readonly id: number;
  readonly element: HTMLElement;
  readonly progressElement: HTMLElement;
  happiness: number;
  completed: boolean;
}

interface MovingActor extends Point {
  readonly element: HTMLElement;
  waypointIndex: number;
}

const WORLD_WIDTH = 1000;
const WORLD_HEIGHT = 620;
const PLAYER_SPEED = 205;
const ROUND_DURATION = 90;
const SHEEP_POSITIONS: readonly Point[] = [
  { x: 330, y: 150 },
  { x: 635, y: 115 },
  { x: 825, y: 255 },
  { x: 680, y: 475 },
  { x: 335, y: 500 },
  { x: 175, y: 330 },
];

const FARMER_ROUTE: readonly Point[] = [
  { x: 230, y: 245 },
  { x: 760, y: 180 },
  { x: 845, y: 470 },
  { x: 350, y: 555 },
  { x: 145, y: 360 },
];

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('App root not found');

app.innerHTML = `
  <main class="game-shell">
    <header class="topbar">
      <div class="brand">
        <span class="brand-kicker">ОДНА ДИКАЯ ПОЛЯНА</span>
        <h1>СВЕН <em>ВЛАСТЕЛИН ОВЕЦ</em></h1>
      </div>
      <div class="hud" aria-label="Статистика игры">
        <div class="hud-item hud-score"><span>СЧЁТ</span><strong id="score">0000</strong></div>
        <div class="hud-item hud-time"><span>ВРЕМЯ</span><strong id="time">01:30</strong></div>
        <div class="hud-item hud-flock"><span>СТАДО</span><strong><b id="rescued">0</b>/6</strong></div>
        <div class="hud-item hud-lives"><span>ЖИЗНИ</span><strong id="lives" aria-label="3 жизни">♥ ♥ ♥</strong></div>
      </div>
    </header>

    <section class="game-frame" aria-label="Игровое поле">
      <div class="world" id="world">
        <div class="grass-pattern"></div>
        <div class="field-path path-one"></div>
        <div class="field-path path-two"></div>
        <div class="pond"><span>пруд</span><i></i><i></i><i></i></div>

        <div class="barn obstacle" aria-hidden="true">
          <div class="barn-roof"></div><div class="barn-face"><div class="barn-door"></div><div class="barn-window">✦</div></div>
        </div>
        <div class="silo obstacle" aria-hidden="true"><div></div></div>
        <div class="hay hay-one">▤</div><div class="hay hay-two">▤</div>
        <div class="fence fence-top"></div><div class="fence fence-side"></div>

        <div class="tree tree-one"><i></i></div><div class="tree tree-two"><i></i></div>
        <div class="tree tree-three"><i></i></div><div class="tree tree-four"><i></i></div>
        <div class="flowers flowers-one">✿ ✤ ✿</div><div class="flowers flowers-two">✤ ✿ ✤</div>
        <div class="flowers flowers-three">✿ ✿</div>

        <div class="actor farmer" id="farmer" aria-label="Фермер Ларс">
          <span class="actor-tag danger-tag">ЛАРС</span>
          <div class="farmer-body"><i class="farmer-hat"></i><i class="farmer-head"></i><i class="farmer-shirt"></i><i class="farmer-legs"></i></div>
        </div>
        <div class="actor dog" id="dog" aria-label="Пёс Вотан">
          <span class="actor-tag danger-tag">ВОТАН</span>
          <div class="dog-body"><i></i><b></b><em></em></div>
        </div>

        <div class="actor player" id="player" aria-label="Свен">
          <span class="player-arrow">▼</span><span class="actor-tag">СВЕН</span>
          <img src="/assets/sheep-cutout.png" draggable="false" alt="Чёрный баран Свен" />
          <span class="player-shadow"></span>
        </div>

        <div class="toast" id="toast" role="status"></div>

        <div class="overlay visible" id="overlay">
          <div class="overlay-card">
            <span class="overlay-kicker">АРКАДА НА ОДНОЙ КАРТЕ</span>
            <h2 id="overlay-title">ПОЛЯНА ЖДЁТ</h2>
            <p id="overlay-copy">Спарься со всем стадом, избегай Ларса и Вотана. Подойди к овечке сзади и удерживай действие.</p>
            <div class="desktop-help"><kbd>WASD</kbd><span>движение</span><kbd>SPACE</kbd><span>действие</span></div>
            <button class="start-button" id="start-button" type="button"><span>ИГРАТЬ</span><i>→</i></button>
          </div>
        </div>
      </div>
    </section>

    <footer class="bottom-bar">
      <div class="mission"><span>ЗАДАНИЕ</span><strong>Спарься с 6 овечками и не попадись фермеру</strong></div>
      <div class="legend"><span><i class="legend-dot player-dot"></i>Свен</span><span><i class="legend-dot sheep-dot"></i>Овечки</span><span><i class="legend-dot enemy-dot"></i>Опасность</span></div>
    </footer>

    <div class="mobile-controls" aria-label="Сенсорное управление">
      <div class="dpad">
        <button data-control="up" aria-label="Вверх">▲</button>
        <button data-control="left" aria-label="Влево">◀</button>
        <button class="dpad-center" tabindex="-1" aria-hidden="true">•</button>
        <button data-control="right" aria-label="Вправо">▶</button>
        <button data-control="down" aria-label="Вниз">▼</button>
      </div>
      <button class="action-button" data-control="action" aria-label="Спариться с овечкой"><span>♥</span><small>СПАРИВАТЬСЯ</small></button>
    </div>

    <p class="asset-credit">Фото овечки: PNGimg.com, CC BY-NC 4.0</p>
  </main>
`;

const getElement = <T extends HTMLElement>(selector: string): T => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Required element not found: ${selector}`);
  return element;
};

const worldElement = getElement<HTMLElement>('#world');
const playerElement = getElement<HTMLElement>('#player');
const farmerElement = getElement<HTMLElement>('#farmer');
const dogElement = getElement<HTMLElement>('#dog');
const scoreElement = getElement<HTMLElement>('#score');
const timeElement = getElement<HTMLElement>('#time');
const rescuedElement = getElement<HTMLElement>('#rescued');
const livesElement = getElement<HTMLElement>('#lives');
const toastElement = getElement<HTMLElement>('#toast');
const overlayElement = getElement<HTMLElement>('#overlay');
const overlayTitleElement = getElement<HTMLElement>('#overlay-title');
const overlayCopyElement = getElement<HTMLElement>('#overlay-copy');
const startButton = getElement<HTMLButtonElement>('#start-button');

const sheep = SHEEP_POSITIONS.map((position, index): SheepState => {
  const element = document.createElement('div');
  element.className = `actor sheep${index % 2 === 0 ? ' facing-left' : ''}`;
  element.innerHTML = `
    <span class="mood"><b>☀</b></span>
    <span class="actor-tag">ОВЕЧКА ${index + 1}</span>
    <img src="/assets/sheep-cutout.png" draggable="false" alt="Белая овечка ${index + 1}" />
    <span class="mating-effects" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i><b>БЕ-Е!</b></span>
    <span class="love-progress"><i></i></span>
    <span class="sheep-shadow"></span>
  `;
  worldElement.insertBefore(element, toastElement);
  const progressElement = element.querySelector<HTMLElement>('.love-progress i');
  if (!progressElement) throw new Error('Sheep progress element not found');
  return { id: index, ...position, element, progressElement, happiness: 0, completed: false };
});

const player: Point = { x: 500, y: 285 };
const farmer: MovingActor = { x: 230, y: 245, element: farmerElement, waypointIndex: 1 };
const dog: MovingActor = { x: 185, y: 300, element: dogElement, waypointIndex: 0 };
const heldControls = new Set<string>();

let phase: GamePhase = 'ready';
let score = 0;
let lives = 3;
let rescued = 0;
let timeRemaining = ROUND_DURATION;
let invulnerableFor = 0;
let lastTimestamp = performance.now();
let toastTimeout = 0;
let audioContext: AudioContext | null = null;
let matingPartner: SheepState | null = null;

const distance = (first: Point, second: Point): number => Math.hypot(first.x - second.x, first.y - second.y);
const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);

const setActorPosition = (actor: Point, element: HTMLElement): void => {
  element.style.left = `${(actor.x / WORLD_WIDTH) * 100}%`;
  element.style.top = `${(actor.y / WORLD_HEIGHT) * 100}%`;
};

const moveToward = (actor: MovingActor, target: Point, speed: number, delta: number): void => {
  const directionX = target.x - actor.x;
  const directionY = target.y - actor.y;
  const length = Math.hypot(directionX, directionY) || 1;
  actor.x += (directionX / length) * speed * delta;
  actor.y += (directionY / length) * speed * delta;
  actor.element.classList.toggle('facing-left', directionX < 0);
};

const collidesWithObstacle = (point: Point): boolean => {
  const inBarn = point.x < 255 && point.y < 185;
  const inPond = Math.pow((point.x - 510) / 125, 2) + Math.pow((point.y - 420) / 76, 2) < 1;
  const inSilo = point.x > 820 && point.y < 150;
  return inBarn || inPond || inSilo;
};

const playTone = (frequency: number, duration = 0.08): void => {
  audioContext ??= new AudioContext();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.frequency.value = frequency;
  oscillator.type = 'triangle';
  gain.gain.setValueAtTime(0.05, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
};

const showToast = (message: string, tone?: number): void => {
  window.clearTimeout(toastTimeout);
  toastElement.textContent = message;
  toastElement.classList.add('visible');
  if (tone) playTone(tone);
  toastTimeout = window.setTimeout(() => toastElement.classList.remove('visible'), 1200);
};

const formatTime = (seconds: number): string => {
  const safeSeconds = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(safeSeconds / 60)).padStart(2, '0')}:${String(safeSeconds % 60).padStart(2, '0')}`;
};

const updateHud = (): void => {
  scoreElement.textContent = String(score).padStart(4, '0');
  timeElement.textContent = formatTime(timeRemaining);
  timeElement.parentElement?.classList.toggle('urgent', timeRemaining <= 15);
  rescuedElement.textContent = String(rescued);
  livesElement.textContent = Array.from({ length: 3 }, (_, index) => index < lives ? '♥' : '♡').join(' ');
  livesElement.setAttribute('aria-label', `${lives} жизни`);
};

const updateSheepVisuals = (): void => {
  for (const item of sheep) {
    setActorPosition(item, item.element);
    const moodElement = item.element.querySelector<HTMLElement>('.mood b');
    const waitingRatio = clamp((ROUND_DURATION - timeRemaining) / 70, 0, 1);
    if (moodElement && !item.completed) {
      moodElement.textContent = waitingRatio > 0.72 ? '☁' : waitingRatio > 0.42 ? '◑' : '☀';
      item.element.classList.toggle('impatient', waitingRatio > 0.72);
    }
    item.progressElement.style.width = `${item.happiness * 100}%`;
  }
};

const resetGame = (): void => {
  score = 0;
  lives = 3;
  rescued = 0;
  timeRemaining = ROUND_DURATION;
  invulnerableFor = 0;
  player.x = 500;
  player.y = 285;
  farmer.x = FARMER_ROUTE[0]?.x ?? 230;
  farmer.y = FARMER_ROUTE[0]?.y ?? 245;
  farmer.waypointIndex = 1;
  dog.x = 185;
  dog.y = 300;
  for (const item of sheep) {
    item.completed = false;
    item.happiness = 0;
    item.element.classList.remove('completed', 'impatient', 'active', 'mating');
    const mood = item.element.querySelector<HTMLElement>('.mood b');
    if (mood) mood.textContent = '☀';
  }
  matingPartner = null;
  playerElement.classList.remove('mating');
  updateHud();
  updateSheepVisuals();
};

const finishGame = (result: 'won' | 'lost'): void => {
  phase = result;
  overlayTitleElement.textContent = result === 'won' ? 'ПОЛЯНА ПОКОРЕНА' : 'ЛАРС ПОБЕДИЛ';
  overlayCopyElement.textContent = result === 'won'
    ? `Все овечки счастливы. Итоговый счёт: ${score}. Карта остаётся той же — попробуй пройти быстрее.`
    : `Ты очаровал ${rescued} из 6 овечек. Держись подальше от Ларса и Вотана.`;
  startButton.querySelector('span')!.textContent = 'ЕЩЁ РАЗ';
  overlayElement.classList.add('visible');
  playTone(result === 'won' ? 660 : 130, 0.35);
};

const updatePlayer = (delta: number): void => {
  if (matingPartner && heldControls.has('action') && !matingPartner.completed) {
    playerElement.classList.remove('moving');
    return;
  }

  const directionX = Number(heldControls.has('right')) - Number(heldControls.has('left'));
  const directionY = Number(heldControls.has('down')) - Number(heldControls.has('up'));
  if (directionX === 0 && directionY === 0) {
    playerElement.classList.remove('moving');
    return;
  }

  const vectorLength = Math.hypot(directionX, directionY);
  const candidate = {
    x: clamp(player.x + (directionX / vectorLength) * PLAYER_SPEED * delta, 36, WORLD_WIDTH - 36),
    y: clamp(player.y + (directionY / vectorLength) * PLAYER_SPEED * delta, 48, WORLD_HEIGHT - 38),
  };
  if (!collidesWithObstacle(candidate)) {
    player.x = candidate.x;
    player.y = candidate.y;
  }
  playerElement.classList.add('moving');
  playerElement.classList.toggle('facing-left', directionX < 0);
};

const updateEnemies = (delta: number): void => {
  const farmerTarget = FARMER_ROUTE[farmer.waypointIndex];
  if (farmerTarget) {
    moveToward(farmer, farmerTarget, 68, delta);
    if (distance(farmer, farmerTarget) < 10) farmer.waypointIndex = (farmer.waypointIndex + 1) % FARMER_ROUTE.length;
  }

  const dogChasing = distance(dog, player) < 175;
  const dogTarget = dogChasing ? player : { x: farmer.x + 48, y: farmer.y + 28 };
  moveToward(dog, dogTarget, dogChasing ? 112 : 82, delta);
  dog.element.classList.toggle('alert', dogChasing);

  if (invulnerableFor <= 0 && (distance(player, farmer) < 48 || distance(player, dog) < 42)) {
    lives -= 1;
    invulnerableFor = 2.2;
    player.x = 500;
    player.y = 285;
    dog.x = farmer.x + 48;
    dog.y = farmer.y + 28;
    score = Math.max(0, score - 250);
    playerElement.classList.add('hit');
    window.setTimeout(() => playerElement.classList.remove('hit'), 600);
    showToast('АЙ! ТЕБЯ ЗАМЕТИЛИ −250', 145);
    updateHud();
    if (lives <= 0) finishGame('lost');
  }
};

const updateInteraction = (delta: number): void => {
  const nearest = sheep
    .filter((item) => !item.completed)
    .map((item) => ({ item, proximity: distance(player, item) }))
    .sort((first, second) => first.proximity - second.proximity)[0];

  const canMate = Boolean(nearest && nearest.proximity < 95 && heldControls.has('action'));
  matingPartner = canMate && nearest ? nearest.item : null;
  playerElement.classList.toggle('mating', canMate);

  for (const item of sheep) {
    const isNearest = item === nearest?.item && nearest.proximity < 95;
    item.element.classList.toggle('active', isNearest);
    item.element.classList.toggle('mating', item === matingPartner);
  }
  if (!matingPartner) return;

  const partnerFacesLeft = matingPartner.element.classList.contains('facing-left');
  const couplingPosition = {
    x: matingPartner.x + (partnerFacesLeft ? 56 : -56),
    y: matingPartner.y + 8,
  };
  const snapStrength = Math.min(1, delta * 18);
  player.x += (couplingPosition.x - player.x) * snapStrength;
  player.y += (couplingPosition.y - player.y) * snapStrength;
  playerElement.classList.toggle('facing-left', partnerFacesLeft);

  matingPartner.happiness = clamp(matingPartner.happiness + delta / 1.25, 0, 1);
  score += Math.round(delta * 25);
  if (matingPartner.happiness < 1 || matingPartner.completed) return;

  const completedPartner = matingPartner;
  completedPartner.completed = true;
  completedPartner.element.classList.add('completed');
  completedPartner.element.classList.remove('active', 'impatient', 'mating');
  playerElement.classList.remove('mating');
  matingPartner = null;
  const mood = completedPartner.element.querySelector<HTMLElement>('.mood b');
  if (mood) mood.textContent = '♥';
  rescued += 1;
  score += 500 + Math.ceil(timeRemaining) * 3;
  timeRemaining = Math.min(ROUND_DURATION, timeRemaining + 4);
  showToast(`ОВЕЧКА ${completedPartner.id + 1} ДОВОЛЬНА! +500`, 520 + rescued * 35);
  updateHud();
  if (rescued === sheep.length) finishGame('won');
};

const tick = (timestamp: number): void => {
  const delta = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
  lastTimestamp = timestamp;
  if (phase === 'playing') {
    timeRemaining -= delta;
    invulnerableFor = Math.max(0, invulnerableFor - delta);
    updatePlayer(delta);
    updateEnemies(delta);
    updateInteraction(delta);
    updateHud();
    updateSheepVisuals();
    if (timeRemaining <= 0 && phase === 'playing') finishGame('lost');
  }

  setActorPosition(player, playerElement);
  setActorPosition(farmer, farmer.element);
  setActorPosition(dog, dog.element);
  requestAnimationFrame(tick);
};

const keyboardControls: Readonly<Record<string, string>> = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Space: 'action', KeyE: 'action',
};

window.addEventListener('keydown', (event) => {
  const control = keyboardControls[event.code];
  if (!control) return;
  event.preventDefault();
  heldControls.add(control);
});

window.addEventListener('keyup', (event) => {
  const control = keyboardControls[event.code];
  if (!control) return;
  event.preventDefault();
  heldControls.delete(control);
});

window.addEventListener('blur', () => heldControls.clear());

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-control]')) {
  const control = button.dataset.control;
  if (!control) continue;
  const release = (event: PointerEvent): void => {
    event.preventDefault();
    heldControls.delete(control);
    button.classList.remove('pressed');
  };
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    heldControls.add(control);
    button.classList.add('pressed');
  });
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
}

startButton.addEventListener('click', () => {
  resetGame();
  phase = 'playing';
  overlayElement.classList.remove('visible');
  lastTimestamp = performance.now();
  playTone(330, 0.12);
});

resetGame();
requestAnimationFrame(tick);
