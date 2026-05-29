import api from './axios'

export const getDailyReport = (date) => api.get(`/reports/daily?date=${date}`)
export const getMonthlyReport = (year, month) => api.get(`/reports/monthly?year=${year}&month=${month}`)
export const getSummaryReport = () => api.get('/reports/summary')
