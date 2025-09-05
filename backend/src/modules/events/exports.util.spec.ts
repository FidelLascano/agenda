
import { regsToCsv } from './exports.util'

describe('regsToCsv', () => {
  it('genera CSV con cabecera y filas', () => {
    const csv = regsToCsv([{ user:{ name:'Ana', email:'ana@acme.com' }, status:'REGISTERED' } as any])
    expect(csv.split('\n')[0]).toBe('name,email,status,waitlist_position')
    expect(csv).toContain('Ana,ana@acme.com,REGISTERED,')
  })
})
