import api from './axios'

export const addSlot = (data) => api.post('/parking-slots', data)
export const getAllSlots = () => api.get('/parking-slots')
export const getAvailableSlots = () => api.get('/parking-slots/available')
export const getSlotById = (id) => api.get(`/parking-slots/${id}`)
