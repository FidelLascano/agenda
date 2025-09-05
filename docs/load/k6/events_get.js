
import http from 'k6/http';
import { sleep, check } from 'k6';
import { Trend } from 'k6/metrics';

export const getEvents = new Trend('get_events');

export const options = { vus: 50, duration: '1m' };

const BASE = __ENV.BASE_URL || 'http://localhost:3000';
const TOKEN = __ENV.TOKEN || '';

export default function () {
  const res = http.get(`${BASE}/events`, { headers: { Authorization: `Bearer ${TOKEN}` } });
  getEvents.add(res.timings.duration);
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(0.2);
}
