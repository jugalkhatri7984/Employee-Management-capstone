# Custom database image: official MongoDB plus our first-run initialization script.
FROM mongo:7.0
COPY init/ /docker-entrypoint-initdb.d/
HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=5 CMD mongosh --quiet --eval "db.adminCommand('ping').ok" | grep -q 1
