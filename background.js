// We are checking for updates to browser tabs. 
// When a tab's URL changes and it contains "youtube.com/watch",
//  we extract the video ID from the URL and send a message to the content script running in that tab with the video ID.

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (
    changeInfo.status === "complete" &&
    tab.url &&
    tab.url.includes("youtube.com/watch")
  ) {
    const url = new URL(tab.url);
    const videoId = url.searchParams.get("v");

    chrome.tabs.sendMessage(tabId, {
      type: "NEW",
      videoId,
    });
  }
});
