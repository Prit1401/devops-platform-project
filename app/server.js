const http = require("http");
const { createClient } = require("redis");

const PORT = process.env.PORT || 3000;

const redis = createClient({
    url: process.env.REDIS_URL || "redis://redis:6379"
});

redis.on("error", (err) => {
    console.error("Redis error:", err.message);
});

const server = http.createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json");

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
