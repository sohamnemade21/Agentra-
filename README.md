# Agentra — AI Automation Platform & Custom AI Agent Builder

Agentra is an AI-powered automation platform that combines conversational AI, customizable AI agents, and external tool integrations in one application. It allows users to interact with an AI assistant, create agents with their own instructions and knowledge, and connect external services so supported tasks can be performed through natural language.

Built with the MERN stack and agent-oriented AI technologies, Agentra uses LangChain, LangGraph, and the Model Context Protocol (MCP) to connect language models with tools and external services.

The goal of Agentra is to make AI-powered automation more accessible by allowing users to configure agents around their requirements instead of relying on a single general-purpose assistant.

---

## Overview

Agentra brings together three main capabilities:

- **AI Chat:** An interactive conversational interface for asking questions and requesting assistance.
- **Custom AI Agents:** Create and manage agents with individual names, instructions, knowledge-base content, and selected tools.
- **External Integrations:** Connect supported third-party accounts and allow AI agents to interact with services through available integrations and MCP tools.

The platform is designed around a modular architecture, separating the frontend, backend APIs, AI orchestration, authentication, and external service integrations.

## Key Features

### 1. AI-Powered Chat Interface

- Conversational interface for interacting with an AI assistant.
- Natural-language interaction for questions, research, and supported tasks.
- Backend-powered AI responses using a language model.
- Conversation state and thread management through LangGraph.
- Separate chat execution for the general assistant and custom agents.

### 2. Custom AI Agent Builder

Users can create their own AI agents and configure their behavior.

Each agent supports:

- Custom agent name.
- Custom instructions defining the agent's behavior and responsibilities.
- Knowledge-base content to provide additional context.
- Selection of available tools and capabilities.
- Individual agent configuration.

### 3. Agent Management

The agent workspace provides functionality to:

- View created agents.
- Search agents by name, instructions, or knowledge-base content.
- Delete existing agents.
- Select an agent and use it in the chat interface.
- Maintain separate agent configurations.

### 4. Agentic AI and Workflow Orchestration

Agentra uses LangChain and LangGraph to coordinate language-model interactions and tool execution.

The agent execution layer supports:

- Tool selection based on the user's request.
- Structured tool inputs using schema validation.
- Multi-step tool execution.
- Agent-specific instructions and context.
- Conversation state persistence using MongoDB-backed LangGraph checkpoints.
- Error handling for tool and execution failures.

### 5. Model Context Protocol (MCP)

MCP provides a standardized way to expose external capabilities to AI agents.

Agentra uses MCP to connect its AI execution layer with tools such as:

- Web search.
- Gmail email operations.
- Google Calendar event creation.

The MCP integration separates tool implementation from the agent's reasoning and orchestration logic, making it easier to manage and extend available capabilities.

### 6. Gmail Integration

Users can connect their Google account through OAuth authentication.

Supported functionality includes:

- Connecting a Google account.
- Accessing the authenticated user's connected Gmail capabilities.
- Sending emails through the available email tool.
- Inferring suitable email subjects and message bodies from natural-language requests.
- Disconnecting the Google integration.

Email operations use the connected account's authorization rather than asking users to provide their passwords or access tokens in chat.

### 7. Google Calendar Integration

Agentra supports connecting Google accounts for calendar-related automation.

Available functionality includes:

- Google account authorization.
- Creating calendar events through the AI agent.
- Inferring event details from natural-language requests.
- Handling event titles, descriptions, dates, and times.
- Using Asia/Kolkata as the default timezone.
- Disconnecting the Google integration.

### 8. Instagram Integration

Agentra includes an Instagram account connection flow using Meta's authorization and Graph API infrastructure.

The integration layer is designed to support connected Instagram account information and content-publishing capabilities, subject to the permissions and API access granted to the application.

### 9. Authentication and User Management

- Firebase Authentication for user authentication.
- Firebase Admin SDK for backend token verification.
- JWT-based application authentication.
- HTTP-only authentication cookies.
- Protected backend routes.
- MongoDB-based user records.

### 10. Modern User Interface

The frontend provides a responsive interface with:

