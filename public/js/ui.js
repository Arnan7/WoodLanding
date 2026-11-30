/**
 * UI: header state, scroll reveals and active navigation.
 * The mobile menu is a native <dialog>: focus containment, inert background,
 * Esc / back-gesture dismissal and focus return are all browser-managed.
 */
export function initUI() {
  const header = document.getElementById('site-header');
  const menu = document.getElementById('site-menu');
  const toggle = document.getElementById('menu-toggle');
  const close = document.getElementById('menu-close');

  // Header border appears once the page is scrolled.
  const updateHeader = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Mobile menu. No role/aria-modal, no focus trap, no inert toggling and no Esc
  // handler: showModal() provides all of them and restores focus to the invoker.
  const openMenu = () => {
    if (!menu || !('showModal' in menu) || menu.open) return;
    menu.showModal();
    toggle?.setAttribute('aria-expanded', 'true');
  };

  const closeMenu = () => {
    if (menu && 'close' in menu && menu.open) menu.close();
  };

  toggle?.addEventListener('click', openMenu);
  close?.addEventListener('click', closeMenu);
  menu?.querySelectorAll('[data-menu-link]').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // showModal() is script-driven, so the invoker's ARIA state is ours to keep.
  menu?.addEventListener('close', () => {
    toggle?.setAttribute('aria-expanded', 'false');
  });

  // A full-screen dialog leaves no backdrop to click: the close button and Esc
  // are the dismissal paths. Only guard against it surviving a desktop resize.
  const desktop = window.matchMedia('(min-width: 768px)');
  desktop.addEventListener('change', (event) => {
    if (event.matches) closeMenu();
  });

  // Marquee: visible pause control (hover alone is not keyboard/touch accessible).
  const marquee = document.getElementById('marquee');
  const marqueeToggle = document.getElementById('marquee-toggle');
  marqueeToggle?.addEventListener('click', () => {
    const paused = marquee?.classList.toggle('is-paused') ?? false;
    // The label changes, so no aria-pressed: screen readers would announce a
    // "pressed Play" button after the text already says the new state.
    const label = document.getElementById('marquee-toggle-label');
    if (label) label.textContent = paused ? 'Play' : 'Pause';
  });

  // Project lightbox: a native modal reusing the clicked card's image.
  const lightbox = document.getElementById('project-lightbox');
  const lightboxClose = document.getElementById('lightbox-close');

  document.querySelectorAll('[data-project-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!lightbox || !('showModal' in lightbox) || lightbox.open) return;

      const source = trigger.querySelector('img');
      const media = lightbox.querySelector('.lightbox__media');
      if (source && media) {
        const image = source.cloneNode(true);
        image.className = 'block h-auto max-h-[65dvh] w-full object-contain';
        image.setAttribute('sizes', '100vw');
        media.replaceChildren(image);
      }

      const title = document.getElementById('lightbox-title');
      const meta = document.getElementById('lightbox-meta');
      const desc = document.getElementById('lightbox-desc');
      if (title) title.textContent = trigger.dataset.projectTitle || 'Project';
      if (meta) meta.textContent = trigger.dataset.projectMeta || '';
      if (desc) desc.textContent = trigger.dataset.projectDesc || '';

      lightbox.showModal();
    });
  });

  lightboxClose?.addEventListener('click', () => lightbox.close());

  // Reveal elements as they enter the viewport.
  const revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealItems.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Highlight the section currently in view.
  const navLinks = [...document.querySelectorAll('[data-nav]')];
  const sections = [...document.querySelectorAll('main section[id]')];
  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            const isActive = link.getAttribute('href') === `#${entry.target.id}`;
            link.toggleAttribute('data-active', isActive);
            if (isActive) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((section) => navObserver.observe(section));
  }
}
