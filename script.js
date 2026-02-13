const puzzle = document.getElementById("puzzle");
let locked = true;
let selectedPiece = null;
let puzzleOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8];

function show(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("show"));
  document.getElementById(id).classList.add("show");
}

function openBox() {
  const music = document.getElementById("music");
  music.play().catch(() => {
    // If auto-play is blocked, we can't do much, but we continue the flow
    console.log("Music blocked by browser");
  });
  show("s2");
  initPuzzle();
  startBGHearts();
}

function startBGHearts() {
  const bg = document.getElementById("bg-hearts");
  setInterval(() => {
    const h = document.createElement("div");
    h.className = "bg-heart-item";
    h.innerHTML = "❤";
    h.style.left = Math.random() * 100 + "vw";
    h.style.fontSize = (Math.random() * 20 + 20) + "px";
    h.style.animationDuration = (Math.random() * 5 + 10) + "s";
    bg.appendChild(h);
    setTimeout(() => h.remove(), 15000);
  }, 1000);
}


function initPuzzle() {
  // Shuffle all 9 pieces
  puzzleOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (let i = puzzleOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [puzzleOrder[i], puzzleOrder[j]] = [puzzleOrder[j], puzzleOrder[i]];
  }
  renderPuzzle();
}

function renderPuzzle() {
  puzzle.innerHTML = "";
  puzzleOrder.forEach((originalIndex, currentIndex) => {
    const d = document.createElement("div");
    d.className = "piece";

    if (originalIndex === 8 && locked) {
      d.classList.add("lock");
      d.innerHTML = "🔒";
      d.onclick = () => show("s3");
      d.style.backgroundImage = "none";
    } else {
      // Calculate background position based on the original index
      const x = (originalIndex % 3) * -100;
      const y = Math.floor(originalIndex / 3) * -100;
      d.style.backgroundImage = 'url("photo.jpg")'; // Ensure it's set
      d.style.backgroundPosition = `${x}px ${y}px`;
      d.innerHTML = ""; // Clear emoji if it was there
      d.onclick = () => handlePieceClick(currentIndex);

      if (selectedPiece === currentIndex) {
        d.classList.add("selected");
      }
    }

    puzzle.appendChild(d);
  });
}

function handlePieceClick(index) {
  if (selectedPiece === null) {
    selectedPiece = index;
    renderPuzzle();
  } else {
    if (selectedPiece !== index) {
      // Swap pieces in the order array
      [puzzleOrder[selectedPiece], puzzleOrder[index]] = [puzzleOrder[index], puzzleOrder[selectedPiece]];
      selectedPiece = null;
      renderPuzzle();
      checkWin();
    } else {
      // Deselect if clicking the same piece
      selectedPiece = null;
      renderPuzzle();
    }
  }
}

function checkWin() {
  // Check if the puzzle is in the correct order (0, 1, 2, 3, 4, 5, 6, 7, 8)
  const isWin = puzzleOrder.every((val, index) => val === index);

  if (isWin && !locked) {
    setTimeout(end, 800);
  }
}

function ans(ok) {
  const msg = document.getElementById("msg");
  if (ok) {
    locked = false;
    msg.innerText = "ถะ ถะ ถูกต้องแร้วคร้าบบบบ! 💖";
    msg.style.color = "#4CAF50";
    setTimeout(() => {
      show("s2");
      renderPuzzle();
      checkWin(); // Check if they already solved the rest
    }, 1000);
  } else {
    msg.innerText = "โอ่ย มันบ่แม่นเด้อ! 💫";
    msg.style.color = "#fb6f92";
    // Shake animation
    const screen = document.getElementById("s3");
    screen.style.animation = "none";
    setTimeout(() => {
      screen.style.animation = "shake 0.5s ease-in-out";
    }, 10);
  }
}

function end() {
  show("s4");
  createConfetti();
}

function createConfetti() {
  for (let i = 0; i < 80; i++) {
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw";
    c.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 75%)`;
    c.style.width = (Math.random() * 8 + 8) + "px";
    c.style.height = c.style.width;
    c.style.animationDelay = (Math.random() * 2) + "s";
    c.style.animationDuration = (Math.random() * 3 + 2) + "s";
    document.body.appendChild(c);

    // Remove after animation finishes
    setTimeout(() => c.remove(), 5000);
  }
}

// Add shake animation to CSS dynamically or just include it in style.css
const style = document.createElement('style');
style.innerHTML = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-10px); }
    75% { transform: translateX(10px); }
}
`;
document.head.appendChild(style);

let heartCount = 0;

function spawnHeart(event) {
  // Prevent ghost clicks and zoom on mobile
  if (event.cancelable) event.preventDefault();

  heartCount++;
  document.getElementById("heart-count").innerText = heartCount;
  updateHeartMsg();
  playPopSound();

  // Haptic feedback (short vibration)
  if (navigator.vibrate) navigator.vibrate(15);

  const zone = document.getElementById("click-zone");
  const rect = zone.getBoundingClientRect();

  const heart = document.createElement("div");
  heart.className = "floating-heart";
  heart.innerHTML = ["❤️", "💖", "💝", "💗", "💓"][Math.floor(Math.random() * 5)];

  // Get coordinates for both mouse and touch
  let clientX, clientY;
  if (event.type === 'touchstart' || (event.touches && event.touches[0])) {
    clientX = event.touches[0].clientX;
    clientY = event.touches[0].clientY;
  } else if (event.changedTouches && event.changedTouches[0]) {
    clientX = event.changedTouches[0].clientX;
    clientY = event.changedTouches[0].clientY;
  } else {
    clientX = event.clientX;
    clientY = event.clientY;
  }

  const x = clientX - rect.left;
  const y = clientY - rect.top;

  heart.style.left = `${x}px`;
  heart.style.top = `${y}px`;

  zone.appendChild(heart);

  // Remove heart after animation
  setTimeout(() => heart.remove(), 1200);
}

function updateHeartMsg() {
  const msg = document.getElementById("heart-msg");
  if (heartCount >= 500) msg.innerText = "โหหห เกินปุยมุ้ย! รักจนล้นทะลักกกก 🌋💞";
  else if (heartCount >= 200) msg.innerText = "ใจจะระเบิดแล้วววว ฮึบๆ! 💣💖";
  else if (heartCount >= 100) msg.innerText = "รักมากกกกที่สุดในโลกเยย 🌍💝";
  else if (heartCount >= 50) msg.innerText = "เริ่มรักมากแล้วนะเนี่ยยย 😘💓";
  else if (heartCount >= 20) msg.innerText = "จิ้มอีกๆ พี่เป้ชอบบบ! 😊💗";
}

function playPopSound() {
  try {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    const osc = context.createOscillator();
    const gain = context.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(400 + Math.random() * 200, context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(10, context.currentTime + 0.1);

    gain.gain.setValueAtTime(0.2, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(context.destination);

    osc.start();
    osc.stop(context.currentTime + 0.1);
  } catch (e) {
    console.log("Audio error:", e);
  }
}


function sendLove() {
  const finalCount = document.getElementById("heart-count").innerText;
  document.getElementById("final-heart-count").innerText = finalCount;

  // Disable button to prevent double send
  const btn = document.getElementById("send-btn");
  btn.disabled = true;
  btn.innerText = "กำลังส่ง...";

  setTimeout(() => {
    show("s6");
    createConfetti();
    // Reset for next time if they go back
    btn.disabled = false;
    btn.innerText = "ส่งความรักให้พี่เบ้ 💌";
  }, 1000);
}
