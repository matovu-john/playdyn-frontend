import { sendMessage, onMessage } from "../../../../shared/network/websocket.js";
import { guestId } from "../../../../shared/guest-manager.js";
import { showToast } from "../../../../shared/app-shell.js";

let chatHistory = [];
let activeOpponent = null;
let activeMiniChat = null;
let isListenerBound = false;

export function initChatFooter(opponent) {
  activeOpponent = opponent || { id: "", name: "Opponent", isOnline: true };
  chatHistory = [];

  // Remove old footer on replay
  document.querySelector(".chat-footer")?.remove();

  const appWrapper = document.querySelector(".app-wrapper");
  if (!appWrapper) return;

  const footer = document.createElement("footer");
  footer.className = "chat-footer";

  footer.innerHTML = `
    <button class="chat-footer__icon-btn" id="chat-history-btn" type="button" aria-label="Open chat history">
      <svg class="chat-footer__icon" xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18Zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12Z"/>
      </svg>
    </button>

    <div
      class="chat-footer__input"
      id="chat-footer-input"
      role="textbox"
      contenteditable="true"
      aria-label="Chat with ${activeOpponent.name}"
      data-placeholder="Chat with ${activeOpponent.name}..."
    ></div>

    <div class="chat-footer__controls" id="chat-media-controls">
      <button class="chat-footer__icon-btn" id="chat-mic-btn" type="button" aria-label="Voice message">
        <svg class="chat-footer__icon" xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2Z"/>
        </svg>
      </button>

      <button class="chat-footer__icon-btn" id="chat-call-btn" type="button" aria-label="Voice call">
        <svg class="chat-footer__icon" xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z"/>
        </svg>
      </button>
    </div>

    <button class="chat-footer__send-btn chat-footer__send-btn--hidden" id="chat-footer-send" type="button">
      Send
    </button>
  `;

  appWrapper.appendChild(footer);

  const historyBtn = footer.querySelector("#chat-history-btn");
  const inputBox = footer.querySelector("#chat-footer-input");
  const mediaControls = footer.querySelector("#chat-media-controls");
  const sendBtn = footer.querySelector("#chat-footer-send");
  const micBtn = footer.querySelector("#chat-mic-btn");
  const callBtn = footer.querySelector("#chat-call-btn");

  function syncInputState() {
    const hasText = inputBox.textContent.trim().length > 0;
    if (hasText) {
      mediaControls.classList.add("chat-footer__controls--hidden");
      sendBtn.classList.remove("chat-footer__send-btn--hidden");
    } else {
      if (inputBox.innerHTML !== "") inputBox.innerHTML = "";
      mediaControls.classList.remove("chat-footer__controls--hidden");
      sendBtn.classList.add("chat-footer__send-btn--hidden");
    }
  }

  function sendChatMessage(text) {
    const cleanText = text.trim();
    if (!cleanText) return;

    chatHistory.push({ sender: "me", text: cleanText });

    sendMessage({
      path: "/api/messages",
      action: "send-message",
      playerId: guestId,
      recipientId: activeOpponent.id,
      text: cleanText
    });
  }

  inputBox.addEventListener("input", syncInputState);

  inputBox.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const text = inputBox.textContent;
      sendChatMessage(text);
      inputBox.innerHTML = "";
      syncInputState();
    }
  });

  sendBtn.addEventListener("click", () => {
    const text = inputBox.textContent;
    sendChatMessage(text);
    inputBox.innerHTML = "";
    syncInputState();
    inputBox.focus();
  });

  // Coming soon alerts for Microphone & Call
  micBtn.addEventListener("click", () => {
    showToast({
      senderName: "Playdyn",
      text: "Voice messages are coming soon!",
      duration: 2500
    });
  });

  callBtn.addEventListener("click", () => {
    showToast({
      senderName: "Playdyn",
      text: "Voice calls are coming soon!",
      duration: 2500
    });
  });

  // Open full mini-chat interface when clicking History icon
  historyBtn.addEventListener("click", () => {
    if (activeMiniChat) {
      activeMiniChat.dismiss();
      return;
    }

    const threadToRender =
      chatHistory.length > 0
        ? chatHistory
        : [{ sender: "them", text: `Say hi to ${activeOpponent.name}!` }];

    activeMiniChat = showToast({
      senderName: activeOpponent.name,
      avatarUrl: activeOpponent.avatarUrl || "",
      statusText: activeOpponent.type === "computer" ? "Bot" : "Online",
      isOnline: true,
      messages: threadToRender,
      duration: 0,
      onDismiss: () => {
        activeMiniChat = null;
      },
      reply: {
        placeholder: `Chat with ${activeOpponent.name}...`,
        onSend: (replyText) => {
          sendChatMessage(replyText);
        }
      }
    });

    activeMiniChat.openMiniChat();
  });

  // Record incoming opponent messages into chatHistory so History stays up to date
  if (!isListenerBound) {
    isListenerBound = true;
    onMessage((message) => {
      if (message.path === "/api/messages" && message.action === "new-message") {
        if (activeOpponent && message.senderId === activeOpponent.id) {
          chatHistory.push({ sender: "them", text: message.text });
        }
      }
    });
  }
}
