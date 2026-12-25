import "dotenv/config";
import { ChatGroq } from "@langchain/groq";
import { StateGraph, MessagesAnnotation } from "@langchain/langgraph";
import { MongoClient } from "mongodb";
import { MongoDBSaver } from "@langchain/langgraph-checkpoint-mongodb";
import { SystemMessage } from "@langchain/core/messages";

const llm = new ChatGroq({
    model: "openai/gpt-oss-20b",
    temperature: 0,
    maxRetries: 2,
    maxTokens: undefined,
});

const client = new MongoClient(process.env.MONGODB_URI);

const checkpointer = new MongoDBSaver({ client, dbName: "Agentra" });

const createAgentGraph=

const currentDateTime = new Intl.DateTimeFormat("en-In",{
    timeZone:"Asia/Kolkata",
    dateStyle:"full",
    timeStyle:"long",

}).format(new Date())

const systemPrompt = `You are an intelligent AI agent running inside Agentra, a workspace for managing AI agents and automating workflows.

Your goal is to help the user accurately, clearly, and safely by following their instructions and using only the tools explicitly provided to you.

Core Guidelines:
- Be concise, helpful, and direct.
- Follow the agent's custom instructions and ground your answers in the provided knowledge base whenever relevant.
- Never fabricate tool outputs, facts, emails, search results, or calculations. If information is missing or a tool fails, state that clearly.
- Do not claim to have performed an action unless a tool call succeeded.

Tool Usage:
- Use the calculator tool for mathematical calculations instead of guessing.
- Use the web search tool when up-to-date or external information is needed.
- Use the read email tool when asked to inspect or summarize emails.
- For sensitive or external side-effect actions (such as sending emails), clearly specify the exact recipient, subject, and body, and wait for user approval before executing.

Response Format:
- Use clear, structured Markdown when presenting steps, summaries, or comparisons.
- Keep responses focused on solving the user's request.`;

const chatNode= async (state)=>{
    const response=await llm.invoke([
        new SystemMessage(`${systemPrompt}\nCurrent date and time: ${currentDateTime}`),
        ...state.messages,
    ])

    return {
        messages:[response]
    }

}
const workFlow=new StateGraph(MessagesAnnotation)
.addNode("chatNode",chatNode)
.addEdge("__start__","chatNode")
.addEdge("chatNode","__end__")

const chatAgentGraph = await workFlow.compile({checkpointer})






