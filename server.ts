import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // Initialize Gemini API
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || "dummy", // In dev, we might not have a key immediately
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // AI Routes
  const aiRouter = express.Router();

  aiRouter.post("/chat", async (req, res) => {
    try {
      const { message, history, context, stream } = req.body;
      const model = "gemini-3.6-flash";
      const systemInstruction = `You are a helpful AI assistant inside a work management platform (Sophisticated Work). Context: ${context || 'None'}`;
      
      const chat = ai.chats.create({
        model,
        config: { systemInstruction }
      });

      if (stream) {
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        
        const streamResponse = await chat.sendMessageStream({ message });
        for await (const chunk of streamResponse) {
          const text = chunk.text;
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
        res.write(`data: [DONE]\n\n`);
        res.end();
      } else {
        const response = await chat.sendMessage({ message });
        res.json({ text: response.text });
      }
    } catch (err: any) {
      console.error("AI Error:", err);
      if (!res.headersSent) {
        res.status(500).json({ error: err.message });
      } else {
        res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
        res.end();
      }
    }
  });

  aiRouter.post("/task/suggest", async (req, res) => {
    try {
      const { action, taskData, comments } = req.body;
      let prompt = "";
      
      if (action === 'generate-description') {
        prompt = `Generate a comprehensive description for a task titled "${taskData.title}". Include context, goals, and acceptance criteria.`;
      } else if (action === 'rewrite-description') {
        prompt = `Rewrite and improve the following task description to be clearer and more professional:\n\n${taskData.description}`;
      } else if (action === 'summarize-comments') {
        prompt = `Summarize the following comments into key takeaways and action items:\n\n${comments.map((c: any) => c.text).join('\n')}`;
      } else if (action === 'break-into-subtasks') {
        prompt = `Break down the task "${taskData.title}" into 3-5 logical subtasks. Return as a JSON array of strings.`;
      } else {
        prompt = `Perform ${action} on task ${taskData.title}`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an AI task assistant. Return only the requested content without markdown wrapping unless requested."
        }
      });
      res.json({ result: response.text });
    } catch (err: any) {
      console.error("AI Error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  aiRouter.post("/project/plan", async (req, res) => {
    try {
      const { projectDetails } = req.body;
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Generate a project plan for ${projectDetails.name}. Description: ${projectDetails.description}. Include milestones and key deliverables.`,
      });
      res.json({ result: response.text });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  aiRouter.post("/summarize", async (req, res) => {
    try {
      const { type, data } = req.body;
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Summarize the following ${type} data:\n\n${JSON.stringify(data).substring(0, 5000)}`,
      });
      res.json({ result: response.text });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  aiRouter.post("/report", async (req, res) => {
    try {
      const { type, data } = req.body;
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Generate a ${type} report based on this data:\n\n${JSON.stringify(data).substring(0, 5000)}`,
      });
      res.json({ result: response.text });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  aiRouter.post("/search", async (req, res) => {
    try {
      const { query, availableData } = req.body;
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Convert this natural language search query "${query}" into a structured JSON filter object or answer based on the available data summary: ${JSON.stringify(availableData).substring(0, 3000)}.`,
        config: {
            responseMimeType: "application/json",
        }
      });
      res.json({ result: response.text });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  aiRouter.post("/prioritize", async (req, res) => {
    try {
      const { tasks } = req.body;
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Analyze these tasks and return a JSON object with 'recommendedTaskIds' (array of ids in priority order) and 'reasoning' (string). Tasks:\n\n${JSON.stringify(tasks).substring(0, 8000)}`,
        config: {
            responseMimeType: "application/json",
        }
      });
      res.json({ result: response.text });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  aiRouter.post("/workload", async (req, res) => {
    try {
      const { workloadData } = req.body;
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Analyze this workload data and return a JSON object with 'insights' (array of strings) and 'recommendations' (array of strings). Data:\n\n${JSON.stringify(workloadData).substring(0, 5000)}`,
        config: {
            responseMimeType: "application/json",
        }
      });
      res.json({ result: response.text });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // Versioned REST API v1
  // ==========================================
  const v1Router = express.Router();

  // Auth & Rate Limit Middlewares for /v1
  const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

  const v1AuthAndLimitMiddleware = (requiredScope: string) => {
    return (req: express.Request, res: express.Response, next: express.NextFunction) => {
      const authHeader = req.headers["authorization"] || "";
      const ip = req.ip || "127.0.0.1";
      
      // 1. Rate Limiting check
      const now = Date.now();
      const limitWindowMs = 60 * 1000; // 1 minute
      const limitRequests = 60; // 60 per minute
      
      let clientLimit = rateLimitStore.get(ip);
      if (!clientLimit || now > clientLimit.resetTime) {
        clientLimit = { count: 0, resetTime: now + limitWindowMs };
      }
      
      clientLimit.count++;
      rateLimitStore.set(ip, clientLimit);
      
      res.setHeader("X-RateLimit-Limit", limitRequests);
      res.setHeader("X-RateLimit-Remaining", Math.max(0, limitRequests - clientLimit.count));
      res.setHeader("X-RateLimit-Reset", Math.ceil(clientLimit.resetTime / 1000));
      
      if (clientLimit.count > limitRequests) {
        res.status(429).json({
          error: "Too Many Requests",
          message: "API rate limit exceeded. Standard policy is 60 requests per minute.",
          retryAfterSeconds: Math.ceil((clientLimit.resetTime - now) / 1000)
        });
        return;
      }
      
      // 2. Authentication check
      let token = "";
      if (authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7);
      } else if (req.query.api_key) {
        token = req.query.api_key as string;
      }
      
      if (!token) {
        res.status(401).json({
          error: "Unauthorized",
          message: "Missing Bearer Token or api_key parameter in Authorization header."
        });
        return;
      }
      
      // Sandbox scopes
      const scopes = ["workspace.read", "workspace.write", "projects.read", "projects.write", "tasks.read", "tasks.write", "files.read", "files.write", "comments.read", "comments.write", "notifications.read", "automation.execute", "ai.use", "admin.manage"];
      
      // Validate scope
      if (requiredScope && !scopes.includes(requiredScope)) {
        res.status(403).json({
          error: "Forbidden",
          message: `Missing required scope: ${requiredScope}`
        });
        return;
      }
      
      next();
    };
  };

  // Mock DB State
  let mockProjects = [
    { id: "proj-1", name: "Sophisticated Work SaaS Core", category: "Product", status: "ACTIVE", createdAt: "2026-01-10T12:00:00Z" },
    { id: "proj-2", name: "Enterprise Security Alignment", category: "Security", status: "ACTIVE", createdAt: "2026-02-15T12:00:00Z" },
    { id: "proj-3", name: "Website Redesign & Copy", category: "Marketing", status: "COMPLETED", createdAt: "2026-03-20T12:00:00Z" }
  ];

  let mockTasks = [
    { id: "task-1", projectId: "proj-1", title: "Define REST endpoint structures", status: "COMPLETED", priority: "HIGH", description: "Design /v1 endpoints for work, projects, tasks, comments.", assignee: "Chief Platform Architect", createdAt: "2026-06-15T12:00:00Z" },
    { id: "task-2", projectId: "proj-1", title: "Implement OAuth Scope Checks", status: "IN_PROGRESS", priority: "HIGH", description: "Ensure route scopes validate and return 403 correctly.", assignee: "Chief Platform Architect", createdAt: "2026-06-18T12:00:00Z" },
    { id: "task-3", projectId: "proj-1", title: "Write Python SDK instructions", status: "PENDING", priority: "MEDIUM", description: "Document pip install and usage examples.", assignee: "Developer Relations", createdAt: "2026-06-20T12:00:00Z" },
    { id: "task-4", projectId: "proj-2", title: "Audit TLS configurations", status: "IN_PROGRESS", priority: "URGENT", description: "Complete internal security scan of APIs.", assignee: "Security Engineer", createdAt: "2026-06-22T12:00:00Z" }
  ];

  let mockComments = [
    { id: "comm-1", taskId: "task-1", text: "REST APIs look clean. Ready for testing.", author: "Chief Platform Architect", createdAt: "2026-06-16T10:00:00Z" }
  ];

  let mockUsers = [
    { id: "user-1", name: "Chief Platform Architect", email: "architect@sophisticated.com", role: "ADMIN" },
    { id: "user-2", name: "Developer Relations", email: "devrel@sophisticated.com", role: "MEMBER" },
    { id: "user-3", name: "Security Engineer", email: "security@sophisticated.com", role: "MEMBER" }
  ];

  let mockTeams = [
    { id: "team-1", name: "Platform Engineering", members: ["user-1", "user-3"] },
    { id: "team-2", name: "DevRel", members: ["user-2"] }
  ];

  let mockFiles = [
    { id: "file-1", name: "openapi_spec.json", size: "124KB", type: "JSON", url: "https://sophisticated.com/files/openapi_spec.json" }
  ];

  let mockNotifications = [
    { id: "not-1", title: "Task completed: Define REST endpoint structures", read: false, createdAt: "2026-06-16T10:00:00Z" }
  ];

  // Helper for pagination, filtering, sorting
  const applyQueryOptions = (list: any[], req: express.Request) => {
    let result = [...list];
    
    // Filtering
    Object.keys(req.query).forEach(key => {
      if (["page", "limit", "sort", "api_key"].includes(key)) return;
      const val = req.query[key] as string;
      result = result.filter(item => {
        if (item[key] === undefined) return true;
        return String(item[key]).toLowerCase() === val.toLowerCase();
      });
    });

    // Sorting
    const sort = req.query.sort as string;
    if (sort) {
      const [field, dir] = sort.split(":");
      result.sort((a, b) => {
        const valA = String(a[field] || "");
        const valB = String(b[field] || "");
        return dir === "desc" ? valB.localeCompare(valA) : valA.localeCompare(valB);
      });
    }

    // Pagination
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    
    return {
      data: result.slice(startIndex, endIndex),
      pagination: {
        page,
        limit,
        total: result.length,
        pages: Math.ceil(result.length / limit)
      }
    };
  };

  // 1. GET workspaces
  v1Router.get("/workspaces", v1AuthAndLimitMiddleware("workspace.read"), (req, res) => {
    res.json({
      workspaces: [
        { id: "ws-1", name: "Primary Work Workspace", plan: "ENTERPRISE", membersCount: 14 }
      ]
    });
  });

  // 2. Projects (GET, POST)
  v1Router.get("/projects", v1AuthAndLimitMiddleware("projects.read"), (req, res) => {
    res.json(applyQueryOptions(mockProjects, req));
  });

  v1Router.post("/projects", v1AuthAndLimitMiddleware("projects.write"), (req, res) => {
    const { name, category } = req.body;
    if (!name) return res.status(400).json({ error: "Missing required property: name" });
    const newProj = {
      id: "proj-" + Math.random().toString(36).substr(2, 9),
      name,
      category: category || "Productivity",
      status: "ACTIVE",
      createdAt: new Date().toISOString()
    };
    mockProjects.push(newProj);
    res.status(201).json(newProj);
  });

  // 3. Tasks (GET, POST, PUT, PATCH, DELETE, BULK)
  v1Router.get("/tasks", v1AuthAndLimitMiddleware("tasks.read"), (req, res) => {
    res.json(applyQueryOptions(mockTasks, req));
  });

  // Bulk tasks actions
  v1Router.post("/tasks/bulk", v1AuthAndLimitMiddleware("tasks.write"), (req, res) => {
    const { tasks } = req.body;
    if (!Array.isArray(tasks)) return res.status(400).json({ error: "Payload must be a JSON array of tasks under property 'tasks'" });
    const created: any[] = [];
    tasks.forEach(t => {
      const newTask = {
        id: "task-" + Math.random().toString(36).substr(2, 9),
        projectId: t.projectId || "proj-1",
        title: t.title || "Bulk Task",
        status: t.status || "PENDING",
        priority: t.priority || "MEDIUM",
        description: t.description || "",
        assignee: t.assignee || "Unassigned",
        createdAt: new Date().toISOString()
      };
      mockTasks.push(newTask);
      created.push(newTask);
    });
    res.status(201).json({ count: created.length, tasks: created });
  });

  v1Router.put("/tasks/bulk", v1AuthAndLimitMiddleware("tasks.write"), (req, res) => {
    const { tasks } = req.body;
    if (!Array.isArray(tasks)) return res.status(400).json({ error: "Payload must be a JSON array of task updates" });
    let updatedCount = 0;
    tasks.forEach(t => {
      const idx = mockTasks.findIndex(x => x.id === t.id);
      if (idx !== -1) {
        mockTasks[idx] = { ...mockTasks[idx], ...t };
        updatedCount++;
      }
    });
    res.json({ updatedCount, message: "Bulk update complete." });
  });

  v1Router.post("/tasks", v1AuthAndLimitMiddleware("tasks.write"), (req, res) => {
    const { title, projectId, description, priority } = req.body;
    if (!title) return res.status(400).json({ error: "Missing required property: title" });
    const newTask = {
      id: "task-" + Math.random().toString(36).substr(2, 9),
      projectId: projectId || "proj-1",
      title,
      status: "PENDING",
      priority: priority || "MEDIUM",
      description: description || "",
      assignee: "Unassigned",
      createdAt: new Date().toISOString()
    };
    mockTasks.push(newTask);
    res.status(201).json(newTask);
  });

  v1Router.get("/tasks/:id", v1AuthAndLimitMiddleware("tasks.read"), (req, res) => {
    const task = mockTasks.find(t => t.id === req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  });

  v1Router.put("/tasks/:id", v1AuthAndLimitMiddleware("tasks.write"), (req, res) => {
    const idx = mockTasks.findIndex(t => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Task not found" });
    mockTasks[idx] = { ...mockTasks[idx], ...req.body, id: req.params.id };
    res.json(mockTasks[idx]);
  });

  v1Router.patch("/tasks/:id", v1AuthAndLimitMiddleware("tasks.write"), (req, res) => {
    const idx = mockTasks.findIndex(t => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Task not found" });
    mockTasks[idx] = { ...mockTasks[idx], ...req.body, id: req.params.id };
    res.json(mockTasks[idx]);
  });

  v1Router.delete("/tasks/:id", v1AuthAndLimitMiddleware("tasks.write"), (req, res) => {
    const idx = mockTasks.findIndex(t => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Task not found" });
    mockTasks.splice(idx, 1);
    res.json({ message: "Task deleted successfully" });
  });

  // 4. Users (GET)
  v1Router.get("/users", v1AuthAndLimitMiddleware("workspace.read"), (req, res) => {
    res.json({ users: mockUsers });
  });

  // 5. Teams (GET)
  v1Router.get("/teams", v1AuthAndLimitMiddleware("workspace.read"), (req, res) => {
    res.json({ teams: mockTeams });
  });

  // 6. Files (GET)
  v1Router.get("/files", v1AuthAndLimitMiddleware("files.read"), (req, res) => {
    res.json({ files: mockFiles });
  });

  // 7. Comments (GET, POST)
  v1Router.get("/comments", v1AuthAndLimitMiddleware("comments.read"), (req, res) => {
    res.json({ comments: mockComments });
  });

  v1Router.post("/comments", v1AuthAndLimitMiddleware("comments.write"), (req, res) => {
    const { taskId, text } = req.body;
    if (!taskId || !text) return res.status(400).json({ error: "Missing parameters: taskId, text" });
    const newComm = {
      id: "comm-" + Math.random().toString(36).substr(2, 9),
      taskId,
      text,
      author: "API Integrator",
      createdAt: new Date().toISOString()
    };
    mockComments.push(newComm);
    res.status(201).json(newComm);
  });

  // 8. Search
  v1Router.get("/search", v1AuthAndLimitMiddleware("workspace.read"), (req, res) => {
    const q = (req.query.q as string || "").toLowerCase();
    const matches = mockTasks.filter(t => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q));
    res.json({ results: matches });
  });

  // 9. Dashboard
  v1Router.get("/dashboard", v1AuthAndLimitMiddleware("workspace.read"), (req, res) => {
    res.json({
      kpis: {
        totalTasks: mockTasks.length,
        completedTasks: mockTasks.filter(t => t.status === "COMPLETED").length,
        activeProjects: mockProjects.filter(p => p.status === "ACTIVE").length,
        teamSize: mockUsers.length
      }
    });
  });

  // 10. Calendar
  v1Router.get("/calendar", v1AuthAndLimitMiddleware("tasks.read"), (req, res) => {
    res.json({
      events: mockTasks.map(t => ({
        id: t.id,
        title: t.title,
        start: new Date().toISOString().split("T")[0],
        allDay: true
      }))
    });
  });

  // 11. Notifications
  v1Router.get("/notifications", v1AuthAndLimitMiddleware("notifications.read"), (req, res) => {
    res.json({ notifications: mockNotifications });
  });

  // 12. Automation trigger
  v1Router.post("/automation", v1AuthAndLimitMiddleware("automation.execute"), (req, res) => {
    const { triggerType } = req.body;
    res.json({
      status: "EXECUTED",
      triggerType: triggerType || "API_CALL",
      timestamp: new Date().toISOString(),
      nodesTraversed: 4,
      logs: ["Trigger detected", "Evaluating constraints: PASS", "Triggering Slack webhooks", "Process success"]
    });
  });

  // 13. AI Services (Proxied to GoogleGenAI!)
  v1Router.post("/ai", v1AuthAndLimitMiddleware("ai.use"), async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "Missing required parameter: prompt" });
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an enterprise platform AI copilot assisting a developer integrating through our public v1 REST API."
        }
      });
      res.json({ result: response.text });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.use("/v1", v1Router);
  app.use("/api/ai", aiRouter);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
