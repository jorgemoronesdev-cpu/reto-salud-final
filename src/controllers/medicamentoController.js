// Consulta la API pública openFDA (sin clave) para obtener información de un medicamento
const URL_API = 'https://api.fda.gov/drug/label.json';

function recortar(texto, largo = 400) {
  if (!texto) return '';
  return texto.length > largo ? texto.slice(0, largo) + '...' : texto;
}

async function buscarMedicamento(req, res) {
  const nombre = typeof req.query.nombre === 'string' ? req.query.nombre.trim() : '';

  if (nombre.length < 3 || !/^[a-zA-Z0-9 \-]+$/.test(nombre)) {
    return res.status(400).json({ mensaje: 'Escribe el nombre genérico del medicamento (mínimo 3 letras, sin símbolos)' });
  }

  const url = new URL(URL_API);
  url.searchParams.set('search', `openfda.generic_name:"${nombre}"`);
  url.searchParams.set('limit', '1');

  let respuesta;
  try {
    respuesta = await fetch(url, { signal: AbortSignal.timeout(6000) });
  } catch (error) {
    return res.status(504).json({ mensaje: 'No se pudo conectar con el servicio externo (openFDA). Intenta más tarde' });
  }

  if (respuesta.status === 404) {
    return res.status(404).json({ mensaje: 'No se encontró información para ese medicamento' });
  }
  if (!respuesta.ok) {
    return res.status(502).json({ mensaje: 'El servicio externo respondió con un error' });
  }

  const datos = await respuesta.json();
  const item = datos.results && datos.results[0];
  if (!item) {
    return res.status(404).json({ mensaje: 'No se encontró información para ese medicamento' });
  }

  const openfda = item.openfda || {};
  res.json({
    nombreGenerico: (openfda.generic_name || [nombre])[0],
    marca: (openfda.brand_name || ['No disponible'])[0],
    fabricante: (openfda.manufacturer_name || ['No disponible'])[0],
    uso: recortar((item.indications_and_usage || item.purpose || [''])[0]),
    advertencias: recortar((item.warnings || [''])[0]),
    fuente: 'openFDA (api.fda.gov)'
  });
}

module.exports = { buscarMedicamento };
