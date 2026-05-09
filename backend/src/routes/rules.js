import express from "express";
import { prisma } from "../prisma.js";
import { updateRuleSchema } from "../schemas.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const data = await prisma.ruleConfig.findUnique({
      where: { id: "default-rule-config" }
    });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

router.put("/", async (req, res, next) => {
  try {
    const parsed = updateRuleSchema.parse(req.body);
    const updated = await prisma.ruleConfig.update({
      where: { id: "default-rule-config" },
      data: parsed
    });
    res.json({ success: true, data: updated, message: "规则更新成功" });
  } catch (error) {
    next(error);
  }
});

export default router;
