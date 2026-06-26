import React, { createContext, useContext, useState, ReactNode } from "react";
import { Client, Contact, Brand, Deliverable, Approval } from "../types";

interface ClientContextType {
  clients: Client[];
  contacts: Contact[];
  brands: Brand[];
  deliverables: Deliverable[];
  approvals: Approval[];
  activeClientId: string | null;
  setActiveClientId: (id: string | null) => void;
  addClient: (client: Partial<Client>) => void;
  updateClient: (id: string, updates: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  addContact: (contact: Partial<Contact>) => void;
  updateContact: (id: string, updates: Partial<Contact>) => void;
  deleteContact: (id: string) => void;
  addDeliverable: (deliverable: Partial<Deliverable>) => void;
  updateDeliverable: (id: string, updates: Partial<Deliverable>) => void;
  deleteDeliverable: (id: string) => void;
  updateApproval: (id: string, updates: Partial<Approval>) => void;
}

const ClientContext = createContext<ClientContextType | undefined>(undefined);

export const mockClients: Client[] = [
  {
    id: "c1",
    workspaceId: "1",
    name: "Acme Corporation",
    industry: "Technology",
    description:
      "Leading provider of enterprise software solutions and cloud infrastructure.",
    website: "https://acme.inc",
    officeAddress: "123 Tech Blvd, San Francisco, CA 94105",
    country: "United States",
    timeZone: "America/Los_Angeles",
    companySize: "1000-5000",
    status: "ACTIVE",
    accountManagerId: "user1",
    teamIds: ["team1"],
    tags: ["Enterprise", "Tech", "Tier 1"],
    clientSince: "2022-01-15T00:00:00Z",
    createdAt: "2022-01-15T00:00:00Z",
    updatedAt: new Date().toISOString(),
  },
  {
    id: "c2",
    workspaceId: "1",
    name: "Globex Inc",
    industry: "Manufacturing",
    description: "Global manufacturing and logistics company.",
    website: "https://globex.com",
    officeAddress: "456 Industrial Way, Chicago, IL 60601",
    country: "United States",
    timeZone: "America/Chicago",
    companySize: "500-1000",
    status: "ACTIVE",
    accountManagerId: "user2",
    teamIds: ["team2"],
    tags: ["B2B", "Manufacturing", "Tier 2"],
    clientSince: "2023-03-10T00:00:00Z",
    createdAt: "2023-03-10T00:00:00Z",
    updatedAt: new Date().toISOString(),
  },
  {
    id: "c3",
    workspaceId: "1",
    name: "Initech",
    industry: "Software",
    description: "B2B SaaS provider for financial services.",
    website: "https://initech.software",
    officeAddress: "789 Startup Ln, Austin, TX 78701",
    country: "United States",
    timeZone: "America/Chicago",
    companySize: "50-200",
    status: "PROSPECTIVE",
    accountManagerId: "user1",
    teamIds: [],
    tags: ["SaaS", "Startup"],
    createdAt: "2024-05-20T00:00:00Z",
    updatedAt: new Date().toISOString(),
  },
];

export const mockContacts: Contact[] = [
  {
    id: "con1",
    clientId: "c1",
    name: "Jane Doe",
    designation: "PRIMARY",
    jobTitle: "VP of Product",
    department: "Product",
    email: "jane.doe@acme.inc",
    phone: "+1 (555) 123-4567",
    linkedIn: "linkedin.com/in/janedoe",
    preferredCommunication: "Email",
    notes: "Prefers weekly updates on Monday mornings.",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "con2",
    clientId: "c1",
    name: "John Smith",
    designation: "DECISION_MAKER",
    jobTitle: "CMO",
    department: "Executive",
    email: "john.smith@acme.inc",
    phone: "+1 (555) 987-6543",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const mockBrands: Brand[] = [
  {
    id: "b1",
    clientId: "c1",
    name: "Acme Cloud",
    brandColors: ["#0A2540", "#635BFF"],
    website: "acme.inc/cloud",
    projectIds: ["p1", "p2"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const mockDeliverables: Deliverable[] = [
  {
    id: "d1",
    clientId: "c1",
    projectId: "p1",
    title: "Q3 Product Campaign Strategy",
    description:
      "Comprehensive strategy deck for the upcoming Q3 product launch.",
    taskIds: ["t1", "t2"],
    dueDate: "2024-08-15T00:00:00Z",
    status: "IN_REVIEW",
    ownerId: "user1",
    attachments: ["file1"],
    version: 2,
    approvalStatus: "UNDER_REVIEW",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "d2",
    clientId: "c2",
    projectId: "p3",
    title: "Brand Refresh Assets",
    description: "New logo files, typography, and color palette guidelines.",
    taskIds: [],
    dueDate: "2024-07-30T00:00:00Z",
    status: "COMPLETED",
    ownerId: "user2",
    attachments: ["file2", "file3"],
    version: 1,
    approvalStatus: "APPROVED",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const mockApprovals: Approval[] = [
  {
    id: "a1",
    deliverableId: "d1",
    clientId: "c1",
    requestedById: "user1",
    status: "UNDER_REVIEW",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "a2",
    deliverableId: "d2",
    clientId: "c2",
    requestedById: "user2",
    status: "APPROVED",
    feedback: "Looks great! Approved for final delivery.",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function ClientProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [contacts, setContacts] = useState<Contact[]>(mockContacts);
  const [brands, setBrands] = useState<Brand[]>(mockBrands);
  const [deliverables, setDeliverables] =
    useState<Deliverable[]>(mockDeliverables);
  const [approvals, setApprovals] = useState<Approval[]>(mockApprovals);
  const [activeClientId, setActiveClientId] = useState<string | null>(null);

  const addClient = (client: Partial<Client>) => {
    const newClient: Client = {
      id: Math.random().toString(36).substr(2, 9),
      workspaceId: "1",
      name: client.name || "New Client",
      status: client.status || "PROSPECTIVE",
      teamIds: [],
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...client,
    };
    setClients((prev) => [...prev, newClient]);
  };

  const updateClient = (id: string, updates: Partial<Client>) => {
    setClients((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, ...updates, updatedAt: new Date().toISOString() }
          : c,
      ),
    );
  };

  const deleteClient = (id: string) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
  };

  const addContact = (contact: Partial<Contact>) => {
    if (!contact.clientId) return;
    const newContact: Contact = {
      id: Math.random().toString(36).substr(2, 9),
      clientId: contact.clientId,
      name: contact.name || "New Contact",
      designation: contact.designation || "OTHER",
      email: contact.email || "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...contact,
    };
    setContacts((prev) => [...prev, newContact]);
  };

  const updateContact = (id: string, updates: Partial<Contact>) => {
    setContacts((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, ...updates, updatedAt: new Date().toISOString() }
          : c,
      ),
    );
  };

  const deleteContact = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const addDeliverable = (deliverable: Partial<Deliverable>) => {
    if (!deliverable.clientId) return;
    const newDeliverable: Deliverable = {
      id: Math.random().toString(36).substr(2, 9),
      clientId: deliverable.clientId,
      title: deliverable.title || "New Deliverable",
      taskIds: [],
      status: deliverable.status || "PLANNED",
      ownerId: deliverable.ownerId || "user1",
      attachments: [],
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...deliverable,
    };
    setDeliverables((prev) => [...prev, newDeliverable]);
  };

  const updateDeliverable = (id: string, updates: Partial<Deliverable>) => {
    setDeliverables((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, ...updates, updatedAt: new Date().toISOString() }
          : d,
      ),
    );
  };

  const deleteDeliverable = (id: string) => {
    setDeliverables((prev) => prev.filter((d) => d.id !== id));
  };

  const updateApproval = (id: string, updates: Partial<Approval>) => {
    setApprovals((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, ...updates, updatedAt: new Date().toISOString() }
          : a,
      ),
    );
  };

  return (
    <ClientContext.Provider
      value={{
        clients,
        contacts,
        brands,
        deliverables,
        approvals,
        activeClientId,
        setActiveClientId,
        addClient,
        updateClient,
        deleteClient,
        addContact,
        updateContact,
        deleteContact,
        addDeliverable,
        updateDeliverable,
        deleteDeliverable,
        updateApproval,
      }}
    >
      {children}
    </ClientContext.Provider>
  );
}

export function useClient() {
  const context = useContext(ClientContext);
  if (context === undefined) {
    throw new Error("useClient must be used within a ClientProvider");
  }
  return context;
}
