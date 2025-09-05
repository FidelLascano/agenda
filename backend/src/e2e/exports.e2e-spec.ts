
import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { createIsolatedSchema, dropSchema } from './helpers/test-db'
import { signToken, createUser, getUserByEmail } from './helpers/fixtures'
import { AppModule } from '../modules/app.module'
import { DataSource } from 'typeorm'
import jwt from 'jsonwebtoken'

const TEST_DB = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/agenda_db'
process.env.DATABASE_URL = TEST_DB
process.env.JWT_SECRET_PRIMARY = process.env.JWT_SECRET_PRIMARY || 'testsecret'
process.env.CORS_ORIGINS = 'http://localhost:5173'
const sign = (sub:string, role:'ADMIN'|'DOCENTE'|'ESTUDIANTE', email:string)=> jwt.sign({ sub, role, email }, process.env.JWT_SECRET_PRIMARY as string, { expiresIn: '1h' })

async function runMigrations() { const { typeOrmConfig } = await import('../ormconfig'); const { DataSource } = await import('typeorm'); const ds = new DataSource(await typeOrmConfig()); await ds.initialize(); await ds.runMigrations(); await ds.destroy(); }

describe('E2E - Exports CSV/XLSX', () => {
  let app: INestApplication, server: any
  let adminTkn = sign('00000000-0000-0000-0000-0000000000ac','ADMIN','a@test.local')
  let doc:any = {}, docTkn=''
  let stu:any = {}, stuTkn=''

  let schema = '';

  beforeAll(async () => {
    schema = await createIsolatedSchema('e2e');
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL
    process.env.DB_SCHEMA = schema;
    await runMigrations()
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleFixture.createNestApplication()
    await app.init()
    server = app.getHttpServer()

    await request(server).post('/users').set('Authorization', `Bearer ${adminTkn}`).send({ name:'Doc', email:'docx@test.local', role:'DOCENTE', password:'Docente123!' })
    await request(server).post('/users').set('Authorization', `Bearer ${adminTkn}`).send({ name:'Stu', email:'stux@test.local', role:'ESTUDIANTE', password:'Estu123!' })
    const list = await request(server).get('/users').set('Authorization', `Bearer ${adminTkn}`)
    doc = list.body.find((x:any)=>x.email==='docx@test.local'); stu = list.body.find((x:any)=>x.email==='stux@test.local')
    docTkn = sign(doc.id,'DOCENTE','docx@test.local'); stuTkn = sign(stu.id,'ESTUDIANTE','stux@test.local')

    const types = await request(server).get('/event-types').set('Authorization', `Bearer ${docTkn}`)
    const start = new Date(Date.now()+3600_000).toISOString()
    const end = new Date(Date.now()+7200_000).toISOString()
    const ev = await request(server).post('/events').set('Authorization', `Bearer ${docTkn}`).send({ title:'E', start_at:start, end_at:end, type_id: types.body[0].id, capacity: 5 })
    ;(doc as any).eventId = ev.body.id
    await request(server).post(`/events/${(doc as any).eventId}/register/${stu.id}`).set('Authorization', `Bearer ${docTkn}`)
  }, 600000)

  afterAll(async ()=>{ await app.close() })

  it('export CSV', async () => {
    const res = await request(server).get(`/events/${(doc as any).eventId}/registrations/export.csv`).set('Authorization', `Bearer ${docTkn}`)
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain('text/csv')
    expect(res.text.split('\n')[0]).toContain('name,email,status')
  })

  it('export XLSX', async () => {
    const res = await request(server).get(`/events/${(doc as any).eventId}/registrations/export.xlsx`).set('Authorization', `Bearer ${docTkn}`)
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    expect(res.body.length || res.headers['content-length']).toBeTruthy()
  })
})
