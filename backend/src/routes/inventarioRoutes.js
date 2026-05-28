const express = require('express');
const router = express.Router();
const { agregarStock } = require('../controllers/inventarioController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

// Solo Administradores y Gerentes pueden añadir stock
router.post('/agregar', verificarToken, verificarRol(['Administrador', 'Gerente']), agregarStock);

module.exports = router;