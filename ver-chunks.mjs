import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { db: { schema: "ia" } }
);

const { data, error } = await supabase
  .from("playbook_fragmentos")
  .select("texto")
  .order("id");

if (error) {
  console.error("Error:", error.message);
  process.exit(1);
}

data.forEach((fila, i) => {
  console.log(`\n--- Chunk ${i + 1} ---`);
  console.log(fila.texto);
});