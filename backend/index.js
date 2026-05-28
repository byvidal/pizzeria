const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./src/config/db.js'); 
const authRoutes = require('./src/routes/authRoutes.js'); 
const productoRoutes = require('./src/routes/productoRoutes.js')
const pedidoRoutes = require('./src/routes/pedidoRoutes.js');
const auditoriaRoutes = require('./src/routes/auditoriaRoutes');
const inventarioRoutes = require('./src/routes/inventarioRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/auditoria', auditoriaRoutes);
app.use('/api/inventario', inventarioRoutes);

app.get('/', (req, res) => {
    res.send('API de Pizzería funcionando al 100%');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});