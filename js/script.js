const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");
const backToTop = document.getElementById("backToTop");
const scoreCounter = document.getElementById("scoreCounter");
const modal = document.getElementById("imageModal");
const modalImage = document.getElementById("modalImage");
const modalClose = document.getElementById("modalClose");
const galleryItems = document.querySelectorAll(".gallery-item[data-image]");
const revealElements = document.querySelectorAll(".reveal");

const canvas = document.getElementById("snakeCanvas");
const ctx = canvas.getContext("2d");
const gameScore = document.getElementById("gameScore");
const bestScore = document.getElementById("bestScore");
const gameMessage = document.getElementById("gameMessage");
const startGameButton = document.getElementById("startGame");
const pauseGameButton = document.getElementById("pauseGame");
const restartGameButton = document.getElementById("restartGame");
const startGameLinks = document.querySelectorAll("[data-start-game]");
const gameplayGalleryButton = document.querySelector("[data-play-gallery]");
const touchButtons = document.querySelectorAll(".touch-controls button");

menuToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("active");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-menu a").forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

window.addEventListener("scroll", () => {
  if (window.scrollY > 450) {
    backToTop.classList.add("visible");
  } else {
    backToTop.classList.remove("visible");
  }
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

let demoScore = 0;
const scoreInterval = setInterval(() => {
  demoScore += 40;
  scoreCounter.textContent = String(demoScore).padStart(4, "0");

  if (demoScore >= 1280) {
    clearInterval(scoreInterval);
  }
}, 80);

galleryItems.forEach((item) => {
  item.addEventListener("click", () => {
    const imagePath = item.getAttribute("data-image");
    modalImage.src = imagePath;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });
});

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  modalImage.src = "";
}

modalClose.addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("open")) {
    closeModal();
  }
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
      }
    });
  },
  { threshold: 0.18 }
);

revealElements.forEach((element) => observer.observe(element));

// Snake Game funcional
const tileSize = 20;
const tileCount = canvas.width / tileSize;

let snake;
let food;
let direction;
let nextDirection;
let currentScore;
let currentBestScore;
let gameLoop;
let gameSpeed;
let isRunning;
let isPaused;
let isGameOver;

function readBestScore() {
  const storedScore = Number(localStorage.getItem("snakeNeonBestScore"));
  return Number.isFinite(storedScore) ? storedScore : 0;
}

function saveBestScore(value) {
  localStorage.setItem("snakeNeonBestScore", String(value));
}

function resetGameState() {
  snake = [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  food = createFood();
  currentScore = 0;
  currentBestScore = readBestScore();
  gameSpeed = 130;
  isRunning = false;
  isPaused = false;
  isGameOver = false;
  gameScore.textContent = currentScore;
  bestScore.textContent = currentBestScore;
  gameMessage.textContent = "Clique em iniciar para jogar.";
  drawGame();
}

function createFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount),
    };
  } while (snake && snake.some((part) => part.x === newFood.x && part.y === newFood.y));

  return newFood;
}

function startGame() {
  if (isRunning && !isPaused) {
    return;
  }

  if (isGameOver) {
    resetGameState();
  }

  isRunning = true;
  isPaused = false;
  isGameOver = false;
  gameMessage.textContent = "Jogo em andamento.";
  pauseGameButton.textContent = "Pausar";
  clearInterval(gameLoop);
  gameLoop = setInterval(updateGame, gameSpeed);
}

function pauseGame() {
  if (!isRunning || isGameOver) {
    return;
  }

  isPaused = !isPaused;

  if (isPaused) {
    clearInterval(gameLoop);
    gameMessage.textContent = "Jogo pausado.";
    pauseGameButton.textContent = "Continuar";
  } else {
    gameMessage.textContent = "Jogo em andamento.";
    pauseGameButton.textContent = "Pausar";
    gameLoop = setInterval(updateGame, gameSpeed);
  }
}

function restartGame() {
  clearInterval(gameLoop);
  resetGameState();
  startGame();
}

function updateGame() {
  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  if (hasCollision(head)) {
    finishGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    currentScore += 10;
    gameScore.textContent = currentScore;

    if (currentScore > currentBestScore) {
      currentBestScore = currentScore;
      bestScore.textContent = currentBestScore;
      saveBestScore(currentBestScore);
    }

    food = createFood();
    increaseDifficulty();
  } else {
    snake.pop();
  }

  drawGame();
}

function increaseDifficulty() {
  const newSpeed = Math.max(70, 130 - Math.floor(currentScore / 50) * 10);

  if (newSpeed !== gameSpeed) {
    gameSpeed = newSpeed;
    clearInterval(gameLoop);
    gameLoop = setInterval(updateGame, gameSpeed);
  }
}

function hasCollision(head) {
  const wallCollision =
    head.x < 0 ||
    head.y < 0 ||
    head.x >= tileCount ||
    head.y >= tileCount;

  const selfCollision = snake.some((part) => part.x === head.x && part.y === head.y);

  return wallCollision || selfCollision;
}

function finishGame() {
  clearInterval(gameLoop);
  isRunning = false;
  isPaused = false;
  isGameOver = true;
  pauseGameButton.textContent = "Pausar";
  gameMessage.textContent = `Fim de jogo! Pontuação final: ${currentScore}. Clique em reiniciar para jogar novamente.`;
  drawGame();
}

function drawGame() {
  drawBoard();
  drawFood();
  drawSnake();
}

function drawBoard() {
  ctx.fillStyle = "#050711";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(53, 255, 139, 0.08)";
  ctx.lineWidth = 1;

  for (let position = 0; position <= canvas.width; position += tileSize) {
    ctx.beginPath();
    ctx.moveTo(position, 0);
    ctx.lineTo(position, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, position);
    ctx.lineTo(canvas.width, position);
    ctx.stroke();
  }
}

function drawSnake() {
  snake.forEach((part, index) => {
    const gradient = ctx.createLinearGradient(
      part.x * tileSize,
      part.y * tileSize,
      part.x * tileSize + tileSize,
      part.y * tileSize + tileSize
    );

    if (index === 0) {
      gradient.addColorStop(0, "#35ff8b");
      gradient.addColorStop(1, "#00d4ff");
    } else {
      gradient.addColorStop(0, "#22c76a");
      gradient.addColorStop(1, "#148dff");
    }

    ctx.fillStyle = gradient;
    ctx.shadowColor = index === 0 ? "#35ff8b" : "rgba(53, 255, 139, 0.45)";
    ctx.shadowBlur = index === 0 ? 14 : 8;
    ctx.fillRect(part.x * tileSize + 2, part.y * tileSize + 2, tileSize - 4, tileSize - 4);
    ctx.shadowBlur = 0;
  });
}

function drawFood() {
  const centerX = food.x * tileSize + tileSize / 2;
  const centerY = food.y * tileSize + tileSize / 2;

  ctx.fillStyle = "#ff4fd8";
  ctx.shadowColor = "#ff4fd8";
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(centerX, centerY, tileSize / 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function changeDirection(newDirection) {
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const requestedDirection = directions[newDirection];

  if (!requestedDirection) {
    return;
  }

  const isOppositeDirection =
    requestedDirection.x + direction.x === 0 &&
    requestedDirection.y + direction.y === 0;

  if (!isOppositeDirection) {
    nextDirection = requestedDirection;
  }
}

function scrollToGameplayAndStart() {
  document.getElementById("gameplay").scrollIntoView({ behavior: "smooth" });
  setTimeout(startGame, 450);
}

document.addEventListener("keydown", (event) => {
  const keyMap = {
    ArrowUp: "up",
    w: "up",
    W: "up",
    ArrowDown: "down",
    s: "down",
    S: "down",
    ArrowLeft: "left",
    a: "left",
    A: "left",
    ArrowRight: "right",
    d: "right",
    D: "right",
  };

  if (keyMap[event.key]) {
    event.preventDefault();
    changeDirection(keyMap[event.key]);
  }
});

startGameButton.addEventListener("click", startGame);
pauseGameButton.addEventListener("click", pauseGame);
restartGameButton.addEventListener("click", restartGame);

startGameLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    scrollToGameplayAndStart();
  });
});

if (gameplayGalleryButton) {
  gameplayGalleryButton.addEventListener("click", scrollToGameplayAndStart);
}

touchButtons.forEach((button) => {
  button.addEventListener("click", () => {
    changeDirection(button.dataset.direction);
    if (!isRunning || isPaused) {
      startGame();
    }
  });
});

resetGameState();
