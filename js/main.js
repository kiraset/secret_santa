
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

const glitchOverlay = document.getElementById("glitch-overlay");

let glitchActive = false;
let glitchDialogueActive = false;
let glitchTimer = null;
let glitchDurationTimer = null;

let tracksPlayed = 0;
let glitchTargetTrackNumber = null;
let lastObservedTrackUrl = "";

function chooseGlitchTarget(minTrackNumber = null) {
  const blockStart = Math.floor((tracksPlayed - 1) / 10) * 10 + 1;
  const blockEnd = blockStart + 9;

  const firstCandidate = minTrackNumber ??
    (blockStart === 1 ? 2 : blockStart);

  const candidates = [];

  for (let i = Math.max(blockStart, firstCandidate); i <= blockEnd; i++) {
    candidates.push(i);
  }

  if (candidates.length === 0) {
    glitchTargetTrackNumber = null;
    return;
  }

  glitchTargetTrackNumber =
    candidates[Math.floor(Math.random() * candidates.length)];

  console.log("Глюк запланирован на трек №", glitchTargetTrackNumber);
}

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


function scheduleGlitch(trackNumber) {
  clearTimeout(glitchTimer);

  console.log("⏱ Запускаю таймер глюка для трека №", trackNumber);

  glitchTimer = setTimeout(() => {
    console.log("⏱ Пять секунд прошли. Проверяю условия...", {
      tracksPlayed,
      specialTrackIsCurrent,
      specialSceneActive,
      glitchActive,
      glitchDialogueActive,
      dialogueVisible: dialogueBox.classList.contains("is-visible")
    });

    if (tracksPlayed !== trackNumber) return;
    if (specialTrackIsCurrent) return;
    if (specialSceneActive || glitchActive || glitchDialogueActive) return;

    if (dialogueBox.classList.contains("is-visible")) {
      scheduleGlitchRetry(trackNumber);
      return;
    }

    console.log("🎨 Запускаю глюк!");
    startGlitch();
  }, 5000);
}

function scheduleGlitchRetry(trackNumber) {
  clearTimeout(glitchTimer);

  glitchTimer = setTimeout(() => {
    if (tracksPlayed !== trackNumber) return;
    if (specialTrackIsCurrent) return;
    if (specialSceneActive || glitchActive || glitchDialogueActive) return;

    if (dialogueBox.classList.contains("is-visible")) {
      scheduleGlitchRetry(trackNumber);
      return;
    }

    startGlitch();
  }, 1000);
}


function startGlitch() {
  glitchActive = true;
  glitchOverlay.classList.add("is-active");

  glitchDurationTimer = setTimeout(() => {
    glitchOverlay.classList.remove("is-active");
    glitchActive = false;
    glitchDialogueActive = true;

    showDialogue({
      speaker: "Лоли:",
      message: "Ой, извини. Это просто глюк...",
      choices: [
        {
          id: "glitch-ok",
          text: "Прикольно!"
        }
      ]
    });
  }, 2800);
}

