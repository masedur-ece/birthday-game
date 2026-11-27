// Little Hearts — a simple memory game for Farhana.
const symbols = ["✧", "♡", "❀", "∞", "☼", "☆"];

const board = document.getElementById("gameBoard");
const movesLabel = document.getElementById("moves");
const pairsLabel = document.getElementById("pairs");
const timerLabel = document.getElementById("timer");
const progressFill = document.getElementById("progressFill");
const hint = document.getElementById("hint");
const winCard = document.getElementById("winCard");
const winSummary = document.getElementById("winSummary");

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;
let seconds = 0;
let timerInterval = null;
let started = false;

function shuffle(items) {
  const array = [...items];
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function formatTime(totalSeconds) {
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const secs = String(totalSeconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function startTimer() {
  if (started) return;
  started = true;
  timerInterval = setInterval(() => {
    seconds++;
    timerLabel.textContent = formatTime(seconds);
  }, 1000);
}

function updateStats() {
  movesLabel.textContent = moves;
  pairsLabel.textContent = `${matchedPairs} / 6`;
  progressFill.style.width = `${(matchedPairs / 6) * 100}%`;
}

function createCard(symbol, index) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "memory-card";
  button.dataset.symbol = symbol;
  button.setAttribute("aria-label", `Hidden card ${index + 1}`);
  button.innerHTML = `<span class="symbol" aria-hidden="true">${symbol}</span>`;
  button.addEventListener("click", () => flipCard(button));
  return button;
}

function flipCard(card) {
  if (lockBoard || card === firstCard || card.classList.contains("matched")) return;

  startTimer();
  card.classList.add("flipped");
  card.setAttribute("aria-label", `Revealed ${card.dataset.symbol}`);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  moves++;
  updateStats();

  if (firstCard.dataset.symbol === secondCard.dataset.symbol) {
    firstCard.classList.add("matched");
    secondCard.classList.add("matched");
    firstCard.disabled = true;
    secondCard.disabled = true;
    matchedPairs++;
    hint.textContent = matchedPairs === 6
      ? "You found every pair! Your surprise is ready ♡"
      : "A lovely match! Keep going ♡";
    resetTurn();
    updateStats();

    if (matchedPairs === 6) finishGame();
  } else {
    lockBoard = true;
    hint.textContent = "Not a match this time. Try another pair!";
    setTimeout(() => {
      [firstCard, secondCard].forEach(card => {
        card.classList.remove("flipped");
        card.setAttribute("aria-label", "Hidden card");
      });
      resetTurn();
      hint.textContent = "Take your time, Farhana. You’ve got this ♡";
    }, 850);
  }
}

function resetTurn() {
  [firstCard, secondCard] = [null, null];
  lockBoard = false;
}

function finishGame() {
  clearInterval(timerInterval);
  winSummary.textContent = `You found all six pairs in ${moves} moves and ${formatTime(seconds)}.`;
  winCard.hidden = false;
  winCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
  hint.textContent = "Challenge completed! ♡";
}

function startGame() {
  clearInterval(timerInterval);
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matchedPairs = 0;
  seconds = 0;
  started = false;
  timerLabel.textContent = "00:00";
  hint.textContent = "Take your time, Farhana. You’ve got this ♡";
  winCard.hidden = true;
  board.innerHTML = "";

  const deck = shuffle([...symbols, ...symbols]);
  deck.forEach((symbol, index) => board.appendChild(createCard(symbol, index)));
  updateStats();
}

document.getElementById("restartBtn").addEventListener("click", startGame);
document.getElementById("playAgainBtn").addEventListener("click", startGame);

startGame();
