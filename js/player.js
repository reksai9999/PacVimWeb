// Player - Vim command execution with smooth animation

// Commands that should "teleport" (instant with fast visual slide) vs animate cell-by-cell
const ANIMATED_CMDS = new Set(['h', 'j', 'k', 'l']);

class Player {
    constructor(x, y) {
        this.gridX = x;
        this.gridY = y;
        this.renderX = x * TILE_SIZE;
        this.renderY = y * TILE_SIZE;
        this.targetGridX = x;
        this.targetGridY = y;
        this.isAnimating = false;
        this.isTeleporting = false; // fast visual slide for instant commands
        this.moveQueue = [];
        this.facingDir = 'right';
        this.animFrame = 0;
        this.lastFind = null; // { type: 'f'|'F'|'t'|'T', char: string }
    }

    update(dt, game) {
        this.animFrame += dt * 60;

        if (this.isAnimating) {
            const speed = this.isTeleporting
                ? GAME_CONFIG.TELEPORT_SPEED
                : GAME_CONFIG.PLAYER_MOVE_SPEED;
            const targetPX = this.targetGridX * TILE_SIZE;
            const targetPY = this.targetGridY * TILE_SIZE;
            const dx = targetPX - this.renderX;
            const dy = targetPY - this.renderY;
            const d = Math.sqrt(dx * dx + dy * dy);
            const step = speed * dt;

            if (d < 2) {
                this.renderX = targetPX;
                this.renderY = targetPY;
                this.gridX = this.targetGridX;
                this.gridY = this.targetGridY;
                this.isAnimating = false;
                this.isTeleporting = false;

                // Process arrival
                this._onArriveAtCell(game);

                // Continue move queue
                if (this.moveQueue.length > 0) {
                    this._startNextMove();
                }
            } else {
                // Update facing direction during movement
                if (Math.abs(dx) > Math.abs(dy)) {
                    this.facingDir = dx > 0 ? 'right' : 'left';
                } else if (Math.abs(dy) > 0) {
                    this.facingDir = dy > 0 ? 'down' : 'up';
                }

                this.renderX += (dx / d) * Math.min(step, d);
                this.renderY += (dy / d) * Math.min(step, d);
            }
        } else if (this.moveQueue.length > 0) {
            this._startNextMove();
        }
    }

    _startNextMove() {
        const next = this.moveQueue.shift();
        if (next) {
            this.targetGridX = next.x;
            this.targetGridY = next.y;
            this.isAnimating = true;
            this.isTeleporting = next.teleport || false;

            if (next.x > this.gridX) this.facingDir = 'right';
            else if (next.x < this.gridX) this.facingDir = 'left';
            else if (next.y > this.gridY) this.facingDir = 'down';
            else if (next.y < this.gridY) this.facingDir = 'up';
        }
    }

    _onArriveAtCell(game) {
        const cell = game.mapData.grid[this.gridY]?.[this.gridX];
        if (!cell) return;

        if (cell.type === Tile.TILDE) {
            game.onPlayerDeath();
            return;
        }

        if (cell.type === Tile.TEXT && !cell.collected) {
            cell.collected = true;
            game.collectedPoints++;
            game.score += GAME_CONFIG.SCORE_PER_CHAR;
            audio.play('collect');
            if (game.renderer) {
                game.renderer.spawnParticles(
                    this.gridX * TILE_SIZE + TILE_SIZE / 2,
                    this.gridY * TILE_SIZE + TILE_SIZE / 2,
                    Palette.PLAYER_GLOW, 4
                );
            }
        }

        // Ghost collision
        for (const ghost of game.ghosts) {
            if (ghost.gridX === this.gridX && ghost.gridY === this.gridY) {
                game.onPlayerDeath();
                return;
            }
        }

        // Win check
        if (game.collectedPoints >= game.mapData.totalPoints) {
            game.onLevelComplete();
        }
    }

