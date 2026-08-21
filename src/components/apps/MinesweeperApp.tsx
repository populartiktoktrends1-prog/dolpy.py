import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { playSound } from '../../utils/audio';

type Difficulty = 'beginner' | 'intermediate' | 'expert';

interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  neighborMines: number;
}

const CONFIGS = {
  beginner: { rows: 9, cols: 9, mines: 10 },
  intermediate: { rows: 16, cols: 16, mines: 40 },
  expert: { rows: 16, cols: 30, mines: 99 }
};

export const MinesweeperApp: React.FC = () => {
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [minesLeft, setMinesLeft] = useState(10);
  const [timer, setTimer] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [isPressing, setIsPressing] = useState(false);

  const initGame = useCallback((diff: Difficulty) => {
    const { rows, cols, mines } = CONFIGS[diff];
    const newGrid: Cell[][] = [];

    for (let r = 0; r < rows; r++) {
      newGrid[r] = [];
      for (let c = 0; c < cols; c++) {
        newGrid[r][c] = {
          row: r,
          col: c,
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          neighborMines: 0
        };
      }
    }

    // Place mines randomly
    let placed = 0;
    while (placed < mines) {
      const r = Math.floor(Math.random() * rows);
      const c = Math.floor(Math.random() * cols);
      if (!newGrid[r][c].isMine) {
        newGrid[r][c].isMine = true;
        placed++;
      }
    }

    // Count neighbors
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!newGrid[r][c].isMine) {
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && newGrid[nr][nc].isMine) {
                count++;
              }
            }
          }
          newGrid[r][c].neighborMines = count;
        }
      }
    }

    setGrid(newGrid);
    setGameOver(false);
    setGameWon(false);
    setMinesLeft(mines);
    setTimer(0);
    setIsStarted(false);
  }, []);

  useEffect(() => {
    initGame(difficulty);
  }, [difficulty, initGame]);

  useEffect(() => {
    let interval: any = null;
    if (isStarted && !gameOver && !gameWon) {
      interval = setInterval(() => {
        setTimer(t => Math.min(999, t + 1));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isStarted, gameOver, gameWon]);

  const revealCell = (r: number, c: number) => {
    if (gameOver || gameWon || grid[r][c].isRevealed || grid[r][c].isFlagged) return;

    if (!isStarted) {
      setIsStarted(true);
    }

    const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
    const target = newGrid[r][c];

    if (target.isMine) {
      // Hit mine!
      playSound('error');
      // Reveal all mines
      newGrid.forEach(row => row.forEach(cell => {
        if (cell.isMine) cell.isRevealed = true;
      }));
      setGrid(newGrid);
      setGameOver(true);
      return;
    }

    playSound('click');

    // Flood fill empty cells
    const queue = [[r, c]];
    target.isRevealed = true;

    while (queue.length > 0) {
      const [currR, currC] = queue.shift()!;
      const currCell = newGrid[currR][currC];

      if (currCell.neighborMines === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = currR + dr;
            const nc = currC + dc;
            if (
              nr >= 0 && nr < CONFIGS[difficulty].rows &&
              nc >= 0 && nc < CONFIGS[difficulty].cols &&
              !newGrid[nr][nc].isRevealed &&
              !newGrid[nr][nc].isFlagged
            ) {
              newGrid[nr][nc].isRevealed = true;
              if (newGrid[nr][nc].neighborMines === 0) {
                queue.push([nr, nc]);
              }
            }
          }
        }
      }
    }

    // Check victory
    let unrevealedSafeCells = 0;
    newGrid.forEach(row => row.forEach(cell => {
      if (!cell.isMine && !cell.isRevealed) {
        unrevealedSafeCells++;
      }
    }));

    if (unrevealedSafeCells === 0) {
      playSound('tada');
      setGameWon(true);
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }

    setGrid(newGrid);
  };

  const toggleFlag = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (gameOver || gameWon || grid[r][c].isRevealed) return;

    playSound('click');
    const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
    const target = newGrid[r][c];

    target.isFlagged = !target.isFlagged;
    setMinesLeft(prev => target.isFlagged ? prev - 1 : prev + 1);
    setGrid(newGrid);
  };

  const getNumberColor = (count: number) => {
    switch (count) {
      case 1: return 'text-blue-600';
      case 2: return 'text-emerald-700';
      case 3: return 'text-red-600';
      case 4: return 'text-indigo-900';
      case 5: return 'text-amber-900';
      case 6: return 'text-teal-700';
      case 7: return 'text-black';
      case 8: return 'text-gray-600';
      default: return '';
    }
  };

  return (
    <div id="minesweeper-app" className="flex flex-col h-full bg-[#C0C0C0] text-black select-none text-[12px] font-sans p-2 overflow-auto items-center">
      {/* Game Menu */}
      <div className="w-full flex items-center justify-between pb-1 text-[11px] border-b border-gray-400 mb-2 max-w-fit">
        <div className="flex gap-2">
          {(['beginner', 'intermediate', 'expert'] as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => {
                setDifficulty(d);
                initGame(d);
              }}
              className={`px-2 py-0.5 rounded capitalize cursor-pointer ${
                difficulty === d ? 'bg-blue-600 text-white font-bold' : 'hover:bg-gray-300'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Retro Inset Bezel */}
      <div className="border-4 border-t-white border-l-white border-r-gray-600 border-b-gray-600 p-2 bg-[#C0C0C0] inline-block shadow-md">
        {/* Score Header */}
        <div className="border-2 border-t-gray-600 border-l-gray-600 border-r-white border-b-white p-1.5 mb-2 bg-[#C0C0C0] flex items-center justify-between">
          {/* Mine Counter */}
          <div className="bg-black text-red-600 font-mono text-[20px] font-black px-2 py-0.5 tracking-wider border border-gray-700">
            {String(Math.max(-99, Math.min(999, minesLeft))).padStart(3, '0')}
          </div>

          {/* Smiley Face Button */}
          <button
            onClick={() => {
              playSound('click');
              initGame(difficulty);
            }}
            className="w-8 h-8 rounded border-2 border-t-white border-l-white border-r-gray-700 border-b-gray-700 bg-[#C0C0C0] active:border-t-gray-700 active:border-l-gray-700 active:border-r-white active:border-b-white flex items-center justify-center text-[18px] cursor-pointer shadow-xs"
          >
            {gameOver ? '😵' : gameWon ? '😎' : isPressing ? '😮' : '🙂'}
          </button>

          {/* Timer */}
          <div className="bg-black text-red-600 font-mono text-[20px] font-black px-2 py-0.5 tracking-wider border border-gray-700">
            {String(timer).padStart(3, '0')}
          </div>
        </div>

        {/* Grid View */}
        <div
          className="border-3 border-t-gray-600 border-l-gray-600 border-r-white border-b-white bg-gray-400 inline-grid gap-[1px]"
          style={{
            gridTemplateColumns: `repeat(${CONFIGS[difficulty].cols}, minmax(0, 1fr))`
          }}
          onMouseDown={() => setIsPressing(true)}
          onMouseUp={() => setIsPressing(false)}
        >
          {grid.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                onClick={() => revealCell(r, c)}
                onContextMenu={(e) => toggleFlag(e, r, c)}
                className={`w-6 h-6 flex items-center justify-center font-bold text-[13px] transition-none cursor-pointer ${
                  cell.isRevealed
                    ? cell.isMine
                      ? 'bg-red-600 text-black border border-gray-500'
                      : 'bg-[#C0C0C0] border border-gray-400'
                    : 'bg-[#C0C0C0] border-2 border-t-white border-l-white border-r-gray-700 border-b-gray-700 active:border-t-gray-700 active:border-l-gray-700 active:border-r-white active:border-b-white'
                }`}
              >
                {cell.isRevealed ? (
                  cell.isMine ? (
                    '💣'
                  ) : cell.neighborMines > 0 ? (
                    <span className={getNumberColor(cell.neighborMines)}>
                      {cell.neighborMines}
                    </span>
                  ) : null
                ) : cell.isFlagged ? (
                  '🚩'
                ) : null}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
