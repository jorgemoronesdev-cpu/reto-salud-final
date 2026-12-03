const request = require('supertest');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Se reemplaza la base de datos por funciones falsas para probar sin MongoDB
jest.mock('../src/config/db', () => jest.fn().mockResolvedValue());
jest.mock('../src/models/Usuario');

const Usuario = require('../src/models/Usuario');
const app = require('../server');

beforeEach(() => jest.clearAllMocks());

describe('POST /api/auth/register', () => {
  test('registra un usuario nuevo (201)', async () => {
    Usuario.findOne.mockResolvedValue(null);
    Usuario.create.mockResolvedValue({ _id: '1', nombre: 'Ana', correo: 'ana@mail.com', rol: 'medico' });

    const res = await request(app).post('/api/auth/register').send({ nombre: 'Ana', correo: 'ana@mail.com', password: '123456' });

    expect(res.status).toBe(201);
    expect(Usuario.create.mock.calls[0][0].password).not.toBe('123456');
  });

  test('seguridad: no permite registrarse como admin', async () => {
    Usuario.findOne.mockResolvedValue(null);
    Usuario.create.mockResolvedValue({ _id: '1', nombre: 'Ana', correo: 'ana@mail.com', rol: 'medico' });

    await request(app).post('/api/auth/register').send({ nombre: 'Ana', correo: 'ana@mail.com', password: '123456', rol: 'admin' });

    expect(Usuario.create.mock.calls[0][0].rol).toBe('medico');
  });

  test('rechaza datos inválidos (400)', async () => {
    const res = await request(app).post('/api/auth/register').send({ nombre: '', correo: 'mal', password: '1' });
    expect(res.status).toBe(400);
  });

  test('rechaza un correo repetido (409)', async () => {
    Usuario.findOne.mockResolvedValue({ _id: '1' });
    const res = await request(app).post('/api/auth/register').send({ nombre: 'Ana', correo: 'ana@mail.com', password: '123456' });
    expect(res.status).toBe(409);
  });
});

describe('POST /api/auth/login', () => {
  test('devuelve un token con el rol del usuario', async () => {
    const hash = await bcrypt.hash('123456', 10);
    Usuario.findOne.mockResolvedValue({ _id: '1', nombre: 'Ana', rol: 'admin', password: hash });

    const res = await request(app).post('/api/auth/login').send({ correo: 'ana@mail.com', password: '123456' });

    expect(res.status).toBe(200);
    const datos = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(datos.rol).toBe('admin');
  });

  test('rechaza una contraseña incorrecta (401)', async () => {
    Usuario.findOne.mockResolvedValue({ _id: '1', nombre: 'Ana', rol: 'medico', password: 'otro_hash' });
    const res = await request(app).post('/api/auth/login').send({ correo: 'ana@mail.com', password: 'mala' });
    expect(res.status).toBe(401);
  });

  test('rechaza un usuario que no existe (401)', async () => {
    Usuario.findOne.mockResolvedValue(null);
    const res = await request(app).post('/api/auth/login').send({ correo: 'x@mail.com', password: '123456' });
    expect(res.status).toBe(401);
  });

  test('seguridad: rechaza objetos en lugar de texto (inyección NoSQL)', async () => {
    const res = await request(app).post('/api/auth/login').send({ correo: { $gt: '' }, password: { $gt: '' } });
    expect(res.status).toBe(400);
    expect(Usuario.findOne).not.toHaveBeenCalled();
  });
});

describe('POST /api/auth/logout', () => {
  test('cierra sesión con token válido', async () => {
    const token = jwt.sign({ id: '1', rol: 'medico' }, process.env.JWT_SECRET);
    const res = await request(app).post('/api/auth/logout').set('Authorization', 'Bearer ' + token);
    expect(res.status).toBe(200);
  });

  test('exige token (401)', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(401);
  });
});
