import re

with open('src/layouts/AppLayout.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    'import { Outlet, Navigate } from "react-router-dom";',
    'import { Outlet, Navigate, useLocation } from "react-router-dom";'
)

# Add useLocation hook inside AppLayout
target = 'export function AppLayout() {\n  const { user, isAuthenticated'
replacement = 'export function AppLayout() {\n  const location = useLocation();\n  const isProjectDetails = location.pathname.startsWith("/projects/") && location.pathname.split("/").length >= 3;\n  const { user, isAuthenticated'

content = content.replace(target, replacement)

# Change main className
target2 = '<main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-8 outline-none pb-safe">'
replacement2 = '<main className={`flex-1 overflow-y-auto overflow-x-hidden outline-none pb-safe ${isProjectDetails ? "" : "p-4 md:p-8"}`}>'

content = content.replace(target2, replacement2)

with open('src/layouts/AppLayout.tsx', 'w') as f:
    f.write(content)

