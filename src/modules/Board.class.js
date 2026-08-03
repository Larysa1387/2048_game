
import Tile from './Tile.class';

class Board {
  constructor(size = 4) {
    this.size = size;
    this.grid = Array.from({ length: size }, () => Array(this.size).fill(null));
    this.tiles = new Map();
    this.nextTileId = 0;
  }

  clear() {
    this.grid = Array.from({ length: this.size }, () =>
      Array(this.size).fill(null),
    );
    this.tiles.clear();
    this.nextTileId = 0;
  }

  getAllTiles() {
    return [...this.tiles.values()];
  }

  getTileAt(row, col) {
    return this.grid[row][col];
  }

  createTile(value, row, col, isNew = false) {
    const tile = new Tile(this.nextTileId, value, row, col);

    this.nextTileId += 1;
    tile.isNew = isNew;
    this.placeTile(tile, row, col);

    return tile;
  }

  placeTile(tile, row, col) {
    if (this.grid[tile.row][tile.col] === tile) {
      this.grid[tile.row][tile.col] = null;
    }

    tile.row = row;
    tile.col = col;
    this.grid[row][col] = tile;
    this.tiles.set(tile.id, tile);
  }

  removeTile(tile) {
    if (this.grid[tile.row][tile.col] === tile) {
      this.grid[tile.row][tile.col] = null;
    }

    this.tiles.delete(tile.id);
  }

  getTilesInRow(row) {
    const tiles = [];

    for (let col = 0; col < this.size; col += 1) {
      const tile = this.grid[row][col];

      if (tile) {
        tiles.push(tile);
      }
    }

    return tiles;
  }

  getTilesInColumn(col) {
    const tiles = [];

    for (let row = 0; row < this.size; row += 1) {
      const tile = this.grid[row][col];

      if (tile) {
        tiles.push(tile);
      }
    }

    return tiles;
  }

  toState() {
    return this.grid.map((row) => row.map((tile) => (tile ? tile.value : 0)));
  }

  syncFromState(state) {
    this.clear();

    state.forEach((row, rowIndex) => {
      row.forEach((value, colIndex) => {
        if (value !== 0) {
          this.createTile(value, rowIndex, colIndex);
        }
      });
    });
  }
}

export default Board;
