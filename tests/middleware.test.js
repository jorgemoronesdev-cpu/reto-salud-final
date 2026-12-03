const jwt = require('jsonwebtoken');
const { verificarToken, soloRoles } = require('../src/middleware/auth');
const manejarErrores = require('../src/middleware/errorHandler');

// Respuesta falsa para revisar qué código y mensaje se envían
function crearRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('verificarToken', () => {
  test('deja pasar con un token válido y guarda el usuario', () => {
    const token = jwt.sign({ id: '1', rol: 'medico' }, process.env.JWT_SECRET);
    const req = { headers: { authorization: 'Bearer ' + token } };
    const next = jest.fn();

    verificarToken(req, crearRes(), next);

    expect(next).toHaveBeenCalled();
    expect(req.usuario.rol).toBe('medico');
  });

  test('responde 401 si el token expiró', () => {
    const token = jwt.sign({ id: '1' }, process.env.JWT_SECRET, { expiresIn: -10 });
    const res = crearRes();
    verificarToken({ headers: { authorization: 'Bearer ' + token } }, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('responde 401 con un token firmado con otra clave', () => {
    const token = jwt.sign({ id: '1' }, 'otra_clave');
    const res = crearRes();
    verificarToken({ headers: { authorization: 'Bearer ' + token } }, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(401);
  });
});

describe('soloRoles', () => {
  test('deja pasar a un rol permitido', () => {
    const next = jest.fn();
    soloRoles('admin')({ usuario: { rol: 'admin' } }, crearRes(), next);
    expect(next).toHaveBeenCalled();
  });

  test('responde 403 a un rol no permitido', () => {
    const res = crearRes();
    soloRoles('admin')({ usuario: { rol: 'medico' } }, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(403);
  });
});

describe('manejarErrores', () => {
  test('convierte un error de duplicado en 409', () => {
    const res = crearRes();
    manejarErrores({ code: 11000 }, {}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(409);
  });

  test('convierte un CastError en 400', () => {
    const res = crearRes();
    manejarErrores({ name: 'CastError' }, {}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(400);
  });
});
