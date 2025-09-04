export async function getClientIp() {
  try {
    const res = await fetch('https://api.ipify.org?format=json')
    if (!res.ok) return null
    const data = await res.json()
    return data?.ip ?? null
  } catch {
    return null
  }
}
