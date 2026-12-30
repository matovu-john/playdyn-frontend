function getToastStack() {
  let stack = document.getElementById('toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'toast-stack';
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  return stack;
}

function createAvatarElement(senderName, avatarUrl) {
  const avatarEl = document.createElement('div');
  avatarEl.className = 'toast__avatar';

  if (avatarUrl) {
    const img = document.createElement('img');
    img.className = 'toast__avatar-img';
    img.src = avatarUrl;
    img.alt = senderName || 'User';
    avatarEl.appendChild(img);
  } else {
    avatarEl.textContent = (senderName || '?').trim().charAt(0);
  }

  return avatarEl;
}

function createChatBubble(msg) {
  const bubble = document.createElement('div');
  const sideClass = msg.sender === 'me' ? 'toast__bubble--sent' : 'toast__bubble--received';
  bubble.className = `toast__bubble ${sideClass}`;

  const textEl = document.createElement('p');
  textEl.className = 'toast__bubble-text toast__bubble-text--clamped';
  textEl.textContent = msg.text;
  bubble.appendChild(textEl);

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'toast__see-more';
  toggleBtn.textContent = 'See more';
  toggleBtn.style.display = 'none';

  toggleBtn.addEventListener('click', () => {
    const isClamped = textEl.classList.toggle('toast__bubble-text--clamped');
    toggleBtn.textContent = isClamped ? 'See more' : 'See less';
  });

  bubble.appendChild(toggleBtn);

  // Show "See more" only if text exceeds 4 lines
  requestAnimationFrame(() => {
    if (textEl.scrollHeight > textEl.clientHeight + 2) {
      toggleBtn.style.display = 'inline-block';
    }
  });

  return bubble;
}

export function showToast({
  senderName = '',
  avatarUrl = '',
  statusText = '',
  isOnline = false,
  text = '',
  messages = [],
  duration = 3000,
  actions = [],
  reply = null,
  onDismiss = null
}) {
  const stack = getToastStack();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');

  const thread = messages.length > 0
    ? [...messages]
    : (text ? [{ sender: 'them', text }] : []);

  let isDismissed = false;
  let isChatMode = false;
  let timerId = null;
  let isInteracting = false;

  function dismiss(swipeDirection = 0) {
    if (isDismissed) return;
    isDismissed = true;
    clearTimeout(timerId);
    if (typeof onDismiss === 'function') onDismiss();

    if (swipeDirection !== 0) {
      toast.style.transform = `translateX(${swipeDirection * 120}%)`;
      toast.style.opacity = '0';
    } else {
      toast.classList.add('toast--closing');
    }

    setTimeout(() => toast.remove(), 200);
  }

  function startTimer() {
    if (duration > 0 && !isInteracting && !isChatMode) {
      timerId = setTimeout(() => dismiss(), duration);
    }
  }

  function buildReplyRow() {
    const replyRow = document.createElement('div');
    replyRow.className = 'toast__reply-row';

    const inputBox = document.createElement('div');
    inputBox.className = 'toast__reply-input';
    inputBox.setAttribute('role', 'textbox');
    inputBox.setAttribute('contenteditable', 'true');
    inputBox.setAttribute('aria-label', reply.placeholder || 'Write a reply');
    inputBox.dataset.placeholder = reply.placeholder || 'Write a reply...';

    const sendBtn = document.createElement('button');
    sendBtn.type = 'button';
    sendBtn.className = 'toast__send-btn';
    sendBtn.textContent = reply.buttonLabel || 'Send';
    sendBtn.disabled = true;

    function updateSendState() {
      const hasText = inputBox.textContent.trim().length > 0;
      sendBtn.disabled = !hasText;
      if (!hasText && inputBox.innerHTML !== '') {
        inputBox.innerHTML = '';
      }
    }

    function handleSend() {
      const messageText = inputBox.textContent.trim();
      if (!messageText) return;

      thread.push({ sender: 'me', text: messageText });
      if (typeof reply.onSend === 'function') {
        reply.onSend(messageText);
      }

      if (isChatMode) {
        const msgList = toast.querySelector('.toast__chat-messages');
        if (msgList) {
          msgList.appendChild(createChatBubble({ sender: 'me', text: messageText }));
          msgList.scrollTop = msgList.scrollHeight;
        }
        inputBox.innerHTML = '';
        updateSendState();
        inputBox.focus();
      } else {
        dismiss();
      }
    }

    inputBox.addEventListener('input', updateSendState);

    inputBox.addEventListener('focus', () => {
      isInteracting = true;
      clearTimeout(timerId);
    });

    inputBox.addEventListener('blur', () => {
      isInteracting = false;
      updateSendState();
    });

    inputBox.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    });

    sendBtn.addEventListener('click', handleSend);

    replyRow.append(inputBox, sendBtn);
    return replyRow;
  }

  function openMiniChat() {
    if (isChatMode || !reply) return;
    isChatMode = true;
    isInteracting = true;
    clearTimeout(timerId);

    toast.innerHTML = '';
    toast.classList.add('toast--chat');

    // Sticky Chat Header: Avatar on left, Name + Status on new block below
    const chatHeader = document.createElement('div');
    chatHeader.className = 'toast__chat-header';

    if (avatarUrl || senderName) {
      chatHeader.appendChild(createAvatarElement(senderName, avatarUrl));
    }

    const metaCol = document.createElement('div');
    metaCol.className = 'toast__chat-meta';

    const nameEl = document.createElement('span');
    nameEl.className = 'toast__sender';
    nameEl.textContent = senderName || 'Chat';
    metaCol.appendChild(nameEl);

    if (statusText) {
      const statusEl = document.createElement('span');
      statusEl.className = `toast__chat-status ${isOnline ? 'toast__chat-status--online' : ''}`;
      statusEl.textContent = statusText;
      metaCol.appendChild(statusEl);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast__chat-close';
    closeBtn.setAttribute('aria-label', 'Close chat');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => dismiss());

    chatHeader.append(metaCol, closeBtn);

    // See-through Scrollable Message Bubbles Container
    const messagesBox = document.createElement('div');
    messagesBox.className = 'toast__chat-messages';

    thread.forEach((msg) => {
      messagesBox.appendChild(createChatBubble(msg));
    });

    // Sticky Bottom Input Row
    const bottomReply = buildReplyRow();

    toast.append(chatHeader, messagesBox, bottomReply);

    requestAnimationFrame(() => {
      messagesBox.scrollTop = messagesBox.scrollHeight;
    });
  }

  // =========================================
  // Initial Compact Toast Render
  // =========================================
  const mainRow = document.createElement('div');
  mainRow.className = 'toast__main';

  if (avatarUrl || senderName) {
    mainRow.appendChild(createAvatarElement(senderName, avatarUrl));
  }

  const contentCol = document.createElement('div');
  contentCol.className = 'toast__content';

  if (reply) {
    if (senderName || statusText) {
      const senderRow = document.createElement('div');
      senderRow.className = 'toast__sender-row';

      if (senderName) {
        const senderEl = document.createElement('span');
        senderEl.className = 'toast__sender';
        senderEl.textContent = senderName;
        senderRow.appendChild(senderEl);
      }

      if (statusText) {
        const statusEl = document.createElement('span');
        statusEl.className = `toast__status ${isOnline ? 'toast__status--online' : ''}`;

        const dot = document.createElement('span');
        dot.className = 'toast__status-dot';
        statusEl.append(dot, document.createTextNode(statusText));
        senderRow.appendChild(statusEl);
      }

      contentCol.appendChild(senderRow);
    }

    const msgRow = document.createElement('div');
    msgRow.className = 'toast__message-row';

    const bodyEl = document.createElement('p');
    bodyEl.className = 'toast__body toast__body--collapsed';
    bodyEl.textContent = text;

    const expandBtn = document.createElement('button');
    expandBtn.type = 'button';
    expandBtn.className = 'toast__expand-btn toast__expand-btn--hidden';
    expandBtn.setAttribute('aria-label', 'Expand message');
    expandBtn.setAttribute('aria-expanded', 'false');
    expandBtn.textContent = '▾';

    expandBtn.addEventListener('click', () => {
      const isExpanded = bodyEl.classList.toggle('toast__body--expanded');
      bodyEl.classList.toggle('toast__body--collapsed', !isExpanded);
      expandBtn.classList.toggle('toast__expand-btn--open', isExpanded);
      expandBtn.setAttribute('aria-expanded', String(isExpanded));

      if (isExpanded) {
        isInteracting = true;
        clearTimeout(timerId);
      }
    });

    msgRow.append(bodyEl, expandBtn);
    contentCol.appendChild(msgRow);

    requestAnimationFrame(() => {
      if (bodyEl.scrollWidth > bodyEl.clientWidth) {
        expandBtn.classList.remove('toast__expand-btn--hidden');
      }
    });
  } else {
    const bodyEl = document.createElement('p');
    bodyEl.className = 'toast__body';
    bodyEl.textContent = text;
    contentCol.appendChild(bodyEl);
  }

  mainRow.appendChild(contentCol);
  toast.appendChild(mainRow);

  if (reply) {
    toast.appendChild(buildReplyRow());
  } else if (actions.length > 0) {
    const actionsRow = document.createElement('div');
    actionsRow.className = 'toast__actions';

    actions.forEach((action) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const variant = action.variant || 'secondary';
      btn.className = `toast__btn toast__btn--${variant}`;
      btn.textContent = action.label;

      btn.addEventListener('click', () => {
        if (typeof action.onClick === 'function') action.onClick();
        dismiss();
      });

      actionsRow.appendChild(btn);
    });

    toast.appendChild(actionsRow);
  }

  toast.addEventListener('mouseenter', () => clearTimeout(timerId));
  toast.addEventListener('mouseleave', startTimer);

  // Gesture & scroll handling: Down OR Up swipe / scroll / tap -> Mini-Chat | Left/Right -> Dismiss
  let startX = 0;
  let startY = 0;
  let currentX = 0;
  let currentY = 0;
  let isDragging = false;

  function finishGesture() {
    if (!isDragging || isChatMode) return;
    isDragging = false;
    toast.style.transition = 'transform 0.2s ease, opacity 0.2s ease';

    if (reply && Math.abs(currentY) > 25 && Math.abs(currentY) > Math.abs(currentX)) {
      toast.style.transform = '';
      toast.style.opacity = '';
      openMiniChat();
      return;
    }

    if (Math.abs(currentX) > 70) {
      dismiss(currentX > 0 ? 1 : -1);
    } else {
      toast.style.transform = '';
      toast.style.opacity = '';
      startTimer();
    }
  }

  toast.addEventListener('pointerdown', (e) => {
    if (isChatMode) return;
    if (e.target.closest('button') || e.target.closest('.toast__reply-row')) return;
    startX = e.clientX;
    startY = e.clientY;
    currentX = 0;
    currentY = 0;
    isDragging = true;
    toast.setPointerCapture(e.pointerId);
    toast.style.transition = 'none';
    clearTimeout(timerId);
  });

  toast.addEventListener('pointermove', (e) => {
    if (!isDragging || isChatMode) return;
    currentX = e.clientX - startX;
    currentY = e.clientY - startY;

    if (Math.abs(currentX) > Math.abs(currentY)) {
      toast.style.transform = `translateX(${currentX}px)`;
      toast.style.opacity = String(Math.max(0.2, 1 - Math.abs(currentX) / 220));
    }
  });

  toast.addEventListener('pointerup', finishGesture);
  toast.addEventListener('pointercancel', finishGesture);

  toast.addEventListener('wheel', (e) => {
    if (reply && !isChatMode && Math.abs(e.deltaY) > 15) {
      e.preventDefault();
      openMiniChat();
    }
  }, { passive: false });

  mainRow.addEventListener('click', (e) => {
    if (reply && !isChatMode && !e.target.closest('button') && Math.abs(currentX) < 5 && Math.abs(currentY) < 5) {
      openMiniChat();
    }
  });

  stack.appendChild(toast);
  startTimer();

  return { dismiss, openMiniChat };
}
