import api from './axios'

export const addCar = (data) => api.post('/cars', data)
export const getAllCars = () => api.get('/cars')
export const getCarById = (id) => api.get(`/cars/${id}`)
