import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.cotai.comparador",
  appName: "CotaÍ",
  webDir: "mobile",
  backgroundColor: "#f4fbf6",
  android: {
    backgroundColor: "#f4fbf6",
    allowMixedContent: true,
  },
  server: {
    androidScheme: "http",
    cleartext: true,
    allowNavigation: ["*"],
    errorPath: "index.html",
  },
};

export default config;
