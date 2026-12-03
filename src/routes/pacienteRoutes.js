const express = require('express');
const c = require('../controllers/pacienteController');
const { soloRoles } = require('../middleware/auth');
const { reglasPaciente, reglasId, validarCampos } = require('../middleware/validar');

// El token ya se verifica en server.js para todas estas rutas
const router = express.Router();

router.get('/', c.listarPacientes);
router.get('/:id', reglasId, validarCampos, c.obtenerPaciente);
router.post('/', reglasPaciente, validarCampos, c.crearPaciente);
router.put('/:id', reglasId, reglasPaciente, validarCampos, c.actualizarPaciente);
router.delete('/:id', soloRoles('admin'), reglasId, validarCampos, c.eliminarPaciente);

module.exports = router;
