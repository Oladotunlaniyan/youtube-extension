(() => {
  let youtubeLeftControls, youtubePlayer;
  let currentVideo = "";
  let currentVideoBookmarks = [];

  chrome.runtime.onMessage.addListener((obj, sender, response) => {
    const { type, value, videoId } = obj;

    if (type === "NEW") {
      currentVideo = videoId;
      newVideoLoaded();
    } else if (type === "PLAY") {
      youtubePlayer.currentTime = value;
    } else if (type === "DELETE") {
      currentVideoBookmarks = currentVideoBookmarks.filter(
        (b) => b.time !== value
      );

      chrome.storage.sync.set({
        [currentVideo]: JSON.stringify(currentVideoBookmarks),
      });

      response(currentVideoBookmarks);
    }
  });

  const renderBookmarks = () => {
  const bookmarksContainer = document.getElementById("bookmarks");

  if (!bookmarksContainer) return;

  bookmarksContainer.innerHTML = "";

  if (!currentVideoBookmarks.length) return;

  currentVideoBookmarks.forEach((bookmark) => {
    const bookmarkEl = document.createElement("div");
    bookmarkEl.className = "bookmark";

    bookmarkEl.textContent = bookmark.desc;

    bookmarkEl.addEventListener("click", () => {
      youtubePlayer.currentTime = bookmark.time;
    });

    bookmarksContainer.append(bookmarkEl);
  });
};

  const fetchBookmarks = () => {
    return new Promise((resolve) => {
      chrome.storage.sync.get([currentVideo], (obj) => {
        resolve(obj[currentVideo] ? JSON.parse(obj[currentVideo]) : []);
      });
    });
  };

  const waitForElement = (className) => {
    return new Promise((resolve) => {
      const el = document.getElementsByClassName(className)[0];
      if (el) return resolve(el);

      const observer = new MutationObserver(() => {
        const el = document.getElementsByClassName(className)[0];
        if (el) {
          observer.disconnect();
          resolve(el);
        }
      });

      observer.observe(document.body, { childList: true, subtree: true });
    });
  };

  const newVideoLoaded = async () => {
    const bookmarkBtnExists =
      document.getElementsByClassName("bookmark-btn")[0];

    currentVideoBookmarks = await fetchBookmarks();
    renderBookmarks();

    if (bookmarkBtnExists) return;

    youtubeLeftControls = await waitForElement("ytp-left-controls");
    youtubePlayer = document.getElementsByClassName("video-stream")[0];

    if (!youtubeLeftControls || !youtubePlayer) return;

    const bookmarkBtn = document.createElement("img");
    bookmarkBtn.src = chrome.runtime.getURL("assets/bookmark.png");
    bookmarkBtn.className = "ytp-button bookmark-btn";
    bookmarkBtn.title = "Click to bookmark current timestamp";

    youtubeLeftControls.append(bookmarkBtn);
    bookmarkBtn.addEventListener("click", addNewBookmarkEventHandler);
  };

  const addNewBookmarkEventHandler = () => {
    const currentTime = youtubePlayer.currentTime;

    const newBookmark = {
      time: currentTime,
      desc: "Bookmark at " + getTime(currentTime),
    };

    const updatedBookmarks = [...currentVideoBookmarks, newBookmark].sort(
      (a, b) => a.time - b.time
    );

    currentVideoBookmarks = updatedBookmarks;

    chrome.storage.sync.set({
      [currentVideo]: JSON.stringify(updatedBookmarks),
    });
  };

  newVideoLoaded();
})();


const getTime = (t) => {
  const date = new Date(0);
  date.setSeconds(t);
  return date.toISOString().substr(11, 8);
};
