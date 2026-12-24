import Webamp from "https://unpkg.com/webamp@2.3.1";

async function initWebamp() {
  const container = document.getElementById("webamp-container");

  if (!container) {
    console.error("Webamp container not found.");
    return;
  }

  if (!Webamp.browserIsSupported()) {
    console.error("Webamp is not supported in this browser.");
    return;
  }

  const isMobile = window.matchMedia("(max-width: 600px)").matches;

  const windowLayout = isMobile
    ? {
        main: {
          position: { top: 0, left: 0 }
        },
        equalizer: {
          position: { top: 116, left: 0 },
          closed: true
        },
        playlist: {
          position: { top: 116, left: 0 },
          size: { extraHeight: 4, extraWidth: 0 }
        }
      }
    : {
        main: {
          position: { top: 0, left: 0 }
        },
        equalizer: {
          position: { top: 116, left: 0 }
        },
        playlist: {
          position: { top: 0, left: 275 },
          size: { extraHeight: 4, extraWidth: 0 }
        }
      };


  const initialTracks = [
  {
    metaData: { artist: "A$AP Rocky", title: "PUNK ROCKY" },
    url: "./music/A$AP Rocky - PUNK ROCKY.mp3",
    duration: 235
  },
  {
    metaData: { artist: "A$AP Rocky", title: "STOLE YA FLOW (Rster.)" },
    url: "./music/A$AP Rocky - STOLE YA FLOW (Rster.).mp3",
    duration: 144
  },
  {
    metaData: { artist: "Arctic Monkeys", title: "505 (edit)" },
    url: "./music/Arctic Monkeys - 505 (edit).mp3",
    duration: 260
  },
  {
    metaData: {
      artist: "Blood Orange, Brendan Yates, Ben Watt",
      title: "Scared of It (feat. Brendan Yates & Ben Watt)"
    },
    url: "./music/Blood Orange, Brendan Yates, Ben Watt - Scared of It (feat. Brendan Yates & Ben Watt).mp3",
    duration: 161
  },
  {
    metaData: { artist: "Bowery Electric", title: "Black Light" },
    url: "./music/Bowery Electric - Black Light.mp3",
    duration: 409
  },
  {
    metaData: { artist: "CCFX", title: "The One to Wait (Sunday of Existence Mix)" },
    url: "./music/CCFX - The One to Wait (Sunday of Existence Mix).mp3",
    duration: 387
  },
  {
    metaData: { artist: "Current Joys", title: "Amateur" },
    url: "./music/Current Joys - Amateur.mp3",
    duration: 279
  },
  {
    metaData: { artist: "DIIV", title: "Blankenship" },
    url: "./music/DIIV - Blankenship.mp3",
    duration: 237
  },
  {
    metaData: { artist: "DIIV", title: "Doused (2012)" },
    url: "./music/DIIV - Doused (2012).mp3",
    duration: 224
  },
  {
    metaData: { artist: "Dean Blunt & Elias Rønnenfelt", title: "Lucre 5" },
    url: "./music/Dean Blunt & Elias Rønnenfelt - Lucre 5.mp3",
    duration: 120
  },
  {
    metaData: {
      artist: "Elias Rønnenfelt, Fousheé feat. jonatan leandoer96",
      title: "Little Gods"
    },
    url: "./music/Elias Rønnenfelt, Fousheé feat. jonatan leandoer96 - Little Gods.mp3",
    duration: 220
  },
  {
    metaData: { artist: "Fontaines D.C.", title: "Starburster" },
    url: "./music/Fontaines D.C. - Starburster.mp3",
    duration: 221
  },
  {
    metaData: { artist: "IDLES", title: "POP POP POP" },
    url: "./music/IDLES - POP POP POP.mp3",
    duration: 257
  },
  {
    metaData: { artist: "King Krule feat. Raveena", title: "Seagirl" },
    url: "./music/King Krule feat. Raveena - Seagirl.mp3",
    duration: 202
  },
  {
    metaData: { artist: "Nilüfer Yanya", title: "Cold Heart" },
    url: "./music/Nilüfer Yanya - Cold Heart.mp3",
    duration: 226
  },
  {
    metaData: { artist: "Radiohead", title: "Lotus Flower" },
    url: "./music/Radiohead - Lotus Flower.mp3",
    duration: 300
  },
  {
    metaData: { artist: "Slowdive", title: "kisses" },
    url: "./music/Slowdive - kisses.mp3",
    duration: 238
  },
  {
    metaData: { artist: "Soli City", title: "Versailles" },
    url: "./music/Soli City - Versailles.mp3",
    duration: 172
  },
  {
    metaData: { artist: "The Sewing Club", title: "Strange" },
    url: "./music/The Sewing Club - Strange.mp3",
    duration: 224
  },
  {
    metaData: { artist: "The Smile", title: "Read The Room" },
    url: "./music/The Smile - Read The Room.mp3",
    duration: 314
  },
  {
    metaData: { artist: "blue diner.", title: "Sea Anemone" },
    url: "./music/blue diner. - Sea Anemone.mp3",
    duration: 181
  },
  {
    metaData: { artist: "flowers in your eyes", title: "одинокий котёнок" },
    url: "./music/flowers in your eyes - одинокий котёнок.mp3",
    duration: 155
  },
  {
    metaData: { artist: "Pinback", title: "Boo" },
    url: "./music/ιllιlι.ιl. Pinback - Boo.mp3",
    duration: 239
  },
  {
    metaData: { artist: "источник", title: "well" },
    url: "./music/источник - well.mp3",
    duration: 236
  },
  {
    metaData: { artist: "увула", title: "кафе" },
    url: "./music/увула - кафе.mp3",
    duration: 210
  }
  ]


    // Перемешиваем треки случайным образом
  function createShuffledTracks() {
    const shuffledTracks = [...initialTracks];

    const specialIndex = shuffledTracks.findIndex(
      track => track.metaData.artist === "flowers in your eyes"
    );

    const specialTrack = shuffledTracks.splice(specialIndex, 1)[0];

    for (let i = shuffledTracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledTracks[i], shuffledTracks[j]] =
        [shuffledTracks[j], shuffledTracks[i]];
    }

    const specialPosition = 1 + Math.floor(Math.random() * 3);
    shuffledTracks.splice(specialPosition, 0, specialTrack);

    return shuffledTracks;
  }

  const shuffledTracks = createShuffledTracks();

  const webamp = new Webamp({
    windowLayout,
    initialTracks: shuffledTracks
  });

  window.webampPlayer = webamp;
    window.shuffleWebampPlaylist = function () {
    webamp.setTracksToPlay(createShuffledTracks());
  };
  webamp.onTrackDidChange((track) => {
    window.dispatchEvent(
      new CustomEvent("webamp-track-change", {
        detail: track
      })
    );
  });

  try {
    await webamp.renderInto(container);
    console.log("Webamp successfully loaded!");
  } catch (error) {
    console.error("Webamp failed to load:", error);
  }
}

initWebamp();