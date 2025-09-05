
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

describe('E2E - Waitlist promoción', () => {
  let app: INestApplication, server:any
  let adminTkn = sign('00000000-0000-0000-0000-0000000000ae','ADMIN','admin@test.local')
  let doc:any={}, docTkn=''
  let s1:any={}, s2:any={}, s1Tkn='', s2Tkn=''

  beforeAll(async ()=>{
    await runMigrations()
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleFixture.createNestApplication()
    await app.init(); server = app.getHttpServer()

    // crear users
    await request(server).post('/users').set('Authorization', `Bearer ${adminTkn}`).send({ name:'Doc', email:'docw@test.local', role:'DOCENTE', password:'Docente123!' })
    await request(server).post('/users').set('Authorization', `Bearer ${adminTkn}`).send({ name:'S1', email:'s1@test.local', role:'ESTUDIANTE', password:'Estu123!' })
    await request(server).post('/users').set('Authorization', `Bearer ${adminTkn}`).send({ name:'S2', email:'s2@test.local', role:'ESTUDIANTE', password:'Estu123!' })
    const list = await request(server).get('/users').set('Authorization', `Bearer ${adminTkn}`)
    doc = list.body.find((x:any)=>x.email==='docw@test.local'); s1 = list.body.find((x:any)=>x.email==='s1@test.local'); s2 = list.body.find((x:any)=>x.email==='s2@test.local')
    docTkn = sign(doc.id,'DOCENTE','docw@test.local'); s1Tkn = sign(s1.id,'ESTUDIANTE','s1@test.local'); s2Tkn = sign(s2.id,'ESTUDIANTE','s2@test.local')

    // evento cap=1
    const types = await request(server).get('/event-types').set('Authorization', `Bearer ${docTkn}`)
    const start = new Date(Date.now()+3600_000).toISOString(); const end = new Date(Date.now()+7200_000).toISOString()
    const ev = await request(server).post('/events').set('Authorization', `Bearer ${docTkn}`).send({ title:'Cap1', start_at:start, end_at:end, type_id: types.body[0].id, capacity: 1 })
    ;(doc as any).eventId = ev.body.id

    // registrar s1 -> REGISTERED
    await request(server).post(`/events/${(doc as any).eventId}/register/${s1.id}`).set('Authorization', `Bearer ${docTkn}`)
    // registrar s2 -> WAITLIST
    await request(server).post(`/events/${(doc as any).eventId}/register/${s2.id}`).set('Authorization', `Bearer ${docTkn}`)
  }, 600000)

  afterAll(async ()=>{ await app.close() })

  it('al cancelar s1, s2 es promovido a REGISTERED', async () => {
    const cancel = await request(server).post(`/events/${(doc as any).eventId}/cancel/${s1.id}`).set('Authorization', `Bearer ${docTkn}`)
    expect([200,201]).toContain(cancel.status)

    const regs = await request(server).get(`/events/${(doc as any).eventId}/registrations`).set('Authorization', `Bearer ${docTkn}`)
    const it2 = regs.body.items.find((x:any)=>x.user.id===s2.id)
    expect(it2.status).toBe('REGISTERED')
  })
})
