/**
 * Basic tests for dynamic CRUD and RBAC
 */
import request from 'supertest';
import { app } from '../app';
import fs from 'fs-extra';
import path from 'path';

const MODELS_DIR = path.join(__dirname, '..', 'models');

describe('Dynamic CRUD + RBAC', () => {
  beforeAll(async () => {
    // write a sample model file
    await fs.ensureDir(MODELS_DIR);
    await fs.writeFile(path.join(MODELS_DIR, 'Product.json'), JSON.stringify({
      name: 'Product',
      fields: [{ name: 'name', type: 'string', required: true }, { name: 'price', type: 'number' }],
      ownerField: 'ownerId',
      rbac: { Admin: ['all'], Manager: ['create','read','update'], Viewer: ['read'] }
    }, null, 2), 'utf-8');
    // allow app to initialize models - app initDynamicModels already runs in app startup
    await new Promise(r => setTimeout(r, 500));
  });

  it('Admin can create and delete', async () => {
    const login = await request(app).post('/login').send({ username: 'alice', role: 'Admin' });
    const token = login.body.token;
    const create = await request(app).post('/api/product').set('Authorization', `Bearer ${token}`).send({ name: 'X', price: 10 });
    expect(create.status).toBe(201);
    const id = create.body.id;
    const del = await request(app).delete(`/api/product/${id}`).set('Authorization', `Bearer ${token}`);
    expect(del.status).toBe(200);
  });

  it('Viewer cannot create', async () => {
    const login = await request(app).post('/login').send({ username: 'bob', role: 'Viewer' });
    const token = login.body.token;
    const create = await request(app).post('/api/product').set('Authorization', `Bearer ${token}`).send({ name: 'X', price: 10 });
    expect(create.status).toBe(403);
  });
});
