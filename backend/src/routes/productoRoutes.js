const express = require('express');
const router = express.Router();
const { obtenerProductos, crearProducto } = require('../controllers/productoController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

// Cualquier usuario con un token válido puede ver los productos
router.get('/', verificarToken, obtenerProductos);

// Solo Admin y Gerente pueden crear productos
router.post('/', verificarToken, verificarRol(['Gerente']), crearProducto);

module.exports = router;