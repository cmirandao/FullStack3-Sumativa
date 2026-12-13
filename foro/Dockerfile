FROM eclipse-temurin:21-jdk-jammy
WORKDIR /app

# Copiar el .jar generado por Maven
COPY target/foro-2.0.0.jar app.jar

EXPOSE 8082
ENTRYPOINT ["java", "-jar", "app.jar"]