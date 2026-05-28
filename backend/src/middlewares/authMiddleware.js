const jwt = require('jsonwebtoken');

// 1. Verifica que el usuario tenga una sesión activa (Token válido)
const verificarToken = (req, res, next) => {
    const token = req.header('Authorization');

    if (!token) {
        return res.status(401).json({ error: 'Acceso denegado. No hay token de autenticación.' });
    }

    try {
        // Normalmente el token se envía en el formato: "Bearer eyJhbGciOi..."
        const tokenLimpio = token.replace('Bearer ', '');
        
        // Verificamos el token con la misma clave secreta del .env
        const verificado = jwt.verify(tokenLimpio, process.env.JWT_SECRET);
        
        // Guardamos los datos del usuario (id, username, rol) en la petición
        req.usuario = verificado; 
        
        next(); // Todo está bien, lo dejamos pasar a la ruta
    } catch (error) {
        res.status(400).json({ error: 'Token expirado o no válido.' });
    }
};

// 2. Verifica que el usuario tenga el rol adecuado para la acción
const verificarRol = (rolesPermitidos) => {
    return (req, res, next) => {
        // Permitimos el acceso si el rol del usuario está en la lista de permitidos
        // O si es 'Admin' (el Admin siempre debería tener acceso a todo)
        if (!rolesPermitidos.includes(req.usuario.rol) && req.usuario.rol !== 'Administrador') {
            return res.status(403).json({ 
                error: `Acceso denegado. Requiere uno de estos roles: ${rolesPermitidos.join(', ')}` 
            });
        }
        next(); // Tiene el rol correcto, lo dejamos pasar
    };
};

module.exports = { verificarToken, verificarRol };