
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

describe('E2E - Restricciones Docente', () => {
  let app: INestApplication, server:any
  let adminTkn = sign('00000000-0000-0000-0000-0000000000af','ADMIN','admin@test.local')
  let t1:any={}, t2:any={}, s1:any={}
  let t1Tkn='', t2Tkn=''

  beforeAll(async ()=>{
    await runMigrations()
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleFixture.createNestApplication()
    await app.init(); server = app.getHttpServer()

    await request(server).post('/users').set('Authorization', `Bearer ${adminTkn}`).send({ name:'T1', email:'t1@test.local', role:'DOCENTE', password:'Docente123!' })
    await request(server).post('/users').set('Authorization', `Bearer ${adminTkn}`).send({ name:'T2', email:'t2@test.local', role:'DOCENTE', password:'Docente123!' })
    await request(server).post('/users').set('Authorization', `Bearer ${adminTkn}`).send({ name:'S1', email:'ss1@test.local', role:'ESTUDIANTE', password:'Estu123!' })
    const list = await request(server).get('/users').set('Authorization', `Bearer ${adminTkn}`)
    t1 = list.body.find((x:any)=>x.email==='t1@test.local'); t2 = list.body.find((x:any)=>x.email==='t2@test.local'); s1 = list.body.find((x:any)=>x.email==='ss1@test.local')
    t1Tkn = sign(t1.id,'DOCENTE','t1@test.local'); t2Tkn = sign(t2.id,'DOCENTE','t2@test.local')
  }, 600000)

  afterAll(async ()=>{ await app.close() })

  it('Docente T2 no puede vincular alumno a T1', async () => {
    const res = await request(server).post(`/teachers/${t1.id}/students/${s1.id}`).set('Authorization', `Bearer ${t2Tkn}`)
    expect([403,401]).toContain(res.status)
  })
})
