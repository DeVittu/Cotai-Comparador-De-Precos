import { copyFileSync, mkdirSync } from "node:fs";

const source = "android/app/build/outputs/apk/debug/app-debug.apk";
const targets = ["dist/CotaI-debug.apk", "public/CotaI.apk"];

for (const target of targets) {
  mkdirSync(target.slice(0, target.lastIndexOf("/")), { recursive: true });
  copyFileSync(source, target);
  console.log(target);
}
