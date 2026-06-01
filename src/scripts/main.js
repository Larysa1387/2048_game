"use strict";

// Uncomment the next lines to use your game instance in the browser
import Game from "../modules/Game.class";

const game = new Game();

const refs = {
  gameScore: document.querySelector(".game-score"),
  startBtn: document.querySelector(".start"),
  gameField: document.querySelector(".game-field"),
  messageStart: document.querySelector(".message-start"),
  messageLose: document.querySelector(".message-lose"),
  messageWin: document.querySelector(".message-win"),
};

renderGameField();

refs.startBtn.addEventListener("click", () => {
  if (refs.startBtn.classList.contains("restart")) {
    refs.messageStart.classList.remove("hidden");
    refs.startBtn.classList.replace("restart", "start");
    refs.startBtn.textContent = "Start";
    game.restart();
    renderGameField();

    return;
  }

  refs.messageStart.classList.add("hidden");
  refs.startBtn.classList.replace("start", "restart");
  refs.startBtn.textContent = "Restart";
  game.start();
  renderGameField();
});

function renderGameField() {
  refs.gameField.innerHTML = "";

  const state = game.getState();

  state.forEach((row) => {
    const rowEl = document.createElement("tr");

    rowEl.classList.add("field-row");

    row.forEach((cell) => {
      const cellEl = document.createElement("td");

      cellEl.classList.add("field-cell");
      cellEl.textContent = cell !== 0 ? cell : "";
      cellEl.classList.add(`field-cell--${cell}`);

      rowEl.appendChild(cellEl);
    });
    refs.gameField.appendChild(rowEl);
  });

  refs.gameScore.textContent = game.getScore();

  if (game.getStatus() === "lose") {
    refs.messageLose.classList.remove("hidden");
  } else {
    refs.messageLose.classList.add("hidden");
  }

  if (game.getStatus() === "win") {
    refs.messageWin.classList.remove("hidden");
  } else {
    refs.messageWin.classList.add("hidden");
  }
}

function moveInDirection(direction) {
  switch (direction) {
    case "left":
      game.moveLeft();
      break;
    case "right":
      game.moveRight();
      break;
    case "up":
      game.moveUp();
      break;
    case "down":
      game.moveDown();
      break;
    default:
      return;
  }

  renderGameField();
}

document.addEventListener("keydown", (e) => {
  switch (e.key) {
    case "ArrowLeft":
      moveInDirection("left");
      break;
    case "ArrowRight":
      moveInDirection("right");
      break;
    case "ArrowUp":
      moveInDirection("up");
      break;
    case "ArrowDown":
      moveInDirection("down");
      break;
    default:
      return;
  }
});

const MIN_SWIPE_DISTANCE = 30;

let touchStartX = 0;
let touchStartY = 0;

refs.gameField.addEventListener(
  "touchstart",
  (e) => {
    const touch = e.touches[0];

    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  },
  { passive: true },
);

refs.gameField.addEventListener(
  "touchend",
  (e) => {
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;

    if (
      Math.abs(dx) < MIN_SWIPE_DISTANCE &&
      Math.abs(dy) < MIN_SWIPE_DISTANCE
    ) {
      return;
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      moveInDirection(dx > 0 ? "right" : "left");
    } else {
      moveInDirection(dy > 0 ? "down" : "up");
    }
  },
  { passive: true },
);
