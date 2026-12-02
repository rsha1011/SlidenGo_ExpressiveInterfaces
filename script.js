import Ball from "./Ball.js"
import Paddle from "./Paddle.js"



const ball = new Ball(document.getElementById("ball"))
const playerPaddle = new Paddle(document.getElementById("player-paddle"))
const computerPaddle = new Paddle(document.getElementById("computer-paddle"))
const playerScoreElem = document.getElementById("player-score")
const computerScoreElem = document.getElementById("computer-score")

let lastTime
function update(time) {
	if (lastTime != null) {
		const delta = time - lastTime
		ball.update(delta, [playerPaddle.rect(), computerPaddle.rect()])
		drawStageVisual(time);
		computerPaddle.update(delta, ball.y)
		const hue = parseFloat(getComputedStyle(document.documentElement).getPropertyValue
		("--hue"))

		document.documentElement.style.setProperty("--hue", hue + delta * 0.01)

		if (isLose()) handleLose()
	}
	

	lastTime = time
	window.requestAnimationFrame(update)
}

function isLose() {
	const rect = ball.rect()
	return rect.right >= window.innerWidth || rect.left <= 0
}

function handleLose() {
	const rect = ball.rect()
	if (rect.right >= window.innerWidth) {
		playerScoreElem.textContent = parseInt(playerScoreElem.textContent) + 1
	} else {
		computerScoreElem.textContent = parseInt(computerScoreElem.textContent) + 1
	}


	ball.reset()
	computerPaddle.reset()
}

document.addEventListener("mousemove", e => {
	playerPaddle.position = (e.y / window.innerHeight) * 100
})

const canvas = document.getElementById("stage-canvas");
const ctx = canvas.getContext("2d");
const cueEl = document.getElementById("stage-cue");

let stage = 1;
const cues = {
  1: "Stage 1 — Click anywhere on the canvas to plant a mark",
  2: "Stage 2 — Geometric drift",
  3: "Stage 3 — Rotated tension",
  4: "Stage 4 — Scattered signal",
  5: "Stage 5 — Edge of balance"
};

function syncCanvasSize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
syncCanvasSize();
window.addEventListener("resize", syncCanvasSize);

function setStage(nextStage) {
  stage = Math.max(1, Math.min(5, nextStage));
  document.body.dataset.stage = String(stage);
  cueEl.textContent = cues[stage];
  cueEl.classList.remove("cue-pop");
  void cueEl.offsetWidth;
  cueEl.classList.add("cue-pop");
}
setStage(1);

const marks = []

document.addEventListener("click", (event) => {
  const rect = canvas.getBoundingClientRect()
  const x = (event.clientX - rect.left) * (canvas.width / rect.width)
  const y = (event.clientY - rect.top) * (canvas.height / rect.height)

  setStage((stage % 5) + 1)
  marks.push({ x, y, angle: (stage * Math.PI) / 6 })
})

function drawStageVisual(timestamp) {
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  for (const m of marks) {
    ctx.save()
    ctx.translate(m.x, m.y)
    ctx.rotate(m.angle)
    ctx.fillStyle = "rgba(255, 255, 255, 0.25)"
    ctx.fillRect(-18, -18, 36, 36)
    ctx.restore()
  }

  const pulseRadius = 24 + Math.sin(timestamp * 0.005) * (4 * stage)

  ctx.save()
  ctx.translate(canvas.width / 2, canvas.height / 2)
  for (let i = 0; i < stage + 2; i++) {
    ctx.save()
    ctx.rotate(((Math.PI * 2) / (stage + 2)) * i + timestamp * 0.0005)
    ctx.beginPath()
    ctx.arc(90, 0, Math.max(6, pulseRadius * 0.35), 0, Math.PI * 2)
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)"
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}

window.requestAnimationFrame(update)