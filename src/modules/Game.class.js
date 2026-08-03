
import Board from './Board.class';

/**
 * This class represents the game.
 * Now it has a basic structure, that is needed for testing.
 * Feel free to add more props and methods if needed.
 */

class Game {
  /**
   * Creates a new game instance.
   *
   * @param {number[][]} initialState
   * The initial state of the board.
   * @default
   * [[0, 0, 0, 0],
   *  [0, 0, 0, 0],
   *  [0, 0, 0, 0],
   *  [0, 0, 0, 0]]
   *
   * If passed, the board will be initialized with the provided
   * initial state.
   */

  constructor(
    initialState = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  ) {
    this.board = new Board();
    this.state = initialState;
    this.score = 0;
    this.status = 'idle';
    this.lastMoveResult = null;
    this.board.syncFromState(initialState);
    // eslint-disable-next-line no-console
    console.log(this.state);
  }

  moveLeft() {
    this.move('left');
  }

  moveRight() {
    this.move('right');
  }

  moveUp() {
    this.move('up');
  }

  moveDown() {
    this.move('down');
  }

  move(direction) {
    const animations = [];
    const prevState = JSON.stringify(this.board.toState());

    if (direction === 'left' || direction === 'right') {
      for (let row = 0; row < this.board.size; row += 1) {
        this.processLine(
          this.board.getTilesInRow(row),
          row,
          null,
          direction,
          animations,
        );
      }
    } else {
      for (let col = 0; col < this.board.size; col += 1) {
        this.processLine(
          this.board.getTilesInColumn(col),
          null,
          col,
          direction,
          animations,
        );
      }
    }

    this.syncState();

    const moved = JSON.stringify(this.state) !== prevState;

    if (moved) {
      const spawnedTile = this.addRandomTile();

      if (spawnedTile) {
        animations.push({
          type: 'spawn',
          tile: spawnedTile,
        });
      }

      this.checkWin();
      this.checkGameOver();
    }

    this.lastMoveResult = {
      moved, animations,
    };
  }

  processLine(tiles, row, col, direction, animations) {
    const isReverse = direction === 'right' || direction === 'down';
    const orderedTiles = isReverse ? [...tiles].reverse() : [...tiles];
    const processed = [];
    let index = 0;

    while (index < orderedTiles.length) {
      const current = orderedTiles[index];

      if (
        index + 1 < orderedTiles.length
        && current.value === orderedTiles[index + 1].value
      ) {
        const partner = orderedTiles[index + 1];
        const fromRow = current.row;
        const fromCol = current.col;
        const partnerFromRow = partner.row;
        const partnerFromCol = partner.col;

        current.value *= 2;
        current.wasMerged = true;
        this.score += current.value;

        this.board.removeTile(partner);

        processed.push({
          tile: current,
          partner,
          merged: true,
          fromRow,
          fromCol,
          partnerFromRow,
          partnerFromCol,
        });
        index += 2;
      } else {
        processed.push({
          tile: current,
          partner: null,
          merged: false,
          fromRow: current.row,
          fromCol: current.col,
        });
        index += 1;
      }
    }

    processed.forEach((item, itemIndex) => {
      const targetIndex = isReverse
        ? this.board.size - 1 - itemIndex
        : itemIndex;
      const toRow = row !== null ? row : targetIndex;
      const toCol = col !== null ? col : targetIndex;

      animations.push({
        type: item.merged ? 'merge' : 'move',
        tile: item.tile,
        partner: item.partner,
        fromRow: item.fromRow,
        fromCol: item.fromCol,
        partnerFromRow: item.partnerFromRow,
        partnerFromCol: item.partnerFromCol,
        toRow,
        toCol,
      });

      this.board.placeTile(item.tile, toRow, toCol);

      if (item.partner) {
        animations.push({
          type: 'move',
          tile: item.partner,
          partner: null,
          fromRow: item.partnerFromRow,
          fromCol: item.partnerFromCol,
          toRow,
          toCol,
        });
      }
    });
  }

  syncState() {
    this.state = this.board.toState();
  }

  /**
   * @returns {number}
   */
  getScore() {
    return this.score;
  }

  /**
   * @returns {number[][]}
   */
  getState() {
    return this.state;
  }

  /**
   * @returns {import('./Board.class').default}
   */
  getBoard() {
    return this.board;
  }

  /**
   * @returns {import('./Tile.class').default[]}
   */
  getTiles() {
    return this.board.getAllTiles();
  }

  /**
   * @returns {{ moved: boolean, animations: object[] } | null}
   */
  getLastMoveResult() {
    return this.lastMoveResult;
  }

  /**
   * Returns the current game status.
   *
   * @returns {string} One of: 'idle', 'playing', 'win', 'lose'
   *
   * `idle` - the game has not started yet (the initial state);
   * `playing` - the game is in progress;
   * `win` - the game is won;
   * `lose` - the game is lost
   */
  getStatus() {
    return this.status;
  }

  /**
   * Starts the game.
   */
  start() {
    this.status = 'playing';
    this.lastMoveResult = null;
    this.addRandomTile();
    this.addRandomTile();
    this.syncState();
  }

  /**
   * Resets the game.
   */
  restart() {
    this.state = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];
    this.score = 0;
    this.status = 'idle';
    this.lastMoveResult = null;
    this.board.clear();
  }

  addRandomTile() {
    const emptyCells = [];

    for (let row = 0; row < this.state.length; row += 1) {
      for (let cell = 0; cell < this.state[row].length; cell += 1) {
        if (this.state[row][cell] === 0) {
          emptyCells.push({
            row, cell,
          });
        }
      }
    }

    if (emptyCells.length === 0) {
      return null;
    }

    const { row: targetRow, cell: targetCol }
      = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const value = Math.random() < 0.9 ? 2 : 4;
    const tile = this.board.createTile(value, targetRow, targetCol, true);

    this.state[targetRow][targetCol] = value;

    return tile;
  }

  checkWin() {
    for (let row = 0; row < this.state.length; row += 1) {
      for (let cell = 0; cell < this.state[row].length; cell += 1) {
        if (this.state[row][cell] === 2048) {
          this.status = 'win';

          return true;
        }
      }
    }

    return false;
  }

  checkGameOver() {
    for (let row = 0; row < this.state.length; row += 1) {
      for (let cell = 0; cell < this.state[row].length; cell += 1) {
        if (this.state[row][cell] === 0) {
          return false;
        }

        if (row > 0 && this.state[row][cell] === this.state[row - 1][cell]) {
          return false;
        }

        if (cell > 0 && this.state[row][cell] === this.state[row][cell - 1]) {
          return false;
        }
      }
    }
    this.status = 'lose';

    return true;
  }
}

export default Game;
