# 云端多源报警数据智能汇聚系统

## 🛠 技术栈
- Frontend: Vue3 + Element Plus + ECharts
- Backend: Node.js + Express + Prisma
- Database: PostgreSQL

## 🚀 启动指南 (How to Run)
1. 确保 Docker Desktop 已启动。
2. 在根目录执行：`docker compose up --build`
3. 等待容器启动完成...

## 🔗 服务地址 (Services)
- Frontend: http://localhost:3207
- Backend Swagger: 无（当前提供 REST API）
- Database: localhost:5432 (user: postgres / pass: postgres)

## 🧪 测试账号
- Admin: admin / 123456

---

## 🐳 Docker 镜像源配置 (Docker Registry Configuration)

### 推荐配置（基于实际项目验证）

#### 1. Docker 镜像源
**使用官方 Docker Hub 镜像**（已验证稳定可用）

```yaml
services:
  db:
    image: postgres:15-alpine
  
  backend:
    build: ./backend
  
  frontend:
    build: ./frontend
```

#### 2. npm 依赖源
**使用淘宝镜像**（国内访问快）

在 `Dockerfile` 中添加：
```dockerfile
RUN npm config set registry https://registry.npmmirror.com
```

#### 3. Maven 依赖源
本项目后端为 Node.js，不使用 Maven。

#### 4. 前端构建加速规范 (Fast Build with npm ci)

为了极致的构建速度和依赖一致性，**必须**遵循以下流程：

1.  **本地预处理**: 在提交代码前，**必须**在本地运行一次 `npm install`，确保 `package-lock.json` 文件存在且是最新的。
2.  **锁文件提交**: **绝对严禁**在 `.gitignore` 中忽略锁文件。必须将锁文件提交至仓库，这是容器内高效构建的前提。
3.  **容器内安装**: 在 `Dockerfile` 中，必须使用 `npm ci` 代替 `npm install`。
    -   **优势**: `npm ci` 比 `npm install` 更快，且会根据锁文件进行 100% 确定性的安装。
    -   **注意**: `npm ci` 要求工作目录必须存在 `package-lock.json`，否则会报错。
