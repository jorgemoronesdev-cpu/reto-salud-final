const express = require('express');
const { buscarMedicamento } = require('../controllers/medicamentoController');

const router = express.Router();

router.get('/buscar', buscarMedicamento);

module.exports = router;
