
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
    maxResults: 5,
    topic: "general",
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

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(result),
                    }
                ]
            };

        } catch (error) {
            console.log(error)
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
