import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { db: { schema: "ia" } }
);

// Tu golden set: casos reales + qué chunk debería salir primero.
// El texto de "esperado" debe calzar con el inicio del chunk guardado.
const goldenSet = [
  { caso: "el cliente dice que no tiene plata para invertir ahorita", esperado: "Objeción de dinero" },
  { caso: "el cliente dice que está muy ocupado estos días", esperado: "Objeción de tiempo" },
  { caso: "el cliente no confía porque nunca escuchó de nosotros", esperado: "Objeción de desconfianza" },
  { caso: "el cliente dice que otra empresa le cobra menos", esperado: "Cliente que se va a la competencia" },
];

const K = 5;
let aciertos = 0;

for (const item of goldenSet) {
  const res = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: item.caso,
    config: { outputDimensionality: 768, taskType: "RETRIEVAL_QUERY" },
  });
  const vector_consulta = res.embeddings[0].values;

  const { data, error } = await supabase.rpc("buscar_chunks", {
    vector_consulta,
    cuantos: K,
  });

  if (error) {
    console.error("Error:", error.message);
    continue;
  }

  const titulos = data.map((f) => f.texto.split("\n")[0]);
  const ok = titulos.includes(item.esperado);
  if (ok) aciertos++;

  console.log(`\nCaso: "${item.caso}"`);
  console.log(`Esperado: ${item.esperado}`);
  console.log(`Trajo: ${titulos.join(" | ")}`);
  console.log(ok ? "✅ Acierto" : "❌ No lo trajo en el top " + K);
}

console.log(`\nResultado: ${aciertos} de ${goldenSet.length} casos acertaron en el top ${K}.`);