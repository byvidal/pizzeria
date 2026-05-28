const pool = require('../config/db');

// Obtener pedidos
const obtenerPedidos = async (req, res) => {
    try {
        const query = `
            SELECT id, fecha_pedido, estado, direccion_entrega, total 
            FROM core_pedido 
            WHERE estado IN ('pendiente', 'En Preparación') 
            ORDER BY fecha_pedido DESC
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener pedidos:', error);
        res.status(500).json({ error: 'Error al cargar los pedidos' });
    }
};

// Crear pedido con descuento automático de inventario
const crearPedido = async (req, res) => {
    // Ahora también recibimos "detalles" (los productos que el cliente compró)
    const { direccion_entrega, total, cliente_id, zona_id, detalles } = req.body;
    const id_usuario = req.usuario.id; // Lo obtenemos del token gracias al middleware

    // Obtenemos un cliente exclusivo del pool para manejar la transacción
    const client = await pool.connect();

    try {
        await client.query('BEGIN'); // Iniciamos la transacción

        // 1. Necesitamos el id_empleado para enviarlo al procedimiento almacenado
        const empleadoRes = await client.query('SELECT id_empleado FROM empleado WHERE id_usuario = $1', [id_usuario]);
        if (empleadoRes.rows.length === 0) {
            throw new Error('El usuario logueado no tiene un empleado asociado.');
        }
        const id_empleado = empleadoRes.rows[0].id_empleado;

        // 2. Insertar el encabezado del pedido
        const queryPedido = `
            INSERT INTO core_pedido (fecha_pedido, estado, direccion_entrega, total, cliente_id, zona_id) 
            VALUES (NOW(), 'pendiente', $1, $2, $3, $4) RETURNING *
        `;
        const resultPedido = await client.query(queryPedido, [direccion_entrega, total, cliente_id, zona_id]);
        const nuevoPedido = resultPedido.rows[0];

        // 3. Recorrer los productos del pedido y ejecutar el SP de inventario
        if (detalles && detalles.length > 0) {
            for (let item of detalles) {
                // Ejecutamos tu Stored Procedure por cada producto
                // Parámetros de tu SP: p_id_producto, p_cantidad_solicitada, p_id_empleado
                await client.query('CALL sp_descontar_inventario_seguro($1, $2, $3)', [
                    item.id_producto,
                    item.cantidad,
                    id_empleado
                ]);
            }
        }

        await client.query('COMMIT'); // Si todo salió bien, guardamos definitivamente

        res.status(201).json({
            mensaje: 'Pedido registrado e inventario descontado con éxito',
            pedido: nuevoPedido
        });

    } catch (error) {
        await client.query('ROLLBACK'); // Si algo falla (ej. stock insuficiente), revertimos TODO
        console.error('Error en la transacción del pedido:', error);
        res.status(400).json({ error: error.message || 'Error al procesar el pedido o inventario insuficiente' });
    } finally {
        client.release(); // Devolvemos la conexión al pool
    }
};

// Actualizar el estado de un pedido (Para los Cocineros)
const actualizarEstadoPedido = async (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;

    try {
        const query = 'UPDATE core_pedido SET estado = $1 WHERE id = $2 RETURNING *';
        const result = await pool.query(query, [estado, id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Pedido no encontrado' });
        }

        res.json({
            mensaje: 'Estado actualizado',
            pedido: result.rows[0]
        });
    } catch (error) {
        console.error('Error al actualizar estado:', error);
        res.status(500).json({ error: 'Error al actualizar el pedido' });
    }
};

// Asegúrate de exportar la nueva función agregándola aquí:
module.exports = { obtenerPedidos, crearPedido, actualizarEstadoPedido };
