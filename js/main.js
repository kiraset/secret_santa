
const cat = document.getElementById("cat");
const blinkLeft = document.getElementById("blink-left");
const blinkRight = document.getElementById("blink-right");
const catContainer = document.querySelector(".cat-container");

const poses = ["Loaf", "Sit", "Sleep", "Stretch"];

let currentPose = 0;

let blinkTimer = null;
let blinkEndTimer = null;


// Получить путь к изображению
function getImage(pose, suffix = "") {
  return `images/cat/Cat_${pose}${suffix}.png`;
}


// Предварительно загрузить все изображения
function preloadImages() {
  for (const pose of poses) {
    for (const suffix of ["", "_BlinkL", "_BlinkR"]) {
      const img = new Image();
      img.src = getImage(pose, suffix);
    }
  }
}


// Обновить изображения закрытых глаз
// для текущей позы кошки
function updateBlinkImages() {
  const pose = poses[currentPose];

  blinkLeft.src = getImage(pose, "_BlinkL");
  blinkRight.src = getImage(pose, "_BlinkR");
}


// Спрятать оба закрытых глаза
function openEyes() {
  blinkLeft.style.opacity = "0";
  blinkRight.style.opacity = "0";
}


// Моргание: оба глаза появляются одновременно
function blink() {
  blinkLeft.style.opacity = "1";
  blinkRight.style.opacity = "1";

  blinkEndTimer = setTimeout(() => {
    openEyes();
    scheduleBlink();
  }, 150);
}


// Запланировать следующее моргание
function scheduleBlink() {
  clearTimeout(blinkTimer);

  const delay = 2500 + Math.random() * 3500;

  blinkTimer = setTimeout(() => {
    blink();
  }, delay);
}


// Сменить позу кошки
function changePose() {
  clearTimeout(blinkTimer);
  clearTimeout(blinkEndTimer);

  openEyes();

  currentPose = (currentPose + 1) % poses.length;

  const pose = poses[currentPose];

  cat.src = getImage(pose);

  updateBlinkImages();

  scheduleBlink();
}


// Нажатие на кошку переключает позу
catContainer.addEventListener("click", changePose);


// Запуск
preloadImages();
updateBlinkImages();
scheduleBlink();

// ИНТЕРАКТИВНЫЙ СЕРЕБРЯНЫЙ ЗАНАВЕС

const curtain = document.getElementById("curtain");
const ctx = curtain.getContext("2d");

const curtainImage = new Image();
curtainImage.src = "images/curtain/silver-tinsel.webp";

const ribbonCount = 110;
const ribbons = [];

let canvasWidth = 0;
let canvasHeight = 0;
let animationFrame = null;

let pointerX = -1000;
let pointerY = -1000;
let pointerActive = false;


// Создаём отдельные нити
function createRibbons() {
  ribbons.length = 0;

  for (let i = 0; i < ribbonCount; i++) {
    ribbons.push({
      x: i / ribbonCount,
      offset: 0,
      velocity: 0,
      angle: (Math.random() - 0.5) * 0.025,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 0.8
    });
  }
}


// Подгоняем Canvas под экран
function resizeCurtain() {
  const rect = curtain.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvasWidth = rect.width;
  canvasHeight = rect.height;

  curtain.width = Math.round(canvasWidth * dpr);
  curtain.height = Math.round(canvasHeight * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}


// Рисуем изображение, разделённое на вертикальные нити
function drawCurtain(time) {
  if (!curtainImage.complete || !curtainImage.naturalWidth) {
    return;
  }

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  // Масштабируем фото так, чтобы оно полностью
  // закрывало экран
  const scale = Math.max(
    canvasWidth / curtainImage.width,
    canvasHeight / curtainImage.height
  );

  const imageWidth = curtainImage.width * scale;
  const imageHeight = curtainImage.height * scale;

  const imageLeft = (canvasWidth - imageWidth) / 2;
  const imageTop = (canvasHeight - imageHeight) / 2;

  const sourceStripWidth = curtainImage.width / ribbonCount;
  const destinationStripWidth = canvasWidth / ribbonCount;

  ribbons.forEach((ribbon, i) => {

    const centerX = (i + 0.5) * destinationStripWidth;

    // V-образное раскрытие от пальца

  const distance = Math.abs(centerX - pointerX);
  const influence = Math.max(0, 1 - distance / 150);

  let target = 0;

  if (pointerActive) {
    const direction = centerX < pointerX ? -1 : 1;
    target = direction * influence * 115;
  }

  // Пружинное движение
  const force = (target - ribbon.offset) * 0.13;

  ribbon.velocity += force;
  ribbon.velocity *= 0.82;
  ribbon.offset += ribbon.velocity;

    // Лёгкое самостоятельное покачивание
    const sway = Math.sin(
      time * 0.001 * ribbon.speed + ribbon.phase
    ) * 2;

    const x = centerX + ribbon.offset + sway;

    // Незначительный наклон каждой нити
    const angle = ribbon.angle +
      Math.sin(time * 0.001 + ribbon.phase) * 0.008;

    const sourceX = i * sourceStripWidth;

    ctx.save();

// Верхняя часть нити остаётся на месте
const splitY = pointerActive
  ? pointerY
  : canvasHeight;

ctx.drawImage(
  curtainImage,
  sourceX,
  0,
  sourceStripWidth + 1,
  curtainImage.height * (splitY / canvasHeight),
  centerX - destinationStripWidth / 2,
  0,
  destinationStripWidth + 2,
  splitY
);

// Нижняя часть отклоняется в сторону
if (splitY < canvasHeight) {

  const shear = ribbon.offset / Math.max(1, canvasHeight - splitY);

  ctx.translate(centerX + sway, splitY);
  ctx.transform(1, 0, shear, 1, 0, 0);
  ctx.rotate(angle);

  ctx.drawImage(
    curtainImage,
    sourceX,
    curtainImage.height * (splitY / canvasHeight),
    sourceStripWidth + 1,
    curtainImage.height * (1 - splitY / canvasHeight),
    -destinationStripWidth / 2 - 1,
    0,
    destinationStripWidth + 2,
    canvasHeight - splitY
  );
}

ctx.restore();
  });
}


// Анимация
function animateCurtain(time) {
  drawCurtain(time);
  animationFrame = requestAnimationFrame(animateCurtain);
}


// Реакция на палец и мышь
function moveCurtain(event) {
  const rect = curtain.getBoundingClientRect();

  pointerX = event.clientX - rect.left;
  pointerY = event.clientY - rect.top;
  pointerActive = true;
}

function releaseCurtain() {
  pointerActive = false;
  pointerX = -1000;
  pointerY = -1000;
}

curtain.addEventListener("pointermove", moveCurtain);
curtain.addEventListener("pointerdown", moveCurtain);
curtain.addEventListener("pointerup", releaseCurtain);
curtain.addEventListener("pointercancel", releaseCurtain);
curtain.addEventListener("pointerleave", releaseCurtain);


// Запуск
curtainImage.onload = () => {
  resizeCurtain();
  createRibbons();

  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
  }

  animationFrame = requestAnimationFrame(animateCurtain);
};

window.addEventListener("resize", resizeCurtain);