
import http from 'k6/http';
import { sleep, check } from 'k6';
import { Trend } from 'k6/metrics';

export const getEventsPage = new Trend('get_events_page');

export const options = { vus: 50, duration: '1m' };

const BASE = __ENV.BASE_URL || 'http://localhost:3000';
const TOKEN = __ENV.TOKEN || '';
const PAGE_SIZE = __ENV.PAGE_SIZE ? Number(__ENV.PAGE_SIZE) : 50;

export default function () {
  const page = Math.floor(Math.random() * 200);
  const res = http.get(`${BASE}/events?page=${page+1}&limit=${PAGE_SIZE}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  getEventsPage.add(res.timings.duration);
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(0.2);
}
