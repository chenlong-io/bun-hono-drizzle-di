# Bun + Hono + Drizzle + tsyringe DI 模板项目

这是一个基于 Bun 运行时构建的高性能、模块化 RESTful API 模板。它结合了 Hono 的轻量快捷、Drizzle ORM 的類型安全以及 tsyringe 的依赖注入能力，旨在提供一个生产级别的、易于扩展的后端架构。

## 🚀 技术栈

-   **Runtime**: [Bun](https://bun.sh/) - 超快的 JavaScript 运行时。
-   **Web Framework**: [Hono](https://hono.dev/) - 多运行时支持的小巧、极速 Web 框架。
-   **ORM**: [Drizzle ORM](https://orm.drizzle.team/) - 零开销、TypeScript 优先的 ORM。
-   **Database**: MySQL (兼容多种驱动)。
-   **DI Container**: [tsyringe](https://github.com/microsoft/tsyringe) - 微软出品的轻量级依赖注入库。
-   **Validation**: [Zod](https://zod.dev/) - 声明式数据校验。
-   **Logging**: [Pino](https://getpino.io/) - 高性能日志输出。

## 🏗 项目架构

项目采用分层架构和模块化设计，确保逻辑清晰且易于测试：

-   **Modules (领域模块)**: 按业务功能划分（如 `user`）。
    -   `index.ts`: 模块入口，负责路由注册。
    -   `*.controller.ts`: 控制层，负责处理 HTTP 请求与响应。
    -   `*.service.ts`: 业务逻辑层。
    -   `*.repository.ts` / `*.model.ts`: 数据访问层，直接操作 Drizzle。
    -   `validator.ts`: 请求参数校验 Schema。
-   **Middleware**: 全局中间件（CORS、错误处理、请求日志等）。
-   **Common**: 通用工具类、常量定义、标准化响应格式 (`Result`)。
-   **DB**: 数据库连接配置与迁移脚本。

## 🛠 开发指南

### 1. 环境准备

复制环境变量模板并根据实际情况修改数据库连接信息：

```bash
cp .env.development .env
```

### 2. 安装依赖

```bash
bun install
```

### 3. 数据库迁移

使用 Drizzle Kit 生成并执行迁移：

```bash
# 生成迁移文件
bun db:generate

# 执行迁移至数据库
bun db:migrate
```

### 4. 启动项目

```bash
# 开发环境（支持代码热重载）
bun dev
```

## 📜 常用脚本

-   `bun dev`: 启动热重载开发服务器。
-   `bun db:generate`: 根据 `schema.ts` 生成 SQL 迁移文件。
-   `bun db:migrate`: 执行本地 SQL 迁移文件。
-   `bun db:push`: 强制同步 Schema 到数据库（开发环境下快速迭代使用）。
-   `bun db:studio`: 打开 Drizzle Studio 可视化管理数据库。

## 🧪 接口验证示例 (User 模块)

-   **获取列表**: `GET /api/users`
-   **创建用户**: `POST /api/users` (支持 JSON 和 Form)
    ```json
    {
      "name": "Antigravity",
      "email": "ai@example.com"
    }
    ```

## 🤝 贡献规范

1.  **纯粹性**: Controller 仅负责 HTTP 协议适配，业务逻辑应下沉至 Service。
2.  **依赖注入**: 统一使用 `@injectable()` 和 `@inject()` 进行依赖管理。
3.  **返回格式**: 统一使用 `@/common/reponse-result` 中的 `Result` 类包裹返回。
