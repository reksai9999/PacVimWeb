// Camera - smooth viewport scrolling

class Camera {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.viewportWidth = 800;
        this.viewportHeight = 600;
        this.mapPixelWidth = 800;
        this.mapPixelHeight = 600;
    }

    setMapSize(mapW, mapH) {
        this.mapPixelWidth = mapW * TILE_SIZE;
        this.mapPixelHeight = mapH * TILE_SIZE;
    }

    setViewport(w, h) {
        this.viewportWidth = w;
        this.viewportHeight = h;
    }

    follow(targetX, targetY, dt) {
        const targetCamX = targetX - this.viewportWidth / 2 + TILE_SIZE / 2;
        const targetCamY = targetY - this.viewportHeight / 2 + TILE_SIZE / 2;

        const speed = 6;
        this.x += (targetCamX - this.x) * Math.min(1, speed * dt);
        this.y += (targetCamY - this.y) * Math.min(1, speed * dt);

        this.x = clamp(this.x, 0, Math.max(0, this.mapPixelWidth - this.viewportWidth));
        this.y = clamp(this.y, 0, Math.max(0, this.mapPixelHeight - this.viewportHeight));

        // If map fits in viewport, center it
        if (this.mapPixelWidth <= this.viewportWidth) {
            this.x = -(this.viewportWidth - this.mapPixelWidth) / 2;
        }
        if (this.mapPixelHeight <= this.viewportHeight) {
            this.y = -(this.viewportHeight - this.mapPixelHeight) / 2;
        }
    }

    getOffset() {
        return { x: this.x, y: this.y };
    }

    snapTo(targetX, targetY) {
        const targetCamX = targetX - this.viewportWidth / 2 + TILE_SIZE / 2;
        const targetCamY = targetY - this.viewportHeight / 2 + TILE_SIZE / 2;
        this.x = clamp(targetCamX, 0, Math.max(0, this.mapPixelWidth - this.viewportWidth));
        this.y = clamp(targetCamY, 0, Math.max(0, this.mapPixelHeight - this.viewportHeight));
        if (this.mapPixelWidth <= this.viewportWidth) {
            this.x = -(this.viewportWidth - this.mapPixelWidth) / 2;
        }
        if (this.mapPixelHeight <= this.viewportHeight) {
            this.y = -(this.viewportHeight - this.mapPixelHeight) / 2;
        }
    }
}
