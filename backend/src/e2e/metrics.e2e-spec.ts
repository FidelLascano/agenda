
import express from 'express'
import request from 'supertest'
import { metricsMiddleware, registry } from '../observability/metrics'

describe('Metrics E2E (smoke)', () => {
  const app = express()
  app.use(metricsMiddleware as any)
  app.get('/metrics', async (_req, res) => {
    res.setHeader('Content-Type', registry.contentType)
    res.end(await registry.metrics())
  })

  it('expone /metrics con content-type Prometheus', async () => {
    const res = await request(app).get('/metrics')
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain('text/plain')
    expect(res.text).toContain('process_cpu_user_seconds_total')
  })
})
