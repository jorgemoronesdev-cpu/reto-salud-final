const Paciente = require('../models/Paciente');

function tomarCampos(body) {
  const { nombre, edad, diagnostico, notas, medicamento } = body;
  return { nombre, edad, diagnostico, notas, medicamento };
}

// El admin ve todos los pacientes; el médico solo los que él creó
function filtroPorRol(usuario) {
  return usuario.rol === 'admin' ? {} : { creadoPor: usuario.id };
}

function escaparTexto(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function puedeVer(paciente, usuario) {
  return usuario.rol === 'admin' || String(paciente.creadoPor._id || paciente.creadoPor) === String(usuario.id);
}

// GET /api/pacientes?buscar=texto&pagina=1&limite=5
async function listarPacientes(req, res, next) {
  try {
    const filtro = filtroPorRol(req.usuario);

    const buscar = typeof req.query.buscar === 'string' ? req.query.buscar.trim() : '';
    if (buscar) {
      const texto = new RegExp(escaparTexto(buscar), 'i');
      filtro.$or = [{ nombre: texto }, { diagnostico: texto }];
    }

    const limite = Math.min(Math.max(parseInt(req.query.limite) || 5, 1), 50);
    const pagina = Math.max(parseInt(req.query.pagina) || 1, 1);

    const total = await Paciente.countDocuments(filtro);
    const datos = await Paciente.find(filtro)
      .populate('creadoPor', 'nombre')
      .sort({ createdAt: -1 })
      .skip((pagina - 1) * limite)
      .limit(limite);

    res.json({ datos, pagina, limite, total, totalPaginas: Math.max(Math.ceil(total / limite), 1) });
  } catch (error) {
    next(error);
  }
}

async function obtenerPaciente(req, res, next) {
  try {
    const paciente = await Paciente.findById(req.params.id).populate('creadoPor', 'nombre');
    if (!paciente) return res.status(404).json({ mensaje: 'Paciente no encontrado' });
    if (!puedeVer(paciente, req.usuario)) {
      return res.status(403).json({ mensaje: 'No tienes permiso para ver este paciente' });
    }
    res.json(paciente);
  } catch (error) {
    next(error);
  }
}

async function crearPaciente(req, res, next) {
  try {
    const paciente = await Paciente.create({ ...tomarCampos(req.body), creadoPor: req.usuario.id });
    res.status(201).json(paciente);
  } catch (error) {
    next(error);
  }
}

async function actualizarPaciente(req, res, next) {
  try {
    const paciente = await Paciente.findById(req.params.id);
    if (!paciente) return res.status(404).json({ mensaje: 'Paciente no encontrado' });
    if (!puedeVer(paciente, req.usuario)) {
      return res.status(403).json({ mensaje: 'No tienes permiso para modificar este paciente' });
    }

    paciente.set(tomarCampos(req.body));
    await paciente.save();
    res.json(paciente);
  } catch (error) {
    next(error);
  }
}

// Esta ruta solo la usa el admin (se protege en pacienteRoutes.js)
async function eliminarPaciente(req, res, next) {
  try {
    const paciente = await Paciente.findById(req.params.id);
    if (!paciente) return res.status(404).json({ mensaje: 'Paciente no encontrado' });

    await paciente.deleteOne();
    res.json({ mensaje: 'Paciente eliminado' });
  } catch (error) {
    next(error);
  }
}

module.exports = { listarPacientes, obtenerPaciente, crearPaciente, actualizarPaciente, eliminarPaciente };
