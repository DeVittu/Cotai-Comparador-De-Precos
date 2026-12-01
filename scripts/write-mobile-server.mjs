import { writeFileSync } from "node:fs";
import { networkInterfaces } from "node:os";

function lanOrigin() {
  const fromEnv = process.env.CAPACITOR_SERVER_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");

  for (const entries of Object.values(networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (entry.family === "IPv4" && !entry.internal) {
        return `http://${entry.address}:3000`;
      }
    }
  }

  return "http://10.0.2.2:3000";
}

const url = lanOrigin();
writeFileSync("mobile/suggested.json", JSON.stringify({ url }, null, 2) + "\n");
console.log(url);
