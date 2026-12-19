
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
