const quiz = document.querySelector('[data-quiz]');

if (quiz) {
  const form = quiz.querySelector('[data-quiz-form]');
  const steps = [...form.querySelectorAll('[data-quiz-step]')];
  const questionSteps = steps.slice(0, -1);
  const otherPanels = [...form.querySelectorAll('[data-quiz-other-panel]')];
  const backButton = quiz.querySelector('[data-quiz-back]');
  const nextButton = quiz.querySelector('[data-quiz-next]');
  const progressLabel = quiz.querySelector('[data-quiz-progress-label]');
  const progressBar = quiz.querySelector('[data-quiz-progress]');
  const statusNode = quiz.querySelector('[data-quiz-status]');
  const errorNode = quiz.querySelector('[data-quiz-error]');
  const successNode = quiz.querySelector('[data-quiz-success]');
  const successTitle = quiz.querySelector('[data-quiz-success-title]');
  const successText = quiz.querySelector('[data-quiz-success-text]');
  const submitButton = quiz.querySelector('[data-quiz-submit]');
  const clientIdInput = form.querySelector('[name="clientId"]');
  const yclidInput = form.querySelector('[name="yclid"]');
  const yclidCapturedAtInput = form.querySelector('[name="yclidCapturedAt"]');
  const formOpenedAt = Date.now();
  let currentStep = 0;

  const getChecked = (step) => step.querySelector('input[type="radio"]:checked');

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

  const setGlobalError = (message) => {
    if (!errorNode) return;

    errorNode.textContent = message;
    errorNode.classList.toggle('hidden', !message);
  };

  const setFieldError = (name, message) => {
    const input = form.querySelector(`[name="${name}"]`);
    const node = form.querySelector(`[data-quiz-error-for="${name}"]`);

    if (node) {
      node.textContent = message;
      node.classList.toggle('hidden', !message);
    }

    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
  };

  const clearContactErrors = () => {
    ['name', 'website', 'contact', 'consent'].forEach((name) => setFieldError(name, ''));
  };

  const syncOtherPanels = () => {
    otherPanels.forEach((panel) => {
      const group = panel.dataset.quizOtherPanel;
      const selected = form.querySelector(`[name="${group}"]:checked`);
      const input = panel.querySelector('input');
      const isOther = selected?.value === 'Другое';

      panel.hidden = !isOther;

      if (!isOther) {
        input.value = '';
        setFieldError(input.name, '');
      }
    });
  };

  const validateOtherFields = () => {
    let isValid = true;

    otherPanels.forEach((panel) => {
      const group = panel.dataset.quizOtherPanel;
      const selected = form.querySelector(`[name="${group}"]:checked`);
      const input = panel.querySelector('input');

      if (selected?.value === 'Другое' && !input.value.trim()) {
        setFieldError(input.name, group === 'quiz-niche' ? 'Уточните нишу.' : 'Опишите ситуацию.');
        isValid = false;
      } else {
        setFieldError(input.name, '');
      }
    });

    return isValid;
  };

  const updateView = () => {
    steps.forEach((step, index) => {
      step.hidden = index !== currentStep;
    });

    if (backButton) backButton.hidden = currentStep === 0;

    if (nextButton) {
      nextButton.hidden = currentStep === steps.length - 1;
      nextButton.disabled = currentStep < steps.length - 1 && !getChecked(steps[currentStep]);
    }

    if (progressLabel) progressLabel.textContent = `Шаг ${currentStep + 1} из ${steps.length}`;
    if (progressBar) progressBar.style.width = `${((currentStep + 1) / steps.length) * 100}%`;
  };

  const focusCurrentStep = () => {
    const target = steps[currentStep].querySelector('input, button, select, textarea');
    target?.focus();
  };

  const validateQuestions = () => {
    for (let index = 0; index < questionSteps.length; index += 1) {
      if (!getChecked(questionSteps[index])) {
        currentStep = index;
        updateView();
        setGlobalError('Ответьте на все вопросы, чтобы продолжить.');
        focusCurrentStep();
        return false;
      }
    }

    if (!validateOtherFields()) {
      const visiblePanel = otherPanels.find((panel) => !panel.hidden);
      const input = visiblePanel?.querySelector('input');

      if (input) {
        currentStep = steps.indexOf(input.closest('[data-quiz-step]'));
        updateView();
        setGlobalError('Уточните вариант «Другое».');
        input.focus();
      }

      return false;
    }

    setGlobalError('');
    return true;
  };

  const validateContact = () => {
    const errors = {};
    const nameInput = form.querySelector('[name="name"]');
    const websiteInput = form.querySelector('[name="website"]');
    const contactInput = form.querySelector('[name="contact"]');
    const consentInput = form.querySelector('[name="consent"]');
    const name = nameInput.value.trim();
    const website = websiteInput.value.trim();
    const contact = contactInput.value.trim();

    clearContactErrors();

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
      errors.consent = 'Без согласия на обработку данных отправить бриф нельзя.';
    }

    Object.entries(errors).forEach(([nameKey, message]) => setFieldError(nameKey, message));

    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    firstInvalid?.focus();

    return Object.keys(errors).length === 0;
  };

  nextButton?.addEventListener('click', () => {
    if (currentStep >= steps.length - 1) return;

    if (!getChecked(steps[currentStep])) {
      setGlobalError('Выберите вариант, чтобы продолжить.');
      return;
    }

    if (!validateOtherFields()) {
      setGlobalError('Уточните вариант «Другое».');
      const input = otherPanels.find((panel) => !panel.hidden)?.querySelector('input');
      input?.focus();
      return;
    }

    setGlobalError('');
    currentStep += 1;
    updateView();
    focusCurrentStep();
  });

  backButton?.addEventListener('click', () => {
    if (currentStep === 0) return;

    setGlobalError('');
    currentStep -= 1;
    updateView();
    focusCurrentStep();
  });

  form.addEventListener('change', (event) => {
    if (event.target.matches('input[type="radio"]')) {
      syncOtherPanels();
      setGlobalError('');
      updateView();
    }

    if (event.target.name && event.target.name !== 'honeypot') {
      setFieldError(event.target.name, '');
    }
  });

  form.addEventListener('input', (event) => {
    if (event.target.name && event.target.name !== 'honeypot') {
      setFieldError(event.target.name, '');
    }
  });

  const getAnswer = (group, otherName) => {
    const value = form.querySelector(`[name="${group}"]:checked`)?.value || '';

    if (value === 'Другое' && otherName) {
      const other = form.querySelector(`[name="${otherName}"]`)?.value.trim();
      return other ? `Другое: ${other}` : value;
    }

    return value;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!validateQuestions()) return;

    const honeypotInput = form.querySelector('[name="honeypot"]');

    if (honeypotInput?.value.trim()) {
      window.trackSpam?.('honeypot');
      setStatus('error', 'Не удалось отправить бриф. Напишите в Telegram.');
      return;
    }

    if (Date.now() - formOpenedAt < 3000) {
      window.trackSpam?.('too_fast');
      setStatus('error', 'Не удалось отправить бриф. Напишите в Telegram.');
      return;
    }

    if (!validateContact()) {
      setStatus('error', 'Проверьте поля формы.');
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Отправляю...';
    setStatus('info', 'Отправляю бриф...');

    const attribution = getAttribution();
    const payload = {
      type: 'quiz',
      name: form.querySelector('[name="name"]').value.trim(),
      contact: form.querySelector('[name="contact"]').value.trim(),
      website: form.querySelector('[name="website"]').value.trim(),
      answers: {
        niche: getAnswer('quiz-niche', 'quiz-niche-other'),
        budget: getAnswer('quiz-budget'),
        situation: getAnswer('quiz-situation', 'quiz-situation-other'),
        goal: getAnswer('quiz-goal')
      },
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

      if (successTitle) successTitle.textContent = 'Бриф отправлен';
      if (successText) successText.textContent = 'Спасибо! Свяжусь с вами по указанному контакту.';

      form.hidden = true;
      successNode.hidden = false;
      successNode.focus();
    } catch {
      setStatus('error', 'Не удалось отправить бриф. Напишите в Telegram @a_kurtuchkin.');
      submitButton.disabled = false;
      submitButton.textContent = 'Отправить бриф';
    }
  });

  updateView();
}
