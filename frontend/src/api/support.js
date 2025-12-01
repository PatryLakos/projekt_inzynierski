import { http } from './client';

export async function sendSupportQuestion({ email, message }) {
  const payload = {
    email: String(email || '').trim(),
    message: String(message || '').trim()
  };
  const { data } = await http.post('/support', payload);
  return data;
}
