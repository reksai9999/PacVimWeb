// Renderer - Canvas pixel-art drawing pipeline with auto-scaling

class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.animFrame = 0;
        this.particles = [];
        this.scale = 1;
        this.viewportW = 800;
        this.viewportH = 600;
    }

    resize() {
        const dpr = window.devicePixelRatio || 1;
        const w = window.innerWidth;
        const h = window.innerHeight;
        this.canvas.width = w * dpr;
        this.canvas.height = h * dpr;
        this.canvas.style.width = w + 'px';
        this.canvas.style.height = h + 'px';
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.viewportW = w;
        this.viewportH = h;
    }

    computeScale(mapW, mapH) {
        // Leave margin for HUD (60px top + 40px bottom)
        const availW = this.viewportW;
        const availH = this.viewportH - 100;
        const idealScale = Math.min(
            availW / (mapW * TILE_SIZE),
            availH / (mapH * TILE_SIZE)
        ) * 0.92;
        this.scale = clamp(idealScale, 0.45, 2.8);
        return this.scale;
    }

    clear() {
        this.ctx.fillStyle = Palette.BG;
        this.ctx.fillRect(0, 0, this.viewportW, this.viewportH);
    }

    render(game, camera) {
        this.animFrame += 1;
        this.clear();

        const ctx = this.ctx;
        const s = this.scale;

        // Camera center in unscaled pixel space
        const camCX = camera.x + camera.viewportWidth / 2;
        const camCY = camera.y + camera.viewportHeight / 2;

        ctx.save();
        // Translate to screen center, scale, then offset to camera center
        ctx.translate(this.viewportW / 2, this.viewportH / 2);
        ctx.scale(s, s);
        ctx.translate(-Math.round(camCX), -Math.round(camCY));

        // Draw tiles
        this._drawTiles(ctx, game.mapData, camera);

        // Draw ghosts
        for (const ghost of game.ghosts) {
            if (ghost.active || ghost.isAnimating) {
                this._drawGhost(ctx, ghost.renderX, ghost.renderY, ghost.animFrame);
            }
        }

        // Draw player
        if (!game.isDead) {
            this._drawPlayer(ctx, game.player.renderX, game.player.renderY, game.player.facingDir);
        }

        // Draw particles
        this._updateAndDrawParticles(ctx);

        ctx.restore();
    }

    _drawTiles(ctx, mapData, camera) {
        const s = TILE_SIZE;
        const startX = Math.max(0, Math.floor(camera.x / s) - 1);
        const startY = Math.max(0, Math.floor(camera.y / s) - 1);
        const endX = Math.min(mapData.width, Math.ceil((camera.x + camera.viewportWidth) / s) + 2);
        const endY = Math.min(mapData.height, Math.ceil((camera.y + camera.viewportHeight) / s) + 2);

        for (let row = startY; row < endY; row++) {
            for (let col = startX; col < endX; col++) {
                const cell = mapData.grid[row][col];
                const px = col * s;
                const py = row * s;

                switch (cell.type) {
                    case Tile.WALL:
                        this._drawWall(ctx, px, py, cell.connectivity);
                        break;
                    case Tile.TEXT:
                        this._drawText(ctx, px, py, cell.char, cell.collected);
                        break;
                    case Tile.TILDE:
                        this._drawTilde(ctx, px, py);
                        break;
                    case Tile.EMPTY:
                        if (row > 0 && row < mapData.height - 1) {
                            ctx.fillStyle = Palette.BG_DARK;
                            ctx.fillRect(px, py, s, s);
                        }
                        break;
                }
            }
        }
    }

    _drawWall(ctx, px, py, conn) {
        const s = TILE_SIZE;
        const bev = 3;

        ctx.fillStyle = Palette.WALL_BASE;
        ctx.fillRect(px, py, s, s);

        if (conn && !conn.top) {
            ctx.fillStyle = Palette.WALL_LIGHT;
            ctx.fillRect(px, py, s, bev);
            ctx.fillStyle = Palette.WALL_TOP;
            ctx.fillRect(px + 1, py, s - 2, 1);
        }
        if (conn && !conn.left) {
            ctx.fillStyle = Palette.WALL_LIGHT;
            ctx.fillRect(px, py, bev, s);
        }
        if (conn && !conn.bottom) {
            ctx.fillStyle = Palette.WALL_DARK;
            ctx.fillRect(px, py + s - bev, s, bev);
        }
        if (conn && !conn.right) {
            ctx.fillStyle = Palette.WALL_DARK;
            ctx.fillRect(px + s - bev, py, bev, s);
        }
        if (conn && !conn.top && !conn.left) {
            ctx.fillStyle = Palette.WALL_TOP;
            ctx.fillRect(px, py, bev, bev);
        }
        if (conn && !conn.top && !conn.right) {
            ctx.fillStyle = Palette.WALL_BASE;
            ctx.fillRect(px + s - bev, py, bev, bev);
        }
    }

    _drawText(ctx, px, py, ch, collected) {
        const s = TILE_SIZE;
        if (collected) {
            ctx.fillStyle = 'rgba(43, 91, 60, 0.3)';
            ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
            ctx.fillStyle = Palette.TEXT_COLLECTED;
        } else {
            ctx.fillStyle = 'rgba(240, 230, 211, 0.04)';
            ctx.fillRect(px + 1, py + 1, s - 2, s - 2);
            ctx.fillStyle = Palette.TEXT;
        }
        ctx.font = `bold ${Math.floor(s * 0.6)}px "Press Start 2P", monospace`;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        ctx.fillText(ch, px + s / 2, py + s / 2 + 1);
    }

    _drawTilde(ctx, px, py) {
        const s = TILE_SIZE;
        const pulse = Math.sin(this.animFrame * 0.06) * 0.3 + 0.7;
        ctx.fillStyle = `rgba(0, 212, 170, ${pulse * 0.1})`;
        ctx.fillRect(px, py, s, s);
        ctx.fillStyle = Palette.TILDE;
        ctx.globalAlpha = pulse;
        ctx.font = `bold ${Math.floor(s * 0.7)}px "Press Start 2P", monospace`;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        ctx.fillText('~', px + s / 2, py + s / 2);
        ctx.globalAlpha = 1;
    }

    _drawPlayer(ctx, px, py, facingDir) {
        const s = TILE_SIZE;
        const blink = Math.sin(this.animFrame * 0.08) * 0.15 + 0.85;
        const pad = 2;

        ctx.fillStyle = `rgba(46, 204, 64, ${blink * 0.25})`;
        ctx.fillRect(px - 3, py - 3, s + 6, s + 6);

        ctx.fillStyle = Palette.PLAYER_BODY;
        ctx.fillRect(px + pad, py + pad, s - pad * 2, s - pad * 2);

        ctx.fillStyle = Palette.PLAYER_INNER;
        ctx.fillRect(px + pad + 2, py + pad + 2, s - pad * 2 - 4, s - pad * 2 - 4);

        ctx.fillStyle = Palette.PLAYER_GLOW;
        const barH = Math.max(2, Math.floor(s * 0.15));
        ctx.fillRect(px + pad, py + s - pad - barH, s - pad * 2, barH);

        const cx = px + s / 2;
        const cy = py + s / 2;
        const ts = 3;
        if (facingDir === 'right') ctx.fillRect(px + s - pad - ts * 2, cy - ts, ts * 2, ts * 2);
        else if (facingDir === 'left') ctx.fillRect(px + pad, cy - ts, ts * 2, ts * 2);
        else if (facingDir === 'down') ctx.fillRect(cx - ts, py + s - pad - ts * 2, ts * 2, ts * 2);
        else if (facingDir === 'up') ctx.fillRect(cx - ts, py + pad, ts * 2, ts * 2);
    }

    _drawGhost(ctx, px, py, animFrame) {
        const s = TILE_SIZE;
        const wave = Math.sin(animFrame * 0.15) > 0;
        const floatY = Math.sin(animFrame * 0.04) * 2;
        py += floatY;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(px + 4, py + s - 3, s - 8, 3);

        ctx.fillStyle = Palette.GHOST_BODY;
        ctx.fillRect(px + 3, py + s * 0.25, s - 6, s * 0.7);
        ctx.fillRect(px + 5, py + s * 0.15, s - 10, s * 0.12);
        ctx.fillRect(px + 8, py + 5, s - 16, s * 0.1);

        const waveW = Math.floor((s - 6) / 3);
        for (let i = 0; i < 3; i++) {
            const bx = px + 3 + i * waveW;
            const by = wave ? py + s - 6 : py + s - 4;
            ctx.fillStyle = Palette.GHOST_BODY;
            ctx.fillRect(bx, by, waveW - 1, wave ? 5 : 3);
        }

        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.fillRect(px + 6, py + s * 0.2, s * 0.3, s * 0.2);

        ctx.fillStyle = Palette.GHOST_EYES;
        const eyeW = Math.floor(s * 0.18);
        const eyeH = Math.floor(s * 0.22);
        ctx.fillRect(px + Math.floor(s * 0.2), py + Math.floor(s * 0.3), eyeW, eyeH);
        ctx.fillRect(px + Math.floor(s * 0.6), py + Math.floor(s * 0.3), eyeW, eyeH);

        ctx.fillStyle = Palette.GHOST_PUPIL;
        const pupW = Math.max(2, Math.floor(s * 0.07));
        const pupH = Math.max(3, Math.floor(s * 0.14));
        ctx.fillRect(px + Math.floor(s * 0.27), py + Math.floor(s * 0.35), pupW, pupH);
        ctx.fillRect(px + Math.floor(s * 0.67), py + Math.floor(s * 0.35), pupW, pupH);
    }

    spawnParticles(x, y, color, count = 6) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x, y,
                vx: (Math.random() - 0.5) * 120,
                vy: (Math.random() - 0.5) * 120,
                life: 0.4 + Math.random() * 0.3,
                maxLife: 0.4 + Math.random() * 0.3,
                size: 2 + Math.random() * 3,
                color
            });
        }
    }

    _updateAndDrawParticles(ctx) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * 0.016;
            p.y += p.vy * 0.016;
            p.life -= 0.016;
            if (p.life <= 0) { this.particles.splice(i, 1); continue; }
            ctx.globalAlpha = p.life / p.maxLife;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
        ctx.globalAlpha = 1;
    }
}
