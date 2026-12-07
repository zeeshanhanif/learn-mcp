import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";

// Each tool has one Zod schema for its input and one for its output. Zod gives
// us the TypeScript type, the runtime check and the JSON Schema the model sees.

const greetInput = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .describe("The name of the person to greet, for example \"Ada\"."),
});

const greetOutput = z.object({
  greeting: z.string().describe("The greeting text."),
});

const getTimeInput = z.object({
  timezone: z
    .string()
    .max(64)
    .optional()
    .describe(
      "An IANA timezone name, such as \"Asia/Karachi\" or \"America/New_York\". Leave it out to get UTC.",
    ),
});

const getTimeOutput = z.object({
  timezone: z.string().describe("The timezone used."),
  iso: z.string().describe("The current moment in ISO 8601 format, in UTC."),
  formatted: z.string().describe("The current date and time, written for people, in that timezone."),
});

// Returns true if the runtime knows this IANA timezone name.
function isValidTimezone(timezone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

export function registerTools(server: McpServer): void {
  server.registerTool(
    "greet",
    {
      title: "Greet someone",
      description:
        "Greets a person by name with a friendly welcome to Stockroom. Use it when the user asks to greet or welcome someone.",
      inputSchema: greetInput,
      outputSchema: greetOutput,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ name }) => {
      const greeting = `Hello, ${name}! Welcome to Stockroom.`;
      return {
        content: [{ type: "text", text: greeting }],
        structuredContent: { greeting },
      };
    },
  );

  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        "Returns the current date and time. Use it when the user asks what time or date it is, optionally in a specific city's IANA timezone (for Lahore, use \"Asia/Karachi\"). Without a timezone it returns UTC.",
      inputSchema: getTimeInput,
      outputSchema: getTimeOutput,
      // readOnlyHint means "changes nothing", not "always gives the same answer".
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ timezone = "UTC" }) => {
      // A recoverable error: tell the model what was wrong so it can retry.
      if (!isValidTimezone(timezone)) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `"${timezone}" is not a valid IANA timezone. Use a name like "Europe/London" or "Asia/Karachi", or leave it out for UTC.`,
            },
          ],
        };
      }

      const now = new Date();
      const formatted = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        dateStyle: "full",
        timeStyle: "long",
      }).format(now);
      const result = { timezone, iso: now.toISOString(), formatted };

      return {
        content: [{ type: "text", text: `It is ${formatted} (${timezone}).` }],
        structuredContent: result,
      };
    },
  );
}
