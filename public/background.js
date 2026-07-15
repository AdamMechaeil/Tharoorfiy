chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "tharoorify-log",
    title: "Tharoorify: Look for the meaning",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "tharoorify-log") {
    const selectedWord = info.selectionText.trim();

    let definition = "";
    let partOfSpeech = "";
    let pronunciation = "";

    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${selectedWord}`,
      );
      if (response.ok) {
        const data = await response.json();

        definition = data[0].meanings[0]?.definitions[0]?.definition || "";
        partOfSpeech = data[0].meanings[0]?.partOfSpeech || "";

        pronunciation =
          data[0].phonetic ||
          (data[0].phonetics.find((p) => p.text) || {}).text ||
          "";
      }
    } catch (error) {
      console.error("API Network Error:", error);
    }

    const finalDataPackage = {
      word: selectedWord,
      definition: definition,
      partOfSpeech: partOfSpeech,
      pronunciation: pronunciation,
      date: new Date().toLocaleDateString(),
    };

    if (tab && tab.id) {
      chrome.tabs.sendMessage(tab.id, {
        action: "SHOW_MODAL",
        payload: finalDataPackage,
      });
    }
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "LOG_TO_SHEETS") {
    const dataToLog = request.payload;

    chrome.storage.sync.get(["tharoorifySheetId"], (result) => {
      const sheetId = result.tharoorifySheetId;

      if (!sheetId) {
        if (sender.tab && sender.tab.id) {
          chrome.tabs.sendMessage(sender.tab.id, {
            action: "LOG_ERROR",
            message: "Open extension icon to create sheet!",
          });
        }
        return;
      }

      chrome.identity.getAuthToken(
        { interactive: false },
        async function (token) {
          if (!token || chrome.runtime.lastError) {
            if (sender.tab && sender.tab.id) {
              chrome.tabs.sendMessage(sender.tab.id, {
                action: "LOG_ERROR",
                message: "Click extension icon to sign in!",
              });
            }
            return;
          }
          await appendRowToSheet(sheetId, token, dataToLog);

          if (sender.tab && sender.tab.id) {
            chrome.tabs.sendMessage(sender.tab.id, { action: "LOG_SUCCESS" });
          }
        },
      );
    });
  }
});

async function appendRowToSheet(sheetId, token, data) {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/Sheet1!A:E:append?valueInputOption=USER_ENTERED`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      values: [
        [
          data.word,
          data.pronunciation,
          data.definition,
          data.partOfSpeech,
          data.date,
        ],
      ],
    }),
  });

  if (!response.ok)
    console.error("Failed to append to sheet:", await response.text());
}
