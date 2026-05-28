const express = require('express');
const router = express.Router();
// Importamos la nueva función
const { obtenerPedidos, crearPedido, actualizarEstadoPedido } = require('../controllers/pedidoController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

router.get('/', verificarToken, verificarRol(['Cocinero', 'Cajero', 'Gerente', 'Administrador']), obtenerPedidos);
router.post('/', verificarToken, verificarRol(['Cajero', 'Gerente', 'Administrador']), crearPedido);

// NUEVA RUTA: Actualizar estado
router.put('/:id/estado', verificarToken, verificarRol(['Cocinero', 'Gerente', 'Administrador']), actualizarEstadoPedido);

module.exports = router;