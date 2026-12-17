import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { db: { schema: "ia" } }
);

// El caso lo escribes al correr el script, entre comillas
const caso = process.argv[2];
if (!caso) {
  console.error('Uso: node --env-file=.env consultar.mjs "el caso del asesor"');
  process.exit(1);
}

// 1. Vector del caso, en modo RETRIEVAL_QUERY (distinto al de los chunks)
const res = await ai.models.embedContent({
  model: "gemini-embedding-001",
  contents: caso,
  config: { outputDimensionality: 768, taskType: "RETRIEVAL_QUERY" },
});
const vector_consulta = res.embeddings[0].values;

// 2. Buscar los chunks más parecidos con la función que creamos
const { data, error } = await supabase.rpc("buscar_chunks", {
  vector_consulta,
  cuantos: 5,
});

if (error) {
  console.error("Error buscando:", error.message);
  process.exit(1);
}

console.log(`\nCaso: "${caso}"\n`);
data.forEach((fila, i) => {
  console.log(`${i + 1}. (${fila.similitud.toFixed(3)}) ${fila.texto.split("\n")[0]}`);
});