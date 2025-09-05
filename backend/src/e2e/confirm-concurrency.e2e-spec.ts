
import request from 'supertest'
import { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { AppModule } from '../modules/app.module'
import jwt from 'jsonwebtoken'

const sign = (sub:string, role:any, email:string)=> jwt.sign({ sub, role, email }, process.env.JWT_SECRET_PRIMARY || 'testsecret')

describe('Confirm concurrency (e2e)', () => {
  let app: INestApplication
  let server: any

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleRef.createNestApplication()
    await app.init()
    server = app.getHttpServer()
  })

  afterAll(async () => { await app.close() })

  it('prevents overbooking with concurrent confirm', async () => {
    const token = sign('doc-1','DOCENTE','doc@test.local')
    const start = new Date(Date.now()+3600000).toISOString()
    const end = new Date(Date.now()+7200000).toISOString()

    const ev = await request(server).post('/events').set('Authorization','Bearer '+token).send({ title:'Evt Concurrency', start_at:start, end_at:end, capacity:1 }).expect(201)
    const id = ev.body?.id || ev.body?.data?.id

    await request(server).post(`/events/${id}/register/s1`).set('Authorization','Bearer '+sign('s1','ESTUDIANTE','s1@test.local')).send().expect(201)
    await request(server).post(`/events/${id}/register/s2`).set('Authorization','Bearer '+sign('s2','ESTUDIANTE','s2@test.local')).send().expect(201)

    const [a,b] = await Promise.all([
      request(server).post(`/events/${id}/confirm/s1`).set('Authorization','Bearer '+sign('s1','ESTUDIANTE','s1@test.local')).send(),
      request(server).post(`/events/${id}/confirm/s2`).set('Authorization','Bearer '+sign('s2','ESTUDIANTE','s2@test.local')).send()
    ])

    const ok = [a.body, b.body].filter(x => x?.status === 'REGISTERED').length === 1
    expect(ok).toBeTruthy()
  })
})
