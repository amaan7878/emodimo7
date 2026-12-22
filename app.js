// emodimo7 — 6 Fun Little Browser Games
const SCORE_KEYS = {
  snake: 'emodimo7_best_snake',
  g2048: 'emodimo7_best_2048',
  memory: 'emodimo7_best_memory',
  tictactoe: 'emodimo7_wins_ttt',
  reaction: 'emodimo7_best_reaction',
  flappy: 'emodimo7_best_flappy',
};

const getScore = (k, fallback = '—') => localStorage.getItem(k) ?? fallback;
const setBestHigh = (k, val) => {
  const prev = Number(localStorage.getItem(k) || 0);
  if (val > prev) localStorage.setItem(k, String(val));
};
const setBestLow = (k, val) => {
  const prev = localStorage.getItem(k);
  if (prev === null || val < Number(prev)) localStorage.setItem(k, String(val));
};

function renderScores() {
  const grid = document.getElementById('scoresGrid');
  if (!grid) return;
  const items = [
    ['🐍 Snake High', getScore(SCORE_KEYS.snake, '0')],
    ['🔢 2048 Best', getScore(SCORE_KEYS.g2048, '0')],
    ['🃏 Memory Best Moves', getScore(SCORE_KEYS.memory, '—')],
    ['❌ TTT Wins', getScore(SCORE_KEYS.tictactoe, '0')],
    ['⚡ Reaction Best', getScore(SCORE_KEYS.reaction) === '—' ? '—' : `${getScore(SCORE_KEYS.reaction)} ms`],
    ['🐦 Flappy High', getScore(SCORE_KEYS.flappy, '0')],
  ];
  grid.innerHTML = items.map(([label, val]) => `
    <div class="score-card">
      <div class="score-label">${label}</div>
      <div class="score-val">${val}</div>
    </div>
  `).join('');
}

// Modal handling
const modal = document.getElementById('gameModal');
const modalTitle = document.getElementById('modalTitle');
const modalStats = document.getElementById('modalStats');
const modalBody = document.getElementById('modalBody');
let activeCleanup = null;

function openGame(name) {
  if (activeCleanup) { activeCleanup(); activeCleanup = null; }
  modalStats.textContent = '';
  modal.hidden = false;
  if (name === 'snake') activeCleanup = startSnake();
  else if (name === '2048') activeCleanup = start2048();
  else if (name === 'memory') activeCleanup = startMemory();
  else if (name === 'tictactoe') activeCleanup = startTicTacToe();
  else if (name === 'reaction') activeCleanup = startReaction();
  else if (name === 'flappy') activeCleanup = startFlappy();
}

function closeModal() {
  if (activeCleanup) { activeCleanup(); activeCleanup = null; }
  modal.hidden = true;
  modalBody.innerHTML = '';
  renderScores();
}

document.getElementById('closeModalBtn').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

document.querySelectorAll('[data-launch]').forEach((btn) => {
  btn.addEventListener('click', () => openGame(btn.dataset.launch));
});

document.getElementById('randomGameBtn').addEventListener('click', () => {
  const list = ['snake', '2048', 'memory', 'tictactoe', 'reaction', 'flappy'];
  openGame(list[Math.floor(Math.random() * list.length)]);
});

document.getElementById('year').textContent = String(new Date().getFullYear());
renderScores();

// 1. NEON SNAKE
function startSnake() {
  modalTitle.textContent = '🐍 Neon Snake';
  modalBody.innerHTML = `
    <canvas class="game-canvas" id="snakeCanvas" width="320" height="320"></canvas>
    <div class="game-controls">
      <button class="btn btn-primary" id="snakeRestart">Restart</button>
    </div>
    <p class="hint-text">Use Arrow Keys or WASD to move.</p>
  `;
  const canvas = document.getElementById('snakeCanvas');
  const ctx = canvas.getContext('2d');
  const size = 16;
  const cells = canvas.width / size;
  let snake, dir, nextDir, food, score, alive, timer;

  function placeFood() {
    food = { x: Math.floor(Math.random() * cells), y: Math.floor(Math.random() * cells) };
  }
  function reset() {
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score = 0;
    alive = true;
    modalStats.textContent = `Score: 0`;
    placeFood();
    if (timer) clearInterval(timer);
    timer = setInterval(tick, 110);
  }
  function draw() {
    ctx.fillStyle = '#070913';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Food
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(food.x * size + size / 2, food.y * size + size / 2, size / 2 - 2, 0, Math.PI * 2);
    ctx.fill();
    // Snake
    snake.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? '#22d3ee' : '#34d399';
      ctx.fillRect(p.x * size + 1, p.y * size + 1, size - 2, size - 2);
    });
    if (!alive) {
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 24px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Game Over!', canvas.width / 2, canvas.height / 2 - 8);
      ctx.font = '16px Outfit, sans-serif';
      ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    }
  }
  function tick() {
    if (!alive) { draw(); return; }
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (head.x < 0 || head.y < 0 || head.x >= cells || head.y >= cells || snake.some((p) => p.x === head.x && p.y === head.y)) {
      alive = false;
      setBestHigh(SCORE_KEYS.snake, score);
      draw();
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 1;
      modalStats.textContent = `Score: ${score}`;
      setBestHigh(SCORE_KEYS.snake, score);
      placeFood();
    } else {
      snake.pop();
    }
    draw();
  }
  function onKey(e) {
    const k = e.key.toLowerCase();
    if ((k === 'arrowup' || k === 'w') && dir.y !== 1) nextDir = { x: 0, y: -1 };
    else if ((k === 'arrowdown' || k === 's') && dir.y !== -1) nextDir = { x: 0, y: 1 };
    else if ((k === 'arrowleft' || k === 'a') && dir.x !== 1) nextDir = { x: -1, y: 0 };
    else if ((k === 'arrowright' || k === 'd') && dir.x !== -1) nextDir = { x: 1, y: 0 };
  }
  document.addEventListener('keydown', onKey);
  document.getElementById('snakeRestart').addEventListener('click', reset);
  reset();
  return () => { clearInterval(timer); document.removeEventListener('keydown', onKey); };
}

// 2. 2048
function start2048() {
  modalTitle.textContent = '🔢 2048';
  modalBody.innerHTML = `
    <div class="grid-2048" id="grid2048"></div>
    <div class="game-controls">
      <button class="btn btn-primary" id="restart2048">New Game</button>
    </div>
    <p class="hint-text">Use Arrow Keys to slide and merge tiles.</p>
  `;
  const colors = {
    0: 'rgba(255,255,255,0.04)', 2: '#334155', 4: '#475569', 8: '#d97706',
    16: '#ea580c', 32: '#e11d48', 64: '#db2777', 128: '#7c3aed',
    256: '#4f46e5', 512: '#0284c7', 1024: '#0d9488', 2048: '#16a34a',
  };
  let board, score;
  function addTile() {
    const empty = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (board[r][c] === 0) empty.push([r, c]);
    if (!empty.length) return;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    board[r][c] = Math.random() < 0.9 ? 2 : 4;
  }
  function draw() {
    const el = document.getElementById('grid2048');
    el.innerHTML = board.flat().map((v) =>
      `<div class="tile-2048" style="background:${colors[v] || '#22d3ee'}">${v || ''}</div>`
    ).join('');
    modalStats.textContent = `Score: ${score}`;
  }
  function slideRow(row) {
    const arr = row.filter((v) => v);
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] === arr[i + 1]) {
        arr[i] *= 2;
        score += arr[i];
        arr.splice(i + 1, 1);
      }
    }
    while (arr.length < 4) arr.push(0);
    return arr;
  }
  function move(dir) {
    const before = JSON.stringify(board);
    if (dir === 'left') board = board.map(slideRow);
    if (dir === 'right') board = board.map((r) => slideRow([...r].reverse()).reverse());
    if (dir === 'up' || dir === 'down') {
      for (let c = 0; c < 4; c++) {
        let col = [board[0][c], board[1][c], board[2][c], board[3][c]];
        if (dir === 'down') col.reverse();
        col = slideRow(col);
        if (dir === 'down') col.reverse();
        for (let r = 0; r < 4; r++) board[r][c] = col[r];
      }
    }
    if (JSON.stringify(board) !== before) {
      addTile();
      setBestHigh(SCORE_KEYS.g2048, score);
      draw();
    }
  }
  function onKey(e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); move('left'); }
    if (e.key === 'ArrowRight') { e.preventDefault(); move('right'); }
    if (e.key === 'ArrowUp') { e.preventDefault(); move('up'); }
    if (e.key === 'ArrowDown') { e.preventDefault(); move('down'); }
  }
  function reset() {
    board = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
    score = 0;
    addTile(); addTile(); draw();
  }
  document.addEventListener('keydown', onKey);
  document.getElementById('restart2048').addEventListener('click', reset);
  reset();
  return () => document.removeEventListener('keydown', onKey);
}

