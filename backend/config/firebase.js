import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { initializeApp, cert } from "firebase-admin/app";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const loadServiceAccount = () => {
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
        if (parsed.private_key) {
            parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");
        }
        return parsed;
    }

    const candidatePaths = [
        path.resolve(__dirname, "../serviceAccountKey.json"),
        "/etc/secrets/serviceAccountKey.json",
    ];

    for (const keyPath of candidatePaths) {
        if (fs.existsSync(keyPath)) {
            return JSON.parse(fs.readFileSync(keyPath, "utf8"));
        }
    }

    throw new Error(
        "Firebase credentials missing. Set FIREBASE_SERVICE_ACCOUNT env var (full JSON) or upload serviceAccountKey.json as a Render Secret File (/etc/secrets/serviceAccountKey.json)."
    );
};

export const app = initializeApp({
    credential: cert(loadServiceAccount()),
});
