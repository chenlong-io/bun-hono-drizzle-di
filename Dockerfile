# 使用官方 Bun 1.x 最新稳定版镜像
FROM oven/bun:1 as base
WORKDIR /usr/src/app

# 第一阶段：安装依赖
FROM base AS install
RUN mkdir -p /temp/dev
COPY package.json bun.lock /temp/dev/
RUN cd /temp/dev && bun install --frozen-lockfile

# 安装生产环境依赖（排除 devDependencies）
RUN mkdir -p /temp/prod
COPY package.json bun.lock /temp/prod/
RUN cd /temp/prod && bun install --frozen-lockfile --production

# 第二阶段：拷贝源代码并运行
FROM base AS release
COPY --from=install /temp/prod/node_modules node_modules
COPY . .

# 设置环境变量
ENV NODE_ENV=production

# 暴露接口
EXPOSE 3000

# 启动应用
ENTRYPOINT [ "bun", "run", "src/index.ts" ]
