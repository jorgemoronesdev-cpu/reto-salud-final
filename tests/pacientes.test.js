const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/db', () => jest.fn().mockResolvedValue());
jest.mock('../src/models/Paciente');

const Paciente = require('../src/models/Paciente');
const app = require('../server');

const ID = '64b7f0f0f0f0f0f0f0f0f0f0';
const tokenMedico = jwt.sign({ id: 'medico1', nombre: 'Dr. Ana', rol: 'medico' }, process.env.JWT_SECRET);
const tokenAdmin = jwt.sign({ id: 'admin1', nombre: 'Jorge', rol: 'admin' }, process.env.JWT_SECRET);
const medico = { Authorization: 'Bearer ' + tokenMedico };
const admin = { Authorization: 'Bearer ' + tokenAdmin };
const datosValidos = { nombre: 'Juan Perez', edad: 54, diagnostico: 'Hipertensión' };

// Simula la cadena find().populate().sort().skip().limit() de Mongoose
function simularLista(pacientes) {
  const limit = jest.fn().mockResolvedValue(pacientes);
  const skip = jest.fn().mockReturnValue({ limit });
  const sort = jest.fn().mockReturnValue({ skip });
  Paciente.find.mockReturnValue({ populate: () => ({ sort }) });
  Paciente.countDocuments.mockResolvedValue(pacientes.length);
  return { skip, limit };
}

beforeEach(() => jest.clearAllMocks());

