import { Router } from "express";
import { db } from "../lib/db";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const history = await db.listTransfers();
    res.json({ history });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "failed to load history" });
  }
});

export default router;
