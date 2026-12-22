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

  const webamp = new Webamp({
    windowLayout,

    initialTracks: [
      {
        metaData: {
          artist: "Test Artist",
          title: "Test Track"
        },
        url: "https://cdn.jsdelivr.net/gh/captbaritone/webamp@43434d82cfe0e37286dbbe0666072dc3190a83bc/mp3/llama-2.91.mp3",
        duration: 5.32
      }
    ]
  });

  window.webampPlayer = webamp;

  try {
    await webamp.renderInto(container);
    console.log("Webamp successfully loaded!");
  } catch (error) {
    console.error("Webamp failed to load:", error);
  }
}

initWebamp();