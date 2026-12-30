import { initHeader, setBadgeCount, setUserAvatar } from "./header.js";
import { showToast } from "./toast.js";
import { onMessage, sendMessage } from "./network/websocket.js";
import { guestId } from "./guest-manager.js";
import {
  initHeaderOverlays,
  setInitialOverlaysData,
  addNotificationItem,
  addIncomingMessageItem,
  recordOutgoingMessage
} from "./overlays.js";

let isInitialized = false;

export function initAppShell() {
  // 1. Render sticky header & attach Bell / Messages overlay clicks
  initHeader();
  initHeaderOverlays();

  if (isInitialized) return;
  isInitialized = true;

  // 2. Request avatar, unread counts, and initial inbox/notifications on page load
  sendMessage({
    path: "/api/user",
    action: "get-header-state",
    playerId: guestId || ""
  });

  // 3. Listen globally for initial state + live notifications & messages
  onMessage((message) => {
    // Initial Header & Overlays State
    if (message.path === "/api/user" && message.action === "header-state" && message.ok) {
      setInitialOverlaysData({
        notifications: message.notifications || [],
        conversations: message.conversations || []
      });

      if (typeof message.unreadNotifications === "number") {
        setBadgeCount("notifications", message.unreadNotifications);
      }
      if (typeof message.unreadMessages === "number") {
        setBadgeCount("messages", message.unreadMessages);
      }
      if (message.avatarUrl) {
        setUserAvatar(message.avatarUrl);
      }
      return;
    }

    // Live Notifications & Game Invites
    if (
      message.path === "/api/notifications" ||
      (message.path === "/api/invitations" && message.action === "invite-received")
    ) {
      const isInvite = message.action === "invite-received" || message.type === "game-invite";
      const text = message.text || `${message.senderName || "Someone"} wants to play Matatu with you`;

      addNotificationItem({
        id: message.id || message.inviteId,
        senderName: message.senderName || "Player",
        avatarUrl: message.avatarUrl || "",
        text,
        isInvite,
        inviteId: message.inviteId,
        gameId: message.gameId
      });

      showToast({
        senderName: message.senderName || "Player",
        avatarUrl: message.avatarUrl || "",
        text,
        duration: 3000,
        actions: isInvite
          ? [
              {
                label: "Not now",
                variant: "secondary",
                onClick: () => {
                  if (message.inviteId) {
                    sendMessage({
                      path: "/api/invitations",
                      action: "decline-invite",
                      inviteId: message.inviteId,
                      playerId: guestId
                    });
                  }
                }
              },
              {
                label: "Play",
                variant: "primary",
                onClick: () => {
                  if (message.gameId) {
                    window.location.href = `${window.location.origin}/matatu/index.html?id=${message.gameId}`;
                  } else if (message.inviteId) {
                    window.location.href = `${window.location.origin}/invite/index.html?id=${message.inviteId}`;
                  }
                }
              }
            ]
          : []
      });
      return;
    }

    // Live Direct Messages
    if (message.path === "/api/messages" && message.action === "new-message") {
      if (message.senderId && message.senderId === guestId) return;

      addIncomingMessageItem(message);

      showToast({
        senderName: message.senderName || "Player",
        avatarUrl: message.avatarUrl || "",
        statusText: message.isOnline ? "Online" : (message.lastSeen || ""),
        isOnline: Boolean(message.isOnline),
        text: message.text,
        messages: message.history || [{ sender: "them", text: message.text }],
        duration: 3000,
        reply: {
          placeholder: `Reply to ${message.senderName || "player"}...`,
          onSend: (replyText) => {
            recordOutgoingMessage(message.senderId, replyText, message.senderName);
            sendMessage({
              path: "/api/messages",
              action: "send-message",
              playerId: guestId,
              recipientId: message.senderId,
              text: replyText
            });
          }
        }
      });
    }
  });
}

export { setBadgeCount, setUserAvatar, showToast };
