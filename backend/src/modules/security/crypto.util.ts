
import crypto from 'crypto'

const algo = 'aes-256-gcm'

export function getKey(){
  const key = process.env.TWOFA_ENCRYPTION_KEY || ''
  if (key.length < 32) throw new Error('TWOFA_ENCRYPTION_KEY must be at least 32 chars')
  return Buffer.from(key.slice(0,32))
}

export function encrypt(text: string){
  const iv = crypto.randomBytes(12)
  const key = getKey()
  const cipher = crypto.createCipheriv(algo, key, iv)
  const enc = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return Buffer.concat([iv, tag, enc]).toString('base64')
}

export function decrypt(b64: string){
  const raw = Buffer.from(b64, 'base64')
  const iv = raw.subarray(0,12)
  const tag = raw.subarray(12,28)
  const data = raw.subarray(28)
  const key = getKey()
  const decipher = crypto.createDecipheriv(algo, key, iv)
  decipher.setAuthTag(tag)
  const dec = Buffer.concat([decipher.update(data), decipher.final()])
  return dec.toString('utf8')
}
