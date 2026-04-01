// Utility functions

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}

function dist(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
}

function isAlphaNumeric(ch) {
    const code = ch.charCodeAt(0);
    return (code >= 48 && code <= 57) ||   // 0-9
           (code >= 65 && code <= 90) ||    // A-Z
           (code >= 97 && code <= 122);     // a-z
}

function isWordChar(ch) {
    // Vim "word" = alphanumeric + underscore
    return isAlphaNumeric(ch) || ch === '_';
}

function isWORDChar(ch) {
    // Vim "WORD" = non-space
    return ch !== ' ' && ch !== '\t';
}

function isDigit(ch) {
    return ch >= '0' && ch <= '9';
}

function isMotionKey(key) {
    return ['h', 'j', 'k', 'l', 'w', 'W', 'b', 'B', 'e', 'E'].includes(key);
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}
