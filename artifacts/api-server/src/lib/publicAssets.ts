import { Storage, type File } from "@google-cloud/storage";

// Replit's managed sidecar provides authentication; no downloaded credentials.
export const objectStorageClient = new Storage({
  credentials: {
    audience: "replit",
    subject_token_type: "access_token",
    token_url: "http://127.0.0.1:1106/token",
    type: "external_account",
    credential_source: {
      url: "http://127.0.0.1:1106/credential",
      format: { type: "json", subject_token_field_name: "access_token" },
    },
    universe_domain: "googleapis.com",
  },
  projectId: "",
});

export async function findPublicAsset(name: string): Promise<File | null> {
  const prefixes = (process.env.PUBLIC_OBJECT_SEARCH_PATHS ?? "")
    .split(",").map((prefix) => prefix.trim()).filter(Boolean);
  if (!prefixes.length) throw new Error("Public asset storage is not configured.");
  for (const prefix of prefixes) {
    const [bucket, ...parts] = prefix.replace(/^\/+/, "").split("/");
    const file = objectStorageClient.bucket(bucket).file([...parts, name].join("/"));
    const [exists] = await file.exists();
    if (exists) return file;
  }
  return null;
}
