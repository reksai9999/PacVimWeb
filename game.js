/* jshint esversion: 6 */
'use strict';

(function () {

  // ── Constants ──────────────────────────────────────────────
  const CELL = 28;       // pixels per grid cell
  const COLS = 21;
  const ROWS = 21;

  const T = { WALL: 0, DOT: 1, POWER: 2, EMPTY: 3 };

  // Player starting position
  const P_START = { x: 10, y: 10 };

  // Ghost definitions (start positions + colour)
  const GHOST_DEFS = [
    { x: 1,  y: 1,  color: '#ff4444' },
    { x: 19, y: 1,  color: '#ff88ff' },
    { x: 1,  y: 19, color: '#00ddff' },
  ];

  // ── Map Template ───────────────────────────────────────────
  // 0=wall  1=dot  2=power-pellet  3=open(no dot)
  // Symmetric 21×21 maze; all interior walkable cells are connected.
  const MAP_TPL = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,2,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,2,0],
    [0,1,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,1,0],
    [0,1,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,1,0],
    [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
    [0,1,0,0,1,0,1,0,0,0,1,0,0,0,1,0,1,0,0,1,0],
    [0,1,1,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,1,1,0],
    [0,0,0,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0,0],
    [0,0,0,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,0,0,0],
    [0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0],
    [1,1,1,1,0,0,1,0,1,0,3,0,1,0,1,0,0,1,1,1,1],
    [0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0],
    [0,0,0,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,0,0,0],
    [0,0,0,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0,0],
    [0,1,1,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,1,1,0],
    [0,1,0,0,1,0,1,0,0,0,1,0,0,0,1,0,1,0,0,1,0],
    [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
    [0,1,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,1,0],
    [0,1,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,1,0],
    [0,2,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,2,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  ];

  // ── Canvas setup ───────────────────────────────────────────
  const canvas = document.getElementById('gameCanvas');
  const ctx    = canvas.getContext('2d');
  canvas.width  = COLS * CELL;
  canvas.height = ROWS * CELL;

  // ── Game State ─────────────────────────────────────────────
  let map, player, ghosts;
  let score, lives, level;
  let powerTimer = 0;
  let frameCount = 0;
  let lastKey    = '';
  let gameState  = 'idle';  // idle | playing | dead | gameover

  // ── Utilities ──────────────────────────────────────────────
  function cloneMap() {
    return MAP_TPL.map(row => row.slice());
  }

  function isWalkable(x, y) {
    if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return false;
    const t = map[y][x];
    return t === T.DOT || t === T.POWER || t === T.EMPTY;
  }

  function isGhostWalkable(x, y) {
    if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return false;
    return map[y][x] !== T.WALL;
  }

  function dotsLeft() {
    let n = 0;
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++)
        if (map[y][x] === T.DOT || map[y][x] === T.POWER) n++;
    return n;
  }

  // ── Initialisation ─────────────────────────────────────────
  function initGame() {
    score = 0;
    lives = 3;
    level = 1;
    initLevel();
  }

  function initLevel() {
    map = cloneMap();
    player = {
      x: P_START.x, y: P_START.y,
      mouthOpen: 0.25, mouthDir: 1,
    };
    ghosts = GHOST_DEFS.map(g => ({
      x: g.x, y: g.y,
      color: g.color,
      frightened: false,
      eaten: false,
      // simple movement state
      dx: 1, dy: 0,
    }));
    powerTimer = 0;
    frameCount = 0;
    updateHUD();
    // Eat the dot the player starts on
    if (map[player.y][player.x] === T.DOT || map[player.y][player.x] === T.POWER) {
      map[player.y][player.x] = T.EMPTY;
    }
  }

  // ── HUD ────────────────────────────────────────────────────
  function updateHUD() {
    document.getElementById('score').textContent = score;
    document.getElementById('level').textContent = level;
    const h = lives > 0 ? Array(lives).fill('♥').join(' ') : '0';
    document.getElementById('lives').textContent = h;
  }

  // ── Overlay ────────────────────────────────────────────────
  function showOverlay(title, msg, btnLabel) {
    document.getElementById('overlay-title').textContent = title;
    document.getElementById('overlay-msg').innerHTML    = msg;
    document.getElementById('overlay-btn').textContent  = btnLabel;
    document.getElementById('overlay').classList.remove('hidden');
  }
  function hideOverlay() {
    document.getElementById('overlay').classList.add('hidden');
  }

  // ── Player Movement ────────────────────────────────────────
  function tryMove(nx, ny) {
    if (!isWalkable(nx, ny)) return false;
    player.x = nx;
    player.y = ny;
    collectCell();
    return true;
  }

  function collectCell() {
    const cell = map[player.y][player.x];
    if (cell === T.DOT) {
      map[player.y][player.x] = T.EMPTY;
      score += 10;
    } else if (cell === T.POWER) {
      map[player.y][player.x] = T.EMPTY;
      score += 50;
      powerTimer = 180 + level * 10; // ~3 s at 60 fps, +bonus per level
      ghosts.forEach(g => { if (!g.eaten) g.frightened = true; });
    }
    updateHUD();
    if (dotsLeft() === 0) levelComplete();
    checkGhostHit();
  }

  // ── Vim Commands ───────────────────────────────────────────
  function moveDir(dx, dy) { tryMove(player.x + dx, player.y + dy); }

  // w – jump right to start of next "word" (next walkable run after a wall gap)
  function wordForward() {
    let x = player.x;
    const y = player.y;
    // Skip current walkable run
    while (x + 1 < COLS && isWalkable(x + 1, y)) x++;
    // Skip wall(s)
    while (x + 1 < COLS && !isWalkable(x + 1, y)) x++;
    // Land on next walkable
    if (x + 1 < COLS && isWalkable(x + 1, y)) x++;
    if (isWalkable(x, y)) tryMove(x, y);
  }

  // b – jump left to start of previous "word"
  function wordBackward() {
    let x = player.x;
    const y = player.y;
    while (x - 1 >= 0 && isWalkable(x - 1, y)) x--;
    while (x - 1 >= 0 && !isWalkable(x - 1, y)) x--;
    if (x - 1 >= 0 && isWalkable(x - 1, y)) x--;
    if (isWalkable(x, y)) tryMove(x, y);
  }

  // 0 / ^ – first walkable cell on current row
  function lineHome() {
    for (let x = 0; x < COLS; x++) {
      if (isWalkable(x, player.y)) { tryMove(x, player.y); return; }
    }
  }

  // $ – last walkable cell on current row
  function lineEnd() {
    for (let x = COLS - 1; x >= 0; x--) {
      if (isWalkable(x, player.y)) { tryMove(x, player.y); return; }
    }
  }

  // gg – first walkable cell on first walkable row
  function goTop() {
    for (let y = 0; y < ROWS; y++) {
      if (isWalkable(player.x, y)) { tryMove(player.x, y); return; }
      // Try to find any walkable cell on this row
      for (let x = 0; x < COLS; x++) {
        if (isWalkable(x, y)) { tryMove(x, y); return; }
      }
    }
  }

  // G – last walkable cell on last walkable row
  function goBottom() {
    for (let y = ROWS - 1; y >= 0; y--) {
      if (isWalkable(player.x, y)) { tryMove(player.x, y); return; }
      for (let x = 0; x < COLS; x++) {
        if (isWalkable(x, y)) { tryMove(x, y); return; }
      }
    }
  }

  // ── Ghost Logic ────────────────────────────────────────────
  function moveGhosts() {
    const dirs = [
      { dx: 1, dy: 0 }, { dx: -1, dy: 0 },
      { dx: 0, dy: 1 }, { dx: 0, dy: -1 },
    ];

    ghosts.forEach(g => {
      if (g.eaten) {
        // Return to spawn
        const def = GHOST_DEFS[ghosts.indexOf(g)];
        moveGhostToward(g, def.x, def.y, dirs);
        if (g.x === def.x && g.y === def.y) {
          g.eaten      = false;
          g.frightened = false;
        }
        return;
      }

      // chaseChance: base 40 %, capped at 80 %, +12 % per level
      const chaseChance = Math.min(0.8, 0.4 + (level - 1) * 0.12);
      if (!g.frightened && Math.random() < chaseChance) {
        moveGhostToward(g, player.x, player.y, dirs);
      } else {
        moveGhostRandom(g, dirs);
      }
    });
  }

  function moveGhostToward(g, tx, ty, dirs) {
    const valid = dirs.filter(d => isGhostWalkable(g.x + d.dx, g.y + d.dy));
    if (!valid.length) return;
    valid.sort((a, b) => {
      const da = Math.abs(g.x + a.dx - tx) + Math.abs(g.y + a.dy - ty);
      const db = Math.abs(g.x + b.dx - tx) + Math.abs(g.y + b.dy - ty);
      return da - db;
    });
    g.x += valid[0].dx;
    g.y += valid[0].dy;
  }

  function moveGhostRandom(g, dirs) {
    const valid = dirs.filter(d => isGhostWalkable(g.x + d.dx, g.y + d.dy));
    if (!valid.length) return;
    const d = valid[Math.floor(Math.random() * valid.length)];
    g.x += d.dx;
    g.y += d.dy;
  }

  function checkGhostHit() {
    ghosts.forEach(g => {
      if (g.eaten) return;
      if (g.x === player.x && g.y === player.y) {
        if (g.frightened) {
          g.eaten      = true;
          g.frightened = false;
          score += 200;
          updateHUD();
        } else {
          loseLife();
        }
      }
    });
  }

  function loseLife() {
    lives--;
    updateHUD();
    if (lives <= 0) {
      gameState = 'gameover';
      showOverlay('游戏结束', `最终得分：<strong>${score}</strong>`, '再来一局');
    } else {
      gameState = 'dead';
      setTimeout(() => {
        // Reset positions without resetting map
        player.x = P_START.x;
        player.y = P_START.y;
        ghosts = GHOST_DEFS.map(g => ({
          x: g.x, y: g.y, color: g.color,
          frightened: false, eaten: false, dx: 1, dy: 0,
        }));
        powerTimer = 0;
        gameState = 'playing';
      }, 1200);
    }
  }

  function levelComplete() {
    level++;
    gameState = 'idle';
    showOverlay(
      `第 ${level - 1} 关通过！`,
      `太棒了！进入第 <strong>${level}</strong> 关<br>幽灵速度将提升！`,
      '继续'
    );
  }

  // ── Rendering ──────────────────────────────────────────────
  function draw() {
    ctx.fillStyle = '#0a0a16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawMap();
    if (gameState !== 'idle') {
      drawGhosts();
      drawPlayer();
    }
  }

  function drawMap() {
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const px = x * CELL;
        const py = y * CELL;
        const cell = map[y][x];

        if (cell === T.WALL) {
          ctx.fillStyle = '#1a1a3e';
          ctx.fillRect(px, py, CELL, CELL);
          // Glow border
          ctx.strokeStyle = '#3355aa';
          ctx.lineWidth   = 1.5;
          ctx.strokeRect(px + 1, py + 1, CELL - 2, CELL - 2);
        } else if (cell === T.DOT) {
          ctx.fillStyle = '#778877';
          ctx.beginPath();
          ctx.arc(px + CELL / 2, py + CELL / 2, 3, 0, Math.PI * 2);
          ctx.fill();
        } else if (cell === T.POWER) {
          const pulse = Math.sin(Date.now() / 250) * 2.5 + 7;
          ctx.fillStyle = '#ffcc00';
          ctx.shadowColor  = '#ffcc00';
          ctx.shadowBlur   = 10;
          ctx.beginPath();
          ctx.arc(px + CELL / 2, py + CELL / 2, pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
    }
  }

  function drawPlayer() {
    if (gameState === 'dead') return;

    const cx = player.x * CELL + CELL / 2;
    const cy = player.y * CELL + CELL / 2;
    const r  = CELL / 2 - 3;

    // Animate mouth
    player.mouthOpen += 0.06 * player.mouthDir;
    if (player.mouthOpen > 0.35) player.mouthDir = -1;
    if (player.mouthOpen < 0.03) player.mouthDir =  1;

    const startAngle = player.mouthOpen * Math.PI;
    const endAngle   = (2 - player.mouthOpen) * Math.PI;

    ctx.fillStyle   = '#44ff44';
    ctx.shadowColor = '#44ff44';
    ctx.shadowBlur  = 8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startAngle, endAngle);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // Eye
    ctx.fillStyle = '#002200';
    ctx.beginPath();
    ctx.arc(cx + 4, cy - 5, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGhosts() {
    ghosts.forEach(g => {
      if (g.eaten) return;

      const cx = g.x * CELL + CELL / 2;
      const cy = g.y * CELL + CELL / 2;
      const r  = CELL / 2 - 3;

      const color = g.frightened
        ? (powerTimer < 60 && Math.floor(Date.now() / 200) % 2 === 0 ? '#ffffff' : '#2244ee')
        : g.color;

      // Ghost body
      ctx.fillStyle   = color;
      ctx.shadowColor = color;
      ctx.shadowBlur  = 6;
      ctx.beginPath();
      ctx.arc(cx, cy - 2, r, Math.PI, 0);
      ctx.lineTo(cx + r, cy + r);
      // Wavy skirt
      const waves = 3;
      const ww    = (r * 2) / waves;
      for (let i = 0; i < waves; i++) {
        const wx = cx + r - i * ww;
        ctx.quadraticCurveTo(wx - ww * 0.75, cy + r + 5, wx - ww * 0.5, cy + r);
        ctx.quadraticCurveTo(wx - ww * 0.25, cy + r - 5, wx - ww,       cy + r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Eyes
      if (!g.frightened) {
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.ellipse(cx - 4, cy - 3, 3.5, 4.5, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 4, cy - 3, 3.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0000cc';
        ctx.beginPath();
        ctx.arc(cx - 3, cy - 3, 2, 0, Math.PI * 2);
        ctx.arc(cx + 5, cy - 3, 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#aaccff';
        ctx.beginPath();
        ctx.arc(cx - 4, cy - 3, 2, 0, Math.PI * 2);
        ctx.arc(cx + 4, cy - 3, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  // ── Game Loop ──────────────────────────────────────────────
  function loop() {
    requestAnimationFrame(loop);
    frameCount++;

    if (gameState === 'playing') {
      // Power timer countdown
      if (powerTimer > 0) {
        powerTimer--;
        if (powerTimer === 0) {
          ghosts.forEach(g => { if (!g.eaten) g.frightened = false; });
        }
      }

      // Move ghosts every N frames: starts at 14, min 6, -2 frames per level
      const interval = Math.max(6, 14 - (level - 1) * 2);
      if (frameCount % interval === 0) {
        moveGhosts();
        checkGhostHit();
      }
    }

    draw();
  }

  // ── Input ──────────────────────────────────────────────────
  document.addEventListener('keydown', e => {
    if (gameState !== 'playing') return;

    const preventKeys = ['h','j','k','l','w','b','$','^','0','G',
                         'ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
    if (preventKeys.includes(e.key)) e.preventDefault();

    switch (e.key) {
      case 'h': case 'ArrowLeft':  moveDir(-1,  0); break;
      case 'l': case 'ArrowRight': moveDir( 1,  0); break;
      case 'k': case 'ArrowUp':    moveDir( 0, -1); break;
      case 'j': case 'ArrowDown':  moveDir( 0,  1); break;
      case 'w': wordForward();  break;
      case 'b': wordBackward(); break;
      case '0': case '^': lineHome(); break;
      case '$': lineEnd();  break;
      case 'G': goBottom(); break;
      case 'g':
        if (lastKey === 'g') { goTop(); lastKey = ''; return; }
        break;
    }
    lastKey = e.key;
  });

  // ── Overlay Button ─────────────────────────────────────────
  document.getElementById('overlay-btn').addEventListener('click', () => {
    const title = document.getElementById('overlay-title').textContent;
    hideOverlay();

    if (title === '游戏结束') {
      initGame();
    } else if (title.startsWith('第') && title.includes('通过')) {
      initLevel();
    } else {
      // First start
      initGame();
    }
    gameState = 'playing';
  });

  // ── Boot ───────────────────────────────────────────────────
  initGame();
  gameState = 'idle';
  showOverlay('PacVimWeb', '', '开始游戏');
  loop();

})();
