
import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { createIsolatedSchema, dropSchema } from './helpers/test-db'
import { signToken, createUser, getUserByEmail } from './helpers/fixtures'
import { AppModule } from '../modules/app.module'
import { DataSource } from 'typeorm'

// Helper: simple JWT (no need to call /auth/login) — uses the same secret as app
import jwt from 'jsonwebtoken'

const TEST_DB = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/agenda_db'
process.env.DATABASE_URL = TEST_DB
process.env.JWT_SECRET_PRIMARY = process.env.JWT_SECRET_PRIMARY || 'testsecret'
process.env.CORS_ORIGINS = 'http://localhost:5173'

async function runMigrations() { const { typeOrmConfig } = await import('../ormconfig'); const { DataSource } = await import('typeorm'); const ds = new DataSource(await typeOrmConfig()); await ds.initialize(); await ds.runMigrations(); await ds.destroy(); }

function signToken(userId: string, role: 'ADMIN'|'DOCENTE'|'ESTUDIANTE', email='user@test.local') {
  const payload = { sub: userId, role, email }
  const secret = process.env.JWT_SECRET_PRIMARY || 'testsecret'
  const token = jwt.sign(payload, secret, { expiresIn: '1h' })
  return token
}

describe('E2E real — Users/Events/Regs', () => {
  let app: INestApplication
  let server: any

  const admin = { id: '00000000-0000-0000-0000-000000000001', email: 'admin@test.local' }
  const teacher = { id: '00000000-0000-0000-0000-000000000002', email: 'docente@test.local' }
  const student = { id: '00000000-0000-0000-0000-000000000003', email: 'estudiante@test.local' }

  const adminToken = signToken(admin.id, 'ADMIN', admin.email)
  const teacherToken = signToken(teacher.id, 'DOCENTE', teacher.email)
  const studentToken = signToken(student.id, 'ESTUDIANTE', student.email)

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

    // Seed mínimo via endpoints reales (como ADMIN)
    await request(server).post('/users').set('Authorization', `Bearer ${adminToken}`).send({
      name: 'Docente E2E',
      email: teacher.email,
      role: 'DOCENTE',
      password: 'Docente123!'
    })
    await request(server).post('/users').set('Authorization', `Bearer ${adminToken}`).send({
      name: 'Estudiante E2E',
      email: student.email,
      role: 'ESTUDIANTE',
      password: 'Estu123!'
    })

    // Obtener ids reales de los creados
    const list = await request(server).get('/users').set('Authorization', `Bearer ${adminToken}`)
    const t = list.body.find((u:any)=>u.email===teacher.email)
    const s = list.body.find((u:any)=>u.email===student.email)
    teacher.id = t.id
    student.id = s.id

    // Vincular docente-estudiante (ADMIN)
    await request(server).post(`/teachers/${teacher.id}/students/${student.id}`).set('Authorization', `Bearer ${adminToken}`)

  }, 600000)

  afterAll(async () => {
    await dropSchema(schema);
    await app.close()
  })

  it('ADMIN puede crear tipo de evento', async () => {
    const res = await request(server).post('/admin/event-types').set('Authorization', `Bearer ${adminToken}`).send({ name: 'E2E Seminario' })
    expect(res.status).toBe(201)
    expect(res.body.name).toContain('E2E')
  })

  it('DOCENTE crea evento y se lista en /events', async () => {
    const types = await request(server).get('/event-types').set('Authorization', `Bearer ${teacherToken}`)
    expect(types.status).toBe(200)
    const typeId = types.body[0].id

    const start = new Date(Date.now() + 3600_000).toISOString()
    const end = new Date(Date.now() + 7200_000).toISOString()

    const ev = await request(server).post('/events').set('Authorization', `Bearer ${teacherToken}`).send({
      title: 'Evento E2E',
      description: 'Prueba e2e',
      start_at: start,
      end_at: end,
      type_id: typeId,
      capacity: 1,
      location: 'Aula 1'
    })
    expect(ev.status).toBe(201)
    const eventId = ev.body.id
    expect(eventId).toBeTruthy()

    const list = await request(server).get('/events').set('Authorization', `Bearer ${teacherToken}`)
    expect(list.status).toBe(200)
    expect(Array.isArray(list.body.data)).toBe(true)

    // Registrar estudiante (DOCENTE -> su alumno)
    const reg = await request(server).post(`/events/${eventId}/register/${student.id}`).set('Authorization', `Bearer ${teacherToken}`)
    expect(reg.status).toBe(201) // created or ok
    expect(['REGISTERED','WAITLIST']).toContain(reg.body.status)

    // Listar registros
    const regs = await request(server).get(`/events/${eventId}/registrations`).set('Authorization', `Bearer ${teacherToken}`)
    expect(regs.status).toBe(200)
    expect(regs.body.registered + regs.body.waitlist).toBeGreaterThanOrEqual(1)

    // Cancelación self por estudiante
    const cancelSelf = await request(server).post(`/events/${eventId}/cancel`).set('Authorization', `Bearer ${studentToken}`)
    expect(cancelSelf.status).toBe(201) // created/ok
    expect(cancelSelf.body.ok).toBe(true)
  }, 600000)
})
