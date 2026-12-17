// Vectores inventados: [urgencia, dinero, confianza]
const frases = {
  "No tengo tiempo":        [0.9, 0.1, 0.1],
  "Estoy muy ocupado":      [0.8, 0.1, 0.2],
  "Está muy caro":          [0.1, 0.9, 0.2],
  "No confío en ustedes":   [0.1, 0.2, 0.9],
};

function coseno(a, b) {
  const punto = a.reduce((s, x, i) => s + x * b[i], 0);
  const norma = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
  return punto / (norma(a) * norma(b));
}

const consulta = frases["No tengo tiempo"];
for (const [texto, vec] of Object.entries(frases)) {
  console.log(texto.padEnd(24), coseno(consulta, vec).toFixed(3));
}
