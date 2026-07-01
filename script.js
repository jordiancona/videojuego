const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let gameInterval;
let obstacleInterval;
let countdownInterval;
let gameTime = 0;
let targetTime = 0;
let isPlaying = false;

// Propiedades del personaje (Dino Oso)
const bear = {
    x: 50,
    y: 140,
    width: 40,
    height: 40,
    vy: 0,
    gravity: 1.2,
    jumpForce: -16,
    isJumping: false
};

// Obstáculos
let obstacles = [];
let obstacleSpeed = 6;

function startGame() {
    targetTime = parseInt(document.getElementById("duration").value);
    gameTime = targetTime;
    document.getElementById("timer").innerText = `Tiempo: ${gameTime}s`;
    
    document.getElementById("menu").style.display = "none";
    document.getElementById("game-container").style.display = "block";
    document.getElementById("victory-screen").style.display = "none";

    // Resetear juego
    isPlaying = true;
    obstacles = [];
    bear.y = 140;
    bear.vy = 0;
    bear.isJumping = false;

    // Bucles del juego
    gameInterval = setInterval(updateGame, 1000 / 60); // 60 FPS
    obstacleInterval = setInterval(spawnObstacle, 1200); // Generar obstáculo
    
    // Cuenta regresiva
    countdownInterval = setInterval(() => {
        gameTime--;
        document.getElementById("timer").innerText = `Tiempo: ${gameTime}s`;
        if (gameTime <= 0) {
            endGame(true);
        }
    }, 1000);
}

function spawnObstacle() {
    if (!isPlaying) return;
    let height = Math.floor(Math.random() * 20) + 30; 
    obstacles.push({
        x: canvas.width,
        y: canvas.height - height,
        width: 20,
        height: height
    });
}

function updateGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Aplicar gravedad al oso
    bear.vy += bear.gravity;
    bear.y += bear.vy;

    // Limitar suelo
    if (bear.y >= 140) {
        bear.y = 140;
        bear.vy = 0;
        bear.isJumping = false;
    }

    // Dibujar el Oso (Emoji)
    ctx.font = "34px Arial";
    ctx.fillText("🐻", bear.x, bear.y + 32);

    // Mover y dibujar obstáculos
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= obstacleSpeed;

        // Dibujar obstáculo (Cactus)
        ctx.font = "24px Arial";
        ctx.fillText("🌵", obstacles[i].x, canvas.height - 5);

        // Detectar Colisión
        if (
            bear.x < obstacles[i].x + obstacles[i].width &&
            bear.x + bear.width > obstacles[i].x &&
            bear.y < obstacles[i].y + obstacles[i].height &&
            bear.y + bear.height > obstacles[i].y
        ) {
            endGame(false); // Perdió
        }

        // Eliminar obstáculos fuera de pantalla
        if (obstacles[i].x < -20) {
            obstacles.splice(i, 1);
        }
    }
}

function jump() {
    if (!bear.isJumping && isPlaying) {
        bear.vy = bear.jumpForce;
        bear.isJumping = true;
    }
}

// Controles de salto
document.addEventListener("keydown", function(e) {
    if (e.code === "Space") {
        jump();
        e.preventDefault();
    }
});

canvas.addEventListener("touchstart", function(e) {
    jump();
    e.preventDefault();
});

function endGame(won) {
    isPlaying = false;
    clearInterval(gameInterval);
    clearInterval(obstacleInterval);
    clearInterval(countdownInterval);

    if (won) {
        document.getElementById("game-container").style.display = "none";
        document.getElementById("victory-screen").style.display = "block";
    } else {
        alert("¡Oops! Te tropezaste, pero no pasa nada, ¡inténtalo de nuevo mi amor! 💕");
        startGame();
    }
}

function resetGame() {
    document.getElementById("victory-screen").style.display = "none";
    document.getElementById("menu").style.display = "block";
}