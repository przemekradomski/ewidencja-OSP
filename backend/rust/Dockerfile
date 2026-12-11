FROM rust:1-bookworm AS builder
WORKDIR /app/backend/rust
COPY rust/Cargo.toml ./Cargo.toml
COPY rust/src ./src
COPY src/main/resources /app/backend/src/main/resources
RUN cargo build --release

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=builder /app/backend/rust/target/release/osp-api /usr/local/bin/osp-api
EXPOSE 8080
CMD ["osp-api"]
