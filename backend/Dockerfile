# Build from the repo root:  docker build -f backend/Dockerfile -t portfolio-api .
# (the root is the context because the seed content lives in frontend/src/content/site.json)
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY backend/pom.xml backend/pom.xml
RUN cd backend && mvn -B -q dependency:go-offline
COPY frontend/src/content/site.json frontend/src/content/site.json
COPY backend/src backend/src
RUN cd backend && mvn -B -q -DskipTests package

FROM eclipse-temurin:21-jre
RUN useradd --system --uid 10001 app && mkdir -p /data/uploads && chown app /data/uploads
USER app
WORKDIR /app
COPY --from=build /src/backend/target/portfolio-api-*.jar app.jar
ENV SPRING_PROFILES_ACTIVE=prod UPLOAD_DIR=/data/uploads PORT=4000
VOLUME /data/uploads
EXPOSE 4000
ENTRYPOINT ["java", "-jar", "app.jar"]
