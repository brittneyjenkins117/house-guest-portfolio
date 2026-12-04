import { Router } from "express";
import { GetPublicAssetParams } from "@workspace/api-zod";
import { findPublicAsset } from "../lib/publicAssets";

const router = Router();

// Public portfolio assets only. No unauthenticated upload endpoint is exposed.
router.get("/storage/public-objects/:assetName", async (req, res) => {
  const params = GetPublicAssetParams.safeParse(req.params);
  if (!params.success || params.data.assetName.includes("..")) {
    res.sendStatus(404);
    return;
  }
  const name = params.data.assetName;
  try {
    const file = await findPublicAsset(name);
    if (!file) {
      res.sendStatus(404);
      return;
    }
    const [metadata] = await file.getMetadata();
    const size = Number(metadata.size);
    const etag = `"${metadata.etag ?? metadata.md5Hash ?? metadata.generation}"`;
    res.set({
      "Content-Type": metadata.contentType ?? "application/octet-stream",
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=3600",
      ETag: etag,
      "X-Content-Type-Options": "nosniff",
    });
    if (req.headers["if-none-match"] === etag && !req.headers.range) {
      res.status(304).end();
      return;
    }
    const range = req.headers["if-range"] && req.headers["if-range"] !== etag
      ? undefined : req.headers.range;
    let start = 0;
    let end = size - 1;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match && (match[1] || match[2])) {
        start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
        end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
      } else {
        start = size;
      }
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || start > end) {
        res.status(416).set("Content-Range", `bytes */${size}`).end();
        return;
      }
      res.status(206).set("Content-Range", `bytes ${start}-${end}/${size}`);
    }
    res.set("Content-Length", String(end - start + 1));
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    const stream = file.createReadStream(range ? { start, end, validation: false } : {});
    res.on("close", () => stream.destroy());
    stream.on("error", (err) => {
      req.log.error({ err, asset: name }, "Public asset streaming failed");
      if (!res.headersSent) res.status(500).end();
      else res.destroy();
    });
    stream.pipe(res);
  } catch (err) {
    req.log.error({ err, asset: name }, "Public asset lookup failed");
    res.status(500).json({ error: "The portfolio media could not be loaded." });
  }
});

export default router;