- AI chat workspace.
- Agent management dashboard.
- Custom agent creation page.
- Integrations management page.
- Login interface.
- Reusable UI components.
- Responsive layouts and interactive controls.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| Vite | Frontend development and build tooling |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive layouts |
| Shadcn UI components | Reusable interface components |
| Redux Toolkit | Global application state management |
| React Redux | Connecting React components to Redux |
| React Router | Client-side navigation |
| Lucide React | Interface icons |
| React Icons | Additional icon support |
| Firebase | Frontend authentication |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend API and routing |
| MongoDB | Application data storage |
| Mongoose | MongoDB object modeling |
| Firebase Admin SDK | Authentication token verification |
| JSON Web Token | Application authentication |
| Cookie Parser | Authentication cookie handling |
| CORS | Cross-origin request configuration |
| Axios | HTTP requests to external APIs |
| Google APIs | Google account and service integrations |
| dotenv | Environment-based configuration |

### AI and Agent Orchestration

| Technology | Purpose |
|---|---|
| LangChain | LLM and tool integration |
| LangGraph | Agent execution and orchestration |
| Groq | Language model inference |
| MCP SDK | Model Context Protocol implementation |
| LangChain MCP Adapters | Connecting MCP tools to LangChain |
| LangGraph MongoDB Checkpointer | Conversation state persistence |
| Zod | Structured tool input validation |
| Tavily | Web search integration |

---

## Project Architecture

Agentra follows a modular full-stack architecture.

```text
Agentra/
│
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   ├── firebase.js
│   │   ├── googleOAuth.js
│   │   └── encrypt-decrypt.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── agent.controllers.js
│   │   ├── chat.controllers.js
│   │   └── integrations.controller.js
│   │
│   ├── middleware/
│   │   └── protect.js
│   │
│   ├── model/
│   │   ├── user.model.js
│   │   ├── agent.model.js
│   │   └── integration.model.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── agent.routes.js
│   │   ├── chat.routes.js
│   │   └── integration.routes.js
│   │
│   ├── mcp/
│   │   ├── server.js
│   │   └── langgraph-mcp.js
│   │
│   ├── utils/
│   │   ├── agentGraph.js
│   │   └── chatGraph.js
│   │
│   ├── index.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── ui/
│   │   ├── features/
│   │   │   ├── agent.js
│   │   │   ├── auth.js
│   │   │   ├── chat.js
│   │   │   └── integration.features.js
│   │   │
│   │   ├── pages/
│   │   │   ├── home.jsx
│   │   │   ├── agents.jsx
│   │   │   ├── createagent.jsx
│   │   │   ├── integrations.pages.jsx
│   │   │   └── login.jsx
│   │   │
│   │   ├── redux/
│   │   │   ├── store.js
│   │   │   ├── userSlice.js
│   │   │   └── agentSlice.js
│   │   │
│   │   ├── firebase.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── index.html
│   └── package.json
│
├── package.json
└── README.md
```

### Architecture Flow

```text
                   USER
                     |
                     v
             REACT FRONTEND
                     |
          +----------+----------+
          |          |          |
          v          v          v
       AI CHAT    AGENT       INTEGRATIONS
                  BUILDER
          |          |          |
          +----------+----------+
                     |
                     v
               EXPRESS API
                     |
              AUTHENTICATION
                     |
                     v
             AI ORCHESTRATION
                     |
             LANGCHAIN + LANGGRAPH
                     |
                     v
                 MCP TOOLS
                     |
       +-------------+-------------+
       |             |             |
       v             v             v
   WEB SEARCH      GMAIL      GOOGLE CALENDAR
                     |
                     v
                  MONGODB
```

---

## Backend API Structure

The backend exposes REST API endpoints for authentication, agents, chat, and integrations.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/logout` | Log out the user |
| GET | `/api/auth/me` | Retrieve the authenticated user |

### Agents

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/agent/` | Create an AI agent |
| GET | `/api/agent/all` | Retrieve the user's agents |
| GET | `/api/agent/:id` | Retrieve an agent by ID |
| DELETE | `/api/agent/:id` | Delete an agent |

### Chat

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chat/` | Interact with the general AI assistant |
| POST | `/api/chat/agent` | Interact with a selected custom agent |

### Integrations

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/integrations/google/connect` | Start Google OAuth connection |
| GET | `/api/integrations/google/callback` | Handle Google OAuth callback |
| GET | `/api/integrations/instagram/connect` | Start Instagram authorization |
| GET | `/api/integrations/instagram/callback` | Handle Instagram authorization callback |
| GET | `/api/integrations/google/disconnect` | Disconnect Google integration |
| GET | `/api/integrations/instagram/disconnect` | Disconnect Instagram integration |
| GET | `/api/integrations/all` | Retrieve connected integrations |

Protected endpoints require valid application authentication.

---

## Getting Started

Follow these steps to run Agentra locally.

### Prerequisites

Install the following before starting:

