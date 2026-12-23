import authorizedAxiosInstance from '~/utils/authorizeAxios'
import { API_ROOT } from '~/utils/constants'

export const fetchBoardAutomationsApi = async (boardId) => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/boards/${boardId}/automations`)
  return response.data
}

export const createBoardAutomationApi = async (boardId, data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/boards/${boardId}/automations`, data)
  return response.data
}

export const updateBoardAutomationApi = async (boardId, ruleId, data) => {
  const response = await authorizedAxiosInstance.put(`${API_ROOT}/v1/boards/${boardId}/automations/${ruleId}`, data)
  return response.data
}

export const deleteBoardAutomationApi = async (boardId, ruleId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/boards/${boardId}/automations/${ruleId}`)
  return response.data
}
