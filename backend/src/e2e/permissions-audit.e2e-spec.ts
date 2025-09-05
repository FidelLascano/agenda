
import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../modules/app.module'
import jwt from 'jsonwebtoken'
import { DataSource, Repository } from 'typeorm'
import { AuditLog } from '../modules/audit/audit.entity'
import { createIsolatedSchema, dropSchema } from './helpers/test-db'

describe('E2E — Permisos finos + Auditoría', () => {
  let app: INestApplication, server:any, schema=''
  let ds: DataSource, auditRepo: Repository<AuditLog>
  const sign = (sub:string, role:any, email:string)=> jwt.sign({ sub, role, email }, process.env.JWT_SECRET_PRIMARY || 'testsecret')

  beforeAll(async ()=>{
    schema = await createIsolatedSchema('e2e')
    process.env.DB_SCHEMA = schema
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleFixture.createNestApplication()
    await app.init()
    server = app.getHttpServer()
    ds = app.get(DataSource); auditRepo = ds.getRepository(AuditLog)
  }, 600000)

  afterAll(async ()=>{ await app.close(); await dropSchema(schema) })

  it('solo owner (DOCENTE) o ADMIN pueden actualizar evento; se registra audit', async ()=>{
    const docTkn = sign('doc-1','DOCENTE','doc@test.local')
    const stuTkn = sign('stu-1','ESTUDIANTE','stu@test.local')
    const admTkn = sign('adm-1','ADMIN','adm@test.local')

    const start = new Date(Date.now()+3600_000).toISOString()
    const end = new Date(Date.now()+7200_000).toISOString()

    // Crea docente (owner)
    const ev = await request(server).post('/events').set('Authorization', 'Bearer '+docTkn).send({ title:'Ev1', start_at:start, end_at:end, capacity: 5 })
    const id = ev.body.id

    // Estudiante intenta editar -> 403
    const r403 = await request(server).patch(`/events/${id}`).set('Authorization', 'Bearer '+stuTkn).send({ title:'Hack' })
    expect(r403.status).toBe(403)

    // Docente owner edita -> 200 y audit
    const ok1 = await request(server).patch(`/events/${id}`).set('Authorization', 'Bearer '+docTkn).send({ title:'Nuevo' })
    expect(ok1.status).toBe(200)

    // Admin edita -> 200 y audit
    const ok2 = await request(server).patch(`/events/${id}`).set('Authorization', 'Bearer '+admTkn).send({ title:'AdminEdit' })
    expect(ok2.status).toBe(200)

    const logs = await auditRepo.find()
    expect(logs.some(l=>l.action==='events.update' && l.entity_id===id)).toBe(true)
  })

  it('estudiante solo puede auto-registrarse; audit en register/confirm/cancel', async ()=>{
    const docTkn = sign('doc-2','DOCENTE','doc2@test.local')
    const stuTkn = sign('stu-2','ESTUDIANTE','stu2@test.local')
    const admTkn = sign('adm-2','ADMIN','adm2@test.local')

    const start = new Date(Date.now()+3600_000).toISOString()
    const end = new Date(Date.now()+7200_000).toISOString()
    const ev = await request(server).post('/events').set('Authorization', 'Bearer '+docTkn).send({ title:'Ev2', start_at:start, end_at:end, capacity: 2 })
    const id = ev.body.id

    // Estudiante intenta registrar a otro -> 403
    const r403 = await request(server).post(`/events/${id}/register/other-stu`).set('Authorization', 'Bearer '+stuTkn).send()
    expect(r403.status).toBe(403)

    // Se auto-registra -> 200
    const r200 = await request(server).post(`/events/${id}/register/stu-2`).set('Authorization', 'Bearer '+stuTkn).send()
    expect([200,201]).toContain(r200.status)

    // Confirma -> 200
    await request(server).post(`/events/${id}/confirm/stu-2`).set('Authorization', 'Bearer '+stuTkn).send()

    // Cancela -> 200
    await request(server).post(`/events/${id}/cancel/stu-2`).set('Authorization', 'Bearer '+stuTkn).send()

    const logs = await auditRepo.find()
    const acts = logs.map(l=>l.action)
    expect(acts).toEqual(expect.arrayContaining(['events.register','events.confirm','events.cancel']))
  })
})
