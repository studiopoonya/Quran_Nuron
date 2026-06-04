import apiClient from './axios';

export async function getAdminStats() {
  const res = await apiClient.get('/admin/stats');
  return res.data.data;
}

export async function getAdminUsers(page = 1) {
  const res = await apiClient.get('/admin/users', { params: { page } });
  return res.data.data;
}

export async function createUser({ name, email, password, role }) {
  const res = await apiClient.post('/admin/users', { name, email, password, role });
  return res.data;
}

export async function deleteUser(id) {
  const res = await apiClient.delete(`/admin/users/${id}`);
  return res.data;
}
