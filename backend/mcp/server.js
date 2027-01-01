
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { success, z } from "zod";
import { TavilySearch } from "@langchain/tavily";
import jwt from "jsonwebtoken";
import { google } from "googleapis";
import Integration from "../model/integration.model.js";

import axios from "axios"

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

const getHeaders = (headers = [], name) => {
    headers.find((h) => h.name.toLowerCase() === name.toLowerCase())
    return headers?.value || ""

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
    async ({ authToken, summary, description, startDateTime, endDateTime, timeZone }) => {
        try {
            const userId = verifyAuthToken(authToken)
            const OAuthClient = await getGoogleOauthClient(userId, "google_calendar")
            const start = new Date(startDateTime);
            const end = new Date(endDateTime);

            if (end <= start) {
                return {
                    content: [
                        {
                            type: "text",
                            text: "The event end time must be later than its start time. ",
                        },
                    ]

                }

            }

            if (start <= new Date()) return {
                content: [
                    {
                        type: "text",
                        text: "The event start time must be in the future.",
                    },
                ]

            }


            const calendar = google.calendar({
                version: "v3",
                auth: OAuthClient
            })

            const response = await calendar.events.insert({
                calendarId: "primary",
                requestBody: {
                    summary,
                    ...(description ? { description } : {}),
                    start: { dateTime: start.toISOString(), timeZone },
                    end: { dateTime: end.toISOString(), timeZone }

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
                                id: response.data.id,
                                summary: response.data.summary,
                                start: response.data.start,
                                end: response.data.end,
                                htmlLink: response.data.htmlLink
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


const getHeader = (headers = [], name) =>
    headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || "";

server.registerTool(
    "list_emails",
    {
        description: "List or search emails from authenticated user's Gmail Account.",
        inputSchema: z.object({
            authToken: z.string().min(1),
            query: z.string().trim().max(500).default("in:inbox"),
            maxResults: z.number().int().min(1).max(25).default(10),
        })
    },
    async ({ authToken, query, maxResults }) => {
        try {
            const userId = verifyAuthToken(authToken)
            const OAuthClient = await getGoogleOauthClient(userId, "gmail")
            const gmail = google.gmail({
                version: "v1",
                auth: OAuthClient
            })

            const listResponse = await gmail.users.messages.list({
                userId: "me",
                q: query,
                maxResults
            })

            const messagesRef = listResponse.data.messages || []

            const emails = await Promise.all(
                messagesRef.map(async (ref) => {
                    const response = await gmail.users.messages.get({
                        id: ref.id,
                        userId: "me",
                        format: "metadata",
                        metadataHeaders: ["From", "To", "Subject", "Date"]
                    })
                    const message = response?.data
                    const headers = message?.payload?.headers || []

                    return {
                        id: message.id,
                        threadId: message.threadId,
                        From: getHeader(headers, "From"),
                        to: getHeader(headers, "To"),
                        subject: getHeader(headers, "Subject") || "(No subject)",
                        date: getHeader(headers, "Date"),
                        snippet: message.snippet || "",
                        unread: (message.labelIds || []).includes("UNREAD"),

                    }
                })

            )

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify({
                            success: true,
                            query,
                            count: emails.length,
                            nextPageToken: listResponse.data.nextPageToken || null,
                            emails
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
                        text: `List email failed: ${error?.message || error}`,
                    }
                ],
                isError: true
            };
        }
    }
);

server.registerTool(
    "list_calendar_event",
    {
        description: "Retrieve events from authenticated user's primary Google Calendar.",
        inputSchema: z.object({
            authToken: z.string().min(1),
            timeMin: z.string().datetime({ offset: true }),
            timeMax: z.string().datetime({ offset: true }),
            maxResults: z.number().int().min(1).max(50).default(10),

        })
    },
    async ({ authToken, timeMax, timeMin, maxResults }) => {
        try {
            const userId = verifyAuthToken(authToken)
            const OAuthClient = await getGoogleOauthClient(userId, "google_calendar")
            const start = new Date(timeMin);
            const end = new Date(timeMax);

            if (end <= start) {
                return {
                    content: [
                        {
                            type: "text",
                            text: "The event end time must be later than its start time. ",
                        },
                    ]

                }

            }



            const calendar = google.calendar({
                version: "v3",
                auth: OAuthClient
            })

            const response = await calendar.events.list({
                calendarId: "primary",
                timeMin: start.toISOString(),
                timeMax: end.toISOString(),
                maxResults,
                singleEvents: true,
                orderBy: "startTime"
            })

            const events = (response.data.items || []).map((event) => ({
                id: event.id,
                summary: event.summary || "No event titles.",
                description: event.description,
                start: event.start?.dateTime || event.start?.date || null,
                end: event.end?.dateTime || event.end?.date || null,
                htmlLink: event.htmlLink || null,
                status: event.status
            }))



            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify({
                            success: true,
                            count: events.length,
                            events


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
                        text: " event failed",
                    }
                ],
                isError: true
            };
        }
    }
);

server.registerTool(
    "publish_instagram_post",
    {
        description: "Publish an image to authenticated user's connected Instagram account.",
        inputSchema: z.object({
            authToken: z.string().min(1),
            imageUrl: z.string().url().refine((url) => url.startsWith("https://")),
            caption: z.string().trim().max(2200).optional(),
        })
    },
    async ({ authToken, imageUrl, caption }) => {
        try {
            const userId = verifyAuthToken(authToken);
            await connectDb();

            const integration = await Integration.findOne({
                userId,
                provider: "instagram",
                services: "instagram",
                status: "connected"
            }).select("+tokens.accessToken providerAccountId account.username tokens.expiresAt");

            if (!integration?.tokens?.accessToken || !integration?.providerAccountId) {
                throw new Error(
                    `Instagram is not connected or its access token is unavailable.`
                );
            }

            const access_token = decrypt(integration.tokens.accessToken);
            const graphVersion = process.env.INSTAGRAM_GRAPH_VERSION || "v23.0";
            const graphUrl = `https://graph.facebook.com/${graphVersion}`;

            const response = await axios.post(`${graphUrl}/${integration.providerAccountId}/media`, null, {
                params: { image_url: imageUrl, caption, access_token }
            });

            console.error("insta response", response.data);

            const creationId = response.data?.id;

            let isReady = false;

            for (let attempt = 0; attempt < 10; attempt++) {
                const statusResponse = await axios.get(`${graphUrl}/${creationId}`, {
                    params: { fields: "status_code", access_token }
                });

                if (statusResponse.data?.status_code === "FINISHED") {
                    isReady = true;
                    break;
                }
                await new Promise((resolve) => setTimeout(resolve, 3000));
            }

            if (!isReady) {
                return {
                    content: [
                        {
                            type: "text",
                            text: "Instagram media processing timeout.",
                        },
                    ],
                    isError: true,
                };
            }

            const publishResponse = await axios.post(`${graphUrl}/${integration.providerAccountId}/media_publish`, null, {
                params: { creation_id: creationId, access_token }
            });

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify({
                            success: true,
                            mediaId: publishResponse.data?.id,
                            caption
                        }),
                    },
                ]
            };

        } catch (error) {
            console.error(error);
            return {
                content: [
                    {
                        type: "text",
                        text: `instagram publishing failed ${error}`,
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
