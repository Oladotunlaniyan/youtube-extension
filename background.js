// We are checking for updates to browser tabs. 
// When a tab's URL changes and it contains "youtube.com/watch",
//  we extract the video ID from the URL and send a message to the content script running in that tab with the video ID.

chrome.tabs.onUpdated.addListener((tabId, tab) => {
    if (tab.url && tab.url.includes("youtube.com/watch")) {
      const queryParameters = tab.url.split("?")[1];
      const urlParameters = new URLSearchParams(queryParameters);
  
      chrome.tabs.sendMessage(tabId, {
        type: "NEW",
        videoId: urlParameters.get("v"),
      });
    }
  });
  