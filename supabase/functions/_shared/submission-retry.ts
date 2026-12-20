const RETRY_TOKEN = /^[0-9a-f]{64}$/i

export const validRetryToken = (token: string) => RETRY_TOKEN.test(token)

export async function hashRetryToken(token: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}
