import api from './axios'

export const createRecord = (data) => api.post('/parking-records', data)
export const getAllRecords = () => api.get('/parking-records')
export const getRecordById = (id) => api.get(`/parking-records/${id}`)
export const updateRecord = (id, data) => api.put(`/parking-records/${id}`, data)
export const deleteRecord = (id) => api.delete(`/parking-records/${id}`)
