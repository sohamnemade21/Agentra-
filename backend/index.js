import cors from "cors"
import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.routes.js";
import agentRouter from "./routes/agent.routes.js";
import chatRouter from "./routes/chat.routes.js";
import { getMcpTools } from "./mcp/langgraph-mcp.js";
import integrationRouter from "./routes/integration.routes.js";

dotenv.config();

const app = express();

const port = process.env.PORT || 5000;

app.use(express.json())
app.use(cors({
    origin: (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, ""),
    credentials: true
}))

app.use(cookieParser())

app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRouter)
app.use("/api/agent", agentRouter)
app.use("/api/chat", chatRouter)
app.use("/api/integrations", integrationRouter)

getMcpTools()

try {
    await connectDB();
    app.listen(port, () => {
        console.log("Server started at", port);
    });
} catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
}