describe('Protección con JWT', () => {
  test('sin token responde 401', async () => {
    const res = await request(app).get('/api/pacientes');
    expect(res.status).toBe(401);
  });

  test('con token falso responde 401', async () => {
    const res = await request(app).get('/api/pacientes').set('Authorization', 'Bearer falso');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/pacientes (filtro y paginación)', () => {
  test('el médico solo consulta sus propios pacientes', async () => {
    simularLista([{ nombre: 'Juan' }]);
    const res = await request(app).get('/api/pacientes').set(medico);

    expect(res.status).toBe(200);
    expect(Paciente.find.mock.calls[0][0]).toEqual({ creadoPor: 'medico1' });
  });

  test('el admin consulta todos los pacientes', async () => {
    simularLista([{ nombre: 'Juan' }]);
    await request(app).get('/api/pacientes').set(admin);
    expect(Paciente.find.mock.calls[0][0]).toEqual({});
  });

  test('filtra por texto con ?buscar=', async () => {
    simularLista([]);
    await request(app).get('/api/pacientes?buscar=juan').set(admin);
    expect(Paciente.find.mock.calls[0][0].$or).toHaveLength(2);
  });

  test('pagina con ?pagina=2&limite=3', async () => {
    const { skip, limit } = simularLista([]);
    const res = await request(app).get('/api/pacientes?pagina=2&limite=3').set(admin);

    expect(skip).toHaveBeenCalledWith(3);
    expect(limit).toHaveBeenCalledWith(3);
    expect(res.body.pagina).toBe(2);
  });

  test('seguridad: ignora filtros que no son texto', async () => {
    simularLista([]);
    await request(app).get('/api/pacientes?buscar[$ne]=x').set(admin);
    expect(Paciente.find.mock.calls[0][0]).toEqual({});
  });
});

describe('GET /api/pacientes/:id', () => {
  test('id inválido responde 400', async () => {
    const res = await request(app).get('/api/pacientes/abc').set(admin);
    expect(res.status).toBe(400);
  });

  test('paciente inexistente responde 404', async () => {
    Paciente.findById.mockReturnValue({ populate: () => Promise.resolve(null) });
    const res = await request(app).get('/api/pacientes/' + ID).set(admin);
    expect(res.status).toBe(404);
  });

  test('el médico no puede ver un paciente de otro médico (403)', async () => {
    Paciente.findById.mockReturnValue({ populate: () => Promise.resolve({ creadoPor: { _id: 'otro' } }) });
    const res = await request(app).get('/api/pacientes/' + ID).set(medico);
    expect(res.status).toBe(403);
  });

  test('el médico ve su propio paciente (200)', async () => {
    Paciente.findById.mockReturnValue({ populate: () => Promise.resolve({ nombre: 'Juan', creadoPor: { _id: 'medico1' } }) });
    const res = await request(app).get('/api/pacientes/' + ID).set(medico);
    expect(res.status).toBe(200);
  });
});

describe('POST /api/pacientes', () => {
  test('crea un paciente (201) ligado al usuario', async () => {
    Paciente.create.mockImplementation(async (datos) => datos);
    const res = await request(app).post('/api/pacientes').set(medico).send(datosValidos);

    expect(res.status).toBe(201);
    expect(Paciente.create.mock.calls[0][0].creadoPor).toBe('medico1');
  });

  test('rechaza una edad fuera de rango (400)', async () => {
    const res = await request(app).post('/api/pacientes').set(medico).send({ ...datosValidos, edad: 200 });
    expect(res.status).toBe(400);
  });

  test('rechaza un diagnóstico vacío (400)', async () => {
    const res = await request(app).post('/api/pacientes').set(medico).send({ ...datosValidos, diagnostico: '' });
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/pacientes/:id', () => {
  test('el dueño actualiza su paciente (200)', async () => {
    const paciente = { creadoPor: 'medico1', set: jest.fn(), save: jest.fn() };
    Paciente.findById.mockResolvedValue(paciente);

    const res = await request(app).put('/api/pacientes/' + ID).set(medico).send(datosValidos);

    expect(res.status).toBe(200);
    expect(paciente.save).toHaveBeenCalled();
  });

  test('el admin puede actualizar cualquier paciente', async () => {
    const paciente = { creadoPor: 'medico1', set: jest.fn(), save: jest.fn() };
    Paciente.findById.mockResolvedValue(paciente);
    const res = await request(app).put('/api/pacientes/' + ID).set(admin).send(datosValidos);
    expect(res.status).toBe(200);
  });

  test('otro médico recibe 403', async () => {
    Paciente.findById.mockResolvedValue({ creadoPor: 'otro', set: jest.fn(), save: jest.fn() });
    const res = await request(app).put('/api/pacientes/' + ID).set(medico).send(datosValidos);
    expect(res.status).toBe(403);
  });

  test('paciente inexistente responde 404', async () => {
    Paciente.findById.mockResolvedValue(null);
    const res = await request(app).put('/api/pacientes/' + ID).set(medico).send(datosValidos);
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/pacientes/:id', () => {
  test('el médico no puede eliminar (403)', async () => {
    const res = await request(app).delete('/api/pacientes/' + ID).set(medico);
    expect(res.status).toBe(403);
    expect(Paciente.findById).not.toHaveBeenCalled();
  });

  test('el admin elimina un paciente (200)', async () => {
    const paciente = { deleteOne: jest.fn() };
    Paciente.findById.mockResolvedValue(paciente);

    const res = await request(app).delete('/api/pacientes/' + ID).set(admin);

    expect(res.status).toBe(200);
    expect(paciente.deleteOne).toHaveBeenCalled();
  });

  test('el admin recibe 404 si no existe', async () => {
    Paciente.findById.mockResolvedValue(null);
    const res = await request(app).delete('/api/pacientes/' + ID).set(admin);
    expect(res.status).toBe(404);
  });
});

describe('Errores generales', () => {
  test('ruta inexistente responde 404', async () => {
    const res = await request(app).get('/api/no-existe').set(admin);
    expect(res.status).toBe(404);
  });

  test('JSON roto responde 400', async () => {
    const res = await request(app).post('/api/pacientes').set(admin).set('Content-Type', 'application/json').send('{roto');
    expect(res.status).toBe(400);
  });

  test('error de base de datos responde 500 sin detalles', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    Paciente.countDocuments.mockRejectedValue(new Error('fallo interno'));

    const res = await request(app).get('/api/pacientes').set(admin);

    expect(res.status).toBe(500);
    expect(res.body.mensaje).toBe('Error interno del servidor');
  });
});
