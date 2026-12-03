window.submitLead = async (payload) => {
  const endpoint = window.LEAD_ENDPOINT || '';

  window.dispatchEvent(new CustomEvent('lead:submit', { detail: { type: payload.type } }));

  if (!endpoint) {
    const error = new Error('Lead endpoint is not configured');
    window.dispatchEvent(new CustomEvent('lead:error', { detail: { type: payload.type, error } }));
    throw error;
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.ok !== true) {
      throw new Error(data.error || 'Request failed');
    }

    window.dispatchEvent(new CustomEvent('lead:success', { detail: { ...data, type: payload.type } }));
    return data;
  } catch (error) {
    window.dispatchEvent(new CustomEvent('lead:error', { detail: { type: payload.type, error } }));
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
};
