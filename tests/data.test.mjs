import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "vite";

test("class lookups send the teacher role and report API errors as text", async t => {
    process.env.VITE_BACKEND_BASE_URL = "http://localhost:8000/api/";
    const vite = await createServer({ server: { middlewareMode: true, ws: false, watch: null } });
    t.after(() => vite.close());
    const { dataProvider } = await vite.ssrLoadModule("/src/provider/data.ts");
    const requests = t.mock.method(globalThis, "fetch", async () => Response.json({ data: [] }));

    await dataProvider.getList({
        resource: "users",
        filters: [{ field: "role", operator: "eq", value: "teacher" }],
    });
    const url = new URL(requests.mock.calls[0].arguments[0].url);
    assert.equal(url.pathname, "/api/users");
    assert.equal(url.searchParams.get("role"), "teacher");

    for (const error of ["Failed to get subjects", {}]) {
        requests.mock.mockImplementationOnce(async () => Response.json({ error }, { status: 500 }));
        await assert.rejects(dataProvider.getList({ resource: "subjects" }), {
            statusCode: 500,
            message: typeof error === "string" ? error : "Request Failed",
        });
    }
});

test("class lists send search, status, and pagination to the API", async t => {
    process.env.VITE_BACKEND_BASE_URL = "http://localhost:8000/api/";
    const vite = await createServer({ server: { middlewareMode: true, ws: false, watch: null } });
    t.after(() => vite.close());
    const { dataProvider } = await vite.ssrLoadModule("/src/provider/data.ts");
    const data = [{ id: 7, name: "Biology Lab" }];
    const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({
        data,
        pagination: { total: 11 },
    }));

    const result = await dataProvider.getList({
        resource: "classes",
        pagination: { currentPage: 3, pageSize: 5 },
        filters: [
            { field: "name", operator: "contains", value: "BIO101" },
            { field: "status", operator: "eq", value: "active" },
        ],
    });

    const url = new URL(fetch.mock.calls[0].arguments[0].url);
    assert.equal(url.pathname, "/api/classes");
    assert.deepEqual(Object.fromEntries(url.searchParams), {
        page: "3", limit: "5", search: "BIO101", status: "active",
    });
    assert.deepEqual(result, { data, total: 11 });
});
