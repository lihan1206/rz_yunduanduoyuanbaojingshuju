import crypto from "node:crypto";
import express from "express";
import { AppError } from "../errors.js";
import { prisma } from "../prisma.js";
import { loginSchema } from "../schemas.js";

const router = express.Router();

const hashPassword = (input) =>
  crypto.createHash("sha256").update(input).digest("hex");

router.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { username: parsed.username }
    });

    if (!user || user.passwordHash !== hashPassword(parsed.password)) {
      throw new AppError("用户名或密码错误", 401);
    }

    res.json({
      success: true,
      data: {
        username: user.username,
        role: user.role
      },
      message: "登录成功"
    });
  } catch (error) {
    next(error);
  }
});

export default router;
