import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

// Builds one MCP request the way a 2026-07-28 client does: no session, so the
// protocol version and client details travel in every request's `_meta`, and
// the Mcp-Method and Mcp-Name headers must match the body.
function callGreet(name: string, id: number): Request {
  const body = {
    jsonrpc: "2.0",
    id,
    method: "tools/call",
    params: {
      name: "greet",
      arguments: { name },
      _meta: {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientInfo": { name: "vitest", version: "1" },
        "io.modelcontextprotocol/clientCapabilities": {},
      },
    },
  };
  return new Request("http://localhost/mcp", {
    method: "POST",
    headers: {
      // Real HTTP clients always send Host. A request made inside the test
      // runtime doesn't, and the handler rejects localhost requests without it
      // (a guard against DNS-rebinding attacks), so we set it ourselves.
      Host: "localhost",
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": "2026-07-28",
      "Mcp-Method": "tools/call",
      "Mcp-Name": "greet",
    },
    body: JSON.stringify(body),
  });
}

// The response may be plain JSON or a one-event SSE stream ("data: {...}").
async function readJsonRpc(response: Response): Promise<{ id: number; result: { structuredContent: { greeting: string } } }> {
  const text = await response.text();
  const json = text.includes("data: ") ? text.slice(text.lastIndexOf("data: ") + 6) : text;
  return JSON.parse(json);
}

describe("stateless MCP server", () => {
  it("answers 20 concurrent greet calls, each with its own name", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `User${i + 1}`);

    // Fire all 20 at once, so the requests overlap inside the same Worker.
    const responses = await Promise.all(
      names.map((name, i) => exports.default.fetch(callGreet(name, i + 1))),
    );

    for (const [i, response] of responses.entries()) {
      expect(response.status).toBe(200);
      const message = await readJsonRpc(response);
      // Each reply must match its own request: same id, same name, no one else's.
      expect(message.id).toBe(i + 1);
      expect(message.result.structuredContent.greeting).toBe(
        `Hello, ${names[i]}! Welcome to Stockroom.`,
      );
    }
  });
});
