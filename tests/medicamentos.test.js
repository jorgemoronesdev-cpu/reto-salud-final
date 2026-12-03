const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/db', () => jest.fn().mockResolvedValue());

const app = require('../server');

const auth = { Authorization: 'Bearer ' + jwt.sign({ id: 'medico1', rol: 'medico' }, process.env.JWT_SECRET) };

// Se reemplaza fetch para no depender de internet ni de openFDA
const respuestaApi = {
  results: [{
    openfda: { generic_name: ['IBUPROFEN'], brand_name: ['Advil'], manufacturer_name: ['Pfizer'] },
    indications_and_usage: ['Temporarily relieves minor aches and pains.'],
    warnings: ['Stomach bleeding warning.']
  }]
};

afterEach(() => jest.restoreAllMocks());

describe('GET /api/medicamentos/buscar (API externa)', () => {
  test('exige token (401)', async () => {
    const res = await request(app).get('/api/medicamentos/buscar?nombre=ibuprofen');
    expect(res.status).toBe(401);
  });

  test('rechaza nombres muy cortos o con símbolos (400)', async () => {
    const corto = await request(app).get('/api/medicamentos/buscar?nombre=ab').set(auth);
    const simbolos = await request(app).get('/api/medicamentos/buscar?nombre=a%22%20OR%20b').set(auth);
    expect(corto.status).toBe(400);
    expect(simbolos.status).toBe(400);
  });

  test('devuelve la información del medicamento (200)', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => respuestaApi });

    const res = await request(app).get('/api/medicamentos/buscar?nombre=ibuprofen').set(auth);

    expect(res.status).toBe(200);
    expect(res.body.marca).toBe('Advil');
    expect(String(global.fetch.mock.calls[0][0])).toContain('api.fda.gov');
  });

  test('responde 404 si el medicamento no existe', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 404 });
    const res = await request(app).get('/api/medicamentos/buscar?nombre=noexiste').set(auth);
    expect(res.status).toBe(404);
  });

  test('responde 502 si la API externa falla', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });
    const res = await request(app).get('/api/medicamentos/buscar?nombre=ibuprofen').set(auth);
    expect(res.status).toBe(502);
  });

  test('responde 504 si no hay conexión con la API externa', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('sin red'));
    const res = await request(app).get('/api/medicamentos/buscar?nombre=ibuprofen').set(auth);
    expect(res.status).toBe(504);
  });
});
