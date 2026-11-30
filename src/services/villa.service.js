import { api } from '@/boot/axios'

export const getVillas = () => api.get('/villas')
export const getVillaById = (id) => api.get(`/villas/${id}`)
export const createVilla = (villa) => api.post('/villas', villa)
export const updateVilla = (id, villa) => api.put(`/villas/${id}`, villa)
export const deleteVilla = (id) => api.delete(`/villas/${id}`)