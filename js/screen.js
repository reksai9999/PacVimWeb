// Screen manager - handles all UI screens, i18n, transitions

class ScreenManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.game = new Game();
        this.renderer = new Renderer(canvas);
        this.game.setRenderer(this.renderer);

        this.currentScreen = 'start';
        this.menuIndex = 0;
        this.levelSelectIndex = 0;
        this.deathTimeout = null;
        this.menuItems = {};

        // Init i18n
        i18n.init();
        i18n.onChange(() => this._updateAllTexts());

        // Level complete callback
        this.game.onLevelCompleteCallback = (data) => {
            this._showScreen('levelComplete');
            document.getElementById('lcTime').textContent = formatTime(data.time);
            document.getElementById('lcScore').textContent = '+' + data.score;
            document.getElementById('lcBonus').textContent = '+' + data.bonus;
            document.getElementById('lcLives').innerHTML = this._heartsHTML(data.lives);
            const extraEl = document.getElementById('lcExtraLife');
            if (data.extraLife) {
                extraEl.style.display = '';
                extraEl.textContent = i18n.t('stats.extraLife');
                extraEl.style.color = '#2ECC40';
            } else {
                extraEl.style.display = 'none';
            }
        };

        this._buildLevelGrid();
        this._updateAllTexts();
    }

    _t(key) { return i18n.t(key); }

    _buildStartMenu() {
        const items = [
            { action: 'start', labelKey: 'menu.startGame' },
            { action: 'level', labelKey: 'menu.levelSelect' },
            { action: 'help', labelKey: 'menu.howToPlay' },
            { action: 'difficulty', labelKey: 'menu.difficulty',
              dynamic: () => `${this._t('menu.difficulty')}: ${this.game.difficulty === 'hard' ? this._t('menu.hard') : this._t('menu.normal')}` },
            { action: 'lang', labelKey: 'menu.lang',
              dynamic: () => `${this._t('menu.lang')}: ${i18n.currentLangName()}` },
        ];
        this.menuItems.start = items;

        const container = document.getElementById('startMenu');
        container.innerHTML = '';
        items.forEach((item, i) => {
            const div = document.createElement('div');
            div.className = 'menu-item' + (i === this.menuIndex ? ' selected' : '');
            div.textContent = item.dynamic ? item.dynamic() : this._t(item.labelKey);
            div.dataset.action = item.action;
            container.appendChild(div);
        });
    }

    _buildGameOverMenu() {
        const items = [
            { action: 'retry', labelKey: 'menu.retry' },
            { action: 'menu', labelKey: 'menu.mainMenu' },
        ];
        this.menuItems.gameOver = items;

        const container = document.getElementById('gameOverMenu');
        container.innerHTML = '';
        items.forEach((item, i) => {
            const div = document.createElement('div');
            div.className = 'menu-item' + (i === this.menuIndex ? ' selected' : '');
            div.textContent = this._t(item.labelKey);
            container.appendChild(div);
        });
    }

    _buildLevelGrid() {
        const grid = document.getElementById('levelGrid');
        grid.innerHTML = '';
        for (let i = 0; i < GAME_CONFIG.TOTAL_LEVELS; i++) {
            const cell = document.createElement('div');
            cell.className = 'level-cell';
            cell.textContent = i;
            cell.dataset.level = i;
            grid.appendChild(cell);
        }
    }

    _updateLevelGrid() {
        document.querySelectorAll('.level-cell').forEach(cell => {
            const lvl = parseInt(cell.dataset.level);
            cell.classList.toggle('unlocked', lvl <= this.game.maxUnlockedLevel);
            cell.classList.toggle('completed', this.game.levelCompleted[lvl]);
            cell.classList.toggle('selected', lvl === this.levelSelectIndex);
        });
    }

    _heartsHTML(lives) {
        let html = '';
        for (let i = 0; i < lives; i++) html += '<span class="heart">\u2665</span>';
        for (let i = lives; i < GAME_CONFIG.MAX_LIVES; i++) {
            if (i < Math.max(lives, GAME_CONFIG.START_LIVES))
                html += '<span class="heart empty">\u2665</span>';
        }
        return html;
    }

    _showScreen(name) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const el = document.getElementById(name + 'Screen');
        if (el) el.classList.add('active');
        this.currentScreen = name;
    }

    showGame() {
        this._showScreen('game');
        this._buildGameHints();
        this._updateHUD();
    }

    _buildGameHints() {
        const el = document.getElementById('gameHints');
        if (this.game.difficulty !== 'normal') {
            el.style.display = 'none';
            return;
        }
        const kb = (keys) => keys.split('').map(k => '<kbd>' + k + '</kbd>').join('');
        const sep = '<span class="hint-sep">|</span>';
        el.innerHTML =
            '<span class="hint-group">' + this._t('hint.basic') + ':' + sep + kb('hjkl') + '</span>' +
            '<span class="hint-group">' + this._t('hint.line') + ':' + sep + kb('0$^') + '</span>' +
            '<span class="hint-group">' + this._t('hint.word') + ':' + sep + kb('wbe') + '</span>' +
            '<span class="hint-group">' + this._t('hint.find') + ':' + sep + kb('f') + kb('/') + kb('t') + '</span>' +
            '<span class="hint-group">' + this._t('hint.file') + ':' + sep + kb('gg') + kb('G') + '</span>';
        el.style.display = 'flex';
    }

    _updateHUD() {
        document.getElementById('hudLives').innerHTML = this._heartsHTML(this.game.lives);
        document.getElementById('hudLevel').textContent = `${this._t('hud.level')} ${this.game.level}`;
        document.getElementById('hudScore').textContent = this.game.score;
        document.getElementById('hudTimer').textContent = formatTime(this.game.levelTime);
        document.getElementById('hudPoints').textContent =
            `${this.game.collectedPoints}/${this.game.mapData ? this.game.mapData.totalPoints : 0}`;
        document.getElementById('hudBuffer').textContent = this.game.inputBuffer.getDisplay();
    }

    _updateMenuSelection(menuId) {
        const items = this.menuItems[menuId];
        if (!items) return;
        const containerId = menuId === 'start' ? 'startMenu' : 'gameOverMenu';
        const menuEls = document.getElementById(containerId).querySelectorAll('.menu-item');
        menuEls.forEach((el, i) => {
            el.classList.toggle('selected', i === this.menuIndex);
            const item = items[i];
            if (item.dynamic) el.textContent = item.dynamic();
        });
    }

    _buildHelpContent() {
        const kb = (keys) => keys.split('').map(k => `<kbd>${k}</kbd>`).join('');
        const kbd = (k) => `<kbd>${k}</kbd>`;

        let html = '';

        // Movement section
        html += `<div class="help-grid">`;

        html += `<div class="help-section"><h3>${this._t('help.sec.basicMove')}</h3>`;
        html += `<div class="help-row">${kb('hjkl')} <span class="help-desc">${this._t('help.h')} / ${this._t('help.j')} / ${this._t('help.k')} / ${this._t('help.l')}</span></div>`;
        html += `</div>`;

        html += `<div class="help-section"><h3>${this._t('help.sec.lineMove')}</h3>`;
        html += `<div class="help-row">${kbd('0')} <span class="help-desc">${this._t('help.zero')}</span></div>`;
        html += `<div class="help-row">${kbd('$')} <span class="help-desc">${this._t('help.dollar')}</span></div>`;
        html += `<div class="help-row">${kbd('^')} <span class="help-desc">${this._t('help.caret')}</span></div>`;
        html += `</div>`;

        html += `<div class="help-section"><h3>${this._t('help.sec.wordMove')}</h3>`;
        html += `<div class="help-row">${kbd('w')} ${kbd('W')} <span class="help-desc">${this._t('help.w')} / ${this._t('help.W')}</span></div>`;
        html += `<div class="help-row">${kbd('b')} ${kbd('B')} <span class="help-desc">${this._t('help.b')} / ${this._t('help.B')}</span></div>`;
        html += `<div class="help-row">${kbd('e')} ${kbd('E')} <span class="help-desc">${this._t('help.e')} / ${this._t('help.E')}</span></div>`;
        html += `<div class="help-row" style="color:#5A5A6E;font-style:italic">${this._t('help.wordVsWORD')}</div>`;
        html += `</div>`;

        html += `<div class="help-section"><h3>${this._t('help.sec.fileMove')}</h3>`;
        html += `<div class="help-row">${kb('gg')} <span class="help-desc">${this._t('help.gg')}</span></div>`;
        html += `<div class="help-row">${kbd('G')} <span class="help-desc">${this._t('help.G')}</span></div>`;
        html += `<div class="help-row">${kbd('5')}${kbd('G')} <span class="help-desc">${this._t('help.numG')}</span></div>`;
        html += `<div class="help-row">${kbd('5')}${kbd('g')}${kbd('g')} <span class="help-desc">${this._t('help.numGg')}</span></div>`;
        html += `</div>`;

        html += `<div class="help-section"><h3>${this._t('help.sec.charFind')}</h3>`;
        html += `<div class="help-row">${kbd('f')}${kbd('a')} <span class="help-desc">${this._t('help.f')}</span></div>`;
        html += `<div class="help-row">${kbd('F')}${kbd('a')} <span class="help-desc">${this._t('help.F')}</span></div>`;
        html += `<div class="help-row">${kbd('t')}${kbd('a')} <span class="help-desc">${this._t('help.t')}</span></div>`;
        html += `<div class="help-row">${kbd('T')}${kbd('a')} <span class="help-desc">${this._t('help.T')}</span></div>`;
        html += `<div class="help-row">${kbd(';')} <span class="help-desc">${this._t('help.semicolon')}</span></div>`;
        html += `<div class="help-row">${kbd(',')} <span class="help-desc">${this._t('help.comma')}</span></div>`;
        html += `</div>`;

        html += `</div>`; // end help-grid

        // Count prefix
        html += `<div class="help-section"><h3>${this._t('help.sec.repeat')}</h3>`;
        html += `<div class="help-row">${kbd('3')}${kbd('w')} <span class="help-desc">${this._t('help.3w')}</span></div>`;
        html += `<div class="help-row">${kbd('2')}${kbd('j')} <span class="help-desc">${this._t('help.2j')}</span></div>`;
        html += `</div>`;

        // Divider
        html += `<hr class="help-divider">`;

        // Legend
        html += `<div class="help-legend">`;
        html += `<p><span class="legend-wall"></span> ${this._t('help.legend.wall')}</p>`;
        html += `<p><span class="legend-tilde">~</span> ${this._t('help.legend.tilde')}</p>`;
        html += `<p><span class="legend-text">A</span> ${this._t('help.legend.text')}</p>`;
        html += `<p><span class="legend-ghost"></span> ${this._t('help.legend.ghost')}</p>`;
        html += `</div>`;

        // Rules
        html += `<div class="help-rules">`;
        html += `<p><strong style="color:#FFD700">${this._t('help.sec.rules')}</strong></p>`;
        for (let i = 1; i <= 7; i++) {
            const key = `help.rule${i}`;
            const text = this._t(key);
            if (text !== key) html += `<p>${i}. ${text}</p>`;
        }
        html += `</div>`;

        // Tips
        html += `<div class="help-tips">`;
        html += `<p><strong style="color:#FFD700">${this._t('help.sec.tips')}</strong></p>`;
        for (let i = 1; i <= 8; i++) {
            const key = `help.tip${i}`;
            const text = this._t(key);
            if (text !== key) html += `<p>\u2605 ${text}</p>`;
        }
        html += `</div>`;

        document.getElementById('helpBody').innerHTML = html;
    }

    _updateAllTexts() {
        // Start screen
        document.getElementById('mainTitle').textContent = this._t('title');
        document.getElementById('mainSubtitle').textContent = this._t('subtitle');
        document.getElementById('startHint').textContent = this._t('hint.navigate');
        this._buildStartMenu();

        // Level complete
        document.getElementById('lcTitle').textContent = this._t('levelComplete');
        document.getElementById('lcTimeLabel').textContent = this._t('stats.time');
        document.getElementById('lcScoreLabel').textContent = this._t('stats.score');
        document.getElementById('lcBonusLabel').textContent = this._t('stats.bonus');
        document.getElementById('lcLivesLabel').textContent = this._t('stats.lives');
        document.getElementById('lcHint').textContent = this._t('hint.pressEnter');

        // Game over
        document.getElementById('goTitle').textContent = this._t('gameOver');
        document.getElementById('goScoreLabel').textContent = this._t('stats.finalScore');
        document.getElementById('goLevelLabel').textContent = this._t('stats.reachedLevel');
        this._buildGameOverMenu();

        // Level select
        document.getElementById('lsTitle').textContent = this._t('selectLevel');
        document.getElementById('lsHint').textContent = this._t('hint.levelSelect');

        // Help
        document.getElementById('helpTitle').textContent = this._t('help.title');
        document.getElementById('helpHint').textContent = this._t('hint.goBack');
        this._buildHelpContent();

        // Death
        document.getElementById('deathText').textContent = this._t('youDied');

        // Page title
        document.title = `PacVim - ${this._t('subtitle')}`;
    }

    handleKey(key) {
        switch (this.currentScreen) {
            case 'start': this._handleStartKey(key); break;
            case 'game': this._handleGameKey(key); break;
            case 'levelComplete': this._handleLevelCompleteKey(key); break;
            case 'gameOver': this._handleGameOverKey(key); break;
            case 'levelSelect': this._handleLevelSelectKey(key); break;
            case 'help': this._handleHelpKey(key); break;
        }
    }

    _handleStartKey(key) {
        audio.init();
        audio.resume();

        if (key === 'j' || key === 'ArrowDown') {
            this.menuIndex = (this.menuIndex + 1) % this.menuItems.start.length;
            this._updateMenuSelection('start');
            audio.play('menuMove');
        } else if (key === 'k' || key === 'ArrowUp') {
            this.menuIndex = (this.menuIndex - 1 + this.menuItems.start.length) % this.menuItems.start.length;
            this._updateMenuSelection('start');
            audio.play('menuMove');
        } else if (key === 'Enter') {
            audio.play('menuSelect');
            const action = this.menuItems.start[this.menuIndex].action;
            switch (action) {
                case 'start':
                    this.game.resetGame();
                    this.showGame();
                    break;
                case 'level':
                    this.levelSelectIndex = 0;
                    this._updateLevelGrid();
                    this._showScreen('levelSelect');
                    break;
                case 'help':
                    this._buildHelpContent();
                    this._showScreen('help');
                    break;
                case 'difficulty':
                    this.game.setDifficulty(this.game.difficulty === 'hard' ? 'normal' : 'hard');
                    this._updateMenuSelection('start');
                    break;
                case 'lang':
                    i18n.nextLang();
                    break;
            }
        }
    }

    _handleGameKey(key) {
        if (key === 'Escape') {
            this._showScreen('start');
            this.menuIndex = 0;
            this._updateAllTexts();
            return;
        }

        this.game.handleKey(key);
        this._updateHUD();

        if (this.game.isDead && !this.deathTimeout) {
            this.deathTimeout = setTimeout(() => {
                this._showScreen('deathOverlay');
                this.deathTimeout = setTimeout(() => {
                    document.getElementById('deathOverlay').classList.remove('active');
                    this.deathTimeout = null;
                    if (this.game.lives <= 0) {
                        document.getElementById('goScore').textContent = this.game.score;
                        document.getElementById('goLevel').textContent = this.game.level;
                        this.menuIndex = 0;
                        this._updateAllTexts();
                        this._showScreen('gameOver');
                    } else {
                        this.game.retryLevel();
                        this.showGame();
                    }
                }, GAME_CONFIG.DEATH_DISPLAY_TIME);
            }, 300);
        }
    }

    _handleLevelCompleteKey(key) {
        if (key === 'Enter') {
            audio.play('menuSelect');
            this.game.nextLevel();
            this.showGame();
        }
    }

    _handleGameOverKey(key) {
        if (key === 'j' || key === 'ArrowDown') {
            this.menuIndex = (this.menuIndex + 1) % this.menuItems.gameOver.length;
            this._updateMenuSelection('gameOver');
            audio.play('menuMove');
        } else if (key === 'k' || key === 'ArrowUp') {
            this.menuIndex = (this.menuIndex - 1 + this.menuItems.gameOver.length) % this.menuItems.gameOver.length;
            this._updateMenuSelection('gameOver');
            audio.play('menuMove');
        } else if (key === 'Enter') {
            audio.play('menuSelect');
            const action = this.menuItems.gameOver[this.menuIndex].action;
            if (action === 'retry') {
                this.game.resetGame();
                this.showGame();
            } else if (action === 'menu') {
                this._showScreen('start');
                this.menuIndex = 0;
                this._updateAllTexts();
            }
        }
    }

    _handleLevelSelectKey(key) {
        if (key === 'Escape') {
            this._showScreen('start');
            this._updateAllTexts();
            return;
        }
        const cols = 5;
        const total = GAME_CONFIG.TOTAL_LEVELS;
        if (key === 'h' || key === 'ArrowLeft') {
            this.levelSelectIndex = Math.max(0, this.levelSelectIndex - 1);
        } else if (key === 'l' || key === 'ArrowRight') {
            this.levelSelectIndex = Math.min(total - 1, this.levelSelectIndex + 1);
        } else if (key === 'k' || key === 'ArrowUp') {
            this.levelSelectIndex = Math.max(0, this.levelSelectIndex - cols);
        } else if (key === 'j' || key === 'ArrowDown') {
            this.levelSelectIndex = Math.min(total - 1, this.levelSelectIndex + cols);
        } else if (key === 'Enter') {
            if (this.levelSelectIndex <= this.game.maxUnlockedLevel) {
                audio.play('menuSelect');
                this.game.setDifficulty(this.game.difficulty);
                this.game.startLevel(this.levelSelectIndex);
                this.showGame();
                return;
            }
        }
        this._updateLevelGrid();
        audio.play('menuMove');
    }

    _handleHelpKey(key) {
        if (key === 'Escape' || key === 'q') {
            this._showScreen('start');
            this._updateAllTexts();
        }
    }

    update(dt) {
        if (this.currentScreen === 'game') {
            this.game.update(dt);
            this._updateHUD();
        }
    }

    render() {
        if (this.currentScreen === 'game') {
            this.renderer.render(this.game, this.game.camera);
        } else {
            this.renderer.clear();
        }
    }
}
