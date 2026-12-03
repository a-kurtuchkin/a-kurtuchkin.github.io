const leadForm = document.querySelector('[data-lead-form]');

if (leadForm) {
  const nameInput = leadForm.querySelector('[name="name"]');
  const websiteInput = leadForm.querySelector('[name="website"]');
  const contactInput = leadForm.querySelector('[name="contact"]');
  const consentInput = leadForm.querySelector('[name="consent"]');
  const honeypotInput = leadForm.querySelector('[name="honeypot"]');
  const serviceInput = leadForm.querySelector('[name="service"]');
  const nicheInput = leadForm.querySelector('[name="niche"]');
  const clientIdInput = leadForm.querySelector('[name="clientId"]');
  const yclidInput = leadForm.querySelector('[name="yclid"]');
  const yclidCapturedAtInput = leadForm.querySelector('[name="yclidCapturedAt"]');
  const submitButton = leadForm.querySelector('button[type="submit"]');
  const statusNode = leadForm.querySelector('[data-form-status]');
  const formOpenedAt = Date.now();

  const serviceLabels = {
    audit: 'Глубокий аудит текущих кампаний',
    setup: 'Настройка рекламы под ключ',
    management: 'Ведение и масштабирование'
  };

  const nicheLabels = {
    food: 'Доставка еды и HoReCa',
    medicine: 'Медицина и здоровье',
    education: 'Образование и развитие',
    realty: 'Недвижимость и туризм',
    b2b: 'B2B, производство и оборудование',
    ecom: 'E-commerce',
    services: 'Услуги'
  };

  const getAttribution = () => {
    const allowed = typeof window.getCookieConsent === 'function'
      && window.getCookieConsent() === 'accepted';

    return {
      clientId: allowed ? clientIdInput.value : '',
      yclid: allowed ? yclidInput.value : '',
      yclidCapturedAt: allowed ? yclidCapturedAtInput.value : ''
    };
  };

  const setStatus = (state, message) => {
    if (!statusNode) return;

    statusNode.textContent = message;
    statusNode.classList.remove('text-muted', 'text-success', 'text-red-600');
    statusNode.classList.add(state === 'error' ? 'text-red-600' : state === 'success' ? 'text-success' : 'text-muted');
  };

  const setFieldError = (name, message) => {
    const input = leadForm.querySelector(`[name="${name}"]`);
    const errorNode = leadForm.querySelector(`[data-error-for="${name}"]`);

    if (errorNode) {
      errorNode.textContent = message;
      errorNode.classList.toggle('hidden', !message);
    }

    if (input) {
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
  };

  const clearErrors = () => {
    ['name', 'website', 'contact', 'consent'].forEach((name) => setFieldError(name, ''));
  };

  const validate = () => {
    const errors = {};
    const name = nameInput.value.trim();
    const website = websiteInput.value.trim();
    const contact = contactInput.value.trim();

    if (name.length > 60) {
      errors.name = 'Не больше 60 символов.';
    }

    if (website) {
      const normalizedWebsite = /^https?:\/\//i.test(website) ? website : `https://${website}`;

      try {
        const url = new URL(normalizedWebsite);
        if (!url.hostname.includes('.')) throw new Error('Invalid host');
        websiteInput.value = url.toString();
      } catch {
        errors.website = 'Укажите корректную ссылку на сайт.';
      }
    }

    if (!contact) {
      errors.contact = 'Укажите телефон, Telegram или email.';
    } else if (contact.startsWith('@')) {
      if (!/^@[a-zA-Z0-9_]{5,32}$/.test(contact)) {
        errors.contact = 'Telegram-ник должен начинаться с @ и содержать 5–32 символа.';
      }
    } else if (contact.includes('@')) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
        errors.contact = 'Проверьте email.';
      }
    } else {
      const digits = contact.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 18) {
        errors.contact = 'Укажите телефон или Telegram.';
      }
    }

    if (!consentInput.checked) {
      errors.consent = 'Без согласия на обработку данных отправить заявку нельзя.';
    }

    return errors;
  };

  const showErrors = (errors) => {
    clearErrors();

    Object.entries(errors).forEach(([name, message]) => {
      setFieldError(name, message);
    });

    const firstInvalid = leadForm.querySelector('[aria-invalid="true"]');
    firstInvalid?.focus();
  };

  leadForm.querySelectorAll('input').forEach((input) => {
    input.addEventListener('input', () => {
      if (input.name) setFieldError(input.name, '');
    });
  });

  document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
      serviceInput.value = serviceLabels[link.dataset.service] || '';
    });
  });

  document.querySelectorAll('[data-niche]').forEach((link) => {
    link.addEventListener('click', () => {
      nicheInput.value = nicheLabels[link.dataset.niche] || '';
    });
  });

  leadForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (honeypotInput.value.trim()) {
      window.trackSpam?.('honeypot');
      setStatus('error', 'Не удалось отправить заявку. Напишите в Telegram.');
      return;
    }

    if (Date.now() - formOpenedAt < 3000) {
      window.trackSpam?.('too_fast');
      setStatus('error', 'Не удалось отправить заявку. Напишите в Telegram.');
      return;
    }

    const errors = validate();

    if (Object.keys(errors).length > 0) {
      showErrors(errors);
      setStatus('error', 'Проверьте поля формы.');
      return;
    }

    clearErrors();
    submitButton.disabled = true;
    submitButton.textContent = 'Отправляю...';
    setStatus('info', 'Отправляю заявку...');

    const attribution = getAttribution();
    const payload = {
      type: 'callback',
      name: nameInput.value.trim(),
      contact: contactInput.value.trim(),
      website: websiteInput.value.trim(),
      service: serviceInput.value,
      niche: nicheInput.value,
      clientId: attribution.clientId,
      yclid: attribution.yclid,
      yclidCapturedAt: attribution.yclidCapturedAt,
      consent: true,
      consentAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      page: window.location.href,
      honeypot: ''
    };

    try {
      await window.submitLead(payload);
      leadForm.reset();
      serviceInput.value = '';
      nicheInput.value = '';
      clientIdInput.value = attribution.clientId;
      yclidInput.value = attribution.yclid;
      yclidCapturedAtInput.value = attribution.yclidCapturedAt;
      setStatus('success', 'Заявка отправлена. Свяжусь с вами.');
    } catch {
      setStatus('error', 'Не удалось отправить заявку. Напишите в Telegram @a_kurtuchkin.');
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Отправить заявку';
    }
  });
}
