const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
export async function request(path, options = {}) {
  const token = localStorage.getItem('hirelens_token');
  const headers = { ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { credentials: 'include', ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  return data;
}
export const authApi = { login: body => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }), register: body => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }), google: credential => request('/auth/google', { method: 'POST', body: JSON.stringify({ credential }) }), me: () => request('/auth/get-me'), updateProfile: body => request('/auth/profile', { method: 'PATCH', body: JSON.stringify(body) }), logout: () => request('/auth/logout') };
export const generateReport = form => request('/interview', { method: 'POST', body: form });
export const reportsApi = {
  list: () => request('/interview'), get: (id) => request(`/interview/${id}`),
  archive: (id, archived) => request(`/interview/${id}/status`, { method: 'PATCH', body: JSON.stringify({ archived }) }),
  progress: (id, completedTasks) => request(`/interview/${id}/progress`, { method: 'PATCH', body: JSON.stringify({ completedTasks }) }),
  remove: (id) => request(`/interview/${id}`, { method: 'DELETE' }),
  deleteData: (id) => request(`/interview/${id}/data`, { method: 'DELETE' }),
  share: (id) => request(`/interview/${id}/share`, { method: 'POST' }),
  shared: (token) => request(`/interview/shared/${token}`),
  practiceFeedback: (id, body) => request(`/interview/${id}/practice-feedback`, { method: 'POST', body: JSON.stringify(body) })
};