window.addEventListener("webamp-track-change", (event) => {
  const trackUrl = decodeURIComponent(event.detail?.url || "").toLowerCase();

  specialTrackIsCurrent = trackUrl.includes(
    "flowers in your eyes - одинокий котёнок.mp3"
  );

  clearTimeout(specialSceneTimer);

  // До начала музыки просто запоминаем первый трек
  if (!musicStarted) {
    lastObservedTrackUrl = trackUrl;
  } else if (trackUrl && trackUrl !== lastObservedTrackUrl) {
    lastObservedTrackUrl = trackUrl;

    // Считаем проигранные треки
    tracksPlayed = tracksPlayed === 0 ? 1 : tracksPlayed + 1;

    clearTimeout(glitchTimer);

    // Начало нового десятка
    if (tracksPlayed === 1 || (tracksPlayed - 1) % 10 === 0) {
      chooseGlitchTarget();
    }

    // Если случайно выбран специальный трек — выбираем другой,
    // но только из ещё не проигранных треков этого десятка
    if (
      specialTrackIsCurrent &&
      glitchTargetTrackNumber === tracksPlayed
    ) {
      chooseGlitchTarget(tracksPlayed + 1);
    }

    // Запускаем отсчёт для выбранного обычного трека
    if (
      !specialTrackIsCurrent &&
      tracksPlayed === glitchTargetTrackNumber
    ) {
      scheduleGlitch(tracksPlayed);
    }

    console.log("Проигран трек №", tracksPlayed);
  }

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
      message: "Просто проходила мимо. А вообще я как бы загадка...",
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

  if (glitchDialogueActive && choice === "glitch-ok") {
    dialogueBox.classList.remove("is-visible");
    glitchDialogueActive = false;
    return;
  }

  dialogueBox.classList.remove("is-visible");
  stage.classList.add("music-started");

  if (!musicStarted) {
    webampContainer.classList.add("is-visible");

    if (window.webampPlayer) {
      musicStarted = true;

      if (window.shuffleWebampPlaylist) {
        window.shuffleWebampPlaylist();
      } else {
        window.webampPlayer.play();
      }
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
      message: "Я сегодня отвечаю за атмосферу. Никаких претензий к диджею!",
      choice: "Как скажешь..."
    },
    {
      message: "Ты заметила, что я подобрала идеальное место для наблюдения за всеми?",
      choice: "Ты просто села посреди комнаты, Лоли."
    },
    {
      message: "Я разрешаю тебе выбрать следующий трек. Но только один!",
      choice: "Какая щедрость!"
    },
    {
      message: "По-моему, я идеально вписалась в интерьер.",
      choice: "Ты здесь самое главное украшение!"
    }
  ],

  Loaf: [
    { message: "Иногда лучший танец — замереть и не двигаться.", 
    choice: "Ага, ты нашла свой стиль." },
    { message: "Мне нравится этот вечер. Никто никуда не торопится.", 
    choice: "Точно. Но, может, поставишь следующий трек?" },
    { message: "Я бы повесила ещё немного серебряного дождика. Для настроения.", 
    choice: "Я учту, Лоли." },
    { message: "Вот бы все вечеринки проходили прямо тут!", 
    choice: "Точно, тогда тебе не придется вставать." },
    { message: "Я бы сейчас не отказалась от чего-нибудь вкусненького.", 
      choice: "Запишу в твой райдер!" }
  ],

  Sleep: [
    { message: "Я не сплю. Просто глаза прикрыла.", 
    choice: "Конечно, Лоли, я знаю." },
    { message: "Разбуди меня, когда начнётся что-нибудь интересное.", 
    choice: "Но ты же сама устроила эту вечеринку!" },
    { message: "Мне приснилось, что я играю с огромным диско-шаром.", 
    choice: "Ух ты!" },
    { message: "Если я усну, не выключай музыку.", 
    choice: "Не буду, просто переключу трек." },
    { message: "Кажется, я могла бы проспать под эту музыку целую вечность.", 
    choice: "Пропустишь самое интересное!" }
  ],

  Stretch: [
    { message: "Так, предлагаю немного прибавить громкость.", 
    choice: "Как скажешь, Лоли!" },
    { message: "У меня внезапно появилось желание куда-нибудь запрыгнуть.", 
    choice: "Только не на диско-шар!" },
    { message: "По-моему ты слишком часто на меня нажимаешь. Продолжай.", 
    choice: "Не могу удержаться!" },
    { message: "Всё! Теперь я готова к танцам.", 
    choice: "Ну наконец-то!" },
    { message: "У меня столько энергии!", 
    choice: "Запускай следующую!" }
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
  if (glitchActive || glitchDialogueActive) return;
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

function exitClub() {
  // Останавливаем музыку
  if (window.webampPlayer) {
    window.webampPlayer.stop();
  }

  // Останавливаем световые блики
  stopDiscoReflections();

  // Скрываем плеер и диалоги
  webampContainer.classList.remove("is-visible");
  dialogueBox.classList.remove("is-visible");
  glitchOverlay.classList.remove("is-active");

  // Возвращаем сцену в тёмное состояние
  stage.classList.remove("is-awake", "music-started");
  stage.classList.add("is-dark");

  // Сбрасываем состояние музыки и диалогов
  musicStarted = false;
  firstInteraction = true;


  // Сбрасываем специальные сцены и глюки
  clearTimeout(specialSceneTimer);
  clearTimeout(glitchTimer);
  clearTimeout(glitchDurationTimer);

  specialSceneActive = false;
  specialSceneFinished = false;
  specialSceneStep = null;
  specialTrackIsCurrent = false;

  glitchActive = false;
  glitchDialogueActive = false;

  tracksPlayed = 0;
  glitchTargetTrackNumber = null;
  lastObservedTrackUrl = "";

  // Возвращаем кота в исходную позу
  currentPose = 0;
  cat.src = getImage("Sit");
  updateBlinkImages();
  openEyes();

  // Сбрасываем занавес
  closeCurtain();

  // Возобновляем обычное моргание
  clearTimeout(blinkTimer);
  clearTimeout(blinkEndTimer);
}

function handleDiscoBallClick() {
  if (stage.classList.contains("is-dark")) {
    wakeUp();
  } else {
    exitClub();
  }
}

discoBall.addEventListener("click", handleDiscoBallClick);
document.querySelector(".disco-ball-left").addEventListener("click", handleDiscoBallClick);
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

let closingStartTime = null;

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
    (curtainOpened && closingStartTime === null)
  ) {
    return;
  }

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  const sourceStripWidth = curtainImage.width / ribbonCount;
  const destinationStripWidth = canvasWidth / ribbonCount;

  let openingProgress = 0;

  // Обычное открытие занавеса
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
      openingStartTime = null;
      curtain.style.transition = "opacity 0.4s ease";
      curtain.style.opacity = "0";
      curtain.style.pointerEvents = "none";
      return;
    }
  }

  // Обратное закрытие занавеса
  if (closingStartTime !== null) {
    const duration = 1800;

    const rawProgress = Math.min(
      1,
      (time - closingStartTime) / duration
    );

    const closeProgress =
      rawProgress * rawProgress * (3 - 2 * rawProgress);

    openingProgress = 1 - closeProgress;

    if (rawProgress >= 1) {
      closingStartTime = null;
      openingStartTime = null;
      curtainOpened = false;

      ribbons.forEach(ribbon => {
        ribbon.offset = 0;
        ribbon.velocity = 0;
      });

      pointerX = -1000;
      pointerY = -1000;
      pointerDown = false;
      pointerActive = false;

      curtainReadyAt = performance.now() + 10000;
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


function closeCurtain() {
  if (!curtainOpened || closingStartTime !== null) return;

  ribbons.forEach(ribbon => {
    ribbon.offset = 0;
    ribbon.velocity = 0;
  });

  pointerDown = false;
  pointerActive = false;
  pointerX = -1000;
  pointerY = -1000;

  curtain.style.transition = "none";
  curtain.style.opacity = "1";
  curtain.style.pointerEvents = "auto";

  openingStartTime = null;
  closingStartTime = performance.now();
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

// ======================================
// ДВИЖУЩИЕСЯ БЛИКИ ДИСКО-ШАРА
// ======================================

const discoCanvas = document.getElementById("disco-reflections");
const discoCtx = discoCanvas.getContext("2d");

let discoParticles = [];
let discoAnimationFrame = null;

function resizeDiscoCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  discoCanvas.width = Math.round(window.innerWidth * dpr);
  discoCanvas.height = Math.round(window.innerHeight * dpr);

  discoCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function createDiscoParticle() {
  return {
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,

    vx: (Math.random() - 0.5) * 2.4,
    vy: (Math.random() - 0.5) * 2.4,

    radius: 0.6 + Math.random() * 1.5,

    phase: Math.random() * Math.PI * 2,
    pulseSpeed: 0.025 + Math.random() * 0.07
  };
}

function startDiscoReflections() {
  if (discoAnimationFrame !== null) return;

  resizeDiscoCanvas();

  discoParticles = Array.from(
    { length: 75 },
    () => createDiscoParticle()
  );

  discoCanvas.classList.add("is-playing");

  function animate() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    discoCtx.clearRect(0, 0, width, height);

    discoParticles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      p.phase += p.pulseSpeed;

      // Перемещение через границы экрана
      if (p.x < -5) p.x = width + 5;
      if (p.x > width + 5) p.x = -5;
      if (p.y < -5) p.y = height + 5;
      if (p.y > height + 5) p.y = -5;

      // Случайное мерцание
      const brightness = (Math.sin(p.phase) + 1) / 2;
      const alpha = 0.08 + brightness * 0.75;

      discoCtx.save();

      discoCtx.globalAlpha = alpha;
      discoCtx.fillStyle = "#ffffff";
      discoCtx.shadowColor = "#ffffff";
      discoCtx.shadowBlur = 5 + brightness * 9;

      // Маленькая светящаяся точка
      discoCtx.beginPath();
      discoCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      discoCtx.fill();

      // Короткие лучики у ярких бликов
      if (brightness > 0.8) {
        discoCtx.fillStyle = "#ffffff";
        discoCtx.fillRect(
          p.x - 2,
          p.y - 2,
          4,
          4
        );
      }

      discoCtx.restore();
    });

    discoAnimationFrame = requestAnimationFrame(animate);
  }

  animate();
}

function stopDiscoReflections() {
  if (discoAnimationFrame !== null) {
    cancelAnimationFrame(discoAnimationFrame);
    discoAnimationFrame = null;
  }

  discoCanvas.classList.remove("is-playing");

  discoCtx.clearRect(
    0,
    0,
    window.innerWidth,
    window.innerHeight
  );
}

// Следим за реальным состоянием Webamp
function syncDiscoReflections() {
  if (!window.webampPlayer) return;

  const isPlaying =
    window.webampPlayer.getMediaStatus() === "PLAYING";

  if (isPlaying) {
    startDiscoReflections();
  } else {
    stopDiscoReflections();
  }
}

window.addEventListener("resize", () => {
  if (discoAnimationFrame !== null) {
    resizeDiscoCanvas();
  }
});

// Проверяем состояние плеера каждые 300 мс
setInterval(syncDiscoReflections, 300);
