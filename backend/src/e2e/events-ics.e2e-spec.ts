
import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../modules/app.module'
import { createIsolatedSchema, dropSchema } from './helpers/test-db'

describe('E2E — ICS export (evento y feed)', () => {
  let app: INestApplication
  let server: any
  let schema = ''

  const sign = (sub:string, role:any, email:string)=> require('jsonwebtoken').sign({ sub, role, email }, process.env.JWT_SECRET_PRIMARY || 'testsecret')

  beforeAll(async ()=>{
    schema = await createIsolatedSchema('e2e')
    process.env.DB_SCHEMA = schema
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleFixture.createNestApplication()
    await app.init()
    server = app.getHttpServer()
  }, 600000)

  afterAll(async ()=>{
    await app.close()
    await dropSchema(schema)
  })

  it('descarga /events/:id/export.ics con VCALENDAR y VEVENT', async ()=>{
    const start = new Date(Date.now()+3600_000).toISOString()
    const end = new Date(Date.now()+7200_000).toISOString()
    const ev = await request(server).post('/events').set('Authorization','Bearer '+sign('doc-1','DOCENTE','doc@test.local')).send({ title:'Evento ICS', start_at:start, end_at:end, rrule:'FREQ=DAILY;COUNT=3', capacity: 10 })
    const id = ev.body.id
    const res = await request(server).get(`/events/${id}/export.ics`)
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain('text/calendar')
    expect(res.text).toContain('BEGIN:VCALENDAR')
    expect(res.text).toContain('BEGIN:VEVENT')
    expect(res.text).toContain('SUMMARY:Evento ICS')
    expect(res.text).toContain('RRULE:FREQ=DAILY;COUNT=3')
  })

  it('descarga /events/feed.ics y contiene el evento', async ()=>{
    const res = await request(server).get('/events/feed.ics')
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain('text/calendar')
    expect(res.text).toContain('BEGIN:VCALENDAR')
    expect(res.text).toContain('VEVENT')
  })
})
