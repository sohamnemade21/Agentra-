import "dotenv/config";
import { ChatGroq } from "@langchain/groq";
import { StateGraph, MessagesAnnotation } from "@langchain/langgraph";
import { MongoClient } from "mongodb";
import { MongoDBSaver } from "@langchain/langgraph-checkpoint-mongodb";

const llm = new ChatGroq({
    model: "openai/gpt-oss-20b",
    temperature: 0,
    maxRetries: 2,
    maxTokens: undefined,
});

const client = new MongoClient(process.env.MONGODB_URI);

const checkpointer = new MongoDBSaver({ client, dbName: "Agentra" });

const chatNode = async (state) => {
    const recentMessages = state.messages.slice(-4)
    const response = await llm.invoke(recentMessages);

    return {
        messages: [response],
    };
};

const workFlow = new StateGraph(MessagesAnnotation)
    .addNode("chatNode", chatNode)
    .addEdge("__start__", "chatNode")
    .addEdge("chatNode", "__end__");

const chatGraph = workFlow.compile({ checkpointer });

export default chatGraph;
