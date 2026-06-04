import apiClient from './axios';

export async function loginUser(email, password) {
  const res = await apiClient.post('/auth/login', { email, password });
  return res.data;
}

export async function registerUser({ name, email, password, password_confirmation }) {
  const res = await apiClient.post('/auth/register', {
    name,
    email,
    password,
    password_confirmation,
  });
  return res.data;
}

export async function logoutUser() {
  await apiClient.post('/auth/logout');
}

export async function getMe() {
  const res = await apiClient.get('/auth/me');
  return res.data;
}
