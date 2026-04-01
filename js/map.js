// Map loader - parses map text into tile grid

class MapData {
    constructor() {
        this.grid = [];        // 2D array: grid[row][col] = { type, char, collected }
        this.ghosts = [];      // [{ x, y, sleepTime }]
        this.playerStart = null; // { x, y } in col/row
        this.width = 0;
        this.height = 0;
        this.totalPoints = 0;
    }
}

class MapLoader {
    static load(levelIndex) {
        if (levelIndex < 0 || levelIndex >= MAPS.length) return null;

        const text = MAPS[levelIndex];
        const lines = text.split('\n');
        const data = new MapData();

        // Parse map lines
        const mapLines = [];
        for (const line of lines) {
            const trimmed = line.trimEnd();
            if (trimmed.length === 0) continue;
            if (trimmed[0] === '/' && !isNaN(parseFloat(trimmed.slice(1)))) {
                // Ghost definition: /sleepTime x y
                const parts = trimmed.slice(1).split(/\s+/);
                data.ghosts.push({
                    sleepTime: parseFloat(parts[0]),
                    x: parseInt(parts[1]),
                    y: parseInt(parts[2])
                });
            } else if (trimmed[0] === 'p') {
                // Player start: pX Y
                const parts = trimmed.slice(1).split(/\s+/);
                data.playerStart = {
                    x: parseInt(parts[0]),
                    y: parseInt(parts[1])
                };
            } else {
                mapLines.push(trimmed);
            }
        }

        // Determine grid dimensions
        data.height = mapLines.length;
        data.width = 0;
        for (const line of mapLines) {
            if (line.length > data.width) data.width = line.length;
        }

        // Build grid
        for (let row = 0; row < data.height; row++) {
            data.grid[row] = [];
            const line = mapLines[row];
            for (let col = 0; col < data.width; col++) {
                const ch = col < line.length ? line[col] : ' ';
                let type;
                if (ch === '#') {
                    type = Tile.WALL;
                } else if (ch === '~') {
                    type = Tile.TILDE;
                } else if (ch === ' ') {
                    type = Tile.EMPTY;
                } else {
                    type = Tile.TEXT;
                    data.totalPoints++;
                }
                data.grid[row][col] = { type, char: ch, collected: false };
            }
        }

        // Default player start: first walkable tile
        if (!data.playerStart) {
            outer:
            for (let row = 0; row < data.height; row++) {
                for (let col = 0; col < data.width; col++) {
                    if (data.grid[row][col].type !== Tile.WALL) {
                        data.playerStart = { x: col, y: row };
                        break outer;
                    }
                }
            }
        }

        // Compute wall connectivity for rendering
        MapLoader.computeWallConnectivity(data);

        return data;
    }

    static computeWallConnectivity(data) {
        for (let row = 0; row < data.height; row++) {
            for (let col = 0; col < data.width; col++) {
                const cell = data.grid[row][col];
                if (cell.type !== Tile.WALL) continue;

                cell.connectivity = {
                    top:    MapLoader.isWall(data, col, row - 1),
                    bottom: MapLoader.isWall(data, col, row + 1),
                    left:   MapLoader.isWall(data, col - 1, row),
                    right:  MapLoader.isWall(data, col + 1, row),
                };

                // Count connected neighbors for sprite selection
                const n = [cell.connectivity.top, cell.connectivity.bottom,
                           cell.connectivity.left, cell.connectivity.right]
                          .filter(Boolean).length;
                cell.wallType = n; // 0=island, 1=end, 2=straight, 3=corner/T, 4=cross
            }
        }
    }

    static isWall(data, col, row) {
        if (row < 0 || row >= data.height || col < 0 || col >= data.width) return true;
        return data.grid[row][col].type === Tile.WALL;
    }
}
