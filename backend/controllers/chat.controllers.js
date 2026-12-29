import Agent from "../model/agent.model.js"
import { createAgentGraph } from "../utils/agentGraph.js"
import chatGraph from "../utils/chatGraph.js"
import { HumanMessage } from "@langchain/core/messages"


export const chat = async (req, res) => {
    try {
        const { message } = req.body
        const threadId = String(req.user?._id || "")
        if (!message) {
            return res.status(400).json({ message: "message required" })
        }

        const data = await chatGraph.invoke(
            {
                messages: [new HumanMessage(message)]
            },
            {
                configurable: { thread_id: threadId }
            }
        )

        const lastMessage = data.messages[data.messages.length - 1].content

        return res.status(200).json({ aiResponse: lastMessage })

    } catch (error) {
        return res.status(500).json({ message: `chat controller error ${error}` })

    }
}

export const agentChat = async (req, res) => {
    try {
        const { message, agent } = req.body;
        const agentName = typeof agent === "string" ? agent : agent?.name;

        if (!message) {
            return res.status(400).json({ message: "message required" });
        }

        if (!agentName) {
            return res.status(400).json({ message: "agent required" });
        }

        const existingAgent = await Agent.findOne({ name: agentName, userId: req.user?._id });
        if (!existingAgent) {
            return res.status(404).json({ message: "Agent not found" });
        }

        const threadId = `${String(req.user?._id || "")}:${String(existingAgent._id)}`;
        const graph = await createAgentGraph(existingAgent, req.user._id);

        const result = await graph.invoke(
            {
                messages: [new HumanMessage(message)],
            },
            {
                configurable: { thread_id: threadId }, recursionLimit: 15
            }
        );

        const lastMessage = result.messages[result.messages.length - 1].content;

        return res.status(200).json({ aiResponse: lastMessage });

    } catch (error) {
        console.error("agentChat error:", error);
        return res.status(500).json({ message: error?.message || `chat controller error ${error}` });
    }
};