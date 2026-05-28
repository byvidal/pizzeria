const pool = require('../config/db');

// Leer productos (GET) - Accesible para todos los logueados
const obtenerProductos = async (req, res) => {
    try {
        // Consultamos la tabla core_producto de tu base de datos
        const result = await pool.query('SELECT * FROM core_producto ORDER BY id ASC');
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.status(500).json({ error: 'Error al obtener los productos' });
    }
};

// Crear producto (POST) - Solo para Admin/Gerente
const crearProducto = async (req, res) => {
    const { nombre, descripcion, precio, activo } = req.body;

    try {
        const query = `
            INSERT INTO core_producto (nombre, descripcion, precio, activo) 
            VALUES ($1, $2, $3, $4) RETURNING *
        `;
        const values = [nombre, descripcion, precio, activo];
        
        const result = await pool.query(query, values);
        res.status(201).json({
            mensaje: 'Producto creado exitosamente',
            producto: result.rows[0]
        });
    } catch (error) {
        console.error('Error al crear producto:', error);
        res.status(500).json({ error: 'Error al guardar el producto' });
    }
};

module.exports = { obtenerProductos, crearProducto };