import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const frases = [
  "No tengo tiempo",
  "Estoy muy ocupado",
  "Está muy caro",
  "No confío en ustedes",
];

const res = await ai.models.embedContent({
  model: "gemini-embedding-001",
  contents: frases,
  config: { outputDimensionality: 768 },
});

const vectores = res.embeddings.map((e) => e.values);
console.log("Números por frase:", vectores[0].length);

function coseno(a, b) {
  const punto = a.reduce((s, x, i) => s + x * b[i], 0);
  const norma = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
  return punto / (norma(a) * norma(b));
}

vectores.forEach((v, i) =>
  console.log(frases[i].padEnd(24), coseno(vectores[0], v).toFixed(3))
);
