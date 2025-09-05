
// k6 run -e BASE_URL=http://localhost:3000 -e TOKEN=ey... ops/k6/login_create_notify.js
import http from 'k6/http'
import { sleep, check } from 'k6'

export const options = {
  vus: __ENV.VUS ? Number(__ENV.VUS) : 10,
  duration: __ENV.DURATION || '2m',
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.02'],
  },
}

const BASE = __ENV.BASE_URL || 'http://localhost:3000'
const TOKEN = __ENV.TOKEN || ''

export default function () {
  const params = { headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' } }
  // 1) Lista eventos
  let res = http.get(`${BASE}/api/v1/events?page=1&pageSize=10`, params)
  check(res, { 'list 200': (r)=> r.status===200 })

  // 2) Crea evento (fechas ISO)
  const now = new Date()
  const start = new Date(now.getTime()+ 60*60*1000).toISOString()
  const end = new Date(now.getTime()+ 2*60*60*1000).toISOString()
  const payload = JSON.stringify({ title: `k6-${__VU}-${Date.now()}`, type_id: 'workshop', owner_id: 'admin', capacity: 30, start_at: start, end_at: end, location: 'Auditorio' })
  res = http.post(`${BASE}/api/v1/events`, payload, params)
  check(res, { 'create 201/200': (r)=> r.status===201 || r.status===200 })
  const ev = res.json()

  // 3) Notificar (si API lo soporta)
  if (ev?.id){
    const notify = JSON.stringify({ notify_all: true })
    const r2 = http.post(`${BASE}/api/v1/events/${ev.id}/notify`, notify, params)
    check(r2, { 'notify 200': (r)=> r.status===200 || r.status===202 })
  }

  sleep(1)
}
