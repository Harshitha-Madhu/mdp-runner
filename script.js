/**
 * MDP INFINITE RUNNER ENGINE
 * Concept: Finite Markov Decision Processes
 */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = 800;
canvas.height = 200;

// --- 1. MDP Variables & State ---
let gamma = 0.95;           // Discount Factor
let isEpisodic = true;      // Episodic vs Continuing Task
let isPolicyActive = false; // The π (Policy) toggle
let gameActive = true;

// Agent State (S_t)
let dino = { x: 50, y: 150, w: 40, h: 44, dy: 0, jumpForce: 13, grounded: false };
let obstacles = [];
let gameSpeed = 6;
let frameCount = 0;

// --- 2. MDP MATHEMATICS ---

// Calculate Expected Return G_t = Σ (γ^k * R_t+k+1)
function updateMDPStats() {
    const immediateReward = gameActive ? 1 : 0;
    let Gt = 0;

    if (gameActive) {
        // In a continuing task with constant reward R, Gt converges to R / (1 - γ)
        Gt = immediateReward / (1 - gamma);
    }

    document.getElementById("reward-display").innerText = immediateReward;
    document.getElementById("return-display").innerText = Gt.toFixed(2);
}

// The Policy (π): Decision making based on State
function applyPolicy() {
    if (!isPolicyActive || !gameActive || !dino.grounded) return;

    // Look for the next obstacle in the environment
    const nextObs = obstacles.find(o => o.x > dino.x);
    if (nextObs) {
        const distance = nextObs.x - dino.x;
        // Optimal policy threshold based on environment speed
        if (distance < gameSpeed * 14.5) {
            jump();
        }
    }
}

// --- 3. GAME ENGINE ---

function jump() {
    if (dino.grounded) {
        dino.dy = -dino.jumpForce;
        dino.grounded = false;
    }
}

function update() {
    if (!gameActive && isEpisodic) return;

    frameCount++;
    applyPolicy();

    // Physics (Gravity)
    dino.dy += 0.7; 
    dino.y += dino.dy;
    if (dino.y > 150) {
        dino.y = 150;
        dino.dy = 0;
        dino.grounded = true;
    }

    // Spawn Obstacles (Environment transitions)
    if (frameCount % 90 === 0) {
        obstacles.push({ x: canvas.width, y: 155, w: 25, h: 40 });
    }

    // Move Obstacles
    obstacles.forEach((obs, i) => {
        obs.x -= gameSpeed;

        // Collision Check (Negative Reward Feedback)
        if (dino.x < obs.x + obs.w && dino.x + dino.w > obs.x &&
            dino.y < obs.y + obs.h && dino.y + dino.h > obs.y) {
            
            if (isEpisodic) {
                gameActive = false;
                setTimeout(resetGame, 1500); // Terminal state reset
            } else {
                // Continuing task: The agent learns it hit a cactus but lives on
                obs.x = -100; 
            }
        }
    });

    // Cleanup
    obstacles = obstacles.filter(o => o.x > -50);

    updateMDPStats();
    draw();
    requestAnimationFrame(update);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw Ground
    ctx.strokeStyle = "#cbd5e1";
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(0, 195); ctx.lineTo(canvas.width, 195); ctx.stroke();
    ctx.setLineDash([]);

    // Draw Agent (Dino)
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(dino.x, dino.y, dino.w, dino.h);
    // Eye
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(dino.x + 25, dino.y + 10, 5, 5);

    // Draw Environment (Cactus)
    ctx.fillStyle = "#ef4444";
    obstacles.forEach(o => {
        ctx.fillRect(o.x, o.y, o.w, o.h);
    });

    // Terminal State Overlay
    if (!gameActive) {
        ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 20px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("TERMINAL STATE REACHED", canvas.width/2, canvas.height/2);
        ctx.font = "14px sans-serif";
        ctx.fillText("Resetting Episode...", canvas.width/2, canvas.height/2 + 30);
    }
}

function resetGame() {
    obstacles = [];
    gameActive = true;
    frameCount = 0;
    dino.y = 150;
    dino.dy = 0;
    update();
}

// --- 4. CONTROLS ---

document.getElementById("gamma-slider").oninput = (e) => {
    gamma = parseFloat(e.target.value);
    document.getElementById("gamma-val").innerText = gamma;
};

document.getElementById("btn-episodic").onclick = function() {
    isEpisodic = true;
    this.classList.add("active");
    document.getElementById("btn-continuing").classList.remove("active");
    resetGame();
};

document.getElementById("btn-continuing").onclick = function() {
    isEpisodic = false;
    this.classList.add("active");
    document.getElementById("btn-episodic").classList.remove("active");
};

document.getElementById("btn-policy").onclick = function() {
    isPolicyActive = !isPolicyActive;
    this.classList.toggle("active");
    this.innerText = isPolicyActive ? "π Policy: ON" : "Enable Policy (π)";
};

window.addEventListener("keydown", (e) => { 
    if (e.code === "Space") {
        e.preventDefault();
        jump(); 
    }
});

// Start Engine
console.log("MDP Engine Online. Initializing Agent-Environment Interface...");
update();