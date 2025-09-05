
import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { createIsolatedSchema, dropSchema } from './helpers/test-db'
import { signToken, createUser, getUserByEmail } from './helpers/fixtures'
import { AppModule } from '../modules/app.module'
import { DataSource } from 'typeorm'
import jwt from 'jsonwebtoken'
import path from 'path'
import fs from 'fs'

const TEST_DB = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/agenda_db'
process.env.DATABASE_URL = TEST_DB
process.env.JWT_SECRET_PRIMARY = process.env.JWT_SECRET_PRIMARY || 'testsecret'
process.env.CORS_ORIGINS = 'http://localhost:5173'

function signAdmin() {
  return jwt.sign({ sub: '00000000-0000-0000-0000-0000000000aa', role: 'ADMIN', email: 'admin@test.local' }, process.env.JWT_SECRET_PRIMARY as string, { expiresIn: '1h' })
}

async function runMigrations() { const { typeOrmConfig } = await import('../ormconfig'); const { DataSource } = await import('typeorm'); const ds = new DataSource(await typeOrmConfig()); await ds.initialize(); await ds.runMigrations(); await ds.destroy(); }

describe('E2E - Users Import CSV', () => {
  let app: INestApplication, server: any
  const adminToken = signAdmin()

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
  }, 600000)

  afterAll(async () => {
    await dropSchema(schema); await app.close() })

  it('importa CSV creando y actualizando usuarios', async () => {
    const csv = 'name,email,role\nAna,ana@test.local,ESTUDIANTE\nPepe,pepe@test.local,DOCENTE'
    const res = await request(server).post('/users/import').set('Authorization', `Bearer ${adminToken}`)
      .attach('file', Buffer.from(csv), 'users.csv')
    expect(res.status).toBe(201)
    expect(res.body.created).toBeGreaterThanOrEqual(2)

    // segundo import (actualiza)
    const csv2 = 'name,email,role\nAna Gomez,ana@test.local,ESTUDIANTE'
    const res2 = await request(server).post('/users/import').set('Authorization', `Bearer ${adminToken}`)
      .attach('file', Buffer.from(csv2), 'users.csv')
    expect(res2.status).toBe(201)
    expect(res2.body.updated).toBeGreaterThanOrEqual(1)
  }, 600000)
})
