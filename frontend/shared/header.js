export function initHeader() {
  const container = document.getElementById('app-header');
  if (!container) return;

  const pageTitle = container.dataset.pageTitle || 'Playdyn';

  container.outerHTML = `
    <header class="header">
      <div class="header__left">
        <button class="header__menu-btn" type="button" aria-label="Open menu" aria-expanded="false">
          <span class="header__menu-bar"></span>
          <span class="header__menu-bar"></span>
          <span class="header__menu-bar"></span>
        </button>
        <a class="header__brand" href="/index.html">Playdyn</a>
      </div>

      <div class="header__center">
        <h1 class="header__page-title">${pageTitle}</h1>
      </div>

      <div class="header__right">
        <button class="header__action-btn" id="header-messages-btn" type="button" aria-label="Messages">
          <svg class="header__icon" xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z"/>
          </svg>
          <span class="header__badge header__badge--hidden" id="header-messages-badge">0</span>
        </button>

        <button class="header__action-btn" id="header-notifications-btn" type="button" aria-label="Notifications">
          <svg class="header__icon" xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M10 20h4a2 2 0 0 1-4 0Zm8-4V10a6 6 0 0 0-5-5.91V3a1 1 0 0 0-2 0v1.09A6 6 0 0 0 6 10v6l-2 2h16Z"/>
          </svg>
          <span class="header__badge header__badge--hidden" id="header-notifications-badge">0</span>
        </button>

        <button class="header__profile-btn" id="header-profile-btn" type="button" aria-label="User profile">
          <svg class="header__avatar-placeholder" xmlns="http://w3.org" width="24" height="24" viewBox="0 0 72 56" fill="currentColor" aria-hidden="true">
            <path d="M12.54,52.05H59.46a2.11,2.11,0,0,0,1.6-.7A1.73,1.73,0,0,0,61.49,50,25.8,25.8,0,0,0,47.9,30.45a16.8,16.8,0,0,1-23.8,0A25.8,25.8,0,0,0,10.51,50a1.75,1.75,0,0,0,.43,1.38A2.11,2.11,0,0,0,12.54,52.05Z"/>
            <path d="M25.43,28.6c.27.29.56.56.85.82a14.52,14.52,0,0,0,19.43,0,11.1,11.1,0,0,0,.86-.82c.27-.29.54-.58.79-.89a14.6,14.6,0,1,0-22.72,0C24.89,28,25.16,28.31,25.43,28.6Z"/>
          </svg>
          <img class="header__avatar-img header__avatar-img--hidden" id="header-avatar-img" src="" alt="User avatar">
        </button>
      </div>
    </header>
  `;

  // Wire up hamburger toggle
  const menuBtn = document.querySelector('.header__menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const isOpen = menuBtn.classList.toggle('header__menu-btn--open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }
}

export function setBadgeCount(type, count) {
  const badge = document.getElementById(`header-${type}-badge`);
  if (!badge) return;

  if (count > 0) {
    badge.textContent = count > 99 ? '99+' : String(count);
    badge.classList.remove('header__badge--hidden');
  } else {
    badge.textContent = '0';
    badge.classList.add('header__badge--hidden');
  }
}

export function setUserAvatar(imageUrl) {
  const img = document.getElementById('header-avatar-img');
  const placeholder = document.querySelector('.header__avatar-placeholder');
  if (!img || !placeholder) return;

  if (imageUrl) {
    img.src = imageUrl;
    img.classList.remove('header__avatar-img--hidden');
    placeholder.style.display = 'none';
  } else {
    img.src = '';
    img.classList.add('header__avatar-img--hidden');
    placeholder.style.display = '';
  }
}
