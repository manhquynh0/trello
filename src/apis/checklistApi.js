import { API_ROOT } from '~/utils/constants'
import authorizedAxiosInstance from '~/utils/authorizeAxios'

export const createChecklist = async (cardId, data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/cards/${cardId}/checklist`, data)
  return response.data
}

export const updateChecklist = async (cardId, checklistId, data) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/cards/${cardId}/checklist/${checklistId}`, data)
  return response.data
}

export const deleteChecklist = async (cardId, checklistId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/cards/${cardId}/checklist/${checklistId}`)
  return response.data
}

export const createChecklistItem = async (cardId, checklistId, data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/cards/${cardId}/checklist/${checklistId}`, data)
  return response.data
}

export const updateChecklistItem = async (cardId, checklistId, itemId, data) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/cards/${cardId}/checklist/${checklistId}/items/${itemId}`, data)
  return response.data
}

export const deleteChecklistItem = async (cardId, checklistId, itemId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/cards/${cardId}/checklist/${checklistId}/items/${itemId}`)
  return response.data
}
