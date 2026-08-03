
class Tile {
  constructor(id, value, row, col) {
    this.id = id;
    this.value = value;
    this.row = row;
    this.col = col;
    this.element = null;
    this.isNew = false;
    this.wasMerged = false;
  }
}

export default Tile;
