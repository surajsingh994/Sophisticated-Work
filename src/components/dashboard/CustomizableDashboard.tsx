import React, { useState, useEffect } from "react";
import { Responsive, useContainerWidth } from "react-grid-layout";
import { Layout, LayoutItem } from "react-grid-layout";
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { WidgetContainer } from "./WidgetContainer";
import { 
  MyTasksWidget, 
  ActiveProjectsWidget, 
  RecentActivityWidget, 
  TasksByStatusChartWidget, 
  UpcomingDeadlinesWidget,
  ProjectProgressWidget,
  PriorityDistributionWidget,
  RecentFilesWidget,
  NotificationsWidget,
  TeamWorkloadWidget,
  CalendarAgendaWidget,
  TodayAgendaWidget,
  TomorrowAgendaWidget,
  ThisWeekAgendaWidget,
  OverdueAgendaWidget,
  CompletedTodayWidget
} from "./widgets/Widgets";
import { Button } from "../ui/button";
import { Plus, RotateCcw, Save } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

const AVAILABLE_WIDGETS = [
  { id: "my-tasks", title: "My Tasks", component: MyTasksWidget, defaultW: 4, defaultH: 4 },
  { id: "active-projects", title: "Active Projects", component: ActiveProjectsWidget, defaultW: 4, defaultH: 4 },
  { id: "recent-activity", title: "Recent Activity", component: RecentActivityWidget, defaultW: 4, defaultH: 4 },
  { id: "tasks-status-chart", title: "Tasks by Status", component: TasksByStatusChartWidget, defaultW: 4, defaultH: 4 },
  { id: "priority-distribution", title: "Priority Distribution", component: PriorityDistributionWidget, defaultW: 4, defaultH: 4 },
  { id: "upcoming-deadlines", title: "Upcoming Deadlines", component: UpcomingDeadlinesWidget, defaultW: 4, defaultH: 4 },
  { id: "project-progress", title: "Project Progress", component: ProjectProgressWidget, defaultW: 6, defaultH: 4 },
  { id: "recent-files", title: "Recent Files", component: RecentFilesWidget, defaultW: 4, defaultH: 4 },
  { id: "notifications", title: "Notifications", component: NotificationsWidget, defaultW: 4, defaultH: 4 },
  { id: "team-workload", title: "Team Workload", component: TeamWorkloadWidget, defaultW: 6, defaultH: 4 },
  { id: "calendar-agenda", title: "Calendar Agenda", component: CalendarAgendaWidget, defaultW: 4, defaultH: 4 },
  { id: "today-agenda", title: "Today's Agenda", component: TodayAgendaWidget, defaultW: 4, defaultH: 4 },
  { id: "tomorrow-agenda", title: "Tomorrow", component: TomorrowAgendaWidget, defaultW: 4, defaultH: 4 },
  { id: "this-week-agenda", title: "This Week", component: ThisWeekAgendaWidget, defaultW: 4, defaultH: 4 },
  { id: "overdue-agenda", title: "Overdue", component: OverdueAgendaWidget, defaultW: 4, defaultH: 4 },
  { id: "completed-today", title: "Completed Today", component: CompletedTodayWidget, defaultW: 4, defaultH: 4 },
];

const DEFAULT_LAYOUT: Layout = [
  { i: "today-agenda", x: 0, y: 0, w: 4, h: 4 },
  { i: "tomorrow-agenda", x: 4, y: 0, w: 4, h: 4 },
  { i: "this-week-agenda", x: 8, y: 0, w: 4, h: 4 },
  { i: "overdue-agenda", x: 0, y: 4, w: 4, h: 4 },
  { i: "active-projects", x: 4, y: 4, w: 4, h: 4 },
  { i: "project-progress", x: 8, y: 4, w: 4, h: 4 },
];

