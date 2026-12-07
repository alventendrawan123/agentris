import { api } from '@/apis/axiosClient'

export async function sendChatRequest(text) {
  const response = await api.post('/chat', { text })
  return response.data.data
}

export async function confirmChatRequest(actionId, decision) {
  const response = await api.post('/chat/confirm', { actionId, decision })
  return response.data.data
}
