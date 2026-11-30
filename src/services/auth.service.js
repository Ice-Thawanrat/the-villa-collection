import { api } from '@/boot/axios'

export const getUserById = (id) => api.get(`/users/${id}`)
export const createUser = (user) => api.post('/users', user) 
export const updateUser = (id, user) => api.put(`/users/${id}`, user)
export const deleteUser = (id) => api.delete(`/users/${id}`)

// ค้นหา user จาก username
export const findUserByUsername = async (username) => {
    const { data } = await api.get('/users', { params: { username } })
    return data.find((u) => u.username === username) ?? null
}