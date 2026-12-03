const metrikaId = window.METRIKA_ID || 114823107;
const yclidTtl = 21 * 24 * 60 * 60 * 1000;

const hasAnalyticsConsent = () => (
  typeof window.getCookieConsent === 'function'
  && window.getCookieConsent() === 'accepted'
);

const setAttributionField = (name, value) => {
  document.querySelectorAll(`input[name="${name}"]`).forEach((input) => {
    input.value = value || '';
  });
};

const captureYclid = () => {
  const urlYclid = new URLSearchParams(window.location.search).get('yclid');
  let stored = null;

  if (urlYclid) {
    stored = { value: urlYclid, capturedAt: new Date().toISOString() };

    try {
      localStorage.setItem('yclid_data', JSON.stringify(stored));
    } catch {
      stored = { value: urlYclid, capturedAt: new Date().toISOString() };
    }
  } else {
    try {
      stored = JSON.parse(localStorage.getItem('yclid_data') || 'null');
    } catch {
      stored = null;
    }
  }

  if (!stored?.value || !stored?.capturedAt) return;

  if (Date.now() - new Date(stored.capturedAt).getTime() > yclidTtl) {
    try {
      localStorage.removeItem('yclid_data');
    } catch {}
    return;
  }

  setAttributionField('yclid', stored.value);
  setAttributionField('yclidCapturedAt', stored.capturedAt);
};

const captureClientId = () => {
  if (!hasAnalyticsConsent() || typeof window.ym !== 'function') return;

  window.ym(metrikaId, 'getClientID', (clientId) => {
    setAttributionField('clientId', clientId);
  });
};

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

  captureClientId();
};

window.trackSpam = (reason) => {
  reachGoal('spam', { reason });
};

window.addEventListener('consent:change', (event) => {
  if (event.detail?.value === 'accepted') {
    window.loadMetrika();
    return;
  }

  setAttributionField('clientId', '');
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

captureYclid();

if (hasAnalyticsConsent()) {
  window.loadMetrika();
}
