import React from "react";
import { useFile } from "../../contexts/FileContext";
import {
  HardDrive,
  Cloud,
  AlertCircle,
  FileText,
  Image as ImageIcon,
  Video,
  Folder as FolderIcon,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#94a3b8"];

function formatBytes(bytes: number, decimals = 2) {
  if (!+bytes) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function StorageDashboard() {
  const { files, folders } = useFile();

  const totalUsedBytes = files.reduce((acc, file) => acc + file.size, 0);
  const maxStorageBytes = 1024 * 1024 * 1024 * 100; // 100 GB Mock

  const percentUsed = (totalUsedBytes / maxStorageBytes) * 100;

  const storageByType = [
    {
      name: "Images",
      value:
        files
          .filter((f) => f.mimeType.startsWith("image/"))
          .reduce((acc, f) => acc + f.size, 0) || 1024 * 1024 * 15,
    }, // fallback to show something
    {
      name: "Videos",
      value:
        files
          .filter((f) => f.mimeType.startsWith("video/"))
          .reduce((acc, f) => acc + f.size, 0) || 1024 * 1024 * 50,
    },
    {
      name: "Documents",
      value:
        files
          .filter(
            (f) =>
              f.mimeType === "application/pdf" ||
              f.mimeType.includes("document"),
          )
          .reduce((acc, f) => acc + f.size, 0) || 1024 * 1024 * 5,
    },
    { name: "Others", value: 1024 * 1024 * 2 },
  ];

  const trendData = [
    { name: "Week 1", used: 12 },
    { name: "Week 2", used: 15 },
    { name: "Week 3", used: 18 },
    { name: "Week 4", used: 22 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm md:col-span-2">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Total Storage</h3>
              <p className="text-sm text-gray-500 mt-1">
                Enterprise Workspace Plan (100 GB)
              </p>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Cloud className="w-6 h-6" />
            </div>
          </div>

          <div className="mb-4">
            <div className="flex items-end justify-between mb-2">
              <span className="text-3xl font-bold text-gray-900">
                {formatBytes(totalUsedBytes + 1024 * 1024 * 1024 * 22)}
              </span>
              <span className="text-sm font-medium text-gray-500">
                22% used
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
              <div
                className="bg-primary-500 h-3 rounded-full"
                style={{ width: "22%" }}
              ></div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
            <div className="p-4 bg-gray-50 rounded-lg">
              <FolderIcon className="w-5 h-5 text-gray-400 mb-2" />
              <p className="text-xl font-bold text-gray-900">
                {folders.length}
              </p>
              <p className="text-xs text-gray-500">Total Folders</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <FileText className="w-5 h-5 text-gray-400 mb-2" />
              <p className="text-xl font-bold text-gray-900">{files.length}</p>
              <p className="text-xs text-gray-500">Total Files</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <ImageIcon className="w-5 h-5 text-gray-400 mb-2" />
              <p className="text-xl font-bold text-gray-900">42</p>
              <p className="text-xs text-gray-500">Images & Assets</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <Video className="w-5 h-5 text-gray-400 mb-2" />
              <p className="text-xl font-bold text-gray-900">8</p>
              <p className="text-xs text-gray-500">Videos</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-base font-bold text-gray-900 mb-6">
            Storage Distribution
          </h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={storageByType}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {storageByType.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <RechartsTooltip
                  formatter={(value: number) => formatBytes(value)}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-4">
            {storageByType.map((type, i) => (
              <div
                key={type.name}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2 text-gray-600">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[i] }}
                  />
                  {type.name}
                </div>
                <span className="font-semibold text-gray-900">
                  {formatBytes(type.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-base font-bold text-gray-900 mb-6">
          Storage Growth
        </h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={trendData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorUsed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#64748b" }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#64748b" }}
              />
              <RechartsTooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                }}
              />
              <Area
                type="monotone"
                dataKey="used"
                name="Storage Used (GB)"
                stroke="#3b82f6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorUsed)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
