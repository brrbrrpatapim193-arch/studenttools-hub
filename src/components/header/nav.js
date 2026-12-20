/** Accessible desktop dropdowns and mobile navigation menu. */
export function initNavigation() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  const dropdowns = Array.from(header.querySelectorAll('.nav-dropdown'));
  const mobileToggle = header.querySelector('[data-nav-toggle]');
  const mobileNav = header.querySelector('[data-mobile-nav]');

  const closeDropdown = (dropdown, focusButton = false) => {
    if (!dropdown) return;
    dropdown.classList.remove('is-open');
    const button = dropdown.querySelector('.nav-toggle');
    if (button) {
      button.setAttribute('aria-expanded', 'false');
      if (focusButton) button.focus();
    }
  };

  const closeAllDropdowns = (except = null) => {
    dropdowns.forEach((dropdown) => {
      if (dropdown !== except) closeDropdown(dropdown);
    });
  };

  dropdowns.forEach((dropdown) => {
    const button = dropdown.querySelector('.nav-toggle');
    const menu = dropdown.querySelector('.dropdown');
    if (!button || !menu) return;

    button.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = !dropdown.classList.contains('is-open');
      closeAllDropdowns(dropdown);
      dropdown.classList.toggle('is-open', willOpen);
      button.setAttribute('aria-expanded', String(willOpen));
    });

    button.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        closeAllDropdowns(dropdown);
        dropdown.classList.add('is-open');
        button.setAttribute('aria-expanded', 'true');
        const firstLink = menu.querySelector('a');
        if (firstLink) firstLink.focus();
      } else if (event.key === 'Escape') {
        closeDropdown(dropdown, true);
      }
    });

    menu.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDropdown(dropdown, true);
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const links = Array.from(menu.querySelectorAll('a'));
        const index = links.indexOf(document.activeElement);
        if (index === -1) return;
        event.preventDefault();
        const nextIndex = event.key === 'ArrowDown' ? (index + 1) % links.length : (index - 1 + links.length) % links.length;
        links[nextIndex].focus();
      }
    });

    dropdown.addEventListener('focusout', () => {
      window.setTimeout(() => {
        if (!dropdown.contains(document.activeElement)) closeDropdown(dropdown);
      }, 0);
    });
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.nav-dropdown')) closeAllDropdowns();
    if (mobileNav && !mobileNav.hidden && !event.target.closest('[data-header]')) closeMobile();
  });

  const openMobile = () => {
    if (!mobileNav || !mobileToggle) return;
    mobileNav.hidden = false;
    mobileToggle.setAttribute('aria-expanded', 'true');
    mobileToggle.setAttribute('aria-label', 'Close menu');
    header.classList.add('nav-open');
  };

  const closeMobile = (returnFocus = false) => {
    if (!mobileNav || !mobileToggle) return;
    mobileNav.hidden = true;
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileToggle.setAttribute('aria-label', 'Open menu');
    header.classList.remove('nav-open');
    if (returnFocus) mobileToggle.focus();
  };

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', (event) => {
      event.stopPropagation();
      if (mobileNav.hidden) openMobile();
      else closeMobile();
    });

    mobileNav.addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (link) closeMobile();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeAllDropdowns();
        if (!mobileNav.hidden) closeMobile(true);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 960 && !mobileNav.hidden) closeMobile();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAllDropdowns();
  });
}
