import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";
import Anthropic from "@anthropic-ai/sdk";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { db: { schema: "ia" } }
);
const claude = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const caso = process.argv[2];
if (!caso) {
  console.error('Uso: node --env-file=.env preguntar-coach.mjs "el caso del asesor"');
  process.exit(1);
}

// 1. Vector del caso (igual que en consultar.mjs)
const res = await ai.models.embedContent({
  model: "gemini-embedding-001",
  contents: caso,
  config: { outputDimensionality: 768, taskType: "RETRIEVAL_QUERY" },
});
const vector_consulta = res.embeddings[0].values;

// 2. Buscar los chunks más parecidos (igual que en consultar.mjs)
const { data: chunks, error } = await supabase.rpc("buscar_chunks", {
  vector_consulta,
  cuantos: 3,
});
if (error) {
  console.error("Error buscando:", error.message);
  process.exit(1);
}

// 3. Armar el prompt (lo mismo que armaste a mano en claude.ai)
const fragmentos = chunks
  .map((c, i) => `${i + 1}. ${c.texto}`)
  .join("\n\n");

const systemPrompt = `Eres el coach de ventas interno de Avance/Avanza Digital. Un analista te va a
describir una situación con un cliente o prospecto. Tu trabajo es ayudarlo a
manejarla, usando SOLO la información de los fragmentos de referencia que te
voy a dar — no inventes estrategias que no estén ahí.

Responde siempre en este formato:

**Diagnóstico**: qué objeciones o preocupaciones detectas en el caso.
**Estrategia**: una sola línea de acción clara, combinando lo relevante de
los fragmentos si hay más de una objeción.
**Frase sugerida**: algo que el analista pueda decir tal cual al cliente.
**Próximo paso**: qué hacer después de decir esa frase.

Si los fragmentos no cubren bien la situación, dilo claramente en vez de
inventar una estrategia.`;

const userMessage = `CASO DEL ANALISTA: "${caso}"

FRAGMENTOS DE REFERENCIA:

${fragmentos}`;

// 4. Llamar a Claude por la API (esto es lo único que falta probar)
const respuesta = await claude.messages.create({
  model: "claude-sonnet-5",
  max_tokens: 1024,
  system: systemPrompt,
  messages: [{ role: "user", content: userMessage }],
});

console.log("\n" + respuesta.content[0].text);