FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm config set registry https://registry.npmmirror.com
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
RUN npm config set registry https://registry.npmmirror.com && npm i -g serve
COPY --from=builder /app/dist ./dist
EXPOSE 3207
CMD ["serve", "-s", "dist", "-l", "3207"]
