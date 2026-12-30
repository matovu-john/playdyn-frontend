import { setBadgeCount } from "./header.js";
import { sendMessage } from "./network/websocket.js";
import { guestId } from "./guest-manager.js";

let notificationsList = [];
let conversationsMap = new Map(); // senderId -> { senderId, senderName, avatarUrl, isOnline, lastSeen, unread, messages: [] }
let activeOverlayType = null; // 'notifications' | 'messages' | null
let activeChatUserId = null;
let showAllConversations = false;

function getOverlayRoot() {
  let root = document.getElementById("header-overlay");
  if (!root) {
    root = document.createElement("div");
    root.id = "header-overlay";
    root.className = "header-overlay header-overlay--hidden";
    document.body.appendChild(root);

    root.addEventListener("click", (e) => {
      if (e.target === root) closeOverlay();
    });
  }
  return root;
}

function createAvatar(name, avatarUrl, isOnline = false) {
  const wrap = document.createElement("div");
  wrap.className = "overlay-item__avatar";

  if (avatarUrl) {
    const img = document.createElement("img");
    img.className = "overlay-item__avatar-img";
    img.src = avatarUrl;
    img.alt = name || "Player";
    wrap.appendChild(img);
  } else {
    wrap.textContent = (name || "?").trim().charAt(0);
  }

  if (isOnline) {
    const dot = document.createElement("span");
    dot.className = "overlay-item__online-dot";
    wrap.appendChild(dot);
  }

  return wrap;
}

function createBubble(msg) {
  const bubble = document.createElement("div");
  const sideClass = msg.sender === "me" ? "toast__bubble--sent" : "toast__bubble--received";
  bubble.className = `toast__bubble ${sideClass}`;

  const textEl = document.createElement("p");
  textEl.className = "toast__bubble-text toast__bubble-text--clamped";
  textEl.textContent = msg.text;
  bubble.appendChild(textEl);

  const seeMoreBtn = document.createElement("button");
  seeMoreBtn.type = "button";
  seeMoreBtn.className = "toast__see-more";
  seeMoreBtn.textContent = "See more";
  seeMoreBtn.style.display = "none";

  seeMoreBtn.addEventListener("click", () => {
    const clamped = textEl.classList.toggle("toast__bubble-text--clamped");
    seeMoreBtn.textContent = clamped ? "See more" : "See less";
  });

  bubble.appendChild(seeMoreBtn);

  requestAnimationFrame(() => {
    if (textEl.scrollHeight > textEl.clientHeight + 2) {
      seeMoreBtn.style.display = "inline-block";
    }
  });

  return bubble;
}

function syncBadges() {
  const unreadNotifs = notificationsList.filter((n) => !n.read).length;
  let unreadMsgs = 0;
  conversationsMap.forEach((c) => {
    unreadMsgs += c.unread;
  });

  setBadgeCount("notifications", unreadNotifs);
  setBadgeCount("messages", unreadMsgs);
}

// =========================================
// Public Data Updaters (called by app-shell.js)
// =========================================
export function setInitialOverlaysData({ notifications = [], conversations = [] }) {
  notificationsList = [...notifications];
  conversationsMap.clear();

  conversations.forEach((conv) => {
    conversationsMap.set(conv.senderId, {
      senderId: conv.senderId,
      senderName: conv.senderName || "Player",
      avatarUrl: conv.avatarUrl || "",
      isOnline: Boolean(conv.isOnline),
      lastSeen: conv.lastSeen || "",
      unread: Number(conv.unread) || 0,
      messages: Array.isArray(conv.messages) ? [...conv.messages] : []
    });
  });

  syncBadges();
}

export function addNotificationItem(item) {
  notificationsList.unshift({
    id: item.id || String(Date.now()),
    senderName: item.senderName || "Player",
    avatarUrl: item.avatarUrl || "",
    text: item.text || "",
    time: item.time || "Just now",
    isInvite: Boolean(item.isInvite),
    inviteId: item.inviteId || null,
    gameId: item.gameId || null,
    read: false
  });

  syncBadges();
  if (activeOverlayType === "notifications") renderNotificationsOverlay();
}

export function addIncomingMessageItem(msg) {
  const id = msg.senderId || msg.senderName || "unknown";
  const existing = conversationsMap.get(id) || {
    senderId: id,
    senderName: msg.senderName || "Player",
    avatarUrl: msg.avatarUrl || "",
    isOnline: Boolean(msg.isOnline),
    lastSeen: msg.lastSeen || "",
    unread: 0,
    messages: []
  };

  existing.isOnline = Boolean(msg.isOnline);
  existing.lastSeen = msg.lastSeen || existing.lastSeen;
  existing.messages.push({ sender: "them", text: msg.text, time: msg.time || "Just now" });

  if (!(activeOverlayType === "messages" && activeChatUserId === id)) {
    existing.unread += 1;
  }

  conversationsMap.set(id, existing);
  syncBadges();

  if (activeOverlayType === "messages") {
    renderMessagesOverlay();
  }
}

export function recordOutgoingMessage(recipientId, text, recipientName = "Player") {
  if (!recipientId) return;
  const existing = conversationsMap.get(recipientId) || {
    senderId: recipientId,
    senderName: recipientName,
    avatarUrl: "",
    isOnline: true,
    lastSeen: "",
    unread: 0,
    messages: []
  };

  existing.messages.push({ sender: "me", text, time: "Just now" });
  conversationsMap.set(recipientId, existing);

  if (activeOverlayType === "messages" && activeChatUserId === recipientId) {
    renderMessagesOverlay();
  }
}

// =========================================
// Overlay Open / Close / Render
// =========================================
export function closeOverlay() {
  const root = getOverlayRoot();
  root.classList.add("header-overlay--hidden");
  root.innerHTML = "";
  activeOverlayType = null;
  activeChatUserId = null;
  showAllConversations = false;
}

export function openNotificationsOverlay() {
  if (activeOverlayType === "notifications") {
    closeOverlay();
    return;
  }
  activeOverlayType = "notifications";
  activeChatUserId = null;

  notificationsList.forEach((n) => {
    n.read = true;
  });
  syncBadges();

  renderNotificationsOverlay();
}

export function openMessagesOverlay(targetUserId = null) {
  if (activeOverlayType === "messages" && !targetUserId) {
    closeOverlay();
    return;
  }
  activeOverlayType = "messages";
  activeChatUserId = targetUserId;
  showAllConversations = false;
  renderMessagesOverlay();
}

function renderNotificationsOverlay() {
  const root = getOverlayRoot();
  root.classList.remove("header-overlay--hidden");
  root.innerHTML = "";

  const panel = document.createElement("div");
  panel.className = "header-overlay__panel";

  const header = document.createElement("div");
  header.className = "header-overlay__header";
  header.innerHTML = `
    <div class="header-overlay__header-left">
      <h2 class="header-overlay__title">Notifications</h2>
    </div>
    <div class="header-overlay__header-actions">
      <button class="header-overlay__text-btn" id="overlay-clear-notifs" type="button">Clear all</button>
      <button class="header-overlay__icon-btn" id="overlay-close-btn" type="button" aria-label="Close">×</button>
    </div>
  `;

  const body = document.createElement("div");
  body.className = "header-overlay__body";

  if (notificationsList.length === 0) {
    body.innerHTML = `
      <div class="header-overlay__empty-box">
        <p class="header-overlay__empty">No notifications yet</p>
      </div>
    `;
  } else {
    notificationsList.forEach((notif) => {
      const card = document.createElement("div");
      card.className = "overlay-item";

      const row = document.createElement("div");
      row.className = "overlay-item__row";
      row.appendChild(createAvatar(notif.senderName, notif.avatarUrl));

      const content = document.createElement("div");
      content.className = "overlay-item__content";
      content.innerHTML = `
        <div class="overlay-item__top">
          <span class="overlay-item__name">${notif.senderName}</span>
          <span class="overlay-item__time">${notif.time}</span>
        </div>
        <p class="overlay-item__text">${notif.text}</p>
      `;

      row.appendChild(content);
      card.appendChild(row);

      if (notif.isInvite) {
        const actions = document.createElement("div");
        actions.className = "overlay-item__actions";

        const declineBtn = document.createElement("button");
        declineBtn.type = "button";
        declineBtn.className = "overlay-item__btn overlay-item__btn--secondary";
        declineBtn.textContent = "Not now";
        declineBtn.addEventListener("click", () => {
          notificationsList = notificationsList.filter((n) => n.id !== notif.id);
          if (notif.inviteId) {
            sendMessage({
              path: "/api/invitations",
              action: "decline-invite",
              inviteId: notif.inviteId,
              playerId: guestId
            });
          }
          renderNotificationsOverlay();
        });

        const playBtn = document.createElement("button");
        playBtn.type = "button";
        playBtn.className = "overlay-item__btn overlay-item__btn--primary";
        playBtn.textContent = "Play";
        playBtn.addEventListener("click", () => {
          closeOverlay();
          if (notif.gameId) {
            window.location.href = `${window.location.origin}/matatu/index.html?id=${notif.gameId}`;
          } else if (notif.inviteId) {
            window.location.href = `${window.location.origin}/invite/index.html?id=${notif.inviteId}`;
          }
        });

        actions.append(declineBtn, playBtn);
        card.appendChild(actions);
      }

      body.appendChild(card);
    });
  }

  panel.append(header, body);
  root.appendChild(panel);

  panel.querySelector("#overlay-close-btn")?.addEventListener("click", closeOverlay);
  panel.querySelector("#overlay-clear-notifs")?.addEventListener("click", () => {
    notificationsList = [];
    syncBadges();
    renderNotificationsOverlay();
  });
}

function renderMessagesOverlay() {
  const root = getOverlayRoot();
  root.classList.remove("header-overlay--hidden");
  root.innerHTML = "";

  const panel = document.createElement("div");
  panel.className = "header-overlay__panel";

  // View B: Active Conversation Thread
  if (activeChatUserId && conversationsMap.has(activeChatUserId)) {
    const conv = conversationsMap.get(activeChatUserId);
    conv.unread = 0;
    syncBadges();

    const header = document.createElement("div");
    header.className = "header-overlay__header";

    const left = document.createElement("div");
    left.className = "header-overlay__header-left";

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "header-overlay__icon-btn";
    backBtn.setAttribute("aria-label", "Back to messages");
    backBtn.textContent = "‹";
    backBtn.addEventListener("click", () => {
      activeChatUserId = null;
      renderMessagesOverlay();
    });

    left.appendChild(backBtn);
    left.appendChild(createAvatar(conv.senderName, conv.avatarUrl));

    const meta = document.createElement("div");
    meta.className = "overlay-item__content";
    const statusLabel = conv.isOnline ? "Online" : (conv.lastSeen || "Offline");
    meta.innerHTML = `
      <span class="overlay-item__name">${conv.senderName}</span>
      <span class="overlay-chat__status ${conv.isOnline ? "overlay-chat__status--online" : ""}">${statusLabel}</span>
    `;
    left.appendChild(meta);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "header-overlay__icon-btn";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", closeOverlay);

    header.append(left, closeBtn);

    const msgBody = document.createElement("div");
    msgBody.className = "overlay-chat__messages";
    conv.messages.forEach((m) => msgBody.appendChild(createBubble(m)));

    const footer = document.createElement("div");
    footer.className = "overlay-chat__footer";

    const input = document.createElement("div");
    input.className = "overlay-chat__input";
    input.setAttribute("role", "textbox");
    input.setAttribute("contenteditable", "true");
    input.dataset.placeholder = `Message ${conv.senderName}...`;

    const sendBtn = document.createElement("button");
    sendBtn.type = "button";
    sendBtn.className = "overlay-chat__send";
    sendBtn.textContent = "Send";
    sendBtn.disabled = true;

    function syncSendBtn() {
      const hasText = input.textContent.trim().length > 0;
      sendBtn.disabled = !hasText;
      if (!hasText && input.innerHTML !== "") input.innerHTML = "";
    }

    function submitReply() {
      const text = input.textContent.trim();
      if (!text) return;

      conv.messages.push({ sender: "me", text, time: "Just now" });
      sendMessage({
        path: "/api/messages",
        action: "send-message",
        playerId: guestId,
        recipientId: conv.senderId,
        text
      });

      msgBody.appendChild(createBubble({ sender: "me", text }));
      msgBody.scrollTop = msgBody.scrollHeight;
      input.innerHTML = "";
      syncSendBtn();
      input.focus();
    }

    input.addEventListener("input", syncSendBtn);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        submitReply();
      }
    });
    sendBtn.addEventListener("click", submitReply);

    footer.append(input, sendBtn);
    panel.append(header, msgBody, footer);
    root.appendChild(panel);

    requestAnimationFrame(() => {
      msgBody.scrollTop = msgBody.scrollHeight;
    });
    return;
  }

  // View A: New Messages (or All Chats when "Go to chats" is clicked)
  const header = document.createElement("div");
  header.className = "header-overlay__header";
  header.innerHTML = `
    <div class="header-overlay__header-left">
      <h2 class="header-overlay__title">${showAllConversations ? "All Chats" : "Messages"}</h2>
    </div>
    <button class="header-overlay__icon-btn" id="overlay-close-btn" type="button" aria-label="Close">×</button>
  `;

  const body = document.createElement("div");
  body.className = "header-overlay__body";

  const allConversations = Array.from(conversationsMap.values());
  const visibleConversations = showAllConversations
    ? allConversations
    : allConversations.filter((c) => c.unread > 0);

  if (visibleConversations.length === 0) {
    const emptyBox = document.createElement("div");
    emptyBox.className = "header-overlay__empty-box";

    const emptyText = document.createElement("p");
    emptyText.className = "header-overlay__empty";
    emptyText.textContent = "You have no new messages";

    const goChatsBtn = document.createElement("button");
    goChatsBtn.type = "button";
    goChatsBtn.className = "header-overlay__secondary-btn";
    goChatsBtn.textContent = "Go to chats";
    goChatsBtn.addEventListener("click", () => {
      if (allConversations.length > 0) {
        showAllConversations = true;
        renderMessagesOverlay();
      } else {
        window.location.href = `${window.location.origin}/chats/index.html`;
      }
    });

    emptyBox.append(emptyText, goChatsBtn);
    body.appendChild(emptyBox);
  } else {
    visibleConversations.forEach((conv) => {
      const lastMsg = conv.messages[conv.messages.length - 1];
      const item = document.createElement("div");
      item.className = `overlay-item overlay-item--clickable ${conv.unread > 0 ? "overlay-item--unread" : ""}`;

      const row = document.createElement("div");
      row.className = "overlay-item__row";
      row.appendChild(createAvatar(conv.senderName, conv.avatarUrl, conv.isOnline));

      const content = document.createElement("div");
      content.className = "overlay-item__content";
      content.innerHTML = `
        <div class="overlay-item__top">
          <span class="overlay-item__name">${conv.senderName}</span>
          <span class="overlay-item__time">${lastMsg?.time || ""}</span>
        </div>
        <p class="overlay-item__text overlay-item__text--truncate">${lastMsg ? lastMsg.text : ""}</p>
      `;

      row.appendChild(content);

      if (conv.unread > 0) {
        const pill = document.createElement("span");
        pill.className = "overlay-item__unread-pill";
        pill.textContent = conv.unread > 99 ? "99+" : String(conv.unread);
        row.appendChild(pill);
      }

      item.appendChild(row);
      item.addEventListener("click", () => {
        activeChatUserId = conv.senderId;
        renderMessagesOverlay();
      });

      body.appendChild(item);
    });
  }

  panel.append(header, body);
  root.appendChild(panel);
  panel.querySelector("#overlay-close-btn")?.addEventListener("click", closeOverlay);
}

export function initHeaderOverlays() {
  const bellBtn = document.getElementById("header-notifications-btn");
  const msgBtn = document.getElementById("header-messages-btn");

  bellBtn?.addEventListener("click", openNotificationsOverlay);
  msgBtn?.addEventListener("click", () => openMessagesOverlay());

  // =========================================================
  // TEMPORARY SIMULATION: 10 Notifications + 10 Unread Chats
  // =========================================================
  setInitialOverlaysData({
    notifications: [
      { id: "n1", senderName: "John", text: "John wants to play Matatu with you", time: "Just now", isInvite: true, inviteId: "inv-1", read: false },
      { id: "n2", senderName: "Sarah", text: "Sarah accepted your friend request", time: "2m ago", isInvite: false, read: false },
      { id: "n3", senderName: "Brian", text: "Brian wants to play Matatu with you", time: "5m ago", isInvite: true, inviteId: "inv-2", read: false },
      { id: "n4", senderName: "Playdyn", text: "You reached a 5-game win streak!", time: "12m ago", isInvite: false, read: false },
      { id: "n5", senderName: "Grace", text: "Grace wants to play Matatu with you", time: "18m ago", isInvite: true, inviteId: "inv-3", read: false },
      { id: "n6", senderName: "David", text: "David beat your high score in Matatu", time: "25m ago", isInvite: false, read: false },
      { id: "n7", senderName: "Amina", text: "Amina wants to play Matatu with you", time: "34m ago", isInvite: true, inviteId: "inv-4", read: false },
      { id: "n8", senderName: "Playdyn", text: "Daily login reward ready to claim", time: "1h ago", isInvite: false, read: false },
      { id: "n9", senderName: "Kevin", text: "Kevin wants to play Matatu with you", time: "2h ago", isInvite: true, inviteId: "inv-5", read: false },
      { id: "n10", senderName: "Nadia", text: "Nadia liked your match replay", time: "3h ago", isInvite: false, read: false }
    ],
    conversations: [
      {
        senderId: "u1",
        senderName: "Sarah",
        isOnline: true,
        unread: 2,
        messages: [
          { sender: "me", text: "Watch out, I have a good hand this round!", time: "6:50 PM" },
          { sender: "them", text: "Nice cut with that 7! That completely ruined my last card plan.", time: "6:52 PM" },
          { sender: "them", text: "Rematch after this?", time: "6:53 PM" }
        ]
      },
      {
        senderId: "u2",
        senderName: "John",
        isOnline: true,
        unread: 1,
        messages: [
          { sender: "them", text: "Bro join my Matatu room before it fills up!", time: "6:48 PM" }
        ]
      },
      {
        senderId: "u3",
        senderName: "Amina",
        isOnline: false,
        lastSeen: "Last seen 4m ago",
        unread: 3,
        messages: [
          { sender: "them", text: "GGs earlier!", time: "6:40 PM" },
          { sender: "them", text: "You got so lucky drawing that Ace at the end.", time: "6:41 PM" },
          { sender: "them", text: "Let me know when you're free for round 2.", time: "6:42 PM" }
        ]
      },
      {
        senderId: "u4",
        senderName: "Brian",
        isOnline: true,
        unread: 1,
        messages: [
          {
            sender: "them",
            text: "Yo I just tested the new Matatu table update and the card animations feel super fast. Do you want to run a quick best-of-three series right now before I head out?",
            time: "6:35 PM"
          }
        ]
      },
      {
        senderId: "u5",
        senderName: "Grace",
        isOnline: false,
        lastSeen: "Last seen 15m ago",
        unread: 1,
        messages: [
          { sender: "them", text: "Send me your invite link again, the old one expired.", time: "6:30 PM" }
        ]
      },
      {
        senderId: "u6",
        senderName: "David",
        isOnline: true,
        unread: 2,
        messages: [
          { sender: "me", text: "Pick 2!", time: "6:18 PM" },
          { sender: "them", text: "Haha I had another 2 stacked right on top of it!", time: "6:20 PM" },
          { sender: "them", text: "Enjoy those 4 cards 😂", time: "6:21 PM" }
        ]
      },
      {
        senderId: "u7",
        senderName: "Kevin",
        isOnline: false,
        lastSeen: "Last seen 30m ago",
        unread: 1,
        messages: [
          { sender: "them", text: "Are you playing tonight?", time: "6:10 PM" }
        ]
      },
      {
        senderId: "u8",
        senderName: "Nadia",
        isOnline: true,
        unread: 1,
        messages: [
          { sender: "them", text: "That comeback from 8 cards was crazy!", time: "5:58 PM" }
        ]
      },
      {
        senderId: "u9",
        senderName: "Trevor",
        isOnline: false,
        lastSeen: "Last seen 1h ago",
        unread: 1,
        messages: [
          { sender: "them", text: "Teach me the cutter rules when you get a minute.", time: "5:45 PM" }
        ]
      },
      {
        senderId: "u10",
        senderName: "Chloe",
        isOnline: true,
        unread: 2,
        messages: [
          { sender: "them", text: "Hey! Ready for our match?", time: "5:30 PM" },
          { sender: "them", text: "I'm in the lobby waiting.", time: "5:31 PM" }
        ]
      }
    ]
  });
}
