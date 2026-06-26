import React, { createContext, useContext, useState, ReactNode } from "react";
import { Employee, Team, Department } from "../types";

interface OrganizationContextType {
  employees: Employee[];
  departments: Department[];
  teams: Team[];
  getEmployee: (id: string) => Employee | undefined;
  getDepartment: (id: string) => Department | undefined;
  getTeam: (id: string) => Team | undefined;
  getEmployeeTeams: (employeeId: string) => Team[];
  getTeamMembers: (teamId: string) => Employee[];
  getDepartmentMembers: (departmentId: string) => Employee[];
  getDirectReports: (managerId: string) => Employee[];
}

// Mock Data
const MOCK_DEPARTMENTS: Department[] = [
  {
    id: "dept-1",
    name: "Engineering",
    description: "Product development and engineering",
    color: "#3b82f6",
    headId: "emp-1",
    isArchived: false,
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "dept-2",
    name: "Product",
    description: "Growth, brand, and product product",
    color: "#ec4899",
    headId: "emp-4",
    isArchived: false,
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "dept-3",
    name: "Design",
    description: "Product and brand design",
    color: "#8b5cf6",
    headId: "emp-5",
    isArchived: false,
    createdAt: "2025-01-01T00:00:00Z",
  },
];

const MOCK_TEAMS: Team[] = [
  {
    id: "team-1",
    departmentId: "dept-1",
    name: "Frontend Guild",
    description: "UI/UX Implementation",
    leadId: "emp-2",
    isArchived: false,
    createdAt: "2025-01-02T00:00:00Z",
  },
  {
    id: "team-2",
    departmentId: "dept-1",
    name: "Backend Services",
    description: "API and infrastructure",
    leadId: "emp-3",
    isArchived: false,
    createdAt: "2025-01-02T00:00:00Z",
  },
  {
    id: "team-3",
    departmentId: "dept-2",
    name: "Growth Product",
    description: "User acquisition",
    leadId: "emp-4",
    isArchived: false,
    createdAt: "2025-01-02T00:00:00Z",
  },
];

const MOCK_EMPLOYEES: Employee[] = [
  {
    id: "emp-1",
    employeeId: "E-001",
    name: "Sarah Chen",
    email: "sarah.c@company.com",
    jobTitle: "VP of Engineering",
    departmentId: "dept-1",
    teamIds: ["team-1", "team-2"],
    phone: "+1 555-0100",
    location: "San Francisco, CA",
    timeZone: "America/Los_Angeles",
    language: "en",
    themePreference: "system",
    joinDate: "2022-03-15T00:00:00Z",
    employmentStatus: "FULL_TIME",
    skills: ["Leadership", "System Architecture", "Strategy"],
    bio: "Leading engineering teams to build scalable solutions.",
    availability: "AVAILABLE",
    organizationRole: "DIRECTOR",
    avatarUrl: "https://i.pravatar.cc/150?u=emp-1",
  },
  {
    id: "emp-2",
    employeeId: "E-012",
    name: "Alex Rodriguez",
    email: "alex.r@company.com",
    jobTitle: "Frontend Lead",
    departmentId: "dept-1",
    teamIds: ["team-1"],
    managerId: "emp-1",
    phone: "+1 555-0101",
    location: "Remote (Austin, TX)",
    timeZone: "America/Chicago",
    language: "en",
    themePreference: "dark",
    joinDate: "2023-01-10T00:00:00Z",
    employmentStatus: "FULL_TIME",
    skills: ["React", "TypeScript", "UI/UX"],
    availability: "FOCUS_MODE",
    organizationRole: "TEAM_LEAD",
    avatarUrl: "https://i.pravatar.cc/150?u=emp-2",
  },
  {
    id: "emp-3",
    employeeId: "E-015",
    name: "James Wilson",
    email: "james.w@company.com",
    jobTitle: "Backend Lead",
    departmentId: "dept-1",
    teamIds: ["team-2"],
    managerId: "emp-1",
    location: "New York, NY",
    timeZone: "America/New_York",
    language: "en",
    themePreference: "light",
    joinDate: "2023-04-20T00:00:00Z",
    employmentStatus: "FULL_TIME",
    skills: ["Node.js", "PostgreSQL", "AWS"],
    availability: "IN_MEETING",
    organizationRole: "TEAM_LEAD",
    avatarUrl: "https://i.pravatar.cc/150?u=emp-3",
  },
  {
    id: "emp-4",
    employeeId: "E-008",
    name: "Emily Davis",
    email: "emily.d@company.com",
    jobTitle: "Director of Product",
    departmentId: "dept-2",
    teamIds: ["team-3"],
    location: "London, UK",
    timeZone: "Europe/London",
    language: "en",
    themePreference: "system",
    joinDate: "2022-08-01T00:00:00Z",
    employmentStatus: "FULL_TIME",
    skills: ["Growth", "SEO", "Brand Strategy"],
    availability: "BUSY",
    organizationRole: "DIRECTOR",
    avatarUrl: "https://i.pravatar.cc/150?u=emp-4",
  },
  {
    id: "emp-5",
    employeeId: "E-022",
    name: "Michael Chang",
    email: "michael.c@company.com",
    jobTitle: "Head of Design",
    departmentId: "dept-3",
    teamIds: [],
    location: "San Francisco, CA",
    timeZone: "America/Los_Angeles",
    language: "en",
    themePreference: "light",
    joinDate: "2024-01-15T00:00:00Z",
    employmentStatus: "FULL_TIME",
    skills: ["Figma", "User Research", "Design Systems"],
    availability: "ON_LEAVE",
    organizationRole: "DIRECTOR",
    avatarUrl: "https://i.pravatar.cc/150?u=emp-5",
  },
];

const OrganizationContext = createContext<OrganizationContextType | undefined>(
  undefined,
);

export function OrganizationProvider({ children }: { children: ReactNode }) {
  const [employees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [departments] = useState<Department[]>(MOCK_DEPARTMENTS);
  const [teams] = useState<Team[]>(MOCK_TEAMS);

  const getEmployee = (id: string) => employees.find((e) => e.id === id);
  const getDepartment = (id: string) => departments.find((d) => d.id === id);
  const getTeam = (id: string) => teams.find((t) => t.id === id);

  const getEmployeeTeams = (employeeId: string) => {
    const emp = getEmployee(employeeId);
    if (!emp) return [];
    return teams.filter((t) => emp.teamIds.includes(t.id));
  };

  const getTeamMembers = (teamId: string) =>
    employees.filter((e) => e.teamIds.includes(teamId));
  const getDepartmentMembers = (departmentId: string) =>
    employees.filter((e) => e.departmentId === departmentId);
  const getDirectReports = (managerId: string) =>
    employees.filter((e) => e.managerId === managerId);

  return (
    <OrganizationContext.Provider
      value={{
        employees,
        departments,
        teams,
        getEmployee,
        getDepartment,
        getTeam,
        getEmployeeTeams,
        getTeamMembers,
        getDepartmentMembers,
        getDirectReports,
      }}
    >
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganization() {
  const context = useContext(OrganizationContext);
  if (context === undefined) {
    throw new Error(
      "useOrganization must be used within an OrganizationProvider",
    );
  }
  return context;
}
