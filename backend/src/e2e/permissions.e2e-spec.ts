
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

describe('E2E - Permisos', () => {
  let app: INestApplication, server:any
  let doc:any={}, stu:any={}
  let docTkn=''
  let stuTkn=''
  let adminTkn = sign('00000000-0000-0000-0000-0000000000ad','ADMIN','admin@test.local')

  beforeAll(async ()=>{
    await runMigrations()
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleFixture.createNestApplication()
    await app.init(); server = app.getHttpServer()
    // crear usuarios
    await request(server).post('/users').set('Authorization', `Bearer ${adminTkn}`).send({ name:'Doc', email:'docp@test.local', role:'DOCENTE', password:'Docente123!' })
    await request(server).post('/users').set('Authorization', `Bearer ${adminTkn}`).send({ name:'Stu', email:'stup@test.local', role:'ESTUDIANTE', password:'Estu123!' })
    const list = await request(server).get('/users').set('Authorization', `Bearer ${adminTkn}`)
    doc = list.body.find((x:any)=>x.email==='docp@test.local'); stu = list.body.find((x:any)=>x.email==='stup@test.local')
    docTkn = sign(doc.id,'DOCENTE','docp@test.local'); stuTkn = sign(stu.id,'ESTUDIANTE','stup@test.local')
  }, 600000)

  afterAll(async ()=>{ await app.close() })

  it('DOCENTE no puede usar admin/event-types', async () => {
    const res = await request(server).post('/admin/event-types').set('Authorization', `Bearer ${docTkn}`).send({ name:'X' })
    expect([403, 401]).toContain(res.status)
  })

  it('ESTUDIANTE no puede listar notificaciones de otro usuario', async () => {
    const res = await request(server).get(`/notifications?user_id=${doc.id}`).set('Authorization', `Bearer ${stuTkn}`)
    expect([403, 401]).toContain(res.status)
  })
})
