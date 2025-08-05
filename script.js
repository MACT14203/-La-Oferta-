
const lester = document.getElementById("lester");
const hunga = document.getElementById("hunga");
const scoreDisplay = document.getElementById("score");
const cashDisplay = document.getElementById("cash");
const restartBtn = document.getElementById("restart");
const startBtn = document.getElementById("start");
const countdown = document.getElementById("countdown");
const gameArea = document.getElementById("game-area");

let score = 0;
let cash = 0;
let isJumping = false;
let gameRunning = false;
let moneyIntervals = [];
let scoreInterval = null;

function jump() {
  if (isJumping || !gameRunning) return;
  isJumping = true;
  let height = 0;
  let upInterval = setInterval(() => {
    if (height >= 100) {
      clearInterval(upInterval);
      let downInterval = setInterval(() => {
        if (height <= 0) {
          clearInterval(downInterval);
          isJumping = false;
        } else {
          height -= 5;
          lester.style.bottom = height + "px";
        }
      }, 20);
    } else {
      height += 5;
      lester.style.bottom = height + "px";
    }
  }, 20);

  cash += 0.25;
  cashDisplay.textContent = "$" + cash.toFixed(2);
}

function throwMoney() {
  const money = document.createElement("div");
  money.classList.add("money");
  gameArea.appendChild(money);

  let position = 60;
  money.style.right = position + "px";

  const interval = setInterval(() => {
    if (!gameRunning) {
      money.remove();
      clearInterval(interval);
      return;
    }

    position += 5;
    money.style.right = position + "px";

    const moneyRect = money.getBoundingClientRect();
    const lesterRect = lester.getBoundingClientRect();

    const isHorizontallyClose =
      moneyRect.right > lesterRect.left + 10 &&
      moneyRect.left < lesterRect.right - 10;

    const isVerticallyClose =
      moneyRect.bottom > lesterRect.top + 20 &&
      moneyRect.top < lesterRect.bottom - 10;

    if (isHorizontallyClose && isVerticallyClose) {
      gameOver();
    }

    if (position > gameArea.offsetWidth + 50) {
      money.remove();
      clearInterval(interval);
    }
  }, 20);

  moneyIntervals.push(interval);
}

function startThrowingMoney() {
  throwMoney();
  const repeater = setInterval(() => {
    if (gameRunning) throwMoney();
    else clearInterval(repeater);
  }, 1200);
}

function startCountdown(callback) {
  let count = 3;
  countdown.textContent = count;
  const countdownInterval = setInterval(() => {
    count--;
    if (count === 0) {
      countdown.textContent = "¡Vamos!";
    } else if (count < 0) {
      clearInterval(countdownInterval);
      countdown.textContent = "";
      callback();
    } else {
      countdown.textContent = count;
    }
  }, 1000);
}

function startGame() {
  startBtn.style.display = "none";
  restartBtn.style.display = "none";
  score = 0;
  cash = 0;
  scoreDisplay.textContent = "0";
  cashDisplay.textContent = "$0.00";
  gameRunning = true;

  startCountdown(() => {
    startThrowingMoney();
    scoreInterval = setInterval(() => {
      if (gameRunning) {
        score++;
        scoreDisplay.textContent = score;
      }
    }, 1000);
  });
}

function gameOver() {
  gameRunning = false;
  clearInterval(scoreInterval);
  moneyIntervals.forEach(clearInterval);
  restartBtn.style.display = "inline-block";
  document.querySelector(".instructions").textContent =
    `¡Perdiste! Hunga Hunga te atrapó con la oferta de $${cash.toFixed(2)} por hora.`;
}

restartBtn.addEventListener("click", () => {
  document.querySelectorAll(".money").forEach(el => el.remove());
  document.querySelector(".instructions").textContent = "Toca o presiona ESPACIO para saltar";
  cash = 0;
  score = 0;
  cashDisplay.textContent = "$0.00";
  scoreDisplay.textContent = "0";
  restartBtn.style.display = "none";
  startGame();
});

startBtn.addEventListener("click", startGame);

document.body.addEventListener("click", jump);
document.body.addEventListener("touchstart", jump);
document.body.addEventListener("keydown", (e) => {
  if (e.code === "Space") jump();
});
