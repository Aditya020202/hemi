// ============================================================
// Configuration — update image paths or thresholds here
// ============================================================
const MAX_FORCEFUL_NO_CLICKS = 3; // Show "No" image after 3 forceful clicks
const MAX_CHASES = 5;             // Or after 5 continuous cursor chases

const proposalImage = document.getElementById("proposal-image");
const YES_IMAGE_SRC = proposalImage.dataset.yesSrc || "images/yes.jpg";
const NO_IMAGE_SRC = proposalImage.dataset.noSrc || "images/no.jpg";

// DOM Elements
const bgHearts = document.getElementById("bg-hearts");
const celebrationLayer = document.getElementById("celebration-layer");
const questionTitle = document.getElementById("question-title");
const subtitle = document.getElementById("subtitle");
const chaseHint = document.getElementById("chase-hint");
const buttonGroup = document.getElementById("button-group");
const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const imageHolder = document.getElementById("image-holder");
const imagePlaceholder = document.getElementById("image-placeholder");
const placeholderText = document.getElementById("placeholder-text");
const resultCaption = document.getElementById("result-caption");
const retryBtn = document.getElementById("retry-btn");

let chaseCount = 0;
let noClickCount = 0;
let resolved = false;

const chaseMessages = [
  "Are you sure? 🥺",
  "Pretty please? 💕",
  "Nice try! That button is shy 😜",
  "You can't catch it that easily!",
  "My heart says click Yes instead 💘",
  "Still chasing? Look how big Yes is! ✨",
  "Almost... nope! 💨",
  "Okay, okay, you're really persistent! 😅"
];

