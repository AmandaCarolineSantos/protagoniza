FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-fund
COPY angular.json tsconfig*.json ./
COPY src ./src
COPY public ./public
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.30-alpine
ARG PROTAGONIZA_NGINX_UPLOAD_RATE=30r/m
COPY --chown=101:101 nginx.conf /etc/nginx/conf.d/default.conf
RUN envsubst '${PROTAGONIZA_NGINX_UPLOAD_RATE}' < /etc/nginx/conf.d/default.conf > /tmp/protagoniza-nginx.conf \
    && cat /tmp/protagoniza-nginx.conf > /etc/nginx/conf.d/default.conf \
    && rm /tmp/protagoniza-nginx.conf
COPY --from=build /app/dist/protagoniza/browser /usr/share/nginx/html
EXPOSE 8080
