import api from './axios'

export const createPayment = (data) => api.post('/payments', data)
export const getAllPayments = () => api.get('/payments')
export const getPaymentById = (id) => api.get(`/payments/${id}`)