- Node.js and npm.
- MongoDB instance or MongoDB Atlas account.
- Firebase project with Authentication configured.
- Groq API access.
- Google Cloud project with the required OAuth configuration for Gmail and Google Calendar.
- Meta developer application for Instagram integration.
- Tavily API access for web search functionality.

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd Agentra
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Backend Settings

Create a local environment configuration file inside the `backend` directory.

Configure the required database, authentication, AI model, OAuth, MCP, and integration settings using your own credentials.

Keep this file private. Never commit environment files, service-account credentials, access tokens, refresh tokens, or API keys to Git.

### 4. Start the Backend

```bash
npm run dev
```

The backend starts using its configured `PORT` value. The default port in the current backend entry point is `5000`.

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 6. Configure Frontend Settings

Create a local frontend environment configuration file and configure the API base URL to point to the running backend.

The frontend uses Vite environment configuration for the backend API URL.

### 7. Start the Frontend

```bash
npm run dev
```

Vite will display the local frontend URL in the terminal. Open that URL in your browser.

**Important:** Ensure the frontend API URL and backend port match. If you change the backend port, update the frontend API configuration accordingly.

---

## How Agentra Works

### General AI Chat

1. The user enters a message in the chat interface.
2. The frontend sends the request to the backend.
3. The backend validates the request and authenticated user.
4. LangGraph manages the conversational execution.
5. The language model generates a response or uses an available tool.
6. The response is returned to the frontend.

### Custom Agent Execution

1. The user creates an agent.
2. The agent's name, instructions, knowledge-base content, and selected tools are stored in MongoDB.
3. The user selects an agent from the agent workspace.
4. The frontend sends the message and selected agent information to the backend.
5. The backend retrieves the agent belonging to the authenticated user.
6. LangGraph initializes the agent execution using its configuration.
7. Available MCP tools are exposed to the model.
8. The agent processes the request and returns its response.

### External Tool Execution

1. The user requests an action through chat.
2. The language model determines whether an available tool is relevant.
3. LangGraph coordinates the tool execution.
4. The MCP integration invokes the corresponding external capability.
5. The result is returned to the agent.
6. The agent uses the result to formulate its response.

---

## Security and Privacy

Agentra uses authentication and integration-specific authorization to connect users with external services.

Important security considerations include:

- Firebase token verification on the backend.
- Protected API routes.
- HTTP-only authentication cookies.
- OAuth-based third-party account connections.
- User-specific agent retrieval during agent chat.
- Protected storage of integration credentials.
- Separation of application configuration from source code.

Users and contributors should never expose credentials, service-account files, OAuth tokens, or private configuration files in public repositories.

---

## Development Notes

Agentra is an actively developed project. Its architecture is modular so that AI capabilities, integrations, and agent functionality can be extended over time.

The current implementation focuses on conversational AI, custom agent configuration, LangGraph orchestration, MCP-based tool access, authentication, and external integrations.

Not every possible automation, integration, or SaaS capability is currently implemented. The actual functionality depends on the tools configured and the permissions granted to connected accounts.

---

## Learning Outcomes

Working with Agentra involves practical experience with:

- Full-stack application development using the MERN stack.
- Building REST APIs with Express.js.
- MongoDB database modeling and persistence.
- Authentication using Firebase and JWT.
- Building AI applications with LangChain.
- Designing agent execution flows using LangGraph.
- Connecting external tools through MCP.
- Integrating third-party APIs using OAuth 2.0.
- Managing application state using Redux Toolkit.
- Building reusable React components.
- Handling asynchronous tool execution and external API responses.
- Structuring a modular AI-powered application.

---

## Future Development

Potential areas for further development include:

- Visual drag-and-drop workflow builder.
- Advanced multi-agent collaboration.
- More third-party integrations.
- Agent execution history and monitoring.
- Advanced memory and retrieval-augmented generation (RAG).
- Scheduling and recurring automation.
- Usage analytics and subscription management.
- More granular permissions and approval controls.
- Scalable background task processing.

These are possible extensions, not claims that all such features are already available.

---

## Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a new feature branch.
3. Make your changes.
4. Test the affected functionality.
5. Commit your changes.
6. Open a pull request with a clear description.

Please avoid committing environment files, credentials, generated build files, or dependency folders.

---

## Author

**Soham Nemade**

AI & Data Science | Full-Stack Development | Agentic AI

- GitHub: [@sohamnemade21](https://github.com/sohamnemade21)

---

## License

This project is currently provided for learning and development purposes. Add an explicit license to the repository if you intend to permit reuse, modification, or redistribution.



