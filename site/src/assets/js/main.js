const currentYear = new Date().getFullYear();
const formsEnabled = window.FORMS_ENABLED !== false;

document.querySelectorAll('[data-current-year]').forEach((node) => {
  node.textContent = String(currentYear);
});

document.querySelectorAll('[data-lead-form-card], [data-quiz-section]').forEach((node) => {
  node.hidden = !formsEnabled;
});

document.querySelectorAll('[data-forms-disabled]').forEach((node) => {
  node.hidden = formsEnabled;
});

const expertiseToggle = document.querySelector('[data-expertise-toggle]');
const expertiseMore = [...document.querySelectorAll('[data-expertise-more]')];

if (expertiseToggle && expertiseMore.length > 0) {
  expertiseToggle.addEventListener('click', () => {
    const expanded = expertiseToggle.getAttribute('aria-expanded') === 'true';
    const nextExpanded = !expanded;

    expertiseToggle.setAttribute('aria-expanded', String(nextExpanded));
    expertiseToggle.textContent = nextExpanded ? 'Свернуть ниши' : 'Показать все ниши';

    expertiseMore.forEach((card) => {
      card.classList.toggle('hidden', !nextExpanded);
      card.classList.toggle('flex', nextExpanded);
    });
  });
}

const header = document.querySelector('[data-header]');
const menuToggle = document.querySelector('[data-menu-toggle]');
const mobileMenu = document.querySelector('[data-mobile-menu]');
const menuIconOpen = document.querySelector('[data-menu-icon-open]');
const menuIconClose = document.querySelector('[data-menu-icon-close]');

const setMenuOpen = (isOpen) => {
  if (!menuToggle || !mobileMenu) return;

  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
  mobileMenu.hidden = !isOpen;
  menuIconOpen?.classList.toggle('hidden', isOpen);
  menuIconClose?.classList.toggle('hidden', !isOpen);
};

menuToggle?.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
});

mobileMenu?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenuOpen(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenuOpen(false);
});

document.addEventListener('click', (event) => {
  if (!header || !mobileMenu || mobileMenu.hidden) return;
  if (!header.contains(event.target)) setMenuOpen(false);
});

window.addEventListener('resize', () => {
  if (window.innerWidth >= 768) setMenuOpen(false);
});

const updateHeaderShadow = () => {
  header?.classList.toggle('shadow-sm', window.scrollY > 8);
};

window.addEventListener('scroll', updateHeaderShadow, { passive: true });
updateHeaderShadow();
