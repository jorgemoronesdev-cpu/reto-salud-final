const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/db', () => jest.fn().mockResolvedValue());
jest.mock('../src/models/Usuario');

const Usuario = require('../src/models/Usuario');
const app = require('../server');

const ID = '64b7f0f0f0f0f0f0f0f0f0f0';
const medico = { Authorization: 'Bearer ' + jwt.sign({ id: 'medico1', rol: 'medico' }, process.env.JWT_SECRET) };
const admin = { Authorization: 'Bearer ' + jwt.sign({ id: 'admin1', rol: 'admin' }, process.env.JWT_SECRET) };

beforeEach(() => jest.clearAllMocks());

describe('Rutas de usuarios (solo admin)', () => {
  test('el médico no puede listar usuarios (403)', async () => {
    const res = await request(app).get('/api/usuarios').set(medico);
    expect(res.status).toBe(403);
  });

  test('sin token responde 401', async () => {
    const res = await request(app).get('/api/usuarios');
    expect(res.status).toBe(401);
  });

  test('el admin lista los usuarios sin contraseñas', async () => {
    const sort = jest.fn().mockResolvedValue([{ nombre: 'Ana' }]);
    const select = jest.fn().mockReturnValue({ sort });
    Usuario.find.mockReturnValue({ select });

    const res = await request(app).get('/api/usuarios').set(admin);

    expect(res.status).toBe(200);
    expect(select).toHaveBeenCalledWith('-password');
  });
});

describe('PUT /api/usuarios/:id/rol', () => {
  test('el médico no puede cambiar roles (403)', async () => {
    const res = await request(app).put('/api/usuarios/' + ID + '/rol').set(medico).send({ rol: 'admin' });
    expect(res.status).toBe(403);
  });

  test('el admin cambia el rol de otro usuario', async () => {
    const usuario = { rol: 'medico', save: jest.fn() };
    Usuario.findById.mockReturnValue({ select: () => Promise.resolve(usuario) });

    const res = await request(app).put('/api/usuarios/' + ID + '/rol').set(admin).send({ rol: 'admin' });

    expect(res.status).toBe(200);
    expect(usuario.rol).toBe('admin');
  });

  test('rechaza un rol inválido (400)', async () => {
    const res = await request(app).put('/api/usuarios/' + ID + '/rol').set(admin).send({ rol: 'superjefe' });
    expect(res.status).toBe(400);
  });

  test('el admin no puede cambiar su propio rol (400)', async () => {
    const miId = '64b7f0f0f0f0f0f0f0f0f0aa';
    const token = jwt.sign({ id: miId, rol: 'admin' }, process.env.JWT_SECRET);
    const res = await request(app).put('/api/usuarios/' + miId + '/rol').set('Authorization', 'Bearer ' + token).send({ rol: 'medico' });
    expect(res.status).toBe(400);
  });

  test('usuario inexistente responde 404', async () => {
    Usuario.findById.mockReturnValue({ select: () => Promise.resolve(null) });
    const res = await request(app).put('/api/usuarios/' + ID + '/rol').set(admin).send({ rol: 'medico' });
    expect(res.status).toBe(404);
  });
});