    // Instant-move: collect text along path, then visually slide to target
    _teleport(path, game) {
        if (!path || path.length === 0) return false;
        const target = path[path.length - 1];

        // Collect all text on path (skip current position)
        let collected = 0;
        for (let i = 0; i < path.length; i++) {
            const p = path[i];
            const cell = game.mapData.grid[p.y]?.[p.x];
            if (!cell) continue;

            if (cell.type === Tile.TILDE) {
                // Death on path — set position to cell before danger
                if (i > 0) {
                    const safe = path[i - 1];
                    this.gridX = safe.x;
                    this.gridY = safe.y;
                    this.renderX = safe.x * TILE_SIZE;
                    this.renderY = safe.y * TILE_SIZE;
                }
                game.onPlayerDeath();
                return false;
            }

            if (cell.type === Tile.TEXT && !cell.collected) {
                cell.collected = true;
                game.collectedPoints++;
                game.score += GAME_CONFIG.SCORE_PER_CHAR;
                collected++;
                if (game.renderer) {
                    game.renderer.spawnParticles(
                        p.x * TILE_SIZE + TILE_SIZE / 2,
                        p.y * TILE_SIZE + TILE_SIZE / 2,
                        Palette.PLAYER_GLOW, 2
                    );
                }
            }
        }

        if (collected > 0) audio.play('collect');

        // Move to target instantly (logically)
        this.gridX = target.x;
        this.gridY = target.y;

        // Start visual teleport slide
        this.targetGridX = target.x;
        this.targetGridY = target.y;
        this.isAnimating = true;
        this.isTeleporting = true;

        if (target.x > this.gridX) this.facingDir = 'right';
        else if (target.x < this.gridX) this.facingDir = 'left';
        else if (target.y > this.gridY) this.facingDir = 'down';
        else if (target.y < this.gridY) this.facingDir = 'up';

        // Ghost collision at destination
        for (const ghost of game.ghosts) {
            if (ghost.gridX === this.gridX && ghost.gridY === this.gridY) {
                game.onPlayerDeath();
                return false;
            }
        }

        // Win check
        if (game.collectedPoints >= game.mapData.totalPoints) {
            game.onLevelComplete();
        }

        return true;
    }

    // Vim command execution - called by InputBuffer
    executeCommand(cmd, count, game) {
        if (game.isDead) return;

        const grid = game.mapData.grid;
        const mapW = game.mapData.width;
        const mapH = game.mapData.height;

        // Clear existing queue for new command
        this.moveQueue = [];
        this.isAnimating = false;
        this.isTeleporting = false;

        // G/gg: count is a line number. Instant teleport to target, no path traversal.
        // 0/$/^: instant teleport within line, no path traversal.
        if (cmd === 'G' || cmd === 'gg' || cmd === '0' || cmd === '$' || cmd === '^') {
            let target = null;
            if (cmd === 'gg') {
                target = count === 0 ? this._getFirstLineTarget(grid, mapW, mapH)
                                     : this._getLineTarget(grid, mapW, mapH, count);
            } else if (cmd === 'G') {
                target = count === 0 ? this._getLastLineTarget(grid, mapW, mapH)
                                     : this._getLineTarget(grid, mapW, mapH, count);
            } else {
                switch (cmd) {
                    case '0': target = this._getLineBeginTarget(grid, mapW, mapH); break;
                    case '$': target = this._getLineEndTarget(grid, mapW, mapH); break;
                    case '^': target = this._getFirstNonBlankTarget(grid, mapW, mapH); break;
                }
            }
            if (target) {
                this.gridX = target.x;
                this.gridY = target.y;
                this.renderX = target.x * TILE_SIZE;
                this.renderY = target.y * TILE_SIZE;
                this.targetGridX = target.x;
                this.targetGridY = target.y;
                this._onArriveAtCell(game);
                audio.play('move');
            } else {
                audio.play('wallBump');
            }
            return;
        }

        // f/F/t/T and ;/, : character find (always teleport, within current row)
        if (cmd === 'f' || cmd === 'F' || cmd === 't' || cmd === 'T' || cmd === ';' || cmd === ',') {
            this._execFindChar(cmd, game);
            return;
        }

        // h/j/k/l: animated cell-by-cell
        if (ANIMATED_CMDS.has(cmd)) {
            for (let i = 0; i < count; i++) {
                let path = null;
                switch (cmd) {
                    case 'h': path = this._moveLeft(grid, mapW, mapH); break;
                    case 'l': path = this._moveRight(grid, mapW, mapH); break;
                    case 'k': path = this._moveUp(grid, mapW, mapH); break;
                    case 'j': path = this._moveDown(grid, mapW, mapH); break;
                }
                if (path && path.length > 0) {
                    this.moveQueue.push(...path);
                }
            }
            if (!this.isAnimating && this.moveQueue.length > 0) {
                this._startNextMove();
            }
            if (this.moveQueue.length === 0 && !this.isAnimating) {
                audio.play('wallBump');
            }
            return;
        }

        // All other commands (w/W/b/B/e/E): teleport with path
        let allPath = [];
        for (let i = 0; i < count; i++) {
            let path = null;
            switch (cmd) {
                case 'w': path = this._wordForward(grid, mapW, mapH, true); break;
                case 'W': path = this._wordForward(grid, mapW, mapH, false); break;
                case 'b': path = this._wordBackward(grid, mapW, mapH, true); break;
                case 'B': path = this._wordBackward(grid, mapW, mapH, false); break;
                case 'e': path = this._wordEnd(grid, mapW, mapH, true); break;
                case 'E': path = this._wordEnd(grid, mapW, mapH, false); break;
            }
            if (path && path.length > 0) {
                allPath.push(...path);
                // Update logical position for next iteration
                const last = path[path.length - 1];
                this.gridX = last.x;
                this.gridY = last.y;
            }
        }
        if (allPath.length > 0) {
            this._teleport(allPath, game);
        } else {
            audio.play('wallBump');
        }
    }