export function CustomizableDashboard() {
  const { user } = useAuth();
  const storageKey = `dashboard_layout_${user?.id || 'default'}`;
  
  const [layouts, setLayouts] = useState<{ lg: Layout }>({ lg: [] });
  const [activeWidgets, setActiveWidgets] = useState<string[]>([]);
  const [isReady, setIsReady] = useState(false);
  const { width, containerRef } = useContainerWidth();

  useEffect(() => {
    const savedLayout = localStorage.getItem(storageKey);
    if (savedLayout) {
      try {
        const parsed = JSON.parse(savedLayout);
        setLayouts({ lg: parsed });
        setActiveWidgets(parsed.map((l: LayoutItem) => l.i));
      } catch (e) {
        setLayouts({ lg: DEFAULT_LAYOUT });
        setActiveWidgets(DEFAULT_LAYOUT.map(l => l.i));
      }
    } else {
      setLayouts({ lg: DEFAULT_LAYOUT });
      setActiveWidgets(DEFAULT_LAYOUT.map(l => l.i));
    }
    setIsReady(true);
  }, [storageKey]);

  const onLayoutChange = (currentLayout: Layout, allLayouts: any) => {
    setLayouts(allLayouts);
    localStorage.setItem(storageKey, JSON.stringify(currentLayout));
  };

  const removeWidget = (id: string) => {
    const newActive = activeWidgets.filter(w => w !== id);
    setActiveWidgets(newActive);
    const newLayout = (layouts.lg || []).filter(l => l.i !== id);
    setLayouts({ ...layouts, lg: newLayout });
    localStorage.setItem(storageKey, JSON.stringify(newLayout));
  };

  const addWidget = (id: string) => {
    if (activeWidgets.includes(id)) return;
    const widgetDef = AVAILABLE_WIDGETS.find(w => w.id === id);
    if (!widgetDef) return;

    const newActive = [...activeWidgets, id];
    setActiveWidgets(newActive);
    
    // Find empty spot (very simple y placement at bottom)
    const currentLg = layouts.lg || [];
    const maxY = currentLg.reduce((max, item) => Math.max(max, item.y + item.h), 0);
    const newItem: LayoutItem = {
      i: id,
      x: 0,
      y: maxY,
      w: widgetDef.defaultW,
      h: widgetDef.defaultH
    };
    
    const newLayout = [...currentLg, newItem];
    setLayouts({ ...layouts, lg: newLayout });
    localStorage.setItem(storageKey, JSON.stringify(newLayout));
  };

  const resetLayout = () => {
    setLayouts({ lg: DEFAULT_LAYOUT });
    setActiveWidgets(DEFAULT_LAYOUT.map(l => l.i));
    localStorage.setItem(storageKey, JSON.stringify(DEFAULT_LAYOUT));
  };

  if (!isReady) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-2">Add Widget:</span>
          {AVAILABLE_WIDGETS.filter(w => !activeWidgets.includes(w.id)).map(w => (
            <Button key={w.id} variant="outline" size="sm" onClick={() => addWidget(w.id)} className="h-8 text-xs">
              <Plus className="w-3 h-3 mr-1" />
              {w.title}
            </Button>
          ))}
          {AVAILABLE_WIDGETS.filter(w => !activeWidgets.includes(w.id)).length === 0 && (
            <span className="text-xs text-gray-500">All available widgets added.</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={resetLayout} className="h-8 text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-gray-50">
            <RotateCcw className="w-3 h-3 mr-1" />
            Reset Layout
          </Button>
        </div>
      </div>

      <div ref={containerRef} className="bg-gray-100 dark:bg-gray-800/50 rounded-xl min-h-[500px] border border-gray-200 dark:border-gray-700/50 p-2">
        <Responsive
          className="layout"
          layouts={layouts}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
          rowHeight={60}
          margin={[16, 16]}
          width={width}
          onLayoutChange={onLayoutChange}
          dragConfig={{ handle: ".drag-handle" }}
        >
          {(layouts.lg || []).map(item => {
            const widgetDef = AVAILABLE_WIDGETS.find(w => w.id === item.i);
            if (!widgetDef) return <div key={item.i} />;
            const Component = widgetDef.component;
            return (
              <div key={item.i} className="bg-white dark:bg-gray-900 rounded-xl">
                <WidgetContainer id={item.i} title={widgetDef.title} onRemove={removeWidget}>
                  <Component />
                </WidgetContainer>
              </div>
            );
          })}
        </Responsive>
      </div>
    </div>
  );
}

