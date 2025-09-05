
import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import { DataSource, Repository } from 'typeorm'
import { AppModule } from '../modules/app.module'
import { OutboxService } from '../modules/notifications/outbox.service'
import { OutboxEntity } from '../modules/notifications/outbox.entity'
import { createIsolatedSchema, dropSchema } from './helpers/test-db'

describe('E2E — Outbox per-channel (TELEGRAM / DISCORD / WHATSAPP)', () => {
  let app: INestApplication
  let outbox: OutboxService
  let ds: DataSource
  let repo: Repository<OutboxEntity>
  let schema = ''

  beforeAll(async ()=>{
    schema = await createIsolatedSchema('e2e')
    process.env.DB_SCHEMA = schema
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleFixture.createNestApplication()
    await app.init()
    outbox = app.get(OutboxService)
    ds = app.get(DataSource)
    repo = ds.getRepository(OutboxEntity)
  }, 600000)

  afterAll(async ()=>{
    await app.close()
    await dropSchema(schema)
  })

  it('TELEGRAM -> SENT y adapter invocado', async ()=>{
    const spy = jest.fn(async ()=>{})
    ;(outbox as any).telegram = { send: spy }
    const row = await outbox.enqueue({ channel:'TELEGRAM', to:'12345', message:'Hola TG', dedupe_key:'e2e:tg:1' })
    await outbox.processDue()
    const saved = await repo.findOneByOrFail({ id: row.id })
    expect(saved.status).toBe('SENT')
    expect(spy).toHaveBeenCalledWith('12345', 'Hola TG')
  })

  it('DISCORD -> SENT y adapter invocado', async ()=>{
    const spy = jest.fn(async ()=>{})
    ;(outbox as any).discord = { send: spy }
    const row = await outbox.enqueue({ channel:'DISCORD', to:'https://discord/webhook', message:'Hola DC', dedupe_key:'e2e:dc:1' })
    await outbox.processDue()
    const saved = await repo.findOneByOrFail({ id: row.id })
    expect(saved.status).toBe('SENT')
    expect(spy).toHaveBeenCalledWith('https://discord/webhook', 'Hola DC')
  })

  it('WHATSAPP -> SENT y adapter invocado', async ()=>{
    const spy = jest.fn(async ()=>{})
    ;(outbox as any).whatsapp = { send: spy }
    const row = await outbox.enqueue({ channel:'WHATSAPP', to:'+593999999999', message:'Hola WA', dedupe_key:'e2e:wa:1' })
    await outbox.processDue()
    const saved = await repo.findOneByOrFail({ id: row.id })
    expect(saved.status).toBe('SENT')
    expect(spy).toHaveBeenCalledWith('+593999999999', 'Hola WA')
  })
})
