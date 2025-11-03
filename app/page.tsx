"use client";
import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";

type XY = { x: number; y: number };

export default function Home() {
  const gridSize = 20;

  const [food, setFood] = useState<XY>({ x: 5, y: 5 });
  const [snake, setSnake] = useState<XY[]>([{ x: 10, y: 10 }]);
  const [direction, setDirection] = useState<XY>({ x: 1, y: 0 });

  const [score, setScore] = useState(0);
  const [highestScore, setHighestScore] = useState(0);
  const [speed, setSpeed] = useState(150);
  const [gameOver, setGameOver] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);

  const directionRef = useRef(direction);

  useEffect(() => {
    const enableAudio = () => setUserInteracted(true);
    window.addEventListener("click", enableAudio);
    window.addEventListener("keydown", enableAudio);
    return () => {
      window.removeEventListener("click", enableAudio);
      window.removeEventListener("keydown", enableAudio);
    };
  }, []);

  const playSound = (name: string) => {
    if (!userInteracted) return;
    const audio = new Audio(`/sounds/${name}.mp3`);
    audio.volume = 0.6;
    audio.play().catch(() => {});
  };

  function generateFood(newSnake: XY[]) {
    setSpeed((prev) => Math.max(prev - 8, 60));
    let newFood: XY;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * gridSize),
        y: Math.floor(Math.random() * gridSize),
      };
      if (!newSnake.some((p) => p.x === newFood.x && p.y === newFood.y)) break;
    }
    setFood(newFood);
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    const { x, y } = directionRef.current;

    if (event.key === "ArrowUp" && y !== 1) {
      playSound("move");
      setDirection({ x: 0, y: -1 });
    }
    if (event.key === "ArrowDown" && y !== -1) {
      playSound("move");
      setDirection({ x: 0, y: 1 });
    }
    if (event.key === "ArrowLeft" && x !== 1) {
      playSound("move");
      setDirection({ x: -1, y: 0 });
    }
    if (event.key === "ArrowRight" && x !== -1) {
      playSound("move");
      setDirection({ x: 1, y: 0 });
    }
  };

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  useEffect(() => {
    if (gameOver) return;

    const interval = setInterval(() => {
      setSnake((prev) => {
        const head = prev[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        if (
          newHead.x < 0 ||
          newHead.x >= gridSize ||
          newHead.y < 0 ||
          newHead.y >= gridSize
        ) {
          playSound("gameover");
          setGameOver(true);
          return prev;
        }

        if (prev.some((p) => p.x === newHead.x && p.y === newHead.y)) {
          playSound("gameover");
          setGameOver(true);
          return prev;
        }

        const newSnake = [newHead, ...prev];

        if (newHead.x === food.x && newHead.y === food.y) {
          playSound("food");
          setScore((s) => s + 1);
          generateFood(newSnake);
          setHighestScore((h) => Math.max(h, score + 1));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, speed);

    return () => clearInterval(interval);
  }, [food, speed, gameOver, score]);

  const resetGame = () => {
    setGameOver(false);
    setSnake([{ x: 10, y: 10 }]);
    setDirection({ x: 1, y: 0 });
    setScore(0);
    setSpeed(150);
  };

  const getIndex = (x: number, y: number) => y * gridSize + x;

  return (
    <div className="min-h-screen bg-[url('/bg.jpg')] bg-center bg-cover flex flex-col items-center justify-center gap-6 px-2 text-center relative">
      <h1 className="text-4xl md:text-5xl font-extrabold text-green-700 tracking-widest font-mono drop-shadow-xl">
        SNAKE GAME
      </h1>

      <div className="flex gap-4">
        <div className="text-white bg-green-800 px-6 py-2 rounded-lg shadow-lg text-2xl font-bold font-mono border-2 border-green-500">
          Score: {score}
        </div>

        <div className="text-white bg-red-800 px-6 py-2 rounded-lg shadow-lg text-2xl font-bold font-mono border-2 border-red-500">
          Best: {highestScore}
        </div>
      </div>

      <div
        className="grid border-4 border-green-700 gap-0.5 relative"
        style={{
          gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          width: "90vmin",
          height: "90vmin",
          maxWidth: "600px",
          maxHeight: "600px",
        }}
      >
        {Array.from({ length: gridSize * gridSize }).map((_, index) => {
          const isFood = getIndex(food.x, food.y) === index;
          const isSnake = snake.some((p) => getIndex(p.x, p.y) === index);

          return (
            <div
              key={index}
              className={`aspect-square ${
                isSnake ? "bg-blue-600" : isFood ? "bg-red-600" : "bg-green-300"
              }`}
            />
          );
        })}

        {snake.length > 0 && (
          <div
            className="absolute bg-blue-900 rounded"
            style={{
              left: `${(snake[0].x / gridSize) * 100}%`,
              top: `${(snake[0].y / gridSize) * 100}%`,
              width: `${100 / gridSize}%`,
              height: `${100 / gridSize}%`,
            }}
          />
        )}
      </div>

      {gameOver && (
        <motion.div
          className="absolute inset-0 bg-black/70 flex items-center justify-center flex-col gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <h2 className="text-4xl text-white font-bold font-mono">GAME OVER</h2>
          <button
            onClick={resetGame}
            className="px-6 py-3 bg-yellow-400 rounded-md text-xl font-bold"
          >
            Restart
          </button>
        </motion.div>
      )}
    </div>
  );
}
///test