const CONSENT_KEY = 'cookie_consent';
const cookieBanner = document.querySelector('[data-cookie-banner]');
const acceptCookies = document.querySelector('[data-cookie-accept]');
const necessaryCookies = document.querySelector('[data-cookie-necessary]');
const cookieSettingsButtons = document.querySelectorAll('[data-cookie-settings]');

const readConsent = () => {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
};

const saveConsent = (value) => {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    return;
  }

  window.dispatchEvent(new CustomEvent('consent:change', { detail: { value } }));
};

const showBanner = () => {
  if (cookieBanner) cookieBanner.hidden = false;
};

const hideBanner = () => {
  if (cookieBanner) cookieBanner.hidden = true;
};

const applyStoredConsent = () => {
  const consent = readConsent();

  if (consent === 'accepted' || consent === 'necessary') {
    hideBanner();
    return;
  }

  showBanner();
};

acceptCookies?.addEventListener('click', () => {
  saveConsent('accepted');
  hideBanner();

  if (typeof window.loadMetrika === 'function') {
    window.loadMetrika();
  }
});

necessaryCookies?.addEventListener('click', () => {
  saveConsent('necessary');
  hideBanner();
});

cookieSettingsButtons.forEach((button) => {
  button.addEventListener('click', showBanner);
});

window.getCookieConsent = readConsent;

applyStoredConsent();
