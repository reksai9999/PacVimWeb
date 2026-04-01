// Main entry point - game loop initialization

(function() {
    const canvas = document.getElementById('gameCanvas');
    const screenManager = new ScreenManager(canvas);

    function resize() {
        screenManager.renderer.resize();
        const game = screenManager.game;
        if (game.camera && game.mapData) {
            const s = screenManager.renderer.computeScale(game.mapData.width, game.mapData.height);
            game.camera.setViewport(screenManager.renderer.viewportW / s, screenManager.renderer.viewportH / s);
        }
    }
    window.addEventListener('resize', resize);
    resize();

    const gameKeys = new Set([
        'h', 'j', 'k', 'l', 'w', 'W', 'b', 'B', 'e', 'E',
        'G', '0', '$', '^', 'g', 'q', 'n', 'N',
        'f', 'F', 't', 'T', ';', ',',
        'Enter', 'Escape',
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
        '1', '2', '3', '4', '5', '6', '7', '8', '9',
    ]);

    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        // During char-find pending, accept any single printable character
        const inputState = screenManager.game.inputBuffer.state;
        if (inputState === 'F_PENDING' && e.key.length === 1 && !gameKeys.has(e.key)) {
            e.preventDefault();
            screenManager.handleKey(e.key);
            return;
        }
        if (gameKeys.has(e.key)) {
            e.preventDefault();
            screenManager.handleKey(e.key);
        }
    });

    let lastTime = 0;

    function gameLoop(timestamp) {
        const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
        lastTime = timestamp;
        screenManager.update(dt);
        screenManager.render();
        requestAnimationFrame(gameLoop);
    }

    requestAnimationFrame((ts) => {
        lastTime = ts;
        gameLoop(ts);
    });
})();
