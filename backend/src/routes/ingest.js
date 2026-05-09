import express from "express";
import multer from "multer";
import { parse as parseCsv } from "csv-parse/sync";
import { ingestSchema } from "../schemas.js";
import { ingestAlarm } from "../services/ingestService.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/http", async (req, res, next) => {
  try {
    const parsed = ingestSchema.parse({
      ...req.body,
      sourceType: "HTTP"
    });
    const result = await ingestAlarm(parsed);
    res.status(201).json({
      success: true,
      data: result.alarm,
      message: result.merged ? "报警已合并" : "报警接收成功"
    });
  } catch (error) {
    next(error);
  }
});

router.post("/file", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new Error("请上传文件");
    }
    const raw = req.file.buffer.toString("utf-8");
    let records = [];

    if (req.file.mimetype.includes("json")) {
      const parsedJson = JSON.parse(raw);
      records = Array.isArray(parsedJson) ? parsedJson : [parsedJson];
    } else {
      records = parseCsv(raw, {
        columns: true,
        skipEmptyLines: true,
        trim: true
      });
    }

    let mergedCount = 0;
    let createdCount = 0;
    for (const record of records) {
      const payload = ingestSchema.parse({
        ...record,
        sourceType: "FILE"
      });
      const result = await ingestAlarm(payload);
      if (result.merged) {
        mergedCount += 1;
      } else {
        createdCount += 1;
      }
    }

    res.status(201).json({
      success: true,
      data: {
        total: records.length,
        created: createdCount,
        merged: mergedCount
      },
      message: "文件导入完成"
    });
  } catch (error) {
    next(error);
  }
});

export default router;
