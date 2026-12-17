import { readFileSync } from "node:fs";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { db: { schema: "ia" } }
);

// 1. Leer el manual y partirlo en chunks, igual que chunker.mjs
const manual = readFileSync("manual.txt", "utf-8");
// .slice(1) descarta lo anterior al primer "## " (el título del documento)
const bloques = manual.split(/^## /m).slice(1).filter((b) => b.trim() !== "");

const chunks = bloques.map((bloque) => {
  const lineas = bloque.trim().split("\n");
  const titulo = lineas[0].trim();
  const lineaEtiquetas = lineas.find((l) => l.startsWith("Etiquetas:"));

  let etiquetas = {};
  if (lineaEtiquetas) {
    lineaEtiquetas.replace("Etiquetas:", "").split(";").forEach((par) => {
      const [clave, valor] = par.split("=").map((s) => s.trim());
      if (clave && valor) etiquetas[clave] = valor;
    });
  }

  const cuerpo = lineas
    .filter((l) => l !== lineas[0] && !l.startsWith("Etiquetas:"))
    .join("\n")
    .trim();

  return { texto: `${titulo}\n${cuerpo}`, etiquetas };
});

console.log(`Se encontraron ${chunks.length} chunks en manual.txt`);

// 2. Para cada chunk: pedir su vector a Gemini y guardarlo en Supabase
for (const chunk of chunks) {
  const res = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: chunk.texto,
    config: { outputDimensionality: 768, taskType: "RETRIEVAL_DOCUMENT" },
  });
  const vector = res.embeddings[0].values;

  const { error } = await supabase.from("playbook_fragmentos").insert({
    documento_id: "manual.txt",
    texto: chunk.texto,
    etiquetas: chunk.etiquetas,
    modelo_embedding: "gemini-embedding-001",
    vector,
  });

  if (error) {
    console.error("Error guardando chunk:", error.message);
  } else {
    console.log("Guardado:", chunk.texto.split("\n")[0]);
  }
}

console.log("Listo.");