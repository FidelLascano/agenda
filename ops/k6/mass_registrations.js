
// k6 run -e BASE_URL=http://localhost:3000 -e TOKEN=ey... -e EVENT_ID=uuid ops/k6/mass_registrations.js
import http from 'k6/http'
import { sleep, check } from 'k6'

export const options = {
  vus: __ENV.VUS ? Number(__ENV.VUS) : 50,
  duration: __ENV.DURATION || '3m',
  thresholds: {
    http_req_duration: ['p(95)<600'],
    http_req_failed: ['rate<0.03'],
  },
}

const BASE = __ENV.BASE_URL || 'http://localhost:3000'
const TOKEN = __ENV.TOKEN || ''
const EVENT_ID = __ENV.EVENT_ID || ''

export default function () {
  const params = { headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' } }
  const email = `alumno+${__VU}-${Date.now()}@example.com`
  const body = JSON.stringify({ email })
  const res = http.post(`${BASE}/api/v1/events/${EVENT_ID}/registrations`, body, params)
  check(res, { 'reg 200/201': (r)=> r.status===200 || r.status===201 })
  sleep(Math.random())
}
