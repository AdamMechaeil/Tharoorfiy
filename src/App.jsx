import { useState, useEffect } from "react";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [sheetId, setSheetId] = useState("");
  const [status, setStatus] = useState("Checking login status...");

  useEffect(() => {
    if (typeof chrome !== "undefined" && chrome.identity) {
      chrome.identity.getAuthToken({ interactive: false }, async function (token) {
        if (chrome.runtime.lastError) { setStatus("Please sign in to continue."); return; }
        if (token) {
          setIsLoggedIn(true);

          chrome.storage.sync.get(["tharoorifySheetId"], async (result) => {
            if (result.tharoorifySheetId) {
              setSheetId(result.tharoorifySheetId);
              setStatus("All set! Your sheet is connected.");
            } else {
              setStatus("Searching Google Drive for backup...");
              const foundInDrive = await restoreFromDrive(token);
              if (!foundInDrive) {
                setStatus("Ready to setup a new Sheet.");
              }
            }
          });
        } else {
          setStatus("Please sign in to continue.");
        }
      });
    }
  }, []);
  const restoreFromDrive = async (token) => {
    try {
      const res = await fetch("https://www.googleapis.com/drive/v3/files?q=name='tharoorify-config.json' and trashed=false", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();

      if (data.files && data.files.length > 0) {
        const fileId = data.files[0].id;
        const fileRes = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const fileData = await fileRes.json();

        if (fileData.sheetId) {
          chrome.storage.sync.set({ tharoorifySheetId: fileData.sheetId });
          setSheetId(fileData.sheetId);
          setStatus("Connection restored from Google Drive.");
          return true;
        }
      }
    } catch (e) {
      console.error("Drive sync failed:", e);
    }
    return false;
  };
  const backupToDrive = async (token, newSheetId) => {
    try {
      const metadata = { name: "tharoorify-config.json", mimeType: "application/json" };
      const form = new FormData();
      form.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
      form.append("file", new Blob([JSON.stringify({ sheetId: newSheetId })], { type: "application/json" }));

      await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form
      });
    } catch (e) {
      console.error("Drive backup failed:", e);
    }
  };

  const handleLogin = () => {
    chrome.identity.getAuthToken({ interactive: true }, function (token) {
      if (!chrome.runtime.lastError) {
        setIsLoggedIn(true);
        window.location.reload();
      }
    });
  };

  const createSheet = async () => {
    setStatus("Creating sheet in your Google Drive...");
    chrome.identity.getAuthToken({ interactive: false }, async function (token) {
      try {
        const response = await fetch("https://sheets.googleapis.com/v4/spreadsheets", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ properties: { title: "Tharoorify Vocabulary Log" } }),
        });

        const data = await response.json();
        const newSheetId = data.spreadsheetId;

        await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${newSheetId}/values/Sheet1!A1:E1?valueInputOption=USER_ENTERED`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ values: [["Word", "Pronunciation", "Definition", "Part of Speech", "Date"]] }),
        });

        await backupToDrive(token, newSheetId);

        chrome.storage.sync.set({ tharoorifySheetId: newSheetId }, () => {
          setSheetId(newSheetId);
          setStatus("Success! Your personal dictionary is ready.");
        });
      } catch (error) {
        setStatus("Failed to create sheet.");
      }
    });
  };

  return (
    <div className="flex min-h-[300px] w-80 flex-col justify-center bg-white p-8 text-center dark:bg-gray-800">

      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
        Tharoorify
      </h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 font-medium">
        {status}
      </p>

      {!isLoggedIn ? (
        <button
          onClick={handleLogin}
          className="w-full rounded-lg bg-sky-500 px-6 py-2 text-white font-semibold hover:bg-sky-600 transition-colors shadow-md"
        >
          Sign in with Google
        </button>
      ) : !sheetId ? (
        <button
          onClick={createSheet}
          className="w-full rounded-lg bg-red-500 px-6 py-2 text-white font-semibold hover:bg-red-600 transition-colors shadow-md"
        >
          Create my Vocabulary Sheet
        </button>
      ) : (
        <div className="bg-sky-50 dark:bg-sky-900/30 p-4 rounded-lg border border-sky-100 dark:border-sky-800">
          <p className="text-sky-700 dark:text-sky-300 font-semibold mb-2">You are ready to log words!</p>
          <a
            href={`https://docs.google.com/spreadsheets/d/${sheetId}/edit`}
            target="_blank"
            className="text-xs text-sky-500 hover:underline"
          >
            Open Google Sheet ↗
          </a>
        </div>
      )}
      <div className="mt-8 text-xs text-gray-400 dark:text-gray-500 border-t border-gray-100 dark:border-gray-700 pt-4">
        Built by <a href="https://adamn.in" target="_blank" className="text-sky-500 hover:underline font-bold transition-colors hover:text-sky-600">adamn.in</a> with ❤️
      </div>
    </div>
  );
}

export default App;
