import express from "express";
import { AppError } from "../errors.js";
import { prisma } from "../prisma.js";
import { manualCreateAlarmSchema } from "../schemas.js";
import { ingestAlarm } from "../services/ingestService.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const { severity, status, sourceType, keyword } = req.query;
    const where = {
      ...(severity ? { severity } : {}),
      ...(status ? { status } : {}),
      ...(sourceType ? { sourceType } : {}),
      ...(keyword
        ? {
            OR: [
              { sourceName: { contains: keyword, mode: "insensitive" } },
              { content: { contains: keyword, mode: "insensitive" } }
            ]
          }
        : {})
    };

    const data = await prisma.alarm.findMany({
      where,
      orderBy: { lastSeenAt: "desc" }
    });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const parsed = manualCreateAlarmSchema.parse(req.body);
    const result = await ingestAlarm(parsed);
    res.status(201).json({
      success: true,
      data: result.alarm,
      message: result.merged ? "报警已合并" : "报警创建成功"
    });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/resolve", async (req, res, next) => {
  try {
    const alarm = await prisma.alarm.findUnique({ where: { id: req.params.id } });
    if (!alarm) {
      throw new AppError("报警不存在", 404);
    }
    const updated = await prisma.alarm.update({
      where: { id: req.params.id },
      data: { status: "RESOLVED" }
    });
    res.json({ success: true, data: updated, message: "报警已处理" });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const alarm = await prisma.alarm.findUnique({ where: { id: req.params.id } });
    if (!alarm) {
      throw new AppError("报警不存在", 404);
    }
    await prisma.alarm.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "报警已删除" });
  } catch (error) {
    next(error);
  }
});

export default router;
