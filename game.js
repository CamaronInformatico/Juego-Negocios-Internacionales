const canvas = document.getElementById("gameCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;

// --- BANCO DE 5 PREGUNTAS DE COMERCIO INTERNACIONAL (1ER SEMESTRE) ---
const LEVELS_DATA = [
  {
    level: 1,
    title: "Build a wooden bridge",
    logsRequired: 1,
    rewardCoins: 25,
    question: "1. ¿Qué operación ocurre cuando una empresa nacional vende mercancías o servicios legales hacia un comprador en el extranjero?",
    options: [
      "A) Importación definitiva",
      "B) Exportación",
      "C) Tránsito aduanero interno",
      "D) Sustitución de importaciones"
    ],
    correctIndex: 1,
    explanation: "¡Correcto! La exportación es la salida legal de mercancías nacionales o nacionalizadas para su uso o consumo en el exterior."
  },
  {
    level: 2,
    title: "Build the north trade bridge",
    logsRequired: 2,
    rewardCoins: 40,
    question: "2. En la Balanza Comercial de un país, ¿qué sucede cuando el valor de las importaciones supera al de las exportaciones?",
    options: [
      "A) Superávit comercial",
      "B) Equilibrio arancelario",
      "C) Déficit comercial",
      "D) Tipo de cambio fijo"
    ],
    correctIndex: 2,
    explanation: "¡Exacto! Existe déficit comercial cuando un país compra más bienes al extranjero de los que logra vender fuera."
  },
  {
    level: 3,
    title: "Build the customs bridge",
    logsRequired: 2,
    rewardCoins: 60,
    question: "3. ¿Cómo se denomina el impuesto o gravamen que se aplica a las mercancías cuando cruzan una frontera aduanera?",
    options: [
      "A) Arancel",
      "B) Divisa",
      "C) Carta de porte",
      "D) Incoterm"
    ],
    correctIndex: 0,
    explanation: "¡Muy bien! El arancel es el tributo aplicado a los bienes objeto de comercio exterior, principalmente en la importación."
  },
  {
    level: 4,
    title: "Build the harbor bridge",
    logsRequired: 3,
    rewardCoins: 85,
    question: "4. ¿Cuál es la función principal de los INCOTERMS publicados por la Cámara de Comercio Internacional (CCI)?",
    options: [
      "A) Fijar el precio de venta de los productos",
      "B) Definir obligaciones, costos y riesgos entre comprador y vendedor",
      "C) Sustituir el contrato de compraventa internacional",
      "D) Calcular los impuestos internos de cada país"
    ],
    correctIndex: 1,
    explanation: "¡Correcto! Los Incoterms delimitan quién paga el transporte, dónde se entrega la mercancía y en qué punto se transfiere el riesgo."
  },
  {
    level: 5,
    title: "Build the pier to the ship",
    logsRequired: 3,
    rewardCoins: 150,
    question: "5. Según David Ricardo, un país debe especializarse en producir y exportar aquellos bienes donde tiene menor costo de oportunidad. Esto se llama:",
    options: [
      "A) Proteccionismo económico",
      "B) Mercantilismo clásico",
      "C) Ventaja comparativa",
      "D) Barrera no arancelaria"
    ],
    correctIndex: 2,
    explanation: "¡Excelente! La teoría de la ventaja comparativa explica el beneficio mutuo del comercio incluso si un país es más productivo en todo."
  }
];

const state = {
  gameStarted: false,
  currentLevel: 1,
  coins: 25,
  logsCollected: 0,
  bridgeBuilt: false,
  quizOpen: false,
  soundEnabled: true,
  endingActive: false,
  boatX: 540,
  boatDeparture: false,
  keys: {},
  player: {
    x: 472,
    y: 225,
    w: 26,
    h: 34,
    speed: 3.1,
    dir: "down",
    frame: 0
  },
  logs: [],
  trees: [],
  crewBunnies: []
};

const WORLD_W = 960;
const WORLD_H = 540;
const ISLAND = { x: 170, y: 0, w: 620, h: 485 };
const BRIDGE_ZONE = { x: 430, y: 315, w: 84, h: 64 };
const NEXT_LEVEL_TRIGGER = { x: 438, y: 330, w: 68, h: 45 };

function resizeCanvas() {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

let audioCtx = null;
function playBeep(freq, duration = 0.1, type = "square") {
  if (!state.soundEnabled) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.07, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function startGame() {
  state.gameStarted = true;
  document.getElementById("welcome-screen").classList.add("hidden");
  document.querySelectorAll(".hud-element").forEach(el => el.classList.remove("hidden-hud"));
  playBeep(523, 0.1);
  setTimeout(() => playBeep(659, 0.12), 90);
  setTimeout(() => playBeep(784, 0.18), 180);
  loadLevel(1);
}

function loadLevel(lvl) {
  state.currentLevel = lvl;
  state.logsCollected = 0;
  state.bridgeBuilt = false;
  state.quizOpen = false;
  state.endingActive = false;
  state.boatDeparture = false;
  state.boatX = 540;
  state.crewBunnies = [];

  state.player.x = 472;
  state.player.y = 225;
  state.player.dir = "down";

  const data = LEVELS_DATA[lvl - 1];

  state.trees = [
    { x: 645, y: 85 },
    { x: 725, y: 85 },
    { x: 685, y: 155 }
  ];
  if (lvl >= 2) state.trees.push({ x: 225, y: 185 });
  if (lvl >= 4) state.trees.push({ x: 245, y: 330 });

  const logPositions = [
    { x: 625, y: 158 },
    { x: 300, y: 245 },
    { x: 610, y: 390 }
  ];
  state.logs = [];
  for (let i = 0; i < data.logsRequired; i++) {
    state.logs.push({
      x: logPositions[i].x,
      y: logPositions[i].y,
      collected: false
    });
  }

  updateHUD();
}

function updateHUD() {
  const data = LEVELS_DATA[state.currentLevel - 1];
  document.getElementById("coin-count").textContent = state.coins;
  document.getElementById("level-indicator").textContent = state.currentLevel;
  document.getElementById("log-hud-count").textContent = state.logsCollected;
  document.getElementById("bunny-lv-label").textContent = `Lv ${state.currentLevel}`;
  document.getElementById("skill-progress").style.width = `${state.currentLevel * 20}%`;

  document.getElementById("quest-text").textContent = data.title;
  if (!state.bridgeBuilt) {
    document.getElementById("quest-subtext").textContent =
      `Recoge troncos (${state.logsCollected}/${data.logsRequired}) y acércate al puente`;
  } else {
    document.getElementById("quest-subtext").textContent =
      "¡Puente construido! Cruza el puente para responder la pregunta";
  }

  for (let i = 1; i <= 8; i++) {
    const slot = document.getElementById(`slot-${i}`);
    if (!slot) continue;
    if (i < state.currentLevel) {
      slot.classList.remove("locked");
      slot.classList.add("unlocked");
      slot.innerHTML = `<span style="font-size:18px;">🐰</span><span class="slot-label">Lv ${i}</span>`;
    } else {
      slot.classList.add("locked");
      slot.classList.remove("unlocked");
      slot.innerHTML = `<span class="lock-icon">🔒</span>`;
    }
  }
}

function drawMiniBunny() {
  const mini = document.querySelector(".mini-sprite");
  if (!mini) return;
  const mctx = mini.getContext("2d");
  mctx.clearRect(0, 0, 32, 32);
  mctx.fillStyle = "#000";
  mctx.fillRect(9, 2, 5, 11);
  mctx.fillRect(17, 4, 5, 9);
  mctx.fillStyle = "#fff";
  mctx.fillRect(10, 3, 3, 9);
  mctx.fillRect(18, 5, 3, 7);
  mctx.fillStyle = "#ff9eb5";
  mctx.fillRect(11, 4, 2, 7);
  mctx.fillStyle = "#000";
  mctx.fillRect(8, 12, 15, 11);
  mctx.fillRect(9, 23, 12, 7);
  mctx.fillStyle = "#fff";
  mctx.fillRect(9, 13, 13, 9);
  mctx.fillRect(10, 23, 10, 6);
  mctx.fillStyle = "#000";
  mctx.fillRect(13, 16, 2, 3);
  mctx.fillRect(19, 16, 2, 3);
}

function drawWorld() {
  if (!ctx || !canvas) return;

  ctx.fillStyle = "#3aa0ff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const scaleX = canvas.width / WORLD_W;
  const scaleY = canvas.height / WORLD_H;
  const scale = Math.min(scaleX, scaleY);
  const offsetX = (canvas.width - WORLD_W * scale) / 2;
  const offsetY = (canvas.height - WORLD_H * scale) / 2;

  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  ctx.fillStyle = "#5cb4ff";
  const waveOffset = Math.floor(Date.now() / 500) % 2 === 0 ? 0 : 8;
  ctx.fillRect(60 + waveOffset, 120, 24, 4);
  ctx.fillRect(850 - waveOffset, 260, 28, 4);
  ctx.fillRect(90 + waveOffset, 410, 22, 4);

  ctx.fillStyle = "#7a3b4e";
  ctx.fillRect(ISLAND.x, ISLAND.y, ISLAND.w, ISLAND.h + 14);
  ctx.strokeStyle = "#182418";
  ctx.lineWidth = 4;
  ctx.strokeRect(ISLAND.x, ISLAND.y - 4, ISLAND.w, ISLAND.h + 18);

  ctx.fillStyle = "#7ee048";
  ctx.fillRect(ISLAND.x + 2, ISLAND.y, ISLAND.w - 4, ISLAND.h);

  ctx.fillStyle = "#3aa0ff";
  for (let y = 16; y < ISLAND.h; y += 32) {
    ctx.fillRect(ISLAND.x - 2, y, 6, 12);
    ctx.fillRect(ISLAND.x + ISLAND.w - 4, y + 10, 6, 12);
  }

  drawPlateauAndStairs();
  drawGrassTufts();
  drawBridgeChannel();

  if (state.currentLevel === 5) {
    drawPierAndBoat();
  }

  state.logs.forEach(log => {
    if (!log.collected) drawLogItem(log.x, log.y);
  });

  state.trees.forEach(tree => drawPineTree(tree.x, tree.y));

  if (!state.bridgeBuilt) {
    drawBridgePromptCard();
  }

  if (!state.boatDeparture) {
    drawBunny(state.player.x, state.player.y, state.player.dir, state.player.frame, "#ffffff");
  }

  if (state.endingActive && !state.boatDeparture) {
    state.crewBunnies.forEach(b => {
      drawBunny(b.x, b.y, "right", Math.floor(Date.now() / 150) % 2, b.color);
    });
  }

  ctx.restore();
}

function drawPlateauAndStairs() {
  ctx.fillStyle = "#7a3b4e";
  ctx.fillRect(250, 0, 125, 78);
  ctx.fillRect(375, 0, 195, 165);
  ctx.fillRect(570, 0, 50, 118);

  ctx.fillStyle = "#7ee048";
  ctx.fillRect(250, 0, 125, 58);
  ctx.fillRect(375, 0, 195, 138);
  ctx.fillRect(570, 0, 50, 96);

  ctx.strokeStyle = "#182418";
  ctx.lineWidth = 3;
  ctx.strokeRect(250, -2, 125, 60);
  ctx.strokeRect(375, -2, 195, 140);
  ctx.strokeRect(570, -2, 50, 98);

  const sx = 416, sy = 136, sw = 82, sh = 38;
  ctx.fillStyle = "#8c4a58";
  ctx.fillRect(sx, sy, sw, sh);
  ctx.strokeStyle = "#182418";
  ctx.strokeRect(sx, sy, sw, sh);
  ctx.fillStyle = "#7ee048";
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(sx + 3, sy + 5 + i * 9, sw - 6, 4);
  }
}

function drawGrassTufts() {
  const tufts = [
    [220, 115], [310, 115], [220, 235], [310, 210],
    [435, 195], [560, 275], [435, 310], [540, 310],
    [350, 355], [600, 355], [715, 320], [285, 395]
  ];
  ctx.fillStyle = "#48a828";
  tufts.forEach(([gx, gy]) => {
    ctx.fillRect(gx, gy, 3, 6);
    ctx.fillRect(gx + 5, gy - 2, 3, 8);
    ctx.fillRect(gx + 10, gy + 1, 3, 5);
  });
}

function drawBridgeChannel() {
  ctx.fillStyle = "#2b8ce6";
  ctx.fillRect(BRIDGE_ZONE.x - 18, BRIDGE_ZONE.y + 10, BRIDGE_ZONE.w + 36, 36);
  ctx.strokeStyle = "#1b4f85";
  ctx.lineWidth = 3;
  ctx.strokeRect(BRIDGE_ZONE.x - 18, BRIDGE_ZONE.y + 10, BRIDGE_ZONE.w + 36, 36);

  if (state.bridgeBuilt) {
    const bx = BRIDGE_ZONE.x + 12;
    const by = BRIDGE_ZONE.y + 4;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = "#b87444";
      ctx.fillRect(bx + i * 15, by, 13, 48);
      ctx.strokeStyle = "#2b170a";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + i * 15, by, 13, 48);
    }
  }
}

