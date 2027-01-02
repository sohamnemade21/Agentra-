import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { initializeApp, cert } from "firebase-admin/app";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const loadServiceAccount = () => {
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    }

    const keyPath = path.resolve(__dirname, "../serviceAccountKey.json");
    return JSON.parse(fs.readFileSync(keyPath, "utf8"));
};

export const app = initializeApp({
    credential: cert(loadServiceAccount()),
});
