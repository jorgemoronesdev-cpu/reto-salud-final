const mongoose = require('mongoose');

const pacienteSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    edad: { type: Number, required: true, min: 0, max: 120 },
    diagnostico: { type: String, required: true, trim: true },
    notas: { type: String, trim: true, default: '' },
    medicamento: { type: String, trim: true, default: '' },
    creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Paciente', pacienteSchema);