function drawBridgePromptCard() {
  const data = LEVELS_DATA[state.currentLevel - 1];
  const bob = Math.sin(Date.now() / 220) * 4;

  const ax = BRIDGE_ZONE.x + 34;
  const ay = BRIDGE_ZONE.y - 34 + bob;
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#141c24";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(ax + 4, ay);
  ctx.lineTo(ax + 14, ay);
  ctx.lineTo(ax + 14, ay + 12);
  ctx.lineTo(ax + 20, ay + 12);
  ctx.lineTo(ax + 9, ay + 24);
  ctx.lineTo(ax - 2, ay + 12);
  ctx.lineTo(ax + 4, ay + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const cx = BRIDGE_ZONE.x + 6;
  const cy = BRIDGE_ZONE.y + 2;
  ctx.fillStyle = "rgba(62, 96, 40, 0.92)";
  ctx.strokeStyle = "#d9c86c";
  ctx.lineWidth = 3;
  ctx.fillRect(cx, cy, 72, 76);
  ctx.strokeRect(cx, cy, 72, 76);

  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "#c97e4b";
    ctx.fillRect(cx + 19 + i * 12, cy + 12, 10, 26);
    ctx.strokeStyle = "#2b170a";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx + 19 + i * 12, cy + 12, 10, 26);
  }

  drawLogItem(cx + 16, cy + 48, 0.75);
  ctx.fillStyle = "#ffffff";
  ctx.font = "12px 'Press Start 2P'";
  ctx.fillText(`${data.logsRequired}`, cx + 44, cy + 62);
}

function drawLogItem(x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#8c4b27";
  ctx.strokeStyle = "#1f1008";
  ctx.lineWidth = 2.5;
  ctx.fillRect(0, 4, 24, 12);
  ctx.strokeRect(0, 4, 24, 12);
  ctx.fillStyle = "#f2c68d";
  ctx.fillRect(2, 5, 7, 10);
  ctx.restore();
}

function drawPineTree(x, y) {
  ctx.fillStyle = "rgba(25, 65, 20, 0.35)";
  ctx.fillRect(x + 12, y + 66, 36, 10);

  ctx.fillStyle = "#7d4425";
  ctx.strokeStyle = "#182418";
  ctx.lineWidth = 3;
  ctx.fillRect(x + 24, y + 48, 12, 22);
  ctx.strokeRect(x + 24, y + 48, 12, 22);

  const tiers = [
    { top: y + 26, w: 58, h: 26 },
    { top: y + 12, w: 46, h: 24 },
    { top: y, w: 32, h: 20 }
  ];
  tiers.forEach(t => {
    const left = x + 30 - t.w / 2;
    ctx.fillStyle = "#366e48";
    ctx.beginPath();
    ctx.moveTo(x + 30, t.top);
    ctx.lineTo(left + t.w, t.top + t.h);
    ctx.lineTo(left, t.top + t.h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
}

function drawPierAndBoat() {
  ctx.fillStyle = "#a86434";
  ctx.strokeStyle = "#2b170a";
  ctx.lineWidth = 3;
  ctx.fillRect(775, 235, 55, 44);
  ctx.strokeRect(775, 235, 55, 44);

  const bx = state.boatX + 290;
  const by = 225 + Math.sin(Date.now() / 300) * 3;

  ctx.fillStyle = "#8c4a27";
  ctx.strokeStyle = "#1c0e06";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx, by + 35);
  ctx.lineTo(bx + 115, by + 35);
  ctx.lineTo(bx + 95, by + 62);
  ctx.lineTo(bx + 18, by + 62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#4d2814";
  ctx.fillRect(bx + 52, by - 25, 6, 60);
  ctx.fillStyle = "#fff9e6";
  ctx.beginPath();
  ctx.moveTo(bx + 58, by - 22);
  ctx.lineTo(bx + 98, by + 18);
  ctx.lineTo(bx + 58, by + 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (state.boatDeparture) {
    const colors = ["#ffffff", "#ffe6f0", "#fff4cc", "#e0f7ff", "#e8ffd6"];
    for (let i = 0; i < 5; i++) {
      drawBunny(bx + 14 + i * 18, by + 8, "right", 0, colors[i], 0.72);
    }
  }
}

function drawBunny(x, y, dir, frame, furColor = "#ffffff", scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const hop = frame === 1 ? -2 : 0;

  ctx.fillStyle = "rgba(25, 65, 20, 0.35)";
  ctx.fillRect(4, 30, 18, 5);

  ctx.fillStyle = "#141414";
  ctx.fillRect(4, 0 + hop, 7, 14);
  ctx.fillRect(15, 3 + hop, 7, 11);

  ctx.fillStyle = furColor;
  ctx.fillRect(6, 2 + hop, 4, 11);
  ctx.fillRect(17, 5 + hop, 4, 8);

  ctx.fillStyle = "#ff94b2";
  ctx.fillRect(7, 3 + hop, 2, 8);

  ctx.fillStyle = "#141414";
  ctx.fillRect(3, 12 + hop, 20, 13);
  ctx.fillStyle = furColor;
  ctx.fillRect(5, 14 + hop, 16, 9);

  ctx.fillStyle = "#141414";
  if (dir === "left") {
    ctx.fillRect(6, 17 + hop, 3, 4);
    ctx.fillRect(13, 17 + hop, 3, 4);
  } else {
    ctx.fillRect(10, 17 + hop, 3, 4);
    ctx.fillRect(17, 17 + hop, 3, 4);
  }

  ctx.fillStyle = "#141414";
  ctx.fillRect(5, 24 + hop, 15, 9);
  ctx.fillStyle = furColor;
  ctx.fillRect(7, 24 + hop, 11, 7);

  ctx.restore();
}

function update() {
  if (!state.gameStarted || state.quizOpen) return;

  if (state.boatDeparture) {
    state.boatX += 1.6;
    return;
  }

  let dx = 0;
  let dy = 0;

  if (state.keys["ArrowUp"] || state.keys["KeyW"]) { dy -= 1; state.player.dir = "up"; }
  if (state.keys["ArrowDown"] || state.keys["KeyS"]) { dy += 1; state.player.dir = "down"; }
  if (state.keys["ArrowLeft"] || state.keys["KeyA"]) { dx -= 1; state.player.dir = "left"; }
  if (state.keys["ArrowRight"] || state.keys["KeyD"]) { dx += 1; state.player.dir = "right"; }

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx = (dx / len) * state.player.speed;
    dy = (dy / len) * state.player.speed;

    let nextX = state.player.x + dx;
    let nextY = state.player.y + dy;

    nextX = Math.max(ISLAND.x + 12, Math.min(ISLAND.x + ISLAND.w - 38, nextX));
    nextY = Math.max(25, Math.min(ISLAND.h - 38, nextY));

    const inChannelX = nextX + state.player.w > BRIDGE_ZONE.x - 18 && nextX < BRIDGE_ZONE.x + BRIDGE_ZONE.w + 18;
    const inChannelY = nextY + state.player.h > BRIDGE_ZONE.y + 12 && nextY < BRIDGE_ZONE.y + 44;
    if (!state.bridgeBuilt && inChannelX && inChannelY) {
      if (state.player.y + state.player.h <= BRIDGE_ZONE.y + 12 && nextY + state.player.h > BRIDGE_ZONE.y + 12) {
        nextY = state.player.y;
      }
      if (state.player.y >= BRIDGE_ZONE.y + 44 && nextY < BRIDGE_ZONE.y + 44) {
        nextY = state.player.y;
      }
    }

    state.player.x = nextX;
    state.player.y = nextY;
    state.player.frame = Math.floor(Date.now() / 130) % 2;
  } else {
    state.player.frame = 0;
  }

  state.logs.forEach(log => {
    if (!log.collected) {
      const playerCenterX = state.player.x + state.player.w / 2;
      const playerCenterY = state.player.y + state.player.h / 2;
      const logCenterX = log.x + 12;
      const logCenterY = log.y + 8;
      const dist = Math.hypot(playerCenterX - logCenterX, playerCenterY - logCenterY);
      if (dist < 48) {
        log.collected = true;
        state.logsCollected++;
        playBeep(520, 0.09);
        updateHUD();
      }
    }
  });

  const data = LEVELS_DATA[state.currentLevel - 1];
  const distToBridge = Math.hypot(
    state.player.x - (BRIDGE_ZONE.x + 30),
    state.player.y - (BRIDGE_ZONE.y + 15)
  );

  if (!state.bridgeBuilt && state.logsCollected >= data.logsRequired && distToBridge < 58) {
    state.bridgeBuilt = true;
    playBeep(660, 0.14);
    setTimeout(() => playBeep(880, 0.18), 110);
    updateHUD();
  }

  if (state.bridgeBuilt && !state.endingActive) {
    const crossed =
      state.player.x + 15 > NEXT_LEVEL_TRIGGER.x &&
      state.player.x < NEXT_LEVEL_TRIGGER.x + NEXT_LEVEL_TRIGGER.w &&
      state.player.y + 20 > NEXT_LEVEL_TRIGGER.y &&
      state.player.y < NEXT_LEVEL_TRIGGER.y + NEXT_LEVEL_TRIGGER.h;

    if (crossed) {
      openInternationalTradeQuiz();
    }
  }
}

function openInternationalTradeQuiz() {
  state.quizOpen = true;
  state.keys = {};
  const data = LEVELS_DATA[state.currentLevel - 1];

  document.getElementById("quiz-badge").textContent = `ADUANA NIVEL ${state.currentLevel}`;
  document.getElementById("quiz-question").textContent = data.question;

  const optionsContainer = document.getElementById("quiz-options");
  optionsContainer.innerHTML = "";

  data.options.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.className = "quiz-option-btn";
    btn.textContent = optText;
    btn.onclick = () => handleAnswer(idx);
    optionsContainer.appendChild(btn);
  });

  document.getElementById("quiz-modal").classList.remove("hidden");
}

function handleAnswer(selectedIndex) {
  const data = LEVELS_DATA[state.currentLevel - 1];
  document.getElementById("quiz-modal").classList.add("hidden");

  const statusModal = document.getElementById("status-modal");
  const statusBox = statusModal.querySelector(".status-box");
  const statusTitle = document.getElementById("status-title");
  const statusMessage = document.getElementById("status-message");
  const statusBtn = document.getElementById("status-btn");
  statusBtn.textContent = "CONTINUAR";

  if (selectedIndex === data.correctIndex) {
    playBeep(784, 0.12);
    setTimeout(() => playBeep(1046, 0.22), 120);
    state.coins += data.rewardCoins;

    statusBox.classList.add("success");
    statusTitle.textContent = `¡NIVEL ${state.currentLevel} SUPERADO!`;
    statusMessage.textContent = `${data.explanation} (+${data.rewardCoins} monedas)`;
    statusModal.classList.remove("hidden");

    statusBtn.onclick = () => {
      statusModal.classList.add("hidden");
      state.quizOpen = false;

      if (state.currentLevel < 5) {
        loadLevel(state.currentLevel + 1);
      } else {
        triggerFiveBunniesBoatEnding();
      }
    };
  } else {
    playBeep(220, 0.25, "sawtooth");
    setTimeout(() => playBeep(150, 0.35, "sawtooth"), 200);

    statusBox.classList.remove("success");
    statusTitle.textContent = "¡RESPUESTA INCORRECTA!";
    statusMessage.textContent =
      "La mercancía fue retenida en aduana. Como penalización, regresas al Nivel 1 para intentarlo de nuevo.";
    statusModal.classList.remove("hidden");

    statusBtn.onclick = () => {
      statusModal.classList.add("hidden");
      state.quizOpen = false;
      state.coins = 25;
      loadLevel(1);
    };
  }
}

function triggerFiveBunniesBoatEnding() {
  state.endingActive = true;
  document.getElementById("quest-text").textContent = "¡5 CONEJITOS ZARPAN AL MUNDO!";
  document.getElementById("quest-subtext").textContent =
    "¡Felicidades! Dominaste los 5 niveles de Comercio Internacional";

  state.player.x = 710;
  state.player.y = 240;
  state.crewBunnies = [
    { x: 675, y: 222, color: "#ffe6f0" },
    { x: 675, y: 258, color: "#fff4cc" },
    { x: 640, y: 230, color: "#e0f7ff" },
    { x: 640, y: 262, color: "#e8ffd6" }
  ];

  setTimeout(() => {
    state.boatDeparture = true;
    playBeep(523, 0.15);
    setTimeout(() => playBeep(659, 0.15), 150);
    setTimeout(() => playBeep(784, 0.3), 300);

    setTimeout(() => {
      const statusModal = document.getElementById("status-modal");
      const statusBox = statusModal.querySelector(".status-box");
      statusBox.classList.add("success");
      document.getElementById("status-title").textContent = "🚢 ¡EXPEDICIÓN COMERCIAL EXITOSA!";
      document.getElementById("status-message").textContent =
        "Los 5 conejitos han zarpado en su barco mercante tras superar los 5 niveles de Comercio Internacional.";
      const btn = document.getElementById("status-btn");
      btn.textContent = "JUGAR DE NUEVO";
      btn.onclick = () => {
        statusModal.classList.add("hidden");
        btn.textContent = "CONTINUAR";
        statusBox.classList.remove("success");
        state.coins = 25;
        loadLevel(1);
      };
      statusModal.classList.remove("hidden");
    }, 2400);
  }, 1800);
}

window.addEventListener("keydown", e => {
  state.keys[e.code] = true;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"].includes(e.code)) {
    e.preventDefault();
  }
});
window.addEventListener("keyup", e => {
  state.keys[e.code] = false;
});

document.querySelectorAll("#touch-controls button").forEach(btn => {
  const map = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" };
  const code = map[btn.dataset.dir];

  const press = e => {
    e.preventDefault();
    state.keys[code] = true;
  };
  const release = e => {
    e.preventDefault();
    state.keys[code] = false;
  };

  btn.addEventListener("mousedown", press);
  btn.addEventListener("mouseup", release);
  btn.addEventListener("mouseleave", release);
  btn.addEventListener("touchstart", press, { passive: false });
  btn.addEventListener("touchend", release, { passive: false });
  btn.addEventListener("touchcancel", release, { passive: false });
});

document.getElementById("btn-play").onclick = startGame;

document.getElementById("btn-sound").onclick = function () {
  state.soundEnabled = !state.soundEnabled;
  this.textContent = state.soundEnabled ? "🔊" : "🔇";
};

document.getElementById("btn-reset").onclick = () => {
  state.coins = 25;
  state.quizOpen = false;
  state.keys = {};
  document.getElementById("quiz-modal").classList.add("hidden");
  const statusModal = document.getElementById("status-modal");
  statusModal.classList.add("hidden");
  statusModal.querySelector(".status-box").classList.remove("success");
  document.getElementById("status-btn").textContent = "CONTINUAR";
  loadLevel(1);
};

let loopStarted = false;
function gameLoop() {
  try {
    update();
    drawWorld();
  } catch (err) {
    console.error("Error en el bucle:", err);
  }
  requestAnimationFrame(gameLoop);
}

function init() {
  if (loopStarted) return;
  loopStarted = true;
  resizeCanvas();
  drawMiniBunny();
  loadLevel(1);
  gameLoop();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
