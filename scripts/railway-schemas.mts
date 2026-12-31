import { mkdir, writeFile } from "node:fs/promises";
import { z } from "zod";
import { schemas } from "../src/lib/railway/schemas";

const directory = "src/data/railway/schemas";
await mkdir(directory, { recursive: true });
for (const [name, schema] of Object.entries(schemas)) {
  const definition = z.toJSONSchema(schema, { target: "draft-7", io: "input", reused: "ref" });
  await writeFile(directory + "/" + name + ".json", JSON.stringify(definition, null, 2) + "\n");
}
