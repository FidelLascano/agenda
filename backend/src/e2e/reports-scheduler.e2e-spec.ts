
import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../modules/app.module'
import { DataSource, Repository } from 'typeorm'
import { SavedReport } from '../modules/reports/saved-report.entity'
import { OutboxEntity } from '../modules/notifications/outbox.entity'
import { ReportsService } from '../modules/reports/reports.service'
import { createIsolatedSchema, dropSchema } from './helpers/test-db'

describe('E2E — Reports: runNow + scheduler', () => {
  let app: INestApplication, server:any, schema=''
  let ds: DataSource, repo: Repository<SavedReport>, outboxRepo: Repository<OutboxEntity>, reports: ReportsService

  const sign = (sub:string, role:any, email:string)=> require('jsonwebtoken').sign({ sub, role, email }, process.env.JWT_SECRET_PRIMARY || 'testsecret')

  beforeAll(async ()=>{
    schema = await createIsolatedSchema('e2e')
    process.env.DB_SCHEMA = schema
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleFixture.createNestApplication()
    await app.init()
    server = app.getHttpServer()
    ds = app.get(DataSource); repo = ds.getRepository(SavedReport); outboxRepo = ds.getRepository(OutboxEntity)
    reports = app.get(ReportsService)
  }, 600000)

  afterAll(async ()=>{ await app.close(); await dropSchema(schema) })

  it('crea eventos, guarda reporte, runNow devuelve datos, scheduler encola notificación', async ()=>{
    const start = new Date(Date.now()+3600_000).toISOString()
    const end = new Date(Date.now()+7200_000).toISOString()
    // crear eventos diversos
    await request(server).post('/events').set('Authorization','Bearer '+sign('adm-1','ADMIN','admin@test.local')).send({ title:'R1', start_at:start, end_at:end, type_id: 'type-A', location:'Aula 101', capacity:5 })
    await request(server).post('/events').set('Authorization','Bearer '+sign('adm-1','ADMIN','admin@test.local')).send({ title:'R2', start_at:start, end_at:end, type_id: 'type-B', location:'Aula 102', capacity:5 })

    // crear saved report
    const cr = await request(server).post('/admin/reports').set('Authorization','Bearer '+sign('adm-1','ADMIN','admin@test.local')).send({ name:'Diario', channels:['EMAIL'], recipients:{ email:['admin@test.local'] }, filters:{}, frequency:'DAILY' })
    expect([200,201]).toContain(cr.status)
    const id = cr.body.id

    // run now
    const rn = await request(server).get('/admin/reports/run').set('Authorization','Bearer '+sign('adm-1','ADMIN','admin@test.local')).query({ id })
    expect(rn.body?.data?.total).toBeGreaterThanOrEqual(2)

    // trigger scheduler
    await repo.update({ id }, { next_run_at: new Date(Date.now()-1000) })
    await reports.processDue(new Date())
    const out = await outboxRepo.find()
    expect(out.some(o=>o.channel==='EMAIL')).toBe(true)

    // export csv
    const ex = await request(server).get('/admin/reports/export.csv').set('Authorization','Bearer '+sign('adm-1','ADMIN','admin@test.local'))
    expect(ex.status).toBe(200)
    expect(ex.headers['content-type']).toContain('text/csv')
    expect(ex.text.split('\n')[0]).toBe('metric,key,value')
  })
})
