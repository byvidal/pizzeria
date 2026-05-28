const express = require('express');
const router = express.Router();
const { obtenerLogs } = require('../controllers/auditoriaController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

// Solo Gerentes y Administradores pueden ver el historial
router.get('/', verificarToken, verificarRol(['Gerente', 'Administrador']), obtenerLogs);

module.exports = router;