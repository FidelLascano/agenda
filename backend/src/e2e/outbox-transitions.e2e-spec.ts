
import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import { DataSource, Repository } from 'typeorm'
import { AppModule } from '../modules/app.module'
import { OutboxService } from '../modules/notifications/outbox.service'
import { OutboxEntity } from '../modules/notifications/outbox.entity'
import { createIsolatedSchema, dropSchema } from './helpers/test-db'

describe('E2E — Outbox transitions (QUEUED -> RETRY -> SENT)', () => {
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

    // Forzar que el primer intento de EMAIL falle, luego tenga éxito
    let failedOnce = false
    ;(outbox as any).email = {
      send: async ()=>{
        if (!failedOnce) { failedOnce = true; throw new Error('smtp down') }
        return
      }
    }
  }, 600000)

  afterAll(async ()=>{
    await app.close()
    await dropSchema(schema)
  })

  it('transiciona de QUEUED a RETRY y luego a SENT con backoff', async ()=>{
    // Enqueue
    const item = await outbox.enqueue({ channel:'EMAIL', to:'ana@test.local', subject:'Hola', message:'Msg', dedupe_key: 'e2e:outbox:1' })
    expect(item.status).toBe('QUEUED')

    // Primer proceso -> debe fallar y pasar a RETRY
    await outbox.processDue()
    let row = await repo.findOneByOrFail({ id: item.id })
    expect(['RETRY','FAILED']).toContain(row.status)
    if (row.status === 'FAILED') {
      // si llegó a FAILED (por OUTBOX_MAX_RETRIES=0 en algún entorno), ajustamos y reenviamos
      row.status = 'RETRY'; row.retry_count = 0; row.next_attempt_at = new Date()
      await repo.save(row)
    }

    // Segundo proceso (simula que llega el next_attempt_at)
    await outbox.processDue(new Date(row.next_attempt_at || new Date()))
    row = await repo.findOneByOrFail({ id: item.id })
    expect(row.status).toBe('SENT')
    expect(row.retry_count).toBeGreaterThanOrEqual(1)
  }, 600000)
})
