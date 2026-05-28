const pool = require('../config/db');

const agregarStock = async (req, res) => {
    const { id_producto, cantidad_agregada } = req.body;
    const id_usuario = req.usuario.id;

    const client = await pool.connect();
    
    try {
        await client.query('BEGIN');

        // 1. Obtener el ID del empleado
        const empRes = await client.query('SELECT id_empleado FROM empleado WHERE id_usuario = $1', [id_usuario]);
        const id_empleado = empRes.rows.length > 0 ? empRes.rows[0].id_empleado : null;

        // 2. Intentar sumar la cantidad si el producto ya existe en el inventario
        let invRes = await client.query(
            'UPDATE inventario SET cantidad = cantidad + $1 WHERE id_producto = $2 RETURNING id_inventario',
            [cantidad_agregada, id_producto]
        );

        let id_inventario;

        // NUEVA LÓGICA: Si no existía en la tabla inventario, lo insertamos desde cero
        if (invRes.rows.length === 0) {
            const insertRes = await client.query(
                'INSERT INTO inventario (id_producto, cantidad, fecha) VALUES ($1, $2, CURRENT_DATE) RETURNING id_inventario',
                [id_producto, cantidad_agregada]
            );
            id_inventario = insertRes.rows[0].id_inventario;
        } else {
            id_inventario = invRes.rows[0].id_inventario;
        }

        // 3. Registrar en entradasalida como 'Compra'
        const esRes = await client.query(
            `INSERT INTO entradasalida (id_producto, id_empleado, tipo, cantidad, fecha, motivo)
             VALUES ($1, $2, 'Compra', $3, CURRENT_TIMESTAMP, 'Ingreso manual de stock') RETURNING id_entradasalida`,
            [id_producto, id_empleado, cantidad_agregada]
        );
        const id_entradasalida = esRes.rows[0].id_entradasalida;

        // 4. Registrar en movimientos_inventario
        await client.query(
            `INSERT INTO movimientos_inventario (id_entradasalida, id_inventario, tipomovimiento, cantidad, fecha, observaciones)
             VALUES ($1, $2, 'Entrada', $3, CURRENT_DATE, 'Reabastecimiento de administrador')`,
            [id_entradasalida, id_inventario, cantidad_agregada]
        );

        await client.query('COMMIT');
        res.json({ mensaje: 'Stock agregado correctamente al inventario' });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al agregar stock:', error);
        res.status(400).json({ error: error.message || 'Error al procesar el ingreso de stock' });
    } finally {
        client.release();
    }
};

module.exports = { agregarStock };