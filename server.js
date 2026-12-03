require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const path = require('path');
const conectarDB = require('./src/config/db');
const authRoutes = require('./src/routes/authRoutes');
const pacienteRoutes = require('./src/routes/pacienteRoutes');
const usuarioRoutes = require('./src/routes/usuarioRoutes');
const medicamentoRoutes = require('./src/routes/medicamentoRoutes');
const { verificarToken, soloRoles } = require('./src/middleware/auth');
const manejarErrores = require('./src/middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
// El frontend (React) ya compilado vive en la carpeta public
app.use(express.static(path.join(__dirname, 'public')));

// Conecta a MongoDB antes de atender cualquier ruta de la API
app.use('/api', async (req, res, next) => {
  try {
    await conectarDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/pacientes', verificarToken, pacienteRoutes);
app.use('/api/medicamentos', verificarToken, medicamentoRoutes);
app.use('/api/usuarios', verificarToken, soloRoles('admin'), usuarioRoutes);

app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

app.use(manejarErrores);

// Solo se abre el puerto con "npm start" (en Vercel no)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  conectarDB()
    .then(() => app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`)))
    .catch((error) => {
      console.error('No se pudo conectar a MongoDB:', error.message);
      process.exit(1);
    });
}

module.exports = app;
