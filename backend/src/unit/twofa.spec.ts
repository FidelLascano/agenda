
import { authenticator } from 'otplib'
import { encrypt, decrypt } from '../modules/security/crypto.util'

describe('2FA TOTP', ()=>{
  beforeAll(()=>{ process.env.TWOFA_ENCRYPTION_KEY = 'x'*32 })
  it('generates and verifies a code with encryption', ()=>{
    const secret = authenticator.generateSecret()
    const code = authenticator.generate(secret)
    const enc = encrypt(secret)
    const dec = decrypt(enc)
    expect(dec).toBe(secret)
    const valid = authenticator.verify({ token: code, secret: dec })
    expect(valid).toBe(true)
  })
})
