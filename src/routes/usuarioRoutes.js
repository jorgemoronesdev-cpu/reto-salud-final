const express = require('express');
const c = require('../controllers/usuarioController');
const { reglasRol, reglasId, validarCampos } = require('../middleware/validar');

// server.js ya exige token y rol admin para todas estas rutas
const router = express.Router();

router.get('/', c.listarUsuarios);
router.put('/:id/rol', reglasId, reglasRol, validarCampos, c.cambiarRol);

module.exports = router;
