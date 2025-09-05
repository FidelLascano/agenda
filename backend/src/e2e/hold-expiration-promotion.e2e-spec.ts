
import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../modules/app.module'
import { createIsolatedSchema, dropSchema } from './helpers/test-db'
import { EventsService } from '../modules/events/events.service'
import { DataSource, Repository } from 'typeorm'
import { OutboxEntity } from '../modules/notifications/outbox.entity'

describe('E2E — Hold expiration -> promotion', () => {
  let app: INestApplication, server:any, schema=''
  let eventsSvc: EventsService
  let ds: DataSource, outboxRepo: Repository<OutboxEntity>

  const sign = (sub:string, role:any, email:string)=> require('jsonwebtoken').sign({ sub, role, email }, process.env.JWT_SECRET_PRIMARY || 'testsecret')

  beforeAll(async ()=>{
    schema = await createIsolatedSchema('e2e')
    process.env.DB_SCHEMA = schema
    process.env.HOLD_SECONDS = '1' // holds muy cortos para el test
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleFixture.createNestApplication()
    await app.init()
    server = app.getHttpServer()
    eventsSvc = app.get(EventsService)
    ds = app.get(DataSource); outboxRepo = ds.getRepository(OutboxEntity)
  }, 600000)

  afterAll(async ()=>{ await app.close(); await dropSchema(schema) })

  it('expira HOLD de s1 y promueve a s2 con notificación', async ()=>{
    const start = new Date(Date.now()+3600_000).toISOString()
    const end = new Date(Date.now()+7200_000).toISOString()
    const ev = await request(server).post('/events').set('Authorization','Bearer '+sign('adm-1','ADMIN','adm@test.local')).send({ title:'Cap1', start_at:start, end_at:end, capacity: 1 })
    const eventId = ev.body.id

    // s1 HOLD
    const r1 = await request(server).post(`/events/${eventId}/register/s1`).set('Authorization','Bearer '+sign('s1','ESTUDIANTE','s1@test.local')).send()
    expect(r1.body.status).toBe('HOLD')

    // s2 WAITLIST
    const r2 = await request(server).post(`/events/${eventId}/register/s2`).set('Authorization','Bearer '+sign('s2','ESTUDIANTE','s2@test.local')).send()
    expect(r2.body.status).toBe('WAITLIST')

    // Esperar a que expire (forzamos barrido)
    await new Promise(res=>setTimeout(res, 1200))
    await eventsSvc.processHolds(new Date())

    // Debe haber 1 HOLD (s2) y s1 EXPIRED
    const regs = await request(server).get(`/events/${eventId}/registrations`).send()
    expect(regs.body.holds).toBe(1)
    expect(regs.body.expired).toBe(1)

    const out = await outboxRepo.find()
    expect(out.some(o=>o.channel==='EMAIL')).toBe(true)
  })
})
