chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "SHOW_MODAL") {
    showDictionaryModal(request.payload);
  }

  if (request.action === "LOG_SUCCESS") {
    const logBtn = document.getElementById("tharoorify-log-btn");
    if (logBtn) {
      logBtn.innerText = "Logged to Sheets";
      logBtn.style.backgroundColor = "#22c55e";
      logBtn.disabled = true;
      logBtn.style.cursor = "default";
      setTimeout(() => {
        const modal = document.getElementById("tharoorify-modal-container");
        if (modal) {
          modal.style.opacity = "0";
          setTimeout(() => modal.remove(), 300);
        }
      }, 2000);
    }
  }

  if (request.action === "LOG_ERROR") {
    const logBtn = document.getElementById("tharoorify-log-btn");
    if (logBtn) {
      logBtn.innerText = request.message;
      logBtn.style.backgroundColor = "#ef4444";
      setTimeout(() => {
        logBtn.innerText = "Log to Google Sheets";
        logBtn.style.backgroundColor = "#0ea5e9";
      }, 3500);
    }
  }
});

function showDictionaryModal(data) {
  const existing = document.getElementById("tharoorify-modal-container");
  if (existing) existing.remove();
  const container = document.createElement("div");
  container.id = "tharoorify-modal-container";
  container.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    width: 320px;
    background-color: white;
    border-radius: 12px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
    font-family: system-ui, -apple-system, sans-serif;
    z-index: 2147483647;
    overflow: hidden;
    border: 1px solid #e5e7eb;
    color: #1f2937;
    transition: opacity 0.3s ease-out, transform 0.3s ease-out;
    opacity: 0;
    transform: translateY(-10px) scale(0.95);
  `;

  container.innerHTML = `
    <div style="padding: 16px; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: flex-start;">
      <div>
        <h2 style="margin: 0; font-size: 20px; font-weight: bold; color: #111827;">${data.word}</h2>
        <div style="margin: 4px 0 0; font-size: 14px; color: #6b7280; font-style: italic; display: flex; align-items: center; gap: 6px;">
          <span>${data.pronunciation}</span>
          <span style="font-size: 12px; background: #f3f4f6; padding: 2px 6px; border-radius: 4px; font-style: normal;">${data.partOfSpeech}</span>
          ${
            data.audioUrl
              ? `<button id="tharoorify-audio-btn" style="background:none; border:none; cursor:pointer; padding:2px; display:flex; align-items:center; color:#0ea5e9; border-radius:50%; transition:background 0.2s;" onmouseover="this.style.background='#e0f2fe'" onmouseout="this.style.background='none'">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>
                 </button>`
              : ""
          }
        </div>
      </div>
      <button id="tharoorify-close-btn" style="background: none; border: none; cursor: pointer; font-size: 18px; color: #9ca3af;">✖</button>
    </div>
    <div style="padding: 16px;">
      <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.5; color: #374151;">
        ${data.definition || "<em>No definition found.</em>"}
      </p>
      
      <button id="tharoorify-log-btn" style="width: 100%; background-color: #0ea5e9; color: white; border: none; padding: 10px; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer; transition: background-color 0.2s;">
        Log to Google Sheets
      </button>
    </div>
  `;

  document.body.appendChild(container);
  setTimeout(() => {
    container.style.opacity = "1";
    container.style.transform = "translateY(0) scale(1)";
  }, 10);
  document
    .getElementById("tharoorify-close-btn")
    .addEventListener("click", () => {
      container.style.opacity = "0";
      setTimeout(() => container.remove(), 300);
    });

  document
    .getElementById("tharoorify-log-btn")
    .addEventListener("click", (e) => {
      const btn = e.target;
      btn.innerText = "Logging...";
      btn.style.backgroundColor = "#9ca3af";
      chrome.runtime.sendMessage({
        action: "LOG_TO_SHEETS",
        payload: data,
      });
    });
  if (data.audioUrl) {
    const audioBtn = document.getElementById("tharoorify-audio-btn");
    if (audioBtn) {
      const audio = new Audio(data.audioUrl);
      audioBtn.addEventListener("click", () => {
        audio.play().catch((e) => console.error("Audio play failed:", e));
      });
    }
  }
}
