import api from './client.js';

export async function getBooks(params = {}, signal) {
  const response = await api.get('/books', { params, signal });
  const payload = response.data;
  return Array.isArray(payload) ? payload : (payload?.data ?? payload?.items ?? []);
}
export async function getBook(id, signal) {
  const response = await api.get(`/books/${encodeURIComponent(id)}`, { signal });
  return response.data?.data ?? response.data;
}
export async function getGenres(signal) {
  const response = await api.get('/genres', { signal });
  const payload = response.data;
  return Array.isArray(payload) ? payload : (payload?.data ?? payload?.items ?? []);
}
export function getErrorMessage(error) {
  if (error?.code === 'ERR_CANCELED') return '';
  return error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.';
}