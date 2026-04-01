// Ghost - greedy AI with smooth animation

class Ghost {
    constructor(x, y, sleepTime) {
        this.gridX = x;
        this.gridY = y;
        this.sleepTime = sleepTime;
        this.renderX = x * TILE_SIZE;
        this.renderY = y * TILE_SIZE;
        this.targetGridX = x;
        this.targetGridY = y;
        this.moveTimer = 0;
        this.isAnimating = false;
        this.active = false;
        this.animFrame = Math.random() * 100;
        this.deathTimer = 0;
    }

    activate(delay = 0) {
        setTimeout(() => { this.active = true; }, delay);
    }

    update(dt, playerGridX, playerGridY, grid, mapWidth, mapHeight) {
        this.animFrame += dt * 60;

        // Smooth animation
        if (this.isAnimating) {
            const targetPX = this.targetGridX * TILE_SIZE;
            const targetPY = this.targetGridY * TILE_SIZE;
            const dx = targetPX - this.renderX;
            const dy = targetPY - this.renderY;
            const d = Math.sqrt(dx * dx + dy * dy);
            const step = GAME_CONFIG.GHOST_MOVE_SPEED * dt;

            if (d < 2) {
                this.renderX = targetPX;
                this.renderY = targetPY;
                this.gridX = this.targetGridX;
                this.gridY = this.targetGridY;
                this.isAnimating = false;
            } else {
                this.renderX += (dx / d) * Math.min(step, d);
                this.renderY += (dy / d) * Math.min(step, d);
            }
        }

        // AI movement
        if (!this.isAnimating && this.active) {
            this.moveTimer += dt;
            if (this.moveTimer >= this.sleepTime) {
                this.moveTimer -= this.sleepTime;
                this.think(playerGridX, playerGridY, grid, mapWidth, mapHeight);
            }
        }
    }

    think(playerX, playerY, grid, mapW, mapH) {
        const dirs = [
            { dx: 0, dy: -1 },  // up
            { dx: 0, dy: 1 },   // down
            { dx: -1, dy: 0 },  // left
            { dx: 1, dy: 0 }    // right
        ];

        let bestDist = Infinity;
        let bestMove = null;

        for (const dir of dirs) {
            const nx = this.gridX + dir.dx;
            const ny = this.gridY + dir.dy;

            if (ny < 0 || ny >= mapH || nx < 0 || nx >= mapW) continue;
            if (grid[ny][nx].type === Tile.WALL) continue;

            const d = dist(playerX, playerY, nx, ny);
            if (d <= bestDist) {
                bestDist = d;
                bestMove = { x: nx, y: ny };
            }
        }

        if (bestMove) {
            this.targetGridX = bestMove.x;
            this.targetGridY = bestMove.y;
            this.isAnimating = true;
        }
    }

    getPixelPos() {
        return { x: this.renderX, y: this.renderY };
    }
}
