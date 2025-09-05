
import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../modules/app.module'
import { DataSource, Repository } from 'typeorm'
import { OutboxEntity } from '../modules/notifications/outbox.entity'
import { createIsolatedSchema, dropSchema } from './helpers/test-db'

describe('E2E — Hold confirm + cancel promotion', () => {
  let app: INestApplication, server:any, schema=''
  let ds: DataSource, outboxRepo: Repository<OutboxEntity>

  const sign = (sub:string, role:any, email:string)=> require('jsonwebtoken').sign({ sub, role, email }, process.env.JWT_SECRET_PRIMARY || 'testsecret')

  beforeAll(async ()=>{
    schema = await createIsolatedSchema('e2e')
    process.env.DB_SCHEMA = schema
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleFixture.createNestApplication()
    await app.init()
    server = app.getHttpServer()
    ds = app.get(DataSource); outboxRepo = ds.getRepository(OutboxEntity)
  }, 600000)

  afterAll(async ()=>{ await app.close(); await dropSchema(schema) })

  it('flujo: s1 HOLD->confirm REGISTERED; s2 WAITLIST; cancel s1 => s2 HOLD + outbox EMAIL; s2 confirma REGISTERED', async ()=>{
    const start = new Date(Date.now()+3600_000).toISOString()
    const end = new Date(Date.now()+7200_000).toISOString()

    const ev = await request(server).post('/events').set('Authorization','Bearer '+sign('adm-1','ADMIN','adm@test.local')).send({ title:'Cap1', start_at:start, end_at:end, capacity: 1 })
    const eventId = ev.body.id
    // s1 se registra -> HOLD
    const r1 = await request(server).post(`/events/${eventId}/register/s1`).set('Authorization','Bearer '+sign('s1','ESTUDIANTE','s1@test.local')).send()
    expect(r1.body.status).toBe('HOLD')
    // confirma s1 -> REGISTERED
    const c1 = await request(server).post(`/events/${eventId}/confirm/s1`).set('Authorization','Bearer '+sign('s1','ESTUDIANTE','s1@test.local')).send()
    expect(c1.body.status).toBe('REGISTERED')

    // s2 se registra -> WAITLIST
    const r2 = await request(server).post(`/events/${eventId}/register/s2`).set('Authorization','Bearer '+sign('s2','ESTUDIANTE','s2@test.local')).send()
    expect(r2.body.status).toBe('WAITLIST')

    // cancela s1 -> s2 pasa a HOLD y se notifica (outbox)
    const cancel = await request(server).post(`/events/${eventId}/cancel/s1`).set('Authorization','Bearer '+sign('s1','ESTUDIANTE','s1@test.local')).send()
    expect([200,201].includes(cancel.status)).toBeTruthy()

    const regs = await request(server).get(`/events/${eventId}/registrations`).send()
    expect(regs.body.holds).toBe(1)

    const out = await outboxRepo.find()
    expect(out.some(o=>o.channel==='EMAIL')).toBe(true)

    // s2 confirma -> REGISTERED
    const c2 = await request(server).post(`/events/${eventId}/confirm/s2`).set('Authorization','Bearer '+sign('s2','ESTUDIANTE','s2@test.local')).send()
    expect(c2.body.status).toBe('REGISTERED')
  })
})
