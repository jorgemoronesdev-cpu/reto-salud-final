const { body, param, validationResult } = require('express-validator');

const reglasRegistro = [
  body('nombre').isString().trim().notEmpty().withMessage('El nombre es obligatorio'),
  body('correo').isEmail().withMessage('El correo no es válido'),
  body('password').isString().isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres')
];

const reglasLogin = [
  body('correo').isEmail().withMessage('El correo no es válido'),
  body('password').isString().notEmpty().withMessage('La contraseña es obligatoria')
];

const reglasPaciente = [
  body('nombre').isString().trim().notEmpty().withMessage('El nombre es obligatorio'),
  body('edad').isInt({ min: 0, max: 120 }).withMessage('La edad debe ser un número entre 0 y 120'),
  body('diagnostico').isString().trim().notEmpty().withMessage('El diagnóstico es obligatorio'),
  body('notas').optional().isString().isLength({ max: 500 }).withMessage('Las notas no pueden pasar de 500 caracteres'),
  body('medicamento').optional().isString().isLength({ max: 100 }).withMessage('El medicamento es demasiado largo')
];

const reglasRol = [body('rol').isIn(['admin', 'medico']).withMessage('El rol debe ser admin o medico')];

const reglasId = [param('id').isMongoId().withMessage('El id no es válido')];

function validarCampos(req, res, next) {
  const resultado = validationResult(req);
  if (!resultado.isEmpty()) {
    const errores = resultado.array().map((e) => e.msg);
    return res.status(400).json({ mensaje: errores[0], errores });
  }
  next();
}

module.exports = { reglasRegistro, reglasLogin, reglasPaciente, reglasRol, reglasId, validarCampos };