    // --- Character find commands (f/F/t/T/;/,) ---

    _execFindChar(cmd, game) {
        let findType, findChar;

        if (cmd === ';') {
            if (!this.lastFind) return;
            findType = this.lastFind.type;
            findChar = this.lastFind.char;
        } else if (cmd === ',') {
            if (!this.lastFind) return;
            // Reverse: f<->F, t<->T
            const rev = { 'f': 'F', 'F': 'f', 't': 'T', 'T': 't' };
            findType = rev[this.lastFind.type];
            findChar = this.lastFind.char;
        } else {
            findType = cmd;
            findChar = this._pendingFindChar;
            if (!findChar) return;
            this.lastFind = { type: cmd, char: findChar };
        }

        this._pendingFindChar = null;

        const grid = game.mapData.grid;
        const mapW = game.mapData.width;
        const mapH = game.mapData.height;

        let path;
        if (findType === 'f' || findType === 't') {
            path = this._findCharForward(grid, mapW, mapH, findChar, findType === 't');
        } else {
            path = this._findCharBackward(grid, mapW, mapH, findChar, findType === 'T');
        }

        if (path && path.length > 0) {
            this._teleport(path, game);
        } else {
            audio.play('wallBump');
        }
    }

    _findCharForward(grid, mapW, mapH, ch, tillOnly) {
        const path = [];
        let cx = this.gridX + 1;
        while (cx < mapW && this._isValid(grid, cx, this.gridY, mapW, mapH)) {
            if (grid[this.gridY][cx].char === ch) {
                if (tillOnly && cx - 1 > this.gridX) {
                    path.push({ x: cx - 1, y: this.gridY });
                } else if (!tillOnly) {
                    path.push({ x: cx, y: this.gridY });
                } else {
                    return []; // till but target is adjacent
                }
                return path;
            }
            path.push({ x: cx, y: this.gridY });
            cx++;
        }
        return [];
    }

    _findCharBackward(grid, mapW, mapH, ch, tillOnly) {
        const path = [];
        let cx = this.gridX - 1;
        while (cx >= 0 && this._isValid(grid, cx, this.gridY, mapW, mapH)) {
            if (grid[this.gridY][cx].char === ch) {
                if (tillOnly && cx + 1 < this.gridX) {
                    path.unshift({ x: cx + 1, y: this.gridY });
                } else if (!tillOnly) {
                    path.unshift({ x: cx, y: this.gridY });
                } else {
                    return []; // till but target is adjacent
                }
                return path;
            }
            path.unshift({ x: cx, y: this.gridY });
            cx--;
        }
        return [];
    }

    // --- Movement helpers ---

    _isValid(grid, x, y, mapW, mapH) {
        if (y < 0 || y >= mapH || x < 0 || x >= mapW) return false;
        return grid[y][x].type !== Tile.WALL;
    }

    _moveLeft(grid, mapW, mapH) {
        const nx = this.gridX - 1;
        if (this._isValid(grid, nx, this.gridY, mapW, mapH)) {
            return [{ x: nx, y: this.gridY }];
        }
        return [];
    }

    _moveRight(grid, mapW, mapH) {
        const nx = this.gridX + 1;
        if (this._isValid(grid, nx, this.gridY, mapW, mapH)) {
            return [{ x: nx, y: this.gridY }];
        }
        return [];
    }

