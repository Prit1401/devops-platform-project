const http = require("http");
const { createClient } = require("redis");
const client = require("prom-client");

const PORT = process.env.PORT || 3000;

client.collectDefaultMetrics();

const httpRequests = new client.Counter({
    name: "http_requests_total",
    help: "Total HTTP requests",
    labelNames: ["method", "route", "status_code"]
});

const httpDuration = new client.Histogram({
    name: "http_request_duration_seconds",
    help: "HTTP request duration in seconds",
    labelNames: ["method", "route", "status_code"],
    buckets: [0.05, 0.1, 0.25, 0.5, 1, 2, 5]
});

const redis = createClient({
    url: process.env.REDIS_URL || "redis://redis:6379"
});

redis.on("error", (err) => {
    console.error("Redis error:", err.message);
});

const server = http.createServer(async (req, res) => {
    const startTime = process.hrtime.bigint();

    const route = ["/", "/health", "/api", "/metrics"].includes(req.url)
        ? req.url
        : "/not-found";

    if (req.url === "/metrics") {
        try {
            const metrics = await client.register.metrics();
            res.writeHead(200, {
                "Content-Type": client.register.contentType
            });
            return res.end(metrics);
        } catch (error) {
            res.writeHead(500);
            return res.end("Metrics unavailable");
        }
    }

    res.setHeader("Content-Type", "application/json");

    res.on("finish", () => {
        const duration = Number(process.hrtime.bigint() - startTime) / 1e9;

        httpRequests.inc({
            method: req.method,
            route,
            status_code: String(res.statusCode)
        });

        httpDuration.observe(
            {
                method: req.method,
                route,
                status_code: String(res.statusCode)
            },
            duration
        );
    });

    try {
        if (req.url === "/health") {
            await redis.ping();
            res.writeHead(200);
            return res.end(JSON.stringify({
                status: "healthy",
                redis: "connected"
            }));
        }

        if (req.url === "/api") {
            const count = await redis.incr("api_requests");
            res.writeHead(200);
            return res.end(JSON.stringify({
                message: "Welcome to our DevOps platform!",
                version: "1.0.0",
                api_requests: count
            }));
        }

        if (req.url === "/") {
            res.writeHead(200);
            return res.end(JSON.stringify({
                application: "DevOps Platform",
                status: "running"
            }));
        }

        res.writeHead(404);
        res.end(JSON.stringify({ error: "Route not found" }));
    } catch (error) {
        console.error("Request failed:", error.message);
        res.writeHead(503);
        res.end(JSON.stringify({ error: "Service unavailable" }));
    }
});

async function start() {
    await redis.connect();

    server.listen(PORT, "0.0.0.0", () => {
        console.log(`Application running on port ${PORT}`);
    });
}

async function shutdown() {
    server.close();
    if (redis.isOpen) {
        await redis.quit();
    }
    process.exit(0);
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

start().catch((error) => {
    console.error("Application startup failed:", error);
    process.exit(1);
});
