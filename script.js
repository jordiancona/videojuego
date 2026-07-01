const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let gameInterval;
let obstacleInterval;
let countdownInterval;
let gameTime = 0;
let targetTime = 0;
let isPlaying = false;
let isGameOver = false; // Estado para controlar el reinicio rápido
let heartCount = 0;

// Propiedades del personaje (Dino Oso)
const bear = {
    x: 50,
    y: 140,
    width: 60,
    height: 60,
    vy: 0,
    gravity: 1.2,
    jumpForce: -16,
    isJumping: false
};

// Obstáculos
let obstacles = [];
let obstacleSpeed = 6;

// Corazón que aparece como el pájaro
const heart = {
    x: canvas.width,
    y: 60,
    width: 30,
    height: 30,
    speed: 4,
    show: false
};

function startGame() {
    targetTime = parseInt(document.getElementById("duration").value);
    gameTime = targetTime;
    heartCount = 0;
    
    document.getElementById("timer").innerText = `Tiempo: ${gameTime}s`;
    document.getElementById("heart-counter").innerText = `♥️ x${heartCount}`;
    
    document.getElementById("menu").style.display = "none";
    document.getElementById("game-container").style.display = "block";
    document.getElementById("victory-screen").style.display = "none";
    document.getElementById("game-over-screen").style.display = "none";
    document.getElementById("game-controls-hint").style.visibility = "visible";

    // Resetear estados
    isPlaying = true;
    isGameOver = false;
    obstacles = [];
    bear.y = 140;
    bear.vy = 0;
    bear.isJumping = false;
    heart.show = false;

    // Limpiar intervalos previos por seguridad si se sale a mitad de partida
    clearInterval(gameInterval);
    clearInterval(obstacleInterval);
    clearInterval(countdownInterval);

    // Bucles del juego
    gameInterval = setInterval(updateGame, 1000 / 60);
    obstacleInterval = setInterval(spawnObstacle, 1200);
    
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

    // Detalles (orejas)
    ctx.font = "24px Arial";
    ctx.fillText("🐻", bear.x - 5, bear.y + 20);

    ctx.fillStyle = "brown";

    // Mover y dibujar obstáculos
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= obstacleSpeed;

        // Dibujar obstáculo (Cactus)
        ctx.font = "26px Arial";
        ctx.fillText("🌵", obstacles[i].x, canvas.height - 5);

        // Detectar Colisión
        if (
            bear.x < obstacles[i].x+20 + obstacles[i].width &&
            bear.x + bear.width > obstacles[i].x+20 &&
            bear.y < obstacles[i].y+20 + obstacles[i].height &&
            bear.y + bear.height > obstacles[i].y+20
        ) {
            endGame(false); // Perdió
        }

        // Eliminar obstáculos fuera de pantalla
        if (obstacles[i].x < -20) {
            obstacles.splice(i, 1);
        }
    }

    // Corazón volador
    if (gameTime % 4 === 0 && !heart.show && gameTime > 0) { 
        heart.show = true;
        heart.x = canvas.width;
        heart.y = Math.floor(Math.random() * 40) + 60; 
    }

    if (heart.show) {
        heart.x -= heart.speed;
        ctx.font = "26px Arial";
        ctx.fillText("❤️", heart.x, heart.y);

        // Detectar Colisión con el corazón
        if (
            bear.x < heart.x + heart.width &&
            bear.x + bear.width > heart.x &&
            bear.y < heart.y && 
            bear.y + bear.height > heart.y - heart.height
        ) {
            heartCount++;
            document.getElementById("heart-counter").innerText = `❤️ x${heartCount}`;
            heart.show = false;
        }

        if (heart.x < -25) {
            heart.show = false;
        }
    }
}

function handleAction() {
    if (isGameOver) {
        // Si está en pantalla de Game Over, la barra o toque reinicia el juego
        startGame();
    } else {
        // Si está jugando, la barra o toque salta
        if (!bear.isJumping && isPlaying) {
            bear.vy = bear.jumpForce;
            bear.isJumping = true;
        }
    }
}

// Controles unificados
document.addEventListener("keydown", function(e) {
    if (e.code === "Space") {
        handleAction();
        e.preventDefault();
    }
});

// Listener táctil para todo el contenedor de juego
document.getElementById("game-container").addEventListener("touchstart", function(e) {
    // Evitar que el botón de salir active el salto accidentalmente
    if(e.target.className !== "btn-exit") {
        handleAction();
        e.preventDefault();
    }
});

function endGame(won) {
    isPlaying = false;
    clearInterval(gameInterval);
    clearInterval(obstacleInterval);
    clearInterval(countdownInterval);

    if (won) {
        document.getElementById("game-container").style.display = "none";
        const victoryScreen = document.getElementById("victory-screen");
        victoryScreen.querySelector("p").innerHTML = `Ganaste corazón!.<br>¡Atrapaste <b>${heartCount}</b> corazones! Te amo muchísimo.`;
        victoryScreen.style.display = "block";
    } else {
        // En lugar de alert, activa la pantalla interna de Game Over
        isGameOver = true;
        document.getElementById("game-over-screen").style.display = "flex";
        document.getElementById("game-controls-hint").style.visibility = "hidden";
    }
}

// Función para el botón "Salir"
function exitGame() {
    isPlaying = false;
    isGameOver = false;
    clearInterval(gameInterval);
    clearInterval(obstacleInterval);
    clearInterval(countdownInterval);
    
    document.getElementById("game-container").style.display = "none";
    document.getElementById("menu").style.display = "block";
}

function resetGame() {
    document.getElementById("victory-screen").style.display = "none";
    document.getElementById("game-container").style.display = "none";
    document.getElementById("menu").style.display = "block";
}