const metrikaId = window.METRIKA_ID || 114823107;

const hasAnalyticsConsent = () => (
  typeof window.getCookieConsent === 'function'
  && window.getCookieConsent() === 'accepted'
);

const reachGoal = (name, params) => {
  if (!hasAnalyticsConsent() || typeof window.ym !== 'function') return;

  if (params) {
    window.ym(metrikaId, 'reachGoal', name, params);
  } else {
    window.ym(metrikaId, 'reachGoal', name);
  }
};

window.loadMetrika = () => {
  if (!hasAnalyticsConsent() || window.__metrikaLoaded) return;

  window.__metrikaLoaded = true;
  window.ym = window.ym || function () {
    (window.ym.a = window.ym.a || []).push(arguments);
  };
  window.ym.l = 1 * new Date();

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://mc.yandex.ru/metrika/tag.js';
  document.head.appendChild(script);

  window.ym(metrikaId, 'init', {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: true
  });
};

window.trackSpam = (reason) => {
  reachGoal('spam', { reason });
};

window.addEventListener('consent:change', (event) => {
  if (event.detail?.value === 'accepted') {
    window.loadMetrika();
  }
});

window.addEventListener('lead:success', (event) => {
  const detail = event.detail || {};

  if (detail.type === 'callback') {
    reachGoal('lead_form_send');
  } else if (detail.type === 'quiz') {
    reachGoal('quiz_complete');
  }
});

document.addEventListener('change', (event) => {
  if (!event.target.matches?.('input[type="radio"]')) return;
  if (!event.target.closest('[data-quiz-form]')) return;
  if (document.documentElement.dataset.quizStarted === 'true') return;

  document.documentElement.dataset.quizStarted = 'true';
  reachGoal('quiz_start');
}, true);

document.addEventListener('click', (event) => {
  const link = event.target.closest?.('a[href]');
  if (!link) return;

  const href = link.getAttribute('href') || '';

  if (href.startsWith('https://t.me/')) {
    reachGoal('telegram_click');
  } else if (href.startsWith('tel:')) {
    reachGoal('phone_click');
  } else if (href.startsWith('mailto:')) {
    reachGoal('email_click');
  } else if (href.includes('max.ru')) {
    reachGoal('max_click');
  }
});

if (hasAnalyticsConsent()) {
  window.loadMetrika();
}
