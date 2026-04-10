# Bun + Hono + Vue3 + MySQL 全栈生产环境部署指南

本文档旨在指导如何将 Bun 后端应用与 Vue3 前端项目整合，并利用 Docker Compose 实现多实例负载均衡与 MySQL 数据持久化部署。

---

## 1. 项目目录规划

在您的 Linux 服务器上，请确保以下目录已创建：

| 宿主机路径 | 用途 |
| :--- | :--- |
| `/www/docker/docker-compose` | 存放 `docker-compose.yaml` 和日志文件 |
| `/www/docker/nginx` | 存放 `nginx.conf` 配置文件 |
| `/www/docker/mysql` | 存储 MySQL 数据库文件 (持久化卷) |
| `/www/bun-hono-drizzle-di/dist` | 存放 Vue3 前端打包后的静态产物 |

---

## 2. Bun 项目镜像构建 (Dockerfile)

请将以下内容保存为项目根目录下的 `Dockerfile`。它采用了多阶段构建以优化镜像体积。

```dockerfile
# ---------------------------------------------------------
# 第一阶段：构建阶段 (builder)
# ---------------------------------------------------------
FROM oven/bun:1 AS builder

WORKDIR /app

# 拷贝依赖链文件，利用 Docker 层缓存
COPY package.json bun.lock ./

# 只安装生产环境必要的依赖
# --frozen-lockfile 确保版本锁定，防止依赖漂移
RUN bun install --production --frozen-lockfile

# ---------------------------------------------------------
# 第二阶段：运行阶段 (release)
# ---------------------------------------------------------
FROM oven/bun:1-slim

# 设置生产环境环境变量
ENV NODE_ENV=production

WORKDIR /app

# 从构建阶段拷贝 node_modules，避免在运行镜像中安装 devDependencies
COPY --from=builder /app/node_modules ./node_modules

# 拷贝项目源代码 (src 等)
COPY . .

# Bun 默认启动端口
EXPOSE 3000

# 使用 ENTRYPOINT 启动应用，支持接收命令行参数
ENTRYPOINT [ "bun", "run", "src/index.ts" ]
```

---

## 3. Nginx 负载均衡配置 (nginx.conf)

文件位置：`/www/docker/nginx/nginx.conf`

```nginx
events {
    worker_connections 1024; # 最大并发连接数
}

http {
    include       mime.types;
    default_type  application/octet-stream;
    
    # 启用高效传输模式
    sendfile        on;
    gzip            on; # 开启 gzip 压缩

    # 定义 Bun 应用后端集群
    upstream bun_backend {
        # 'app' 是 docker-compose 中的服务名，端口为 3000
        server app:3000;
    }

    server {
        listen 80;
        server_name localhost;

        # 1. 托管 Vue3 前端静态资源
        location / {
            root /usr/share/nginx/html;
            index index.html;
            # 支持 Vue Router 的 history 模式
            try_files $uri $uri/ /index.html;
        }

        # 2. 反向代理 /api 请求到 Bun 应用集群
        location /api {
            proxy_pass http://bun_backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        }
    }
}
```

---

## 4. 集群编排配置 (docker-compose.yaml)

文件位置：`/www/docker/docker-compose/docker-compose.yaml`

```yaml
version: '3.8'

services:
  # 数据库服务
  mysql:
    image: mysql:8.0
    container_name: prod_mysql
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: your_password # ⚠️ 请务必更换
      MYSQL_DATABASE: my_database
    volumes:
      - /www/docker/mysql:/var/lib/mysql # 数据持久化映射
    ports:
      - "3306:3306"

  # Bun 应用服务 (逻辑后端)
  app:
    # 使用构建好的镜像或重新构建
    build: 
      context: ../../../bun-hono-drizzle-di # 指向源码目录
      dockerfile: Dockerfile
    restart: always
    environment:
      - NODE_ENV=production
    volumes:
      # 日志文件映射
      - /www/docker/docker-compose/logs:/usr/src/app/logs
    depends_on:
      - mysql

  # Nginx 入口服务
  nginx:
    image: nginx:alpine
    container_name: prod_nginx
    restart: always
    ports:
      - "80:80"
    volumes:
      # 映射手动编写的配置文件
      - /www/docker/nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      # 映射前端 Vue 产物
      - /www/bun-hono-drizzle-di/dist:/usr/share/nginx/html:ro
    depends_on:
      - app
```

---

## 5. 部署命令手册

### 第一步：构建基础镜像
在项目源码根目录下执行：
```bash
docker build -t my-bun-app:latest .
```

### 第二步：启动全栈服务并实现多进程 (Scale)
进入 `/www/docker/docker-compose` 目录执行：
```bash
# 开启负载均衡：启动 4 个 Bun 应用实例
docker-compose up -d --scale app=4
```
**实例个数依据什么？**
*   **CPU 核心数**：通常建议设为 `CPU 核心数 x 1` 或 `x 2`。
*   **内存压力**：Bun 内存占用极低，但仍需监控。
*   **并发要求**：如果单个 Bun 容器的响应耗时较长，可以增加实例数并行处理。

### 第三步：维护常用命令
*   **查看运行状态**：`docker-compose ps`
*   **查看 Nginx 请求分流情况**：`docker-compose logs -f nginx`
*   **平滑扩容**：`docker-compose scale app=8` (无需停机)
*   **重启所有服务**：`docker-compose restart`

---

## 6. 日志查看与维护

### A. 实时控制台日志 (Stdout/Stderr)
查看所有通过 `console.log` 或 `console.error` 输出的实时日志：
```bash
# 查看所有服务的日志
docker-compose logs -f

# 仅查看后端 Bun 应用的日志
docker-compose logs -f app

# 仅查看 Nginx 转发日志
docker-compose logs -f nginx
```

### B. 生产环境专业日志系统 (Pino + Pino-Roll)
项目现在采用工业级的 **Pino** 结构化日志方案，并集成了 **Pino-Roll** 自动滚动清理功能。

*   **日志格式**：标准 JSON。
*   **存储路径**：宿主机 `/www/docker/docker-compose/logs/error.log`。
*   **自动维护策略**：
    *   **自动切分**：每当日志达到 **10MB** 时会自动生成新文件。
    *   **每日滚动**：即使没达到大小限制，每天凌晨也会归档旧日志。
    *   **自动清理**：系统仅保留最近 **7 天** 的日志文件，过期自动删除，防止撑爆硬盘。
*   **查看方式**：
```bash
# 查看最后 100 行记录
tail -n 100 /www/docker/docker-compose/logs/error.log

# 使用 grep 搜索特定类型的错误
grep "GET /api/test" /www/docker/docker-compose/logs/error.log
```

---

> [!TIP]
> **关于 MySQL 连接**：在后端 Bun 的代码中连接数据库时，HOST 应直接填写 `mysql`（即 Compose 中的服务名），而不是 localhost 或 IP，Docker 内部 DNS 会自动解析。
