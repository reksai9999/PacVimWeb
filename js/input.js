// Vim command input buffer - state machine

const BufferState = {
    IDLE: 'IDLE',
    DIGITS: 'DIGITS',
    GG_PENDING: 'GG_PENDING',
    G_PENDING: 'G_PENDING',
    F_PENDING: 'F_PENDING',
};

class InputBuffer {
    constructor() {
        this.state = BufferState.IDLE;
        this.buffer = '';
        this.numberPrefix = 0;
        this.lastUpdateTime = 0;
        this.pendingFindType = null; // 'f'|'F'|'t'|'T'
    }

    reset() {
        this.state = BufferState.IDLE;
        this.buffer = '';
        this.numberPrefix = 0;
        this.lastUpdateTime = 0;
        this.pendingFindType = null;
    }

    getDisplay() {
        if (this.buffer.length === 0) return '';
        return '[' + this.buffer + '_]';
    }

    getBufferedCount() {
        return this.numberPrefix || 1;
    }

    handleKey(key, executor) {
        this.lastUpdateTime = performance.now();

        switch (this.state) {
            case BufferState.IDLE:
                return this._handleIdle(key, executor);

            case BufferState.DIGITS:
                return this._handleDigits(key, executor);

            case BufferState.GG_PENDING:
                return this._handleGGPending(key, executor);

            case BufferState.G_PENDING:
                return this._handleGPending(key, executor);

            case BufferState.F_PENDING:
                return this._handleFPending(key, executor);
        }
        return false;
    }

    _handleIdle(key, executor) {
        if (key === 'g') {
            this.state = BufferState.GG_PENDING;
            this.buffer = 'g';
            return true;
        }

        if (key === '0') {
            executor('0', 1);
            return true;
        }

        if (isDigit(key) && key !== '0') {
            this.state = BufferState.DIGITS;
            this.buffer = key;
            this.numberPrefix = parseInt(key);
            return true;
        }

        if (key === 'G') {
            executor('G', 0); // 0 = no count, go to last line
            return true;
        }

        // f/F/t/T: enter character find pending state
        if (key === 'f' || key === 'F' || key === 't' || key === 'T') {
            this.state = BufferState.F_PENDING;
            this.buffer = key;
            this.pendingFindType = key;
            return true;
        }

        // ;/, : repeat/reverse last find
        if (key === ';' || key === ',') {
            executor(key, 1);
            return true;
        }

        if (isMotionKey(key)) {
            executor(key, 1);
            return true;
        }

        if (key === '$' || key === '^') {
            executor(key, 1);
            return true;
        }

        return false;
    }

    _handleDigits(key, executor) {
        if (isDigit(key)) {
            this.buffer += key;
            this.numberPrefix = parseInt(this.buffer);
            return true;
        }

        if (key === 'G') {
            executor('G', this.numberPrefix);
            this.reset();
            return true;
        }

        if (key === 'g') {
            this.state = BufferState.G_PENDING;
            this.buffer += 'g';
            return true;
        }

        // f/F/t/T after digits
        if (key === 'f' || key === 'F' || key === 't' || key === 'T') {
            this.state = BufferState.F_PENDING;
            this.buffer += key;
            this.pendingFindType = key;
            return true;
        }

        if (key === '0') {
            this.reset();
            return false;
        }

        if (isMotionKey(key)) {
            executor(key, this.numberPrefix);
            this.reset();
            return true;
        }

        if (key === '$' || key === '^') {
            executor(key, this.numberPrefix);
            this.reset();
            return true;
        }

        this.reset();
        return false;
    }

    _handleGGPending(key, executor) {
        if (key === 'g') {
            executor('gg', 0);
            this.reset();
            return true;
        }

        this.reset();
        return false;
    }

    _handleGPending(key, executor) {
        if (key === 'g') {
            executor('gg', this.numberPrefix);
            this.reset();
            return true;
        }

        this.reset();
        return false;
    }

    _handleFPending(key, executor) {
        // Any character (except modifier keys) completes the find command
        if (key.length === 1 && key !== 'Escape') {
            // Store the find char on the player via executor
            executor(this.pendingFindType, 1, key);
            this.reset();
            return true;
        }

        this.reset();
        return false;
    }

    checkTimeout() {
        if (this.state !== BufferState.IDLE && this.lastUpdateTime > 0) {
            if (performance.now() - this.lastUpdateTime > GAME_CONFIG.INPUT_BUFFER_TIMEOUT) {
                this.reset();
            }
        }
    }
}
