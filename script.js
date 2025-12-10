const files = [
  "video1.mp4",
  "video2.mp4",
  "video3.mp4",
  "video4.mp4"
];

let index = 0;
let player;
let leakImg;
let time = 0;

const canvas = document.getElementById("screen");
const ctx = canvas.getContext("2d");
const channelDisplay = document.getElementById("channel");

let fadeTimeout = null;

// Leak parameters
let numRows = 160;
let leakIntensity = 0;       // starts at 0 = no leak
let leakSpeed = 0.0007;      // how fast leak increases
let leakMax = 0.65;          // never cover whole screen

// Load video
function loadVideo(src) {
  if (player) player.pause();

  player = document.createElement("video");
  player.src = src;

  player.autoplay = true;
  player.loop = true;
  player.muted = true;        // required for autoplay
  player.playsInline = true;  // important for Safari

  player.play().catch(() => {});
}

// Show channel number
function showChannel() {
  channelDisplay.textContent = "CH " + (index + 1);
  channelDisplay.style.opacity = 1;

  if (fadeTimeout) clearTimeout(fadeTimeout);

  fadeTimeout = setTimeout(() => {
    channelDisplay.style.opacity = 0;
  }, 1500);
}

// Setup
function setup() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  leakImg = new Image();
  leakImg.src = "leak.png";

  leakImg.onload = () => {
    loadVideo(files[index]);
    animate();
  };

  // Channel switching with playback
  window.addEventListener("keydown", (e) => {

    // ensure video starts if browser blocked autoplay
    if (player && player.paused) {
      player.play();
    }

    if (e.key === "ArrowDown") {
      index = (index + 1) % files.length;
      loadVideo(files[index]);
      leakIntensity = 0;
      showChannel();
    }

    if (e.key === "ArrowUp") {
      index = (index - 1 + files.length) % files.length;
      loadVideo(files[index]);
      leakIntensity = 0;
      showChannel();
    }
  });
}

// Animation loop
function animate() {
  requestAnimationFrame(animate);

  if (!player || !player.videoWidth) return;

  // Draw the current channel video
  ctx.drawImage(player, 0, 0, canvas.width, canvas.height);

  // Leak grows over time
  if (leakIntensity < leakMax) {
    leakIntensity += leakSpeed;
  }

  let w = canvas.width;
  let h = canvas.height;

  ctx.save();
  ctx.globalAlpha = leakIntensity * 0.85;

  for (let i = 0; i < numRows; i++) {

    // Only some spots leak
    if (Math.random() < leakIntensity * 0.6) {

      // distortion movement
      let distort =
        Math.sin(i * 0.4 + time * 0.7) * 50 +
        Math.sin(i * 0.1 + time * 0.2) * 30;

      distort *= leakIntensity;

      // pick shape type
      let shape = Math.floor(Math.random() * 4);

      if (shape === 0) {
        // horizontal band
        let rowHeight = h / numRows;
        ctx.drawImage(
          leakImg,
          0, i * 2,
          leakImg.width, 2,
          distort, (i / numRows) * h,
          w, rowHeight
        );
      }

      if (shape === 1) {
        // vertical band
        let col = Math.floor(Math.random() * numRows);
        let colWidth = w / numRows;
        ctx.drawImage(
          leakImg,
          col * 2, 0,
          2, leakImg.height,
          (col / numRows) * w, distort,
          colWidth, h
        );
      }

      if (shape === 2) {
        // small rectangle
        let rx = Math.random() * w;
        let ry = Math.random() * h;
        let rw = (Math.random() * w * 0.25) + 20;
        let rh = (Math.random() * h * 0.25) + 20;

        ctx.drawImage(
          leakImg,
          rx % leakImg.width, ry % leakImg.height,
          rw, rh,
          rx + distort, ry,
          rw, rh
        );
      }

      if (shape === 3) {
        // square blob
        let bx = Math.random() * w;
        let by = Math.random() * h;
        let size = (Math.random() * 120) + 40;

        ctx.drawImage(
          leakImg,
          bx % leakImg.width, by % leakImg.height,
          size, size,
          bx + distort, by,
          size, size
        );
      }
    }
  }

  ctx.restore();

  time += 0.01;
}

setup();
