const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const login = async (req, res) => {
    const { username, password } = req.body;

    try {
        // 1. Buscamos al usuario y su rol en la base de datos
        const result = await pool.query(`
            SELECT u.id_usuario, u.username, u.password, r.rolnombre as rol 
            FROM usuarios u
            INNER JOIN empleado e ON u.id_usuario = e.id_usuario
            INNER JOIN rol r ON e.id_rol = r.id_rol
            WHERE u.username = $1 AND u.estatus = 'activo'
        `, [username]);

        // 2. Si no existe o está inactivo, rechazamos
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Usuario no encontrado o inactivo' });
        }

        // 3. DECLARAMOS LA VARIABLE 'usuario' AQUÍ (Esto era lo que faltaba)
        const usuario = result.rows[0];

        // 4. Comparamos la contraseña usando bcrypt
        const passwordValida = await bcrypt.compare(password, usuario.password);

        if (!passwordValida) {
            return res.status(401).json({ error: 'Contraseña incorrecta' });
        }

        // 5. Generamos el Token JWT (Ahora sí encuentra la variable 'usuario')
        const token = jwt.sign(
            { id: usuario.id_usuario, rol: usuario.rol }, 
            process.env.JWT_SECRET, 
            { expiresIn: '8h' }
        );

        // 6. Respondemos con éxito
        res.json({
            mensaje: 'Login exitoso',
            token: token,
            usuario: {
                id: usuario.id_usuario,
                username: usuario.username,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error('Error en el login:', error);
        res.status(500).json({ error: 'Error interno del servidor al iniciar sesión' });
    }
};

module.exports = { login };