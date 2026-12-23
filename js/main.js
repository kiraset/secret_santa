
const cat = document.getElementById("cat");
const blinkLeft = document.getElementById("blink-left");
const blinkRight = document.getElementById("blink-right");
const catContainer = document.querySelector(".cat-container");
const stage = document.querySelector(".stage");
const discoBall = document.getElementById("disco-ball");
const dialogueBox = document.getElementById("dialog-box");

const dialogueMessage = document.querySelector(".dialog-message");
const dialogueName = document.querySelector(".dialog-name");

const dialogChoice = document.querySelector(".dialog-choice");
const webampContainer = document.getElementById("webamp-container");

// Заранее загружаем изображения диалогов Тосика
const tosikImages = [
  "images/tosik/dialogue_tosik1.png",
  "images/tosik/dialogue_tosik2.png",
  "images/tosik/dialogue_tosik3.png"
];

tosikImages.forEach(src => {
  const img = new Image();
  img.src = src;
});

let musicStarted = false;
let specialSceneActive = false;
let specialSceneFinished = false;
let specialSceneStep = null;
let specialTrackIsCurrent = false;
let specialSceneTimer = null;

function scheduleSpecialScene() {
  clearTimeout(specialSceneTimer);

  if (!specialTrackIsCurrent) return;
  if (specialSceneActive || specialSceneFinished) return;

  specialSceneTimer = setTimeout(() => {
    if (!specialTrackIsCurrent) return;
    if (specialSceneActive || specialSceneFinished) return;

    // Не перебиваем уже открытый диалог
    if (dialogueBox.classList.contains("is-visible")) {
      scheduleSpecialScene();
      return;
    }

    startSpecialScene();
  }, 5000);
}


window.addEventListener("webamp-track-change", (event) => {
  const trackUrl = decodeURIComponent(event.detail?.url || "").toLowerCase();

  specialTrackIsCurrent = trackUrl.includes(
    "flowers in your eyes - одинокий котёнок.mp3"
  );

  clearTimeout(specialSceneTimer);

  if (specialTrackIsCurrent) {
    scheduleSpecialScene();
    console.log("Специальный трек обнаружен!");
  } else {
    console.log("Обычный трек.");
  }
});


// Любое взаимодействие пользователя перезапускает отсчёт
document.addEventListener("pointerdown", () => {
  if (specialTrackIsCurrent && !specialSceneActive && !specialSceneFinished) {
    scheduleSpecialScene();
  }
}, true);

function showDialogue({
  speaker = "Лоли:",
  message,
  choices,
  background = null
}) {
  dialogueName.textContent = speaker;
  dialogueMessage.textContent = message;

  if (background) {
    dialogueBox.style.backgroundImage = `url("${background}")`;
  } else {
    dialogueBox.style.backgroundImage = "";
  }

  dialogChoice.classList.toggle("is-multiple", choices.length > 1);

  if (choices.length === 1) {
    dialogChoice.innerHTML = `
      <span class="choice-arrow">&gt;</span>
      <span class="dialog-option" data-choice="${choices[0].id}">
        ${choices[0].text}
      </span>
    `;
  } else {
    dialogChoice.innerHTML = choices.map(choice => `
      <span class="dialog-option" data-choice="${choice.id}">
        ${choice.text}
      </span>
    `).join("");
  }

  dialogueBox.classList.add("is-visible");
}

function startSpecialScene() {
  specialSceneActive = true;
  specialSceneStep = "loli-intro";

  showDialogue({
    speaker: "Лоли:",
    message: "Ой, какой грустный и хороший трек. Эй, кто это здесь?",
    choices: [
      {
        id: "meet-tosik",
        text: "Ты о ком?"
      }
    ]
  });
}

function handleSpecialSceneChoice(choice) {

  // Первое появление Тосика
  if (specialSceneStep === "loli-intro") {
    specialSceneStep = "tosik-1";

    showDialogue({
      speaker: "Загадочный персонаж:",
      message: "Вот блин, где же моя зажигалка?",
      background: "images/tosik/dialogue_tosik1.png",
      choices: [
        {
          id: "help",
          text: "Подкурить"
        },
        {
          id: "shoo",
          text: "Прогнать"
        }
      ]
    });

    return;
  }

  // Ветка «Прогнать»
  if (specialSceneStep === "tosik-1" && choice === "shoo") {
    specialSceneStep = "loli-shoo-final";

    showDialogue({
      speaker: "Лоли:",
      message: "Кто это еще такая?",
      choices: [
        {
          id: "finish-shoo",
          text: "Понятия не имею! Давай следующую песню!"
        }
      ]
    });

    return;
  }

  // Ветка «Подкурить»
  if (specialSceneStep === "tosik-1" && choice === "help") {
    specialSceneStep = "tosik-2";

    showDialogue({
      speaker: "Загадочный персонаж:",
      message: "О, благодарю!",
      background: "images/tosik/dialogue_tosik2.png",
      choices: [
        {
          id: "ask-who",
          text: "На здоровье! А вы кто?"
        }
      ]
    });

    return;
  }

  // Продолжение ветки «Подкурить»
  if (specialSceneStep === "tosik-2") {
    specialSceneStep = "tosik-3";

    showDialogue({
      speaker: "Загадочный персонаж:",
      message: "Просто проходила мимо и услышала знакомую песню. А вообще я как бы загадка...",
      background: "images/tosik/dialogue_tosik3.png",
      choices: [
        {
          id: "unravel",
          text: "Боюсь, мне вас не разгадать."
        }
      ]
    });

    return;
  }

  // Финал ветки «Подкурить»
  if (specialSceneStep === "tosik-3") {
    specialSceneStep = "loli-help-final";

    showDialogue({
      speaker: "Лоли:",
      message: "Кто это еще такая?",
      choices: [
        {
          id: "finish-help",
          text: "Не знаю, загадочный персонаж... Ладно, включай следующую!"
        }
      ]
    });

    return;
  }

  // Завершение любой из двух веток
  if (
    (specialSceneStep === "loli-shoo-final" && choice === "finish-shoo") ||
    (specialSceneStep === "loli-help-final" && choice === "finish-help")
  ) {
    finishSpecialScene();
    return;
  }

}

function finishSpecialScene() {
  dialogueBox.classList.remove("is-visible");

  // Возвращаем обычное окно Лоли
  dialogueBox.style.backgroundImage = "";

  specialSceneActive = false;
  specialSceneFinished = true;
  specialSceneStep = null;

  clearTimeout(specialSceneTimer);

  if (window.webampPlayer) {
    window.webampPlayer.nextTrack();
  }
}

dialogChoice.addEventListener("click", (event) => {
  const option = event.target.closest("[data-choice]");
  if (!option) return;

  const choice = option.dataset.choice;

  if (specialSceneActive) {
    handleSpecialSceneChoice(choice);
    return;
  }

  dialogueBox.classList.remove("is-visible");
  stage.classList.add("music-started");

  if (!musicStarted) {
    webampContainer.classList.add("is-visible");

    if (window.webampPlayer) {
      window.webampPlayer.play();
      musicStarted = true;
    } else {
      console.error("Webamp ещё не загружен.");
    }
  } else {
    if (window.webampPlayer) {
      window.webampPlayer.nextTrack();
    }
  }
});

// ======================================
// DIALOGUE DATABASE
// ======================================

// Первая реплика
const firstDialogue = {
  message: "Хеллоу! Рада видеть тебя на этой вечеринке, Анжелика. Может, уже включим музыку?",
  choice: "Вау, конечно, Лоли!"
};

// Реплики для каждой позы
const dialoguesByPose = {
  Sit: [
    {
      message: "Неловко хвастаться, но у меня отличный музыкальный вкус.",
      choice: "Не сомневаюсь, Лоли. Давай следующую!"
    },
    {
      message: ".",
      choice: "Мне тоже!"
    },
    {
      message: "Ты здесь впервые?",
      choice: "Можно сказать, да."
    },
    {
      message: "Кажется, я кого-то знаю.",
      choice: "Кого именно?"
    },
    {
      message: "У тебя есть планы на вечер?",
      choice: "Только самые лучшие."
    }
  ],

  Loaf: [
    { message: "", choice: "" },
    { message: "", choice: "" },
    { message: "", choice: "" },
    { message: "", choice: "" },
    { message: "", choice: "" }
  ],

  Sleep: [
    { message: "", choice: "" },
    { message: "", choice: "" },
    { message: "", choice: "" },
    { message: "", choice: "" },
    { message: "", choice: "" }
  ],

  Stretch: [
    { message: "", choice: "" },
    { message: "", choice: "" },
    { message: "", choice: "" },
    { message: "", choice: "" },
    { message: "", choice: "" }
  ]
};

// Запоминаем последнюю реплику для каждой позы
const lastDialogueIndex = {
  Sit: -1,
  Loaf: -1,
  Sleep: -1,
  Stretch: -1
};

let firstInteraction = true;

function getDialogueForPose(pose) {
  const dialogues = dialoguesByPose[pose].filter(
    item => item.message.trim() !== ""
  );

  if (dialogues.length === 0) {
    return {
      message: "...",
      choice: "Продолжай!"
    };
  }

  const available = dialogues
    .map((item, index) => ({ item, index }))
    .filter(item => item.index !== lastDialogueIndex[pose]);

  const selected = available[
    Math.floor(Math.random() * available.length)
  ];

  lastDialogueIndex[pose] = selected.index;

  return selected.item;
}


const poses = ["Sit", "Loaf", "Sleep", "Stretch"];

let currentPose = 0;

let blinkTimer = null;
let blinkEndTimer = null;


// ======================================
// КОШКА ZOE
// ======================================

function getImage(pose, suffix = "") {
  return `images/cat/Cat_${pose}${suffix}.png`;
}

function preloadImages() {
  for (const pose of poses) {
    for (const suffix of ["", "_BlinkL", "_BlinkR"]) {
      const img = new Image();
      img.src = getImage(pose, suffix);
    }
  }
}

function updateBlinkImages() {
  const pose = poses[currentPose];

  blinkLeft.src = getImage(pose, "_BlinkL");
  blinkRight.src = getImage(pose, "_BlinkR");
}

function openEyes() {
  blinkLeft.style.opacity = "0";
  blinkRight.style.opacity = "0";
}

// Моргание
function blink() {

  // В темноте просто гасим зелёные глаза
  if (stage.classList.contains("is-dark")) {
    stage.classList.add("is-blinking");

    blinkEndTimer = setTimeout(() => {
      stage.classList.remove("is-blinking");
      scheduleBlink();
    }, 150);

    return;
  }

  // В освещённой сцене используем обычные изображения
  blinkLeft.style.opacity = "1";
  blinkRight.style.opacity = "1";

  blinkEndTimer = setTimeout(() => {
    openEyes();
    scheduleBlink();
  }, 150);
}

function scheduleBlink() {
  clearTimeout(blinkTimer);

  const delay = 2500 + Math.random() * 3500;

  blinkTimer = setTimeout(() => {
    blink();
  }, delay);
}

function changePose() {
  if (stage.classList.contains("is-dark")) return;
  if (specialSceneActive) return;
  if (dialogueBox.classList.contains("is-visible")) return;

  clearTimeout(blinkTimer);
  clearTimeout(blinkEndTimer);
  openEyes();

  currentPose = (currentPose + 1) % poses.length;

  const pose = poses[currentPose];

  cat.src = getImage(pose);
  updateBlinkImages();

  // Выбираем реплику
  let dialogue;

  if (firstInteraction) {
    dialogue = firstDialogue;
    firstInteraction = false;
  } else {
    dialogue = getDialogueForPose(pose);
  }

    showDialogue({
    speaker: "Лоли:",
    message: dialogue.message,
    choices: [
      {
        id: "continue",
        text: dialogue.choice
      }
    ]
  });

  scheduleBlink();
}

function wakeUp() {
  if (!stage.classList.contains("is-dark")) return;

  clearTimeout(blinkTimer);
  clearTimeout(blinkEndTimer);

  stage.classList.remove("is-dark");
  stage.classList.add("is-awake");

  scheduleBlink();
}

discoBall.addEventListener("click", wakeUp);

document.querySelector(".disco-ball-left")
  .addEventListener("click", wakeUp);
catContainer.addEventListener("click", changePose);

preloadImages();
updateBlinkImages();
scheduleBlink();


// ======================================
// СЕРЕБРЯНЫЙ ЗАНАВЕС
// ======================================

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

// Состояние жеста
let pointerDown = false;
let dragStartX = 0;

// Время, когда разрешается полное раскрытие
let curtainReadyAt = 0;

// Время начала автоматического раскрытия
let openingStartTime = null;

// Занавес уже полностью открыт
let curtainOpened = false;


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


// Проверяем, достаточно ли широко раздвинули занавес
function checkForOpening() {
  if (curtainOpened || openingStartTime !== null) {
    return;
  }

  // Первые 6 секунд полное раскрытие запрещено
  if (performance.now() < curtainReadyAt) {
    return;
  }

  // Начало жеста должно быть недалеко от центра
  const startedNearCenter =
    dragStartX > canvasWidth * 0.3 &&
    dragStartX < canvasWidth * 0.7;

  // Насколько далеко палец ушёл от начальной точки
  const dragDistance = Math.abs(pointerX - dragStartX);

  // Нужно протянуть занавес хотя бы на 22% ширины экрана
  const enoughMovement = dragDistance > canvasWidth * 0.22;

  if (startedNearCenter && enoughMovement) {
    openingStartTime = performance.now();
    pointerActive = false;
    pointerDown = false;
  }
}




function drawCurtain(time) {
  if (
    !curtainImage.complete ||
    !curtainImage.naturalWidth ||
    curtainOpened
  ) {
    return;
  }

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  const sourceStripWidth = curtainImage.width / ribbonCount;
  const destinationStripWidth = canvasWidth / ribbonCount;

  let openingProgress = 0;

  if (openingStartTime !== null) {
    const duration = 1800;

    const rawProgress = Math.min(
      1,
      (time - openingStartTime) / duration
    );

    openingProgress =
      rawProgress * rawProgress * (3 - 2 * rawProgress);

    if (rawProgress >= 1) {
      curtainOpened = true;
      curtain.style.transition = "opacity 0.4s ease";
      curtain.style.opacity = "0";
      curtain.style.pointerEvents = "none";
      return;
    }
  }

  ribbons.forEach((ribbon, i) => {

    const centerX = (i + 0.5) * destinationStripWidth;

    // V-образное движение от пальца
    const distance = Math.abs(centerX - pointerX);
    const influence = Math.max(0, 1 - distance / 110);

    let target = 0;

    if (pointerActive && pointerDown && openingStartTime === null) {
      const direction = centerX < pointerX ? -1 : 1;

      const verticalProgress = Math.max(
        0,
        Math.min(1, pointerY / canvasHeight)
      );

      target = direction * influence * 65 * verticalProgress;
    }

    // Пружинная физика
    const force = (target - ribbon.offset) * 0.13;

    ribbon.velocity += force;
    ribbon.velocity *= 0.82;
    ribbon.offset += ribbon.velocity;

    // Самостоятельное покачивание
    const sway = Math.sin(
      time * 0.001 * ribbon.speed + ribbon.phase
    ) * 2;

    // V-образный наклон сохраняется в обычном режиме
    const angle = ribbon.angle -
      ribbon.offset / canvasHeight +
      Math.sin(time * 0.001 + ribbon.phase) * 0.008;

    // При полном открытии нити просто разъезжаются по горизонтали
    const direction = centerX < canvasWidth / 2 ? -1 : 1;

    const openingShift =
      direction * canvasWidth * 0.65 * openingProgress;

    const x = centerX + ribbon.offset + sway + openingShift;

    const sourceX = i * sourceStripWidth;

    ctx.save();

    ctx.translate(x, 0);

    // При автоматическом раскрытии убираем наклон
    ctx.rotate(angle * (1 - openingProgress));

    ctx.drawImage(
      curtainImage,
      sourceX,
      0,
      sourceStripWidth + 1,
      curtainImage.height,
      -destinationStripWidth / 2 - 1,
      0,
      destinationStripWidth + 2,
      canvasHeight
    );

    ctx.restore();
  });
}




// Анимация
function animateCurtain(time) {
  drawCurtain(time);
  animationFrame = requestAnimationFrame(animateCurtain);
}


// Движение пальца или мыши
function moveCurtain(event) {
  if (curtainOpened || openingStartTime !== null) {
    return;
  }

  const rect = curtain.getBoundingClientRect();

  pointerX = event.clientX - rect.left;
  pointerY = event.clientY - rect.top;

  // На компьютере движение курсора само шевелит занавес
  if (event.pointerType === "mouse") {
    pointerActive = true;

    // Начало жеста для автоматического раскрытия
    if (!pointerDown) {
      dragStartX = pointerX;
      pointerDown = true;
    }

    checkForOpening();
  } else if (pointerDown) {
    // На телефоне сохраняем прежнее поведение свайпа
    pointerActive = true;
    checkForOpening();
  }
}


// Начало жеста
function startCurtainDrag(event) {
  if (curtainOpened || openingStartTime !== null) {
    return;
  }

  const rect = curtain.getBoundingClientRect();

  pointerX = event.clientX - rect.left;
  pointerY = event.clientY - rect.top;

  dragStartX = pointerX;
  pointerDown = true;
  pointerActive = true;
}


// Завершение жеста
function releaseCurtain(event) {
  // Мышь не нужно отпускать: движение курсора продолжает работать
  if (event && event.pointerType === "mouse") {
    return;
  }

  pointerDown = false;
  pointerActive = false;

  pointerX = -1000;
  pointerY = -1000;
}


// Обработчики
curtain.addEventListener("pointerdown", startCurtainDrag);
curtain.addEventListener("pointermove", moveCurtain);
curtain.addEventListener("pointerup", releaseCurtain);
curtain.addEventListener("pointercancel", releaseCurtain);
curtain.addEventListener("pointerleave", releaseCurtain);
// На компьютере открываем занавес левым кликом
curtain.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse") return;
  if (event.button !== 0) return;

  if (curtainOpened || openingStartTime !== null) return;
  if (performance.now() < curtainReadyAt) return;

  openingStartTime = performance.now();
});


// Запуск
curtainImage.onload = () => {
  resizeCurtain();
  createRibbons();

  // Даём пользователю 6 секунд на знакомство с занавесом
  curtainReadyAt = performance.now() + 10000;

  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
  }

  animationFrame = requestAnimationFrame(animateCurtain);
};

window.addEventListener("resize", resizeCurtain);
