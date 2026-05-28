const pool = require('../config/db');

const obtenerLogs = async (req, res) => {
    try {
        // Obtenemos los últimos 100 movimientos ordenados por el más reciente
        const query = `
            SELECT id_log, usuario_db, tabla_afectada, operacion, fecha, data_nueva 
            FROM logs_auditoria 
            ORDER BY fecha DESC 
            LIMIT 100
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener auditoría:', error);
        res.status(500).json({ error: 'Error al cargar los registros de auditoría' });
    }
};

module.exports = { obtenerLogs };