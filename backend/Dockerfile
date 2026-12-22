FROM eclipse-temurin:21-jre-alpine

WORKDIR /app
RUN mkdir -p /var/lib/protagoniza && chown 10001:10001 /var/lib/protagoniza && chmod 700 /var/lib/protagoniza
COPY --chown=10001:10001 target/backend-0.0.1-SNAPSHOT.jar app.jar
USER 10001:10001

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