    _moveUp(grid, mapW, mapH) {
        const ny = this.gridY - 1;
        if (this._isValid(grid, this.gridX, ny, mapW, mapH)) {
            return [{ x: this.gridX, y: ny }];
        }
        return [];
    }

    _moveDown(grid, mapW, mapH) {
        const ny = this.gridY + 1;
        if (this._isValid(grid, this.gridX, ny, mapW, mapH)) {
            return [{ x: this.gridX, y: ny }];
        }
        return [];
    }

    // --- Word navigation (single-row, blocked by walls) ---

    // w/W: forward to next word/WORD start
    _wordForward(grid, mapW, mapH, isSmallWord) {
        const isBlank = (ch) => ch === ' ' || ch === '\t';
        const belongsToWord = isSmallWord ? isWordChar : isWORDChar;
        const row = this.gridY;
        const path = [];
        let col = this.gridX;

        const canAdvance = () => col + 1 < mapW && grid[row][col + 1].type !== Tile.WALL;
        const nextChar = () => grid[row][col + 1].char;

        // Step 1: Skip current run of same category
        if (isSmallWord) {
            // w: three categories — WORD, PUNCT (non-word non-blank), BLANK
            const curIsWord = belongsToWord(grid[row][col].char);
            const curIsBlank = isBlank(grid[row][col].char);

            if (curIsWord) {
                while (canAdvance() && belongsToWord(nextChar())) {
                    col++;
                    path.push({ x: col, y: row });
                }
            } else if (!curIsBlank) {
                // On punctuation — skip punctuation run
                while (canAdvance() && !belongsToWord(nextChar()) && !isBlank(nextChar())) {
                    col++;
                    path.push({ x: col, y: row });
                }
            }
            // On blank: skip to Step 2
        } else {
            // W: two categories — non-blank (WORD), blank
            if (!isBlank(grid[row][col].char)) {
                while (canAdvance() && !isBlank(nextChar())) {
                    col++;
                    path.push({ x: col, y: row });
                }
            }
        }

        // Step 2: Skip blanks
        while (canAdvance() && isBlank(nextChar())) {
            col++;
            path.push({ x: col, y: row });
        }

        // Step 3: Land on next character (destination)
        if (canAdvance()) {
            col++;
            path.push({ x: col, y: row });
        }

        return path;
    }

    // b/B: backward to previous word/WORD start
    _wordBackward(grid, mapW, mapH, isSmallWord) {
        const isBlank = (ch) => ch === ' ' || ch === '\t';
        const belongsToWord = isSmallWord ? isWordChar : isWORDChar;
        const row = this.gridY;
        const path = [];
        let col = this.gridX;

        const canRetreat = () => col > 0 && grid[row][col - 1].type !== Tile.WALL;
        const prevChar = () => grid[row][col - 1].char;
        const curChar = () => grid[row][col].char;

        // Step 1: Move back one cell
        if (!canRetreat()) return [];
        col--;
        path.push({ x: col, y: row });

        // Step 2: Skip blanks backward
        while (canRetreat() && isBlank(curChar())) {
            col--;
            path.push({ x: col, y: row });
        }

        // Step 3: Skip current category backward to find word start
        if (isSmallWord) {
            // b: three categories — WORD, PUNCT, BLANK
            if (belongsToWord(curChar())) {
                while (canRetreat() && belongsToWord(prevChar())) {
                    col--;
                    path.push({ x: col, y: row });
                }
            } else if (!isBlank(curChar())) {
                // On punctuation — skip to start of this punct run
                while (canRetreat() && !belongsToWord(prevChar()) && !isBlank(prevChar())) {
                    col--;
                    path.push({ x: col, y: row });
                }
            }
        } else {
            // B: two categories — non-blank, blank
            if (!isBlank(curChar())) {
                while (canRetreat() && !isBlank(prevChar())) {
                    col--;
                    path.push({ x: col, y: row });
                }
            }
        }

        return path;
    }

