// Game - core game logic, level management, win/lose conditions

class Game {
    constructor() {
        this.mapData = null;
        this.player = null;
        this.ghosts = [];
        this.camera = new Camera();
        this.inputBuffer = new InputBuffer();
        this.renderer = null;

        this.level = 0;
        this.lives = GAME_CONFIG.START_LIVES;
        this.score = 0;
        this.collectedPoints = 0;
        this.isDead = false;
        this.isPaused = false;
        this.levelTime = 0;
        this.thinkMultiplier = GAME_CONFIG.THINK_MULTIPLIER_NORMAL;
        this.cycle = 0;
        this.difficulty = 'normal';
        this.maxUnlockedLevel = 0;
        this.levelCompleted = new Array(GAME_CONFIG.TOTAL_LEVELS).fill(false);

        this.pendingInput = [];
        this.ghostSpawnTimer = 0;
    }

    setRenderer(renderer) {
        this.renderer = renderer;
    }

    startLevel(levelIndex) {
        this.mapData = MapLoader.load(levelIndex);
        if (!this.mapData) return false;

        this.level = levelIndex;
        this.collectedPoints = 0;
        this.isDead = false;
        this.isPaused = false;
        this.levelTime = 0;
        this.ghostSpawnTimer = 0;
        this.pendingInput = [];
        this.inputBuffer.reset();

        // Create player
        const ps = this.mapData.playerStart;
        this.player = new Player(ps.x, ps.y);

        // Create ghosts
        this.ghosts = this.mapData.ghosts.map(g => {
            const ghost = new Ghost(g.x, g.y, g.sleepTime * this.thinkMultiplier);
            ghost.activate(GAME_CONFIG.GHOST_SPAWN_DELAY);
            return ghost;
        });

        // Compute scale and setup camera
        this.renderer.computeScale(this.mapData.width, this.mapData.height);
        const s = this.renderer.scale;
        this.camera.setMapSize(this.mapData.width, this.mapData.height);
        this.camera.setViewport(this.renderer.viewportW / s, this.renderer.viewportH / s);
        this.camera.snapTo(this.player.renderX, this.player.renderY);

        return true;
    }

    update(dt) {
        if (this.isDead || this.isPaused) return;

        this.levelTime += dt;

        // Check input buffer timeout
        this.inputBuffer.checkTimeout();

        // Update player
        this.player.update(dt, this);

        // If player finished animation, process pending input
        if (!this.player.isAnimating && this.player.moveQueue.length === 0) {
            if (this.pendingInput.length > 0) {
                const key = this.pendingInput.shift();
                this._handleInput(key);
            }
        }

        // Update ghosts
        for (const ghost of this.ghosts) {
            ghost.update(dt, this.player.gridX, this.player.gridY,
                        this.mapData.grid, this.mapData.width, this.mapData.height);
        }

        // Collision detection (per-frame, mid-movement)
        if (!this.isDead) {
            this._checkCollisions();
        }

        // Update camera
        this.camera.follow(this.player.renderX, this.player.renderY, dt);
    }

    _handleInput(key) {
        if (this.isDead) return;

        // If player is animating, buffer the input
        if (this.player.isAnimating || this.player.moveQueue.length > 0) {
            if (this.pendingInput.length < 3) {
                this.pendingInput.push(key);
            }
            return;
        }

        const handled = this.inputBuffer.handleKey(key, (cmd, count, extra) => {
            if (cmd === 'f' || cmd === 'F' || cmd === 't' || cmd === 'T') {
                this.player._pendingFindChar = extra;
            }
            this.player.executeCommand(cmd, count, this);
        });

        if (handled) {
            if (this.player.isAnimating || this.player.moveQueue.length > 0) {
                if (this.inputBuffer.state === BufferState.IDLE) {
                    audio.play('move');
                }
            }
            // Instant commands (G/gg/0/$/^^) play their own sound in executeCommand
        }
    }

