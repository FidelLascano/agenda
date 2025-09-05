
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

describe('E2E - Notificaciones dirigidas y logs', () => {
  let app: INestApplication, server: any
  let admin = { id: '00000000-0000-0000-0000-0000000000ab', token: '' }
  let teacher: any = { email: 'doc@test.local' }
  let student: any = { email: 'stu@test.local' }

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
    admin.token = sign(admin.id,'ADMIN','admin@test.local')

    // crear docente y estudiante
    await request(server).post('/users').set('Authorization', `Bearer ${admin.token}`).send({ name:'Doc', email: teacher.email, role:'DOCENTE', password:'Docente123!' })
    await request(server).post('/users').set('Authorization', `Bearer ${admin.token}`).send({ name:'Stu', email: student.email, role:'ESTUDIANTE', password:'Estu123!' })
    const list = await request(server).get('/users').set('Authorization', `Bearer ${admin.token}`)
    teacher = list.body.find((x:any)=>x.email===teacher.email)
    student = list.body.find((x:any)=>x.email===student.email)

    // crear evento (docente)
    const tknT = sign(teacher.id,'DOCENTE', teacher.email)
    const start = new Date(Date.now()+3600_000).toISOString()
    const end = new Date(Date.now()+7200_000).toISOString()
    const types = await request(server).get('/event-types').set('Authorization', `Bearer ${tknT}`)
    const ev = await request(server).post('/events').set('Authorization', `Bearer ${tknT}`).send({ title:'E', description:'', start_at:start, end_at:end, type_id: types.body[0].id, capacity: 10 })
    ;(teacher as any).eventId = ev.body.id
  }, 600000)

  afterAll(async ()=>{ await app.close() })

  it('DOCENTE envía notificación dirigida a estudiante y ADMIN ve logs del estudiante', async () => {
    const tknT = sign(teacher.id,'DOCENTE', teacher.email)
    const res = await request(server).post(`/events/${(teacher as any).eventId}/notify`).set('Authorization', `Bearer ${tknT}`).send({
      user_ids: [student.id], message: 'Recordatorio'
    })
    expect(res.status).toBe(201)
    expect(res.body.sent).toBeGreaterThanOrEqual(1)

    const logs = await request(server).get(`/notifications?user_id=${student.id}`).set('Authorization', `Bearer ${admin.token}`)
    expect(logs.status).toBe(200)
    expect(Array.isArray(logs.body)).toBe(true)
    expect(logs.body.length).toBeGreaterThanOrEqual(1)
  }, 600000)
})
