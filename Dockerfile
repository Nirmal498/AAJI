# syntax=docker/dockerfile:1
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# frontend/.env is part of the build context, so Vite bakes VITE_* values into the bundle
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.27-alpine
# *.template files are rendered with env vars into /etc/nginx/conf.d at start
# Runtime values from frontend/.env: VITE_PORT (listen port) and VITE_PLATFORM_API_BASE_URL (CSP connect-src)
ENV NGINX_ENVSUBST_FILTER=VITE_ VITE_PORT=8300 VITE_PLATFORM_API_BASE_URL=
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8300
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
    CMD wget -qO /dev/null http://127.0.0.1:${VITE_PORT}/ || exit 1
