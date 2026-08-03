# 2048 Game

Classic 2048 puzzle game built with JavaScript, SCSS, and Parcel.

- [DEMO LINK](https://Larysa1387.github.io/2048_game/)

## How to play

1. Press **Start** to begin.
2. Move tiles using **arrow keys** on desktop or **swipes** on the game board on mobile.
3. Combine tiles with the same number to reach **2048**.
4. Press **Restart** to reset the board and score.

## Rules

### Board

- The game is played on a **4 × 4** grid.
- Each cell is either **empty** or contains a tile with a power of two: **2, 4, 8, 16, … 2048**.

### Moves

- Choose a direction: **left**, **right**, **up**, or **down**.
- All tiles slide in that direction until they reach the edge of the board or another tile.
- A move counts only if **at least one tile changes position** on the board.

### Merging

- When **two tiles with the same number** touch during a move, they merge into **one tile with double the value** (for example, two `4` tiles become one `8` tile).
- A tile that was created by merging **cannot merge again in the same move**.

### New tiles

- After every valid move, a new tile appears in a **random empty cell**.
- The new tile is **2** in most cases (**90%**).
- The new tile is **4** with a **10%** chance.

### Score

- Your score increases with every merge.
- Points are added equal to the **sum of all merged tile values** in that move (for example, merging two `8` tiles adds **16** points).

### Win and lose

- You **win** when a tile with the value **2048** appears on the board.
- You **lose** when the board is full and **no more moves** are possible (no empty cells and no adjacent tiles with the same value).

### Controls

- The start message is hidden once the game begins.
- The **Start** button becomes **Restart** after the first move.
- **Restart** resets the board, score, and game state to the initial values.
