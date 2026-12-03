const express = require('express');
const { registrar, iniciarSesion, cerrarSesion } = require('../controllers/authController');
const { verificarToken } = require('../middleware/auth');
const { reglasRegistro, reglasLogin, validarCampos } = require('../middleware/validar');

const router = express.Router();

router.post('/register', reglasRegistro, validarCampos, registrar);
router.post('/login', reglasLogin, validarCampos, iniciarSesion);
router.post('/logout', verificarToken, cerrarSesion);

module.exports = router;
