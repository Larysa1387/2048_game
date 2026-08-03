
import Game from '../modules/Game.class';

const game = new Game();

const CELL_SIZE = 75;
const CELL_GAP = 10;
const CELL_STEP = CELL_SIZE + CELL_GAP;
const ANIMATION_MS = 150;

const refs = {
  gameScore: document.querySelector('.game-score'),
  startBtn: document.querySelector('.start'),
  gameFieldContainer: document.querySelector('.game-field-container'),
  tileContainer: document.querySelector('.tile-container'),
  messageStart: document.querySelector('.message-start'),
  messageLose: document.querySelector('.message-lose'),
  messageWin: document.querySelector('.message-win'),
};

let isAnimating = false;

renderGameField();

refs.startBtn.addEventListener('click', () => {
  if (refs.startBtn.classList.contains('restart')) {
    refs.messageStart.classList.remove('hidden');
    refs.startBtn.classList.replace('restart', 'start');
    refs.startBtn.textContent = 'Start';
    game.restart();
    renderGameField();

    return;
  }

  refs.messageStart.classList.add('hidden');
  refs.startBtn.classList.replace('start', 'restart');
  refs.startBtn.textContent = 'Restart';
  game.start();
  renderGameField();
});

function tilePosition(row, col) {
  return {
    x: col * CELL_STEP + CELL_GAP,
    y: row * CELL_STEP + CELL_GAP,
  };
}

function createTileElement(value) {
  const element = document.createElement('div');

  element.className = `tile tile--${value}`;
  element.textContent = value;

  return element;
}

function setElementPosition(element, row, col, animate) {
  const { x, y } = tilePosition(row, col);

  if (!animate) {
    element.style.transition = 'none';
  }

  element.style.transform = `translate(${x}px, ${y}px)`;

  if (!animate) {
    requestAnimationFrame(() => {
      element.style.transition = '';
    });
  }
}

function updateTileElement(tile) {
  if (!tile.element) {
    return;
  }

  tile.element.className = `tile tile--${tile.value}`;
  tile.element.textContent = tile.value;
}

function ensureTileElement(tile) {
  if (!tile.element) {
    tile.element = createTileElement(tile.value);
    refs.tileContainer.appendChild(tile.element);
  }

  updateTileElement(tile);

  if (tile.isNew) {
    tile.element.classList.add('tile--new');
  }
}

function clearTileElements() {
  refs.tileContainer.innerHTML = '';

  game.getTiles().forEach((tile) => {
    tile.element = null;
  });
}

function renderBoard() {
  clearTileElements();

  game.getTiles().forEach((tile) => {
    ensureTileElement(tile);
    setElementPosition(tile.element, tile.row, tile.col, false);
    tile.isNew = false;
    tile.wasMerged = false;
  });
}

function updateScoreAndMessages() {
  refs.gameScore.textContent = game.getScore();

  if (game.getStatus() === 'lose') {
    refs.messageLose.classList.remove('hidden');
  } else {
    refs.messageLose.classList.add('hidden');
  }

  if (game.getStatus() === 'win') {
    refs.messageWin.classList.remove('hidden');
  } else {
    refs.messageWin.classList.add('hidden');
  }
}

function renderGameField() {
  renderBoard();
  updateScoreAndMessages();
}

function animateLastMove() {
  const result = game.getLastMoveResult();

  if (!result || !result.moved) {
    return;
  }

  result.animations.forEach((animation) => {
    if (animation.type === 'spawn') {
      ensureTileElement(animation.tile);

      setElementPosition(
        animation.tile.element,
        animation.tile.row,
        animation.tile.col,
        false,
      );

      return;
    }

    const { tile } = animation;
    const displayValue
      = animation.type === 'merge' ? tile.value / 2 : tile.value;

    if (!tile.element) {
      tile.element = createTileElement(displayValue);
      refs.tileContainer.appendChild(tile.element);
    } else {
      tile.element.className = `tile tile--${displayValue}`;
      tile.element.textContent = displayValue;
    }

    setElementPosition(
      tile.element,
      animation.fromRow,
      animation.fromCol,
      false,
    );

    requestAnimationFrame(() => {
      setElementPosition(tile.element, animation.toRow, animation.toCol, true);

      if (animation.type === 'merge') {
        tile.element.addEventListener(
          'transitionend',
          () => {
            updateTileElement(tile);
            tile.element.classList.add('tile--merged');
          },
          { once: true },
        );
      }

      if (!game.getBoard().tiles.has(tile.id)) {
        tile.element.addEventListener(
          'transitionend',
          () => {
            tile.element.remove();
            tile.element = null;
          },
          { once: true },
        );
      }
    });
  });

  setTimeout(() => {
    game.getTiles().forEach((tile) => {
      tile.isNew = false;
      tile.wasMerged = false;
    });
    renderBoard();
    isAnimating = false;
  }, ANIMATION_MS);
}

function moveInDirection(direction) {
  if (isAnimating) {
    return;
  }

  switch (direction) {
    case 'left':
      game.moveLeft();
      break;
    case 'right':
      game.moveRight();
      break;
    case 'up':
      game.moveUp();
      break;
    case 'down':
      game.moveDown();
      break;
    default:
      return;
  }

  const result = game.getLastMoveResult();

  if (!result || !result.moved) {
    return;
  }

  isAnimating = true;
  clearTileElements();
  animateLastMove();
  updateScoreAndMessages();
}

document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowLeft':
      moveInDirection('left');
      break;
    case 'ArrowRight':
      moveInDirection('right');
      break;
    case 'ArrowUp':
      moveInDirection('up');
      break;
    case 'ArrowDown':
      moveInDirection('down');
      break;
    default:
  }
});

const MIN_SWIPE_DISTANCE = 30;

let touchStartX = 0;
let touchStartY = 0;

refs.gameFieldContainer.addEventListener(
  'touchstart',
  (e) => {
    const touch = e.touches[0];

    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  },
  { passive: true },
);

refs.gameFieldContainer.addEventListener(
  'touchend',
  (e) => {
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;

    if (
      Math.abs(dx) < MIN_SWIPE_DISTANCE
      && Math.abs(dy) < MIN_SWIPE_DISTANCE
    ) {
      return;
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      moveInDirection(dx > 0 ? 'right' : 'left');
    } else {
      moveInDirection(dy > 0 ? 'down' : 'up');
    }
  },
  { passive: true },
);
