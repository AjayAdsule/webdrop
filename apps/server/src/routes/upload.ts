import { Router } from "express";
import multer from "multer";
import { supabase } from "../lib/supabase";
import { db } from "../lib/db";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 500 * 1024 * 1024 } });

router.post("/", upload.single("file"), async (req, res) => {
  try {
    const { transferId, fromName, toName, fileName } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "file is required" });
    }

    const path = `${transferId}/${fileName || file.originalname}`;
    const { error } = await supabase.storage
      .from(process.env.SUPABASE_BUCKET || "webdrop-files")
      .upload(path, file.buffer, { contentType: file.mimetype });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    const { data } = await supabase.storage
      .from(process.env.SUPABASE_BUCKET || "webdrop-files")
      .createSignedUrl(path, 60 * 60 * 24);

    await db.createTransfer({
      id: transferId,
      fileName: fileName || file.originalname,
      fileSize: file.size,
      fileType: file.mimetype,
      method: "cloud",
      status: "done",
      fromName,
      toName,
      downloadUrl: data?.signedUrl,
    });

    return res.json({ url: data?.signedUrl, expiresAt: new Date(Date.now() + 86_400_000).toISOString() });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "upload failed" });
  }
});

export default router;
