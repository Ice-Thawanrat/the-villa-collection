const toBase64Url = (obj) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

export function createFakeToken(user, expiresAtMs) {
    const header = { alg: 'HS256', typ: 'JWT' }
    // ห้ามใส่ภาษาไทยใน payload 
    const payload = {
        sub: String(user.id), // id ของ user
        role: user.role,
        exp: Math.floor(expiresAtMs / 1000), // หมดอายุ
    }
    const signature = Math.random().toString(36).slice(2)
    return `${toBase64Url(header)}.${toBase64Url(payload)}.${signature}`
}