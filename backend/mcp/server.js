
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { TavilySearch } from "@langchain/tavily";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env"), quiet: true });

const server = new McpServer({
    name: "Agentra-mcp-server",
    version: "1.0.0",
});

const tavilySearch = new TavilySearch({
    maxResults: 3,
    topic: "general",
    tavilyApiKey: process.env.TAVILY_API_KEY
});

server.registerTool(
    "web_search",
    {
        description: "Search the web for any information you need.",
        inputSchema: z.object({
            query: z.string()
        })
    },
    async ({ query }) => {
        try {
            const result = await tavilySearch.invoke({ query });
            const items = Array.isArray(result?.results) ? result.results : [];
            const summary = items.length > 0
                ? items.map((item, i) => `${i + 1}. ${item.title}\nURL: ${item.url}\n${String(item.content || "").slice(0, 400)}`).join("\n\n")
                : JSON.stringify(result).slice(0, 1500);

            return {
                content: [
                    {
                        type: "text",
                        text: summary,
                    }
                ]
            };

        } catch (error) {
            console.error("web_search error:", error);
            return {
                content: [
                    {
                        type: "text",
                        text: "web search failed",
                    }
                ],
                isError: true
            };
        }
    }
);

const main = async () => {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("mcp server connected successfully");
};

main().catch((error) => {
    console.error("mcp server error", error);
    process.exit(1);
});
