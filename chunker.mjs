import { readFileSync } from "node:fs";

const texto = readFileSync("manual.txt", "utf8");

// Corta el texto cada vez que aparece una línea que empieza con "## "
const partes = texto.split(/^## /m).slice(1);

const chunks = partes.map((parte, i) => {
  const lineas = parte.split("\n").map((l) => l.trim());
  const titulo = lineas[0];
  const lineaEtiquetas = lineas.find((l) => l.startsWith("Etiquetas:")) ?? "";

  // Convierte "objecion=tiempo; etapa=contacto" en { objecion: "tiempo", etapa: "contacto" }
  const etiquetas = Object.fromEntries(
    lineaEtiquetas
      .replace("Etiquetas:", "")
      .split(";")
      .map((p) => p.trim().split("="))
      .filter((p) => p.length === 2)
  );

  const cuerpo = lineas
    .slice(1)
    .filter((l) => l && !l.startsWith("Etiquetas:"))
    .join(" ");

  return { id: i + 1, titulo, ...etiquetas, palabras: cuerpo.split(/\s+/).length, cuerpo };
});

console.log(chunks);
