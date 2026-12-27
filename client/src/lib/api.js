const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export async function api(path, token, options = {}) {
  let response;
  try {
    response = await fetch(`${base}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(`Could not reach the EduBridge API at ${base}. Make sure the backend is running and check CLIENT_ORIGIN if this is a browser cross-origin error.`);
    }
    throw error;
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}
