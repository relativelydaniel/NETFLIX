# Netflix Backend

Spring Boot 3 / Java 17 API backed by MongoDB. For the full-stack local setup, use the repository-root `compose.yaml`; it starts the API with a local MongoDB and seeds the movie catalogue on first initialization.

## Local configuration

The API reads `MONGO_DATABASE` and `MONGO_CLUSTER` from the process environment. Copy `.env.example` as a reference, but keep real credentials outside Git. For a local MongoDB instance, these values work:

```text
MONGO_DATABASE=movies
MONGO_CLUSTER=mongodb://localhost:27017/movies
CORS_ALLOWED_ORIGIN=http://localhost:3000
```

To package and run the API without Compose, use JDK 17, MongoDB, and Maven:

```bash
export MONGO_DATABASE=movies
export MONGO_CLUSTER=mongodb://localhost:27017/movies
bash ./mvnw -B package
java -jar target/movieist-0.0.1-SNAPSHOT.jar
```

The API listens on port `8080`. Its movie and review endpoints are under `/api/v1`.
