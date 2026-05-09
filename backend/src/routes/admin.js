import crypto from "node:crypto";
import express from "express";
import { AppError } from "../errors.js";
import { prisma } from "../prisma.js";
import { createSourceSchema, createUserSchema } from "../schemas.js";

const router = express.Router();

const hashPassword = (input) =>
  crypto.createHash("sha256").update(input).digest("hex");

router.get("/users", async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        role: true,
        createdAt: true
      },
      orderBy: { createdAt: "desc" }
    });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
});

router.post("/users", async (req, res, next) => {
  try {
    const parsed = createUserSchema.parse(req.body);
    const exists = await prisma.user.findUnique({
      where: { username: parsed.username }
    });
    if (exists) {
      throw new AppError("用户名已存在", 409);
    }
    const created = await prisma.user.create({
      data: {
        username: parsed.username,
        passwordHash: hashPassword(parsed.password),
        role: parsed.role
      },
      select: {
        id: true,
        username: true,
        role: true,
        createdAt: true
      }
    });
    res.status(201).json({ success: true, data: created, message: "用户创建成功" });
  } catch (error) {
    next(error);
  }
});

router.delete("/users/:id", async (req, res, next) => {
  try {
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target) {
      throw new AppError("用户不存在", 404);
    }
    if (target.username === "admin") {
      throw new AppError("默认管理员不允许删除", 400);
    }
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "用户已删除" });
  } catch (error) {
    next(error);
  }
});

router.get("/sources", async (req, res, next) => {
  try {
    const sources = await prisma.dataSource.findMany({
      orderBy: { createdAt: "desc" }
    });
    res.json({ success: true, data: sources });
  } catch (error) {
    next(error);
  }
});

router.post("/sources", async (req, res, next) => {
  try {
    const parsed = createSourceSchema.parse(req.body);
    const created = await prisma.dataSource.create({
      data: parsed
    });
    res.status(201).json({ success: true, data: created, message: "数据源创建成功" });
  } catch (error) {
    next(error);
  }
});

router.patch("/sources/:id", async (req, res, next) => {
  try {
    const parsed = createSourceSchema.partial().parse(req.body);
    const source = await prisma.dataSource.findUnique({
      where: { id: req.params.id }
    });
    if (!source) {
      throw new AppError("数据源不存在", 404);
    }
    const updated = await prisma.dataSource.update({
      where: { id: req.params.id },
      data: parsed
    });
    res.json({ success: true, data: updated, message: "数据源更新成功" });
  } catch (error) {
    next(error);
  }
});

router.delete("/sources/:id", async (req, res, next) => {
  try {
    const source = await prisma.dataSource.findUnique({
      where: { id: req.params.id }
    });
    if (!source) {
      throw new AppError("数据源不存在", 404);
    }
    await prisma.dataSource.delete({
      where: { id: req.params.id }
    });
    res.json({ success: true, message: "数据源已删除" });
  } catch (error) {
    next(error);
  }
});

router.get("/notifications", async (req, res, next) => {
  try {
    const logs = await prisma.notificationLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 100
    });
    res.json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
});

export default router;
