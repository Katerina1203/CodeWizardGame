FROM node:22-alpine

# Create an unprivileged user for defense-in-depth.
RUN addgroup -S runner && adduser -S runner -G runner

WORKDIR /runner

COPY runner.mjs /runner/runner.mjs

USER runner

# The backend mounts /work as read-only.
ENTRYPOINT ["node", "/runner/runner.mjs"]

