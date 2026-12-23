import authorizedAxiosInstance from '~/utils/authorizeAxios'
import { API_ROOT } from '~/utils/constants'
export const updateCardDetaislApi = async (cardId, updateCard) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/cards/${cardId}`, updateCard)
  return response.data
}
export const createdNewCardAPI = async (newCardData) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/cards`, newCardData)
  return response.data
}
export const archiveCardApi = async (cardId) => {
  const response = await authorizedAxiosInstance.patch(`${API_ROOT}/v1/cards/${cardId}`)
  return response.data
}
export const fetchArchivedCardsApi = async (boardId) => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/boards/${boardId}/archived-cards`)
  return response.data
}
export const restoreCardApi = async (cardId) => {
  const response = await authorizedAxiosInstance.patch(`${API_ROOT}/v1/cards/${cardId}/restore`)
  return response.data
}
export const deleteCardPermanentlyApi = async (cardId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/cards/${cardId}/permanent`)
  return response.data
}
export const fetchMyCalendarCardsApi = async () => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/cards/my-calendar`)
  return response.data
}

