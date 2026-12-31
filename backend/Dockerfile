FROM eclipse-temurin:25-jre-alpine

WORKDIR /app
RUN apk update \
    && apk upgrade --no-cache \
    && mkdir -p /var/lib/protagoniza \
    && chown 10001:10001 /var/lib/protagoniza \
    && chmod 700 /var/lib/protagoniza
COPY --chown=10001:10001 target/backend-0.0.1-SNAPSHOT.jar app.jar
USER 10001:10001

EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=5s --start-period=60s --retries=6 \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/actuator/health || exit 1
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
