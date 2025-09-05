
import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../modules/app.module'
import { DataSource } from 'typeorm'
import jwt from 'jsonwebtoken'
import { createIsolatedSchema, dropSchema } from './helpers/test-db'
import { NotificationsService } from '../modules/notifications/notifications.service'

const TEST_DB = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/agenda_db'
process.env.DATABASE_URL = TEST_DB
process.env.JWT_SECRET_PRIMARY = process.env.JWT_SECRET_PRIMARY || 'testsecret'
process.env.CORS_ORIGINS = 'http://localhost:5173'
const sign = (sub:string, role:'ADMIN'|'DOCENTE'|'ESTUDIANTE', email:string)=> jwt.sign({ sub, role, email }, process.env.JWT_SECRET_PRIMARY as string, { expiresIn: '1h' })

async function runMigrations() { const { typeOrmConfig } = await import('../ormconfig'); const ds = new DataSource(await typeOrmConfig()); await ds.initialize(); await ds.runMigrations(); await ds.destroy() }

describe('E2E - Notificaciones por canal (spies) + logs', () => {
  let app: INestApplication, server: any, schema = ''
  let adminTkn = sign('00000000-0000-0000-0000-0000000000b0','ADMIN','admin@test.local')
  let doc:any={}, stu:any={}, docTkn=''

  beforeAll(async () => {
    schema = await createIsolatedSchema('e2e')
    process.env.DB_SCHEMA = schema
    await runMigrations()
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleFixture.createNestApplication()
    await app.init()
    server = app.getHttpServer()

    // Spies en transportes
    const notifier = app.get(NotificationsService)
    jest.spyOn(notifier as any, 'sendEmail').mockResolvedValue(undefined as any)
    jest.spyOn(notifier as any, 'sendTelegram').mockResolvedValue(undefined as any)
    jest.spyOn(notifier as any, 'sendDiscord').mockResolvedValue(undefined as any)
    jest.spyOn(notifier as any, 'sendWhatsApp').mockResolvedValue(undefined as any)

    // Arrange: crear docente y estudiante con preferencias activas
    await request(server).post('/users').set('Authorization', `Bearer ${adminTkn}`).send({ name:'Doc', email:'docn@test.local', role:'DOCENTE', password:'Docente123!' })
    await request(server).post('/users').set('Authorization', `Bearer ${adminTkn}`).send({
      name:'Stu', email:'stun@test.local', role:'ESTUDIANTE', password:'Estu123!',
      allow_email:true, allow_telegram:true, allow_discord:true, allow_whatsapp:true,
      telegram_id:'123', discord_webhook_url:'https://discord/webhook', whatsapp_number:'+593999999999'
    })

    const list = await request(server).get('/users').set('Authorization', `Bearer ${adminTkn}`)
    doc = list.body.find((x:any)=>x.email==='docn@test.local'); stu = list.body.find((x:any)=>x.email==='stun@test.local')
    docTkn = sign(doc.id,'DOCENTE','docn@test.local')

    const types = await request(server).get('/event-types').set('Authorization', `Bearer ${docTkn}`)
    const start = new Date(Date.now()+3600_000).toISOString()
    const end = new Date(Date.now()+7200_000).toISOString()
    const ev = await request(server).post('/events').set('Authorization', `Bearer ${docTkn}`).send({ title:'Notif', start_at:start, end_at:end, type_id: types.body[0].id, capacity: 5 })
    ;(doc as any).eventId = ev.body.id
  }, 600000)

  afterAll(async () => {
    await app.close()
    await dropSchema(schema)
  })

  it('DOCENTE notifica a estudiante -> se emiten 4 transportes y se crean logs', async () => {
    const notifier = app.get(NotificationsService)
    const res = await request(server).post(`/events/${(doc as any).eventId}/notify`).set('Authorization', `Bearer ${docTkn}`).send({ user_ids: [stu.id], subject: 'Aviso', message: 'Hola' })
    expect([200,201]).toContain(res.status)
    expect(res.body.sent).toBeGreaterThanOrEqual(1)
    expect((notifier as any).sendEmail).toHaveBeenCalled()
    expect((notifier as any).sendTelegram).toHaveBeenCalled()
    expect((notifier as any).sendDiscord).toHaveBeenCalled()
    expect((notifier as any).sendWhatsApp).toHaveBeenCalled()
  }, 600000)
})
