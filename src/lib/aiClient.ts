export const AIService = {
  chat: async (message: string, context?: any) => {
    const res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, context })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to fetch");
    return data.text;
  },
  taskSuggest: async (action: string, taskData: any, comments: any[] = []) => {
    const res = await fetch("/api/ai/task/suggest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, taskData, comments })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to fetch");
    return data.result;
  },
  projectPlan: async (projectDetails: any) => {
    const res = await fetch("/api/ai/project/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectDetails })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to fetch");
    return data.result;
  },
  summarize: async (type: string, data: any) => {
    const res = await fetch("/api/ai/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, data })
    });
    const resultData = await res.json();
    if (!res.ok) throw new Error(resultData.error || "Failed to fetch");
    return resultData.result;
  },
  report: async (type: string, data: any) => {
    const res = await fetch("/api/ai/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, data })
    });
    const resultData = await res.json();
    if (!res.ok) throw new Error(resultData.error || "Failed to fetch");
    return resultData.result;
  },
  search: async (query: string, availableData: any) => {
    const res = await fetch("/api/ai/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, availableData })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to fetch");
    try {
      return JSON.parse(data.result);
    } catch (e) {
      return data.result;
    }
  },
  prioritize: async (tasks: any[]) => {
    const res = await fetch("/api/ai/prioritize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tasks })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to fetch");
    try {
      return JSON.parse(data.result);
    } catch(e) {
      return { recommendedTaskIds: [], reasoning: data.result };
    }
  },
  workload: async (workloadData: any) => {
    const res = await fetch("/api/ai/workload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workloadData })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to fetch");
    try {
      return JSON.parse(data.result);
    } catch(e) {
       return { insights: [data.result], recommendations: [] };
    }
  }
};
