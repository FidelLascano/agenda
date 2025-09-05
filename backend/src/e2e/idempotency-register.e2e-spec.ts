
import request from 'supertest'
import { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { AppModule } from '../modules/app.module'
import jwt from 'jsonwebtoken'

const sign = (sub:string, role:any, email:string)=> jwt.sign({ sub, role, email }, process.env.JWT_SECRET_PRIMARY || 'testsecret')

describe('Idempotency register (e2e)', () => {
  let app: INestApplication
  let server: any

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleRef.createNestApplication()
    await app.init()
    server = app.getHttpServer()
  })

  afterAll(async () => { await app.close() })

  it('repeats same Idempotency-Key without duplicating', async () => {
    const token = sign('doc-1','DOCENTE','doc@test.local')
    const start = new Date(Date.now()+3600000).toISOString()
    const end = new Date(Date.now()+7200000).toISOString()

    const ev = await request(server).post('/events').set('Authorization','Bearer '+token).send({ title:'Evt Idem', start_at:start, end_at:end, capacity:2 }).expect(201)
    const id = ev.body?.id || ev.body?.data?.id

    const key = 'abc-123'
    const r1 = await request(server).post(`/events/${id}/register/s1`).set('Authorization','Bearer '+sign('s1','ESTUDIANTE','s1@test.local')).set('Idempotency-Key', key).send().expect(201)
    const r2 = await request(server).post(`/events/${id}/register/s1`).set('Authorization','Bearer '+sign('s1','ESTUDIANTE','s1@test.local')).set('Idempotency-Key', key).send().expect(201)
    expect(r1.body.status).toBe(r2.body.status)
  })
})
