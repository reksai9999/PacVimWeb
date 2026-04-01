// Game constants
const TILE_SIZE = 32;

const Tile = {
    EMPTY: 0,
    WALL: 1,
    TEXT: 2,
    TILDE: 3
};

const Palette = {
    BG:           '#0F0E17',
    BG_DARK:      '#0A0912',
    WALL_BASE:    '#5C4A32',
    WALL_LIGHT:   '#7B6B4F',
    WALL_DARK:    '#3D3025',
    WALL_TOP:     '#8B7B6B',
    TEXT:         '#F0E6D3',
    TEXT_COLLECTED:'#2B5B3C',
    PLAYER_BODY:  '#2ECC40',
    PLAYER_GLOW:  '#7BF5A0',
    PLAYER_INNER: '#1A8A2A',
    GHOST_BODY:   '#FF4136',
    GHOST_DARK:   '#CC2E24',
    GHOST_EYES:   '#FFFFFF',
    GHOST_PUPIL:  '#0F0E17',
    TILDE:        '#00D4AA',
    TILDE_BG:     'rgba(0, 212, 170, 0.12)',
    HUD_TEXT:     '#F0E6D3',
    HUD_BG:       '#1A1825',
    HUD_ACCENT:   '#FFD700',
    SCORE:        '#FFD700',
    HEART:        '#FF4136',
    HEART_EMPTY:  '#3D3025',
    GRAY:         '#8B8B9E',
    GRAY_DARK:    '#5A5A6E',
};

const GAME_CONFIG = {
    PLAYER_MOVE_SPEED: 480,      // pixels per second
    GHOST_MOVE_SPEED: 320,       // pixels per second
    THINK_MULTIPLIER_NORMAL: 1.2,
    THINK_MULTIPLIER_HARD: 1.0,
    CYCLE_SPEED_FACTOR: 0.8,     // ghost speed increase per cycle
    SCORE_PER_CHAR: 10,
    TIME_BONUS_FACTOR: 5,        // bonus = max(0, (120 - seconds) * factor)
    MAX_LIVES: 5,
    START_LIVES: 3,
    EXTRA_LIFE_LEVELS: [0, 3, 6, 9],
    TOTAL_LEVELS: 10,
    GHOST_SPAWN_DELAY: 1500,     // ms before ghosts start moving
    DEATH_DISPLAY_TIME: 1500,    // ms death overlay shown
    INPUT_BUFFER_TIMEOUT: 2000,  // ms before clearing partial input
    TELEPORT_SPEED: 1920,        // pixels/sec for instant-move commands (4x player speed)
};