// ============================================================
// Ambient Floating Hearts
// ============================================================
function createAmbientHearts() {
  const symbols = ["💖", "💕", "💗", "❤️", "🌸", "✨"];
  const count = 18;

  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = symbols[i % symbols.length];
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${14 + Math.random() * 18}px`;
    heart.style.animationDuration = `${8 + Math.random() * 9}s`;
    heart.style.animationDelay = `${Math.random() * 8}s`;
    bgHearts.appendChild(heart);
  }
}

function launchHeartConfetti() {
  const symbols = ["💖", "💍", "❤️", "🥂", "✨", "💕"];
  for (let i = 0; i < 36; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-heart";
    piece.textContent = symbols[i % symbols.length];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.fontSize = `${16 + Math.random() * 18}px`;
    piece.style.animationDuration = `${2.2 + Math.random() * 2.4}s`;
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    celebrationLayer.appendChild(piece);

    setTimeout(() => {
      piece.remove();
    }, 5200);
  }
}

// ============================================================
// "No" Button Evasion Logic
// ============================================================
function moveNoButton() {
  if (resolved) return;

  // Move to body so ancestor backdrop-filter doesn't trap position: fixed
  if (noBtn.parentElement !== document.body) {
    document.body.appendChild(noBtn);
  }

  const btnRect = noBtn.getBoundingClientRect();
  const yesRect = yesBtn.getBoundingClientRect();
  const padding = 20;

  const viewportW = document.documentElement.clientWidth;
  const viewportH = document.documentElement.clientHeight;
  const maxX = Math.max(padding, viewportW - btnRect.width - padding);
  const maxY = Math.max(padding, viewportH - btnRect.height - padding);

  let nextX = padding;
  let nextY = padding;

  // Try a few times to pick a spot away from the cursor/current spot & Yes button
  for (let attempt = 0; attempt < 15; attempt++) {
    const candidateX = padding + Math.random() * (maxX - padding);
    const candidateY = padding + Math.random() * (maxY - padding);

    const overlapsYes =
      candidateX < yesRect.right + 20 &&
      candidateX + btnRect.width > yesRect.left - 20 &&
      candidateY < yesRect.bottom + 20 &&
      candidateY + btnRect.height > yesRect.top - 20;

    const tooCloseToCurrent =
      Math.hypot(candidateX - btnRect.left, candidateY - btnRect.top) < 85;

    if (!overlapsYes && !tooCloseToCurrent) {
      nextX = candidateX;
      nextY = candidateY;
      break;
    }

    nextX = candidateX;
    nextY = candidateY;
  }

  nextX = Math.min(Math.max(padding, nextX), maxX);
  nextY = Math.min(Math.max(padding, nextY), maxY);

  noBtn.classList.add("evading");
  noBtn.style.left = `${Math.round(nextX)}px`;
  noBtn.style.top = `${Math.round(nextY)}px`;
}

function handleNoChase(isForcefulClick = false) {
  if (resolved) return;

  if (isForcefulClick) {
    noClickCount += 1;
  } else {
    chaseCount += 1;
  }

  const totalAttempts = chaseCount + noClickCount;
  const msgIndex = Math.min(totalAttempts - 1, chaseMessages.length - 1);
  chaseHint.textContent = chaseMessages[msgIndex];

  // Gently grow the "Yes" button as the user chases "No"
  const yesScale = Math.min(1 + totalAttempts * 0.06, 1.45);
  yesBtn.style.transform = `scale(${yesScale})`;

  if (noClickCount >= MAX_FORCEFUL_NO_CLICKS || chaseCount >= MAX_CHASES) {
    showResult("no");
    return;
  }

  moveNoButton();
}

// ============================================================
// Result Display (Single <img> inside .image-holder)
// ============================================================
function loadResultImage(src, expectedLabel) {
  proposalImage.classList.remove("img-missing");
  imagePlaceholder.classList.remove("visible");

  proposalImage.onload = () => {
    proposalImage.classList.remove("img-missing");
    imagePlaceholder.classList.remove("visible");
  };

  proposalImage.onerror = () => {
    proposalImage.classList.add("img-missing");
    imagePlaceholder.classList.add("visible");
    placeholderText.innerHTML = `Add your image at <code>${src}</code> (${expectedLabel})`;
  };

  proposalImage.src = src;
}

function showResult(choice) {
  resolved = true;
  buttonGroup.classList.add("hidden");
  noBtn.classList.add("hidden");
  chaseHint.textContent = "";
  imageHolder.classList.remove("hidden");

  if (choice === "yes") {
    questionTitle.textContent = "Awww babyyyy 💍✨";
    subtitle.textContent = "You just made me the happiest person in the world.";
    resultCaption.textContent = "You are my everything,❤️Hemi❤️";
    retryBtn.classList.add("hidden");
    loadResultImage(YES_IMAGE_SRC, "Yes image");
    launchHeartConfetti();
  } else {
    questionTitle.textContent = "Eyyyy Enuuu? 🥺";
    subtitle.textContent = "You chased the No button all the way here!";
    resultCaption.textContent = "Even now, my heart is still yours 💔➡️💖";
    retryBtn.classList.remove("hidden");
    loadResultImage(NO_IMAGE_SRC, "No image");
  }
}

function resetProposal() {
  resolved = false;
  chaseCount = 0;
  noClickCount = 0;

  questionTitle.textContent = "Will you marry me?";
  subtitle.textContent = "Every moment with you feels like home. Say yes to forever with me?";
  chaseHint.textContent = "";

  yesBtn.style.transform = "";
  if (noBtn.parentElement !== buttonGroup) {
    buttonGroup.appendChild(noBtn);
  }
  noBtn.classList.remove("evading", "hidden");
  noBtn.style.left = "";
  noBtn.style.top = "";

  buttonGroup.classList.remove("hidden");
  imageHolder.classList.add("hidden");
  retryBtn.classList.add("hidden");
}

// ============================================================
// Event Listeners
// ============================================================
yesBtn.addEventListener("click", () => showResult("yes"));

noBtn.addEventListener("mouseenter", () => handleNoChase(false));

noBtn.addEventListener(
  "touchstart",
  (e) => {
    // Prevent immediate tap-through on mobile so the button dodges first
    if (chaseCount < MAX_CHASES - 1 && noClickCount < MAX_FORCEFUL_NO_CLICKS - 1) {
      e.preventDefault();
      handleNoChase(false);
    }
  },
  { passive: false }
);

noBtn.addEventListener("click", () => handleNoChase(true));

retryBtn.addEventListener("click", resetProposal);

// Initialize background
createAmbientHearts();