// 3. MEMORY MATCH
function startMemory() {
  modalTitle.textContent = '🃏 Memory Match';
  const emojis = ['🚀', '🎧', '🍕', '⚡', '🎯', '🔥', '🌈', '👾'];
  let deck, flipped, matched, moves, lock;
  modalBody.innerHTML = `
    <div class="memory-grid" id="memGrid"></div>
    <button class="btn btn-primary" id="memRestart">Shuffle</button>
  `;
  function reset() {
    deck = [...emojis, ...emojis].sort(() => Math.random() - 0.5);
    flipped = []; matched = new Set(); moves = 0; lock = false;
    modalStats.textContent = `Moves: 0`;
    draw();
  }
  function draw() {
    const grid = document.getElementById('memGrid');
    grid.innerHTML = deck.map((em, i) => {
      const show = flipped.includes(i) || matched.has(i);
      return `<button class="mem-card ${show ? 'revealed' : ''} ${matched.has(i) ? 'matched' : ''}" data-idx="${i}">${show ? em : '?'}</button>`;
    }).join('');
    grid.querySelectorAll('.mem-card').forEach((btn) => {
      btn.addEventListener('click', () => flip(Number(btn.dataset.idx)));
    });
  }
  function flip(i) {
    if (lock || flipped.includes(i) || matched.has(i)) return;
    flipped.push(i);
    draw();
    if (flipped.length === 2) {
      moves += 1;
      modalStats.textContent = `Moves: ${moves}`;
      const [a, b] = flipped;
      if (deck[a] === deck[b]) {
        matched.add(a); matched.add(b);
        flipped = [];
        if (matched.size === deck.length) {
          setBestLow(SCORE_KEYS.memory, moves);
          modalStats.textContent = `Won in ${moves} moves!`;
        }
        draw();
      } else {
        lock = true;
        setTimeout(() => { flipped = []; lock = false; draw(); }, 650);
      }
    }
  }
  document.getElementById('memRestart').addEventListener('click', reset);
  reset();
  return () => {};
}

// 4. TIC-TAC-TOE
function startTicTacToe() {
  modalTitle.textContent = '❌ Tic-Tac-Toe';
  modalBody.innerHTML = `
    <div class="ttt-grid" id="tttGrid"></div>
    <p class="hint-text" id="tttStatus">Your turn (X) vs AI (O)</p>
    <button class="btn btn-primary" id="tttRestart">Reset</button>
  `;
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  let board, over;
  function winner() {
    for (const [a,b,c] of wins) if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
    return board.includes('') ? null : 'draw';
  }
  function draw() {
    const g = document.getElementById('tttGrid');
    g.innerHTML = board.map((v, i) => `<button class="ttt-cell" data-i="${i}">${v}</button>`).join('');
    g.querySelectorAll('.ttt-cell').forEach((btn) => {
      btn.addEventListener('click', () => play(Number(btn.dataset.i)));
    });
  }
  function aiMove() {
    const empty = board.map((v, i) => v === '' ? i : -1).filter((i) => i >= 0);
    if (!empty.length) return;
    const pick = empty[Math.floor(Math.random() * empty.length)];
    board[pick] = 'O';
  }
  function play(i) {
    if (over || board[i]) return;
    board[i] = 'X';
    let w = winner();
    if (!w) { aiMove(); w = winner(); }
    draw();
    const status = document.getElementById('tttStatus');
    if (w) {
      over = true;
      if (w === 'X') {
        const cur = Number(localStorage.getItem(SCORE_KEYS.tictactoe) || 0) + 1;
        localStorage.setItem(SCORE_KEYS.tictactoe, String(cur));
        status.textContent = '🎉 You win!';
      } else if (w === 'O') status.textContent = 'AI wins — try again!';
      else status.textContent = "It's a draw!";
    }
  }
  function reset() {
    board = Array(9).fill(''); over = false;
    document.getElementById('tttStatus').textContent = 'Your turn (X) vs AI (O)';
    draw();
  }
  document.getElementById('tttRestart').addEventListener('click', reset);
  reset();
  return () => {};
}

// 5. REACTION TEST
function startReaction() {
  modalTitle.textContent = '⚡ Reaction Test';
  modalBody.innerHTML = `<div class="reaction-box" id="reactBox">Click to start</div>`;
  const box = document.getElementById('reactBox');
  let state = 'idle', startAt = 0, timer = null;
  box.addEventListener('click', () => {
    if (state === 'idle' || state === 'result') {
      state = 'wait';
      box.className = 'reaction-box wait';
      box.textContent = 'Wait for green...';
      timer = setTimeout(() => {
        state = 'go';
        startAt = performance.now();
        box.className = 'reaction-box go';
        box.textContent = 'CLICK NOW!';
      }, 1500 + Math.random() * 2500);
    } else if (state === 'wait') {
      clearTimeout(timer);
      state = 'idle';
      box.className = 'reaction-box';
      box.textContent = 'Too soon! Click to retry.';
    } else if (state === 'go') {
      const ms = Math.round(performance.now() - startAt);
      setBestLow(SCORE_KEYS.reaction, ms);
      state = 'result';
      box.className = 'reaction-box';
      box.textContent = `${ms} ms! Click to play again.`;
      modalStats.textContent = `${ms} ms`;
    }
  });
  return () => clearTimeout(timer);
}

// 6. FLAPPY NEON
function startFlappy() {
  modalTitle.textContent = '🐦 Flappy Neon';
  modalBody.innerHTML = `
    <canvas class="game-canvas" id="flappyCanvas" width="320" height="400"></canvas>
    <p class="hint-text">Click canvas or press Space to jump.</p>
  `;
  const canvas = document.getElementById('flappyCanvas');
  const ctx = canvas.getContext('2d');
  let y = 180, vy = 0, pipes = [], frame = 0, score = 0, alive = true, raf = null;

  function reset() {
    y = 180; vy = 0; pipes = []; frame = 0; score = 0; alive = true;
    modalStats.textContent = `Score: 0`;
  }
  function flap() {
    if (!alive) { reset(); return; }
    vy = -6.2;
  }
  function loop() {
    ctx.fillStyle = '#070913';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (alive) {
      frame += 1;
      vy += 0.35;
      y += vy;
      if (frame % 90 === 0) {
        const top = 60 + Math.random() * 160;
        pipes.push({ x: canvas.width, top, gap: 115, passed: false });
      }
      pipes.forEach((p) => { p.x -= 2.2; });
      pipes = pipes.filter((p) => p.x > -50);

      for (const p of pipes) {
        if (!p.passed && p.x + 40 < 70) {
          p.passed = true; score += 1;
          setBestHigh(SCORE_KEYS.flappy, score);
          modalStats.textContent = `Score: ${score}`;
        }
        if (70 + 12 > p.x && 70 - 12 < p.x + 40 && (y - 12 < p.top || y + 12 > p.top + p.gap)) {
          alive = false;
        }
      }
      if (y < 0 || y > canvas.height) alive = false;
    }

    // Pipes
    ctx.fillStyle = '#7c5cff';
    pipes.forEach((p) => {
      ctx.fillRect(p.x, 0, 40, p.top);
      ctx.fillRect(p.x, p.top + p.gap, 40, canvas.height - (p.top + p.gap));
    });
    // Bird
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(70, y, 12, 0, Math.PI * 2);
    ctx.fill();

    if (!alive) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 22px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Tap / Space to retry', canvas.width / 2, canvas.height / 2);
    }
    raf = requestAnimationFrame(loop);
  }
  function onKey(e) { if (e.code === 'Space') { e.preventDefault(); flap(); } }
  canvas.addEventListener('pointerdown', flap);
  document.addEventListener('keydown', onKey);
  loop();
  return () => { cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); };
}
