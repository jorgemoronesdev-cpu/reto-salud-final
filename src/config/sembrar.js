const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const Paciente = require('../models/Paciente');

// Crea el administrador (con los datos del .env) y tres pacientes de ejemplo la primera vez
async function sembrar() {
  const { ADMIN_NOMBRE, ADMIN_CORREO, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_CORREO || !ADMIN_PASSWORD) return;

  let admin = await Usuario.findOne({ correo: ADMIN_CORREO.toLowerCase() });
  if (!admin) {
    const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
    admin = await Usuario.create({
      nombre: ADMIN_NOMBRE || 'Administrador',
      correo: ADMIN_CORREO,
      password,
      rol: 'admin'
    });
  }

  if ((await Paciente.countDocuments()) === 0) {
    await Paciente.create([
      { nombre: 'Nahomi Ramirez', edad: 29, diagnostico: 'Migraña', notas: 'Revisión en un mes', medicamento: 'ibuprofen', creadoPor: admin._id },
      { nombre: 'Juan Perez', edad: 54, diagnostico: 'Hipertensión', notas: 'Controlar presión', medicamento: 'losartan', creadoPor: admin._id },
      { nombre: 'Carlos Sanchez', edad: 41, diagnostico: 'Gastritis', notas: 'Evitar irritantes', medicamento: 'omeprazole', creadoPor: admin._id }
    ]);
  }
}

module.exports = sembrar;
