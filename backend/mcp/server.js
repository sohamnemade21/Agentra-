
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { TavilySearch } from "@langchain/tavily";
import jwt from "jsonwebtoken";
import { google } from "googleapis";
import Integration from "../model/integration.model.js";
import connectDb from "../config/db.js";
import { decrypt } from "../config/encrypt-decrypt.js";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env"), quiet: true });

const server = new McpServer({
    name: "Agentra-mcp-server",
    version: "1.0.0",
});

const verifyAuthToken = (token) => {
    const payload = jwt.verify(token, process.env.MCP_AUTH_SECRET, {
        algorithms: ["HS256"],
        issuer: "Agentra backend",
        audience: "Agentra MCP"
    })
    return payload.sub

}
const getGoogleOauthClient = async (userId, requiredService) => {
    await connectDb()
    const integration = await Integration.findOne({
        userId,
        provider: "google",
        services: requiredService,
        status: "connected"
    }).select("+tokens.refreshToken")
    if (!integration || !integration.tokens?.refreshToken) {
        throw new Error(`Google ${requiredService} is not connected or its refresh token is unavailable.`)
    }
    const refresh_token = decrypt(integration.tokens?.refreshToken)

    const OAuthClient = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.GOOGLE_REDIRECT_URI

    );
    OAuthClient.setCredentials({ refresh_token })
    return OAuthClient
}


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

server.registerTool(
    "send_email",
    {
        description: "Send an email through authenticated user's connected Gmail account. Only execute after explicit users approval.",
        inputSchema: z.object({
            authToken: z.string().min(1),
            to: z.string().email(),
            subject: z.string().trim().min(1).max(200),
            body: z.string().trim().min(1).max(2000)
        })
    },
    async ({ authToken, to, subject, body }) => {
        try {
            const userId = verifyAuthToken(authToken)
            const OAuthClient = await getGoogleOauthClient(userId, "gmail")
            const gmail = google.gmail({
                version: "v1",
                auth: OAuthClient
            })

            const base64Subject = Buffer.from(subject, "utf8").toString("base64");

            const encodedSubject = `=?UTF-8?B?${base64Subject}?=`;

            const emailLines = [
                `To: ${to}`,
                `Subject: ${encodedSubject}`,
                "MIME-Version: 1.0",
                "Content-Type: text/plain; charset=utf-8",
                "Content-Transfer-Encoding: 7bit",
                "",
                body
            ];

            const rawEmail = emailLines.join("\r\n");

            const encodedMessage = Buffer.from(rawEmail, "utf8")
                .toString("base64")
                .replace(/\+/g, "-")
                .replace(/\//g, "_")
                .replace(/=+$/, "");

            const response = await gmail.users.messages.send({
                userId: "me",
                requestBody: { raw: encodedMessage }
            })

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify({
                            success: true,
                            message: "email sent Successfully",
                            messageId: response?.data?.id,
                            recipient: to,
                            subject
                        }),
                    }
                ]
            }

        } catch (error) {
            console.error(error);
            return {
                content: [
                    {
                        type: "text",
                        text: `Send email failed: ${error?.message || error}`,
                    }
                ],
                isError: true
            };
        }
    }
);


server.registerTool(
    "create_calendar_event",
    {
        description: "Create an event in the authenticated user's primary Google Calendar. Resolve relative dates using the current date. Default timezone: Asia/Kolkata.",
        inputSchema: z.object({
            authToken: z.string().min(1),
            summary: z.string().trim().min(1).max(200),
            description: z.string().trim().max(5000).optional(),
            startDateTime: z.string().datetime({ offset: true }),
            endDateTime: z.string().datetime({ offset: true }),
            timeZone: z.string().trim().min(1).default("Asia/Kolkata"),

        })
    },
    async ({ authToken, summary,description,startDateTime,endDateTime,timeZone }) => {
        try {
            const userId = verifyAuthToken(authToken)
            const OAuthClient = await getGoogleOauthClient(userId, "google_calendar")
            const start = new Date(startDateTime);
            const end = new Date(endDateTime);

            if(end<=start){
                return {
                    content:[
                        {
                            type:"text",
                            text:"The event end time must be later than its start time. ",
                        },
                    ]
                
                }

            }

            if(start<=new Date())return {
                    content:[
                        {
                            type:"text",
                            text:"The event start time must be in the future.",
                        },
                    ]
                
                }


            const calendar = google.calendar({
                version: "v3",
                auth: OAuthClient
            })

            const response = await calendar.events.insert({
                calendarId:"primary",
                requestBody: {
                    summary,
                    ...(description?{description}:{}),
                    start:{dateTime:start.toISOString(),timeZone},
                    end:{dateTime:end.toISOString(),timeZone}
                    
                }
            })

            

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify({
                            success: true,
                            message: "calendar event created successfully",
                            event: {
                                id:response.data.id,
                                summary:response.data.summary,
                                start:response.data.start,
                                end:response.data.end,
                                htmlLink:response.data.htmlLink
                            }
                        }),
                    }
                ]
            }

        } catch (error) {
            console.error(error);
            return {
                content: [
                    {
                        type: "text",
                        text: "Create event failed",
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
