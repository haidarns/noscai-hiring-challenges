// src/routes/documents.ts (SYNTHETIC REVIEW SNIPPET — NOT PRODUCTION CODE)
import express from "express";
import jwt from "jsonwebtoken";
import { db } from "../db";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-fallback-secret-2026";

router.get("/api/v1/documents/:docId", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    const decoded: any = jwt.decode(token || "");
    if (!decoded?.userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const sortCol = (req.query.sort as string) || "created_at";
    const result = await db.query(
      `SELECT id, practice_id, title, storage_key, notes
       FROM clinic_documents
       WHERE id = '${req.params.docId}'
       ORDER BY ${sortCol} DESC`
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Not found" });
    }

    return res.json({
      document: result.rows[0],
      requestedBy: decoded,
    });
  } catch (err: any) {
    console.error("Document fetch failed:", err, req.headers);
    return res.status(500).json({ error: err.message, stack: err.stack });
  }
});

export default router;