    handleKey(key) {
        if (key === 'Escape') return;
        if (key === 'q') return; // Don't quit from game
        this._handleInput(key);
    }

    _checkCollisions() {
        // Check player vs each ghost
        for (const ghost of this.ghosts) {
            if (!ghost.active && !ghost.isAnimating) continue;

            // Grid-based collision
            if (ghost.gridX === this.player.gridX && ghost.gridY === this.player.gridY) {
                this.onPlayerDeath();
                return;
            }

            // Pixel-based proximity collision (prevent passing through)
            const dx = Math.abs(this.player.renderX - ghost.renderX);
            const dy = Math.abs(this.player.renderY - ghost.renderY);
            if (dx < TILE_SIZE * 0.5 && dy < TILE_SIZE * 0.5) {
                this.onPlayerDeath();
                return;
            }
        }
    }

    onPlayerDeath() {
        if (this.isDead) return;
        this.isDead = true;
        this.lives--;
        audio.play('death');

        if (this.renderer) {
            // Death particles
            this.renderer.spawnParticles(
                this.player.renderX + TILE_SIZE / 2,
                this.player.renderY + TILE_SIZE / 2,
                Palette.GHOST_BODY, 15
            );
        }
    }

    onLevelComplete() {
        this.levelTime_final = this.levelTime;
        this.levelCompleted[this.level] = true;
        if (this.level >= this.maxUnlockedLevel) {
            this.maxUnlockedLevel = Math.min(this.level + 1, GAME_CONFIG.TOTAL_LEVELS - 1);
        }

        // Time bonus
        const bonus = Math.max(0, Math.floor((120 - this.levelTime) * GAME_CONFIG.TIME_BONUS_FACTOR));
        this.score += bonus;

        // Extra life
        let extraLife = false;
        if (GAME_CONFIG.EXTRA_LIFE_LEVELS.includes(this.level)) {
            this.lives = Math.min(this.lives + 1, GAME_CONFIG.MAX_LIVES);
            extraLife = true;
        }

        audio.play('levelUp');
        if (extraLife) setTimeout(() => audio.play('extraLife'), 500);

        // Notify screen manager via callback
        if (this.onLevelCompleteCallback) {
            this.onLevelCompleteCallback({
                time: this.levelTime_final,
                score: this.score,
                bonus: bonus,
                lives: this.lives,
                extraLife: extraLife
            });
        }
    }

    retryLevel() {
        // Reset map state (un-collect)
        if (this.mapData) {
            for (let row = 0; row < this.mapData.height; row++) {
                for (let col = 0; col < this.mapData.width; col++) {
                    this.mapData.grid[row][col].collected = false;
                }
            }
        }
        this.startLevel(this.level);
    }

    nextLevel() {
        const nextLvl = (this.level + 1) % GAME_CONFIG.TOTAL_LEVELS;
        if (nextLvl === 0) {
            // New cycle - speed up ghosts
            this.cycle++;
            this.thinkMultiplier *= GAME_CONFIG.CYCLE_SPEED_FACTOR;
        }
        this.startLevel(nextLvl);
    }

    resetGame() {
        this.level = 0;
        this.lives = GAME_CONFIG.START_LIVES;
        this.score = 0;
        this.thinkMultiplier = this.difficulty === 'hard'
            ? GAME_CONFIG.THINK_MULTIPLIER_HARD
            : GAME_CONFIG.THINK_MULTIPLIER_NORMAL;
        this.cycle = 0;
        this.levelCompleted = new Array(GAME_CONFIG.TOTAL_LEVELS).fill(false);
        this.maxUnlockedLevel = 0;
        this.startLevel(0);
    }

    setDifficulty(diff) {
        this.difficulty = diff;
        this.thinkMultiplier = diff === 'hard'
            ? GAME_CONFIG.THINK_MULTIPLIER_HARD
            : GAME_CONFIG.THINK_MULTIPLIER_NORMAL;
    }
}