    // e/E: forward to current/next word/WORD end
    _wordEnd(grid, mapW, mapH, isSmallWord) {
        const belongsToWord = isSmallWord ? isWordChar : isWORDChar;
        const row = this.gridY;
        const path = [];
        let col = this.gridX;

        // Advance one step
        if (col + 1 >= mapW || grid[row][col + 1].type === Tile.WALL) return [];
        col++;
        path.push({ x: col, y: row });

        // If landed on a separator, skip past separators
        if (!belongsToWord(grid[row][col].char)) {
            while (col + 1 < mapW && grid[row][col + 1].type !== Tile.WALL && !belongsToWord(grid[row][col + 1].char)) {
                col++;
                path.push({ x: col, y: row });
            }
            if (col + 1 >= mapW || grid[row][col + 1].type === Tile.WALL) return [];
            col++;
            path.push({ x: col, y: row });
        }

        // Skip to end of current word
        while (col + 1 < mapW && grid[row][col + 1].type !== Tile.WALL && belongsToWord(grid[row][col + 1].char)) {
            col++;
            path.push({ x: col, y: row });
        }

        return path;
    }

    // --- Line navigation (instant jump, no path) ---

    _getLineBeginTarget(grid, mapW, mapH) {
        for (let col = 0; col < mapW; col++) {
            if (grid[this.gridY][col].type !== Tile.WALL) {
                return { x: col, y: this.gridY };
            }
        }
        return null;
    }

    _getLineEndTarget(grid, mapW, mapH) {
        for (let col = mapW - 1; col >= 0; col--) {
            if (grid[this.gridY][col].type !== Tile.WALL) {
                return { x: col, y: this.gridY };
            }
        }
        return null;
    }

    _getFirstNonBlankTarget(grid, mapW, mapH) {
        for (let col = 0; col < mapW; col++) {
            const cell = grid[this.gridY][col];
            if (cell.type !== Tile.WALL && cell.type !== Tile.TILDE && cell.char !== ' ') {
                return { x: col, y: this.gridY };
            }
        }
        // Fallback: first walkable cell
        for (let col = 0; col < mapW; col++) {
            if (grid[this.gridY][col].type !== Tile.WALL) {
                return { x: col, y: this.gridY };
            }
        }
        return null;
    }

    // --- File navigation (gg/G/NG) ---

    // Build list of grid rows that have at least one walkable cell
    _getWalkableRows(grid, mapW, mapH) {
        const rows = [];
        for (let row = 0; row < mapH; row++) {
            for (let col = 0; col < mapW; col++) {
                if (grid[row][col].type !== Tile.WALL) {
                    rows.push(row);
                    break;
                }
            }
        }
        return rows;
    }

    // Instant teleport targets (no path, no沿途收集)
    _getFirstLineTarget(grid, mapW, mapH) {
        const rows = this._getWalkableRows(grid, mapW, mapH);
        if (rows.length === 0) return null;
        const row = rows[0];
        const col = this._findFirstNonBlank(grid, row, mapW);
        return col >= 0 ? { x: col, y: row } : null;
    }

    _getLastLineTarget(grid, mapW, mapH) {
        const rows = this._getWalkableRows(grid, mapW, mapH);
        if (rows.length === 0) return null;
        for (let i = rows.length - 1; i >= 0; i--) {
            const row = rows[i];
            const col = this._findFirstNonBlank(grid, row, mapW);
            if (col >= 0) return { x: col, y: row };
        }
        return null;
    }

    _getLineTarget(grid, mapW, mapH, lineNum) {
        const rows = this._getWalkableRows(grid, mapW, mapH);
        if (rows.length === 0) return null;
        const idx = clamp(lineNum - 1, 0, rows.length - 1);
        const row = rows[idx];
        const col = this._findFirstNonBlank(grid, row, mapW);
        if (col >= 0) return { x: col, y: row };
        // Target row has no content, search nearby rows
        for (let offset = 1; offset <= rows.length; offset++) {
            for (const d of [1, -1]) {
                const ni = idx + d * offset;
                if (ni >= 0 && ni < rows.length) {
                    const c = this._findFirstNonBlank(grid, rows[ni], mapW);
                    if (c >= 0) return { x: c, y: rows[ni] };
                }
            }
        }
        return null;
    }

    _findFirstNonBlank(grid, row, mapW) {
        for (let col = 0; col < mapW; col++) {
            const cell = grid[row][col];
            if (cell.type !== Tile.WALL && cell.type !== Tile.TILDE && cell.char !== ' ') {
                return col;
            }
        }
        return -1;
    }

    setInitialPos(x, y) {
        this.gridX = x;
        this.gridY = y;
        this.renderX = x * TILE_SIZE;
        this.renderY = y * TILE_SIZE;
        this.targetGridX = x;
        this.targetGridY = y;
        this.moveQueue = [];
        this.isAnimating = false;
        this.isTeleporting = false;
        this.lastFind = null;
    }
}
