ARG REGISTRY_PREFIX=""
FROM ${REGISTRY_PREFIX}library/node:24-alpine AS builder
WORKDIR /app
COPY approved-site/package.json approved-site/package-lock.json ./
RUN npm ci
COPY approved-site/ ./
ARG NEXT_PUBLIC_CLARITY_PROJECT_ID
ENV VITE_CLARITY_PROJECT_ID=$NEXT_PUBLIC_CLARITY_PROJECT_ID
ARG NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
ENV VITE_GOOGLE_SITE_VERIFICATION=$NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
ARG VITE_GA4_ID
RUN npm run build

FROM ${REGISTRY_PREFIX}nginxinc/nginx-unprivileged:stable-alpine
COPY approved-site/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/ /usr/share/nginx/html/
EXPOSE 3000
HEALTHCHECK --interval=5s --timeout=3s --start-period=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:3000/ || exit 1
