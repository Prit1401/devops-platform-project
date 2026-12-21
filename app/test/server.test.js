const test = require("node:test");
const assert = require("node:assert/strict");

test("application configuration uses the expected port", () => {
    const port = process.env.PORT || 3000;
    assert.equal(Number(port), 3000);
});

test("application package has a start script", () => {
    const pkg = require("../package.json");
    assert.equal(typeof pkg.scripts.start, "string");
});

test("Redis dependency is configured", () => {
    const pkg = require("../package.json");
    assert.ok(pkg.dependencies.redis);
});
