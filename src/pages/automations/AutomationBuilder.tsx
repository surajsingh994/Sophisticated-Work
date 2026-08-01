import React, { useState, useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactFlow, {
  Controls,
  Background,
  MiniMap,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  Node,
  Edge,
  Connection,
  NodeChange,
  EdgeChange,
  Panel,
} from "reactflow";
import "reactflow/dist/style.css";
import {
  ArrowLeft,
  Save,
  Play,
  Settings,
  Plus,
  Zap,
  CheckCircle2,
  ChevronRight,
  AlertCircle,
  Copy,
  Trash2,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import { useAutomation } from "../../contexts/AutomationContext";
import type { Automation } from "../../types";

const initialNodes: Node[] = [
  {
    id: "trigger-1",
    type: "default",
    data: { label: "When Task Created" },
    position: { x: 250, y: 50 },
    style: {
      background: "#f0f9ff",
      border: "1px solid #bae6fd",
      borderRadius: "8px",
      padding: "12px 16px",
      fontWeight: 600,
      color: "#0369a1",
      boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    },
  },
  {
    id: "action-1",
    type: "default",
    data: { label: "Assign to QA" },
    position: { x: 250, y: 200 },
    style: {
      background: "#ecfdf5",
      border: "1px solid #a7f3d0",
      borderRadius: "8px",
      padding: "12px 16px",
      fontWeight: 600,
      color: "#047857",
      boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    },
  },
];

const initialEdges: Edge[] = [
  {
    id: "e1-2",
    source: "trigger-1",
    target: "action-1",
    animated: true,
    style: { stroke: "#0ea5e9", strokeWidth: 2 },
  },
];

export function AutomationBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { automations, updateAutomation, addAutomation } = useAutomation();

  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);

  const [automationName, setAutomationName] = useState("Untitled Automation");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (id && id !== "new") {
      const auto = automations.find((a) => a.id === id);
      if (auto) {
        setAutomationName(auto.name);
        if (auto.nodes && auto.nodes.length > 0) setNodes(auto.nodes);
        if (auto.edges && auto.edges.length > 0) setEdges(auto.edges);
      }
    }
  }, [id, automations]);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) =>
      setNodes((nds) => applyNodeChanges(changes, nds)),
    [],
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) =>
      setEdges((eds) => applyEdgeChanges(changes, eds)),
    [],
  );

  const onConnect = useCallback(
    (connection: Connection) =>
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            animated: true,
            style: { stroke: "#0ea5e9", strokeWidth: 2 },
          },
          eds,
        ),
      ),
    [],
  );

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      if (id === "new") {
        const newAuto: Automation = {
          id: `auto-${Date.now()}`,
          name: automationName,
          status: "ACTIVE",
          nodes,
          edges,
          creatorId: "usr-1",
          workspaceId: "ws-1",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          successCount: 0,
          failCount: 0,
        };
        addAutomation(newAuto);
        navigate(`/automations/builder/${newAuto.id}`, { replace: true });
      } else if (id) {
        updateAutomation(id, {
          name: automationName,
          nodes,
          edges,
          updatedAt: new Date().toISOString(),
        });
      }
      setIsSaving(false);
    }, 500);
  };

  const addNode = (type: string, label: string) => {
    let bg = "#f8fafc";
    let borderColor = "#e2e8f0";
    let color = "#0f172a";

    if (type === "trigger") {
      bg = "#f0f9ff";
      borderColor = "#bae6fd";
      color = "#0369a1";
    } else if (type === "condition") {
      bg = "#fffbeb";
      borderColor = "#fde68a";
      color = "#b45309";
    } else if (type === "action") {
      bg = "#ecfdf5";
      borderColor = "#a7f3d0";
      color = "#047857";
    } else if (type === "approval") {
      bg = "#faf5ff";
      borderColor = "#e9d5ff";
      color = "#7e22ce";
    }

    const newNode: Node = {
      id: `${type}-${Date.now()}`,
      type: "default",
      position: { x: Math.random() * 200 + 100, y: Math.random() * 200 + 100 },
      data: { label },
      style: {
        background: bg,
        border: `1px solid ${borderColor}`,
        borderRadius: "8px",
        padding: "12px 16px",
        fontWeight: 600,
        color,
        boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-800 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex-none h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 flex items-center justify-between z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/automations")}
            className="text-gray-500 hover:text-gray-900 dark:text-gray-50"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex flex-col">
            <input
              type="text"
              value={automationName}
              onChange={(e) => setAutomationName(e.target.value)}
              className="text-lg font-bold text-gray-900 dark:text-gray-50 bg-transparent border-none focus:outline-none focus:ring-0 p-0 m-0 w-[300px]"
            />
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Saved
              automatically
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="text-gray-600 dark:text-gray-400 gap-2">
            <Settings className="w-4 h-4" /> Settings
          </Button>
          <div className="h-6 w-px bg-gray-200 mx-1"></div>
          <Button variant="outline" className="text-gray-600 dark:text-gray-400 gap-2">
            Test
          </Button>
          <Button
            className="bg-primary-600 hover:bg-primary-700 text-white gap-2 shadow-sm min-w-[100px]"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Save className="w-4 h-4" /> Save & Active
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="flex-1 flex min-h-0">
        {/* Sidebar Tools */}
        <div className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col z-10 overflow-y-auto">
          <div className="p-4 border-b border-gray-100">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Triggers
            </h3>
            <div className="space-y-2">
              {[
                { icon: Zap, label: "Task Created" },
                { icon: Zap, label: "Task Updated" },
                { icon: Zap, label: "Task Completed" },
                { icon: Zap, label: "Task Assigned" },
                { icon: Zap, label: "Status Changed" },
                { icon: Zap, label: "Project Created" },
              ].map((item, i) => (
                <div
                  key={i}
                  onClick={() => addNode("trigger", item.label)}
                  className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-100 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 cursor-pointer transition-colors group"
                >
                  <div className="w-6 h-6 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 group-hover:bg-white dark:bg-gray-900 group-hover:text-primary-600">
                    <item.icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-primary-700">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 border-b border-gray-100">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Conditions
            </h3>
            <div className="space-y-2">
              {[
                { icon: AlertCircle, label: "If Status Equals" },
                { icon: AlertCircle, label: "If Priority Is" },
              ].map((item, i) => (
                <div
                  key={i}
                  onClick={() => addNode("condition", item.label)}
                  className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-100 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 cursor-pointer transition-colors group"
                >
                  <div className="w-6 h-6 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 group-hover:bg-white dark:bg-gray-900 group-hover:text-amber-600">
                    <item.icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-amber-700">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 border-b border-gray-100">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Approvals
            </h3>
            <div className="space-y-2">
              {[
                { icon: CheckCircle2, label: "Content Approval" },
                { icon: CheckCircle2, label: "Budget Approval" },
              ].map((item, i) => (
                <div
                  key={i}
                  onClick={() => addNode("approval", item.label)}
                  className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-100 hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700 cursor-pointer transition-colors group"
                >
                  <div className="w-6 h-6 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 group-hover:bg-white dark:bg-gray-900 group-hover:text-purple-600">
                    <item.icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-purple-700">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Actions
            </h3>
            <div className="space-y-2">
              {[
                { icon: Play, label: "Create Task" },
                { icon: Play, label: "Assign User" },
                { icon: Play, label: "Change Status" },
                { icon: Play, label: "Change Priority" },
                { icon: Play, label: "Send Notification" },
                { icon: Play, label: "Add Comment" },
              ].map((item, i) => (
                <div
                  key={i}
                  onClick={() => addNode("action", item.label)}
                  className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-100 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer transition-colors group"
                >
                  <div className="w-6 h-6 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 group-hover:bg-white dark:bg-gray-900 group-hover:text-emerald-600">
                    <item.icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-emerald-700">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 relative bg-gray-50 dark:bg-gray-800">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            fitView
            className="bg-gray-50 dark:bg-gray-800"
            defaultEdgeOptions={{ animated: true }}
          >
            <Background color="#cbd5e1" gap={16} />
            <Controls className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 shadow-sm" />
            <MiniMap
              nodeColor={(node) => {
                if (node.id.startsWith("trigger")) return "#0ea5e9";
                if (node.id.startsWith("condition")) return "#f59e0b";
                return "#10b981";
              }}
              maskColor="rgba(248, 250, 252, 0.7)"
              className="border-gray-200 dark:border-gray-700 shadow-sm"
            />

            <Panel
              position="top-right"
              className="bg-white dark:bg-gray-900/80 backdrop-blur-sm p-2 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-2"
            >
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-500 hover:text-gray-900 dark:text-gray-50"
                onClick={() => setNodes(initialNodes)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
              <div className="w-px h-4 bg-gray-300 mx-1"></div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-500 hover:text-gray-900 dark:text-gray-50"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </Panel>
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}
