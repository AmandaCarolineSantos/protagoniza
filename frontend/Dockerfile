FROM node:26-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-fund
COPY angular.json tsconfig*.json ./
COPY src ./src
COPY public ./public
RUN npm run build

FROM nginxinc/nginx-unprivileged:alpine
ARG PROTAGONIZA_NGINX_UPLOAD_RATE=30r/m
ARG PROTAGONIZA_NGINX_TRUSTED_PROXY=127.0.0.1/32
USER root
RUN apk update && apk upgrade --no-cache
COPY --chown=101:101 nginx.conf /etc/nginx/conf.d/default.conf
RUN envsubst '${PROTAGONIZA_NGINX_UPLOAD_RATE} ${PROTAGONIZA_NGINX_TRUSTED_PROXY}' < /etc/nginx/conf.d/default.conf > /tmp/protagoniza-nginx.conf \
    && cat /tmp/protagoniza-nginx.conf > /etc/nginx/conf.d/default.conf \
    && rm /tmp/protagoniza-nginx.conf \
    && chown 101:101 /etc/nginx/conf.d/default.conf
COPY --from=build --chown=101:101 /app/dist/protagoniza/browser /usr/share/nginx/html
USER 101:101
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --retries=6 \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
