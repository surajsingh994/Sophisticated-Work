import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import type { Client, Contact, Brand, Deliverable, Approval } from "../types";
import { db } from "../lib/firebase";
import { collection, onSnapshot, query, where, addDoc, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { useAuth } from "./AuthContext";
import { useWorkspace } from "./WorkspaceContext";

interface ClientContextType {
  clients: Client[];
  contacts: Contact[];
  brands: Brand[];
  deliverables: Deliverable[];
  approvals: Approval[];
  activeClientId: string | null;
  setActiveClientId: (id: string | null) => void;
  addClient: (client: Partial<Client>) => Promise<void>;
  updateClient: (id: string, updates: Partial<Client>) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  addContact: (contact: Partial<Contact>) => Promise<void>;
  updateContact: (id: string, updates: Partial<Contact>) => Promise<void>;
  deleteContact: (id: string) => Promise<void>;
  addDeliverable: (deliverable: Partial<Deliverable>) => Promise<void>;
  updateDeliverable: (id: string, updates: Partial<Deliverable>) => Promise<void>;
  deleteDeliverable: (id: string) => Promise<void>;
  updateApproval: (id: string, updates: Partial<Approval>) => Promise<void>;
}

const ClientContext = createContext<ClientContextType | undefined>(undefined);

export function ClientProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState<Client[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [activeClientId, setActiveClientId] = useState<string | null>(null);

  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();

  useEffect(() => {
    if (!user || !currentWorkspace) {
      setClients([]);
      setContacts([]);
      setBrands([]);
      setDeliverables([]);
      setApprovals([]);
      return;
    }

    const unsubs: (() => void)[] = [];

    const clientsQuery = query(collection(db, "clients"), where("workspaceId", "==", currentWorkspace.id));
    unsubs.push(onSnapshot(clientsQuery, (snap) => {
      setClients(snap.docs.map(d => ({ id: d.id, ...d.data() } as Client)));
    }));

    // For contacts, brands, deliverables, approvals - we fetch everything for the workspace's clients.
    // However, Firestore 'in' query has a limit of 10. To simplify, we can store workspaceId on them as well, 
    // but the types might not have it. Let's just fetch all and filter client-side if needed for the current app scope.
    // Adding workspaceId to the queries is the right way, so let's query with workspaceId.
    
    const contactsQuery = query(collection(db, "contacts"), where("workspaceId", "==", currentWorkspace.id));
    unsubs.push(onSnapshot(contactsQuery, (snap) => {
      setContacts(snap.docs.map(d => ({ id: d.id, ...d.data() } as Contact)));
    }));

    const brandsQuery = query(collection(db, "brands"), where("workspaceId", "==", currentWorkspace.id));
    unsubs.push(onSnapshot(brandsQuery, (snap) => {
      setBrands(snap.docs.map(d => ({ id: d.id, ...d.data() } as Brand)));
    }));

    const deliverablesQuery = query(collection(db, "deliverables"), where("workspaceId", "==", currentWorkspace.id));
    unsubs.push(onSnapshot(deliverablesQuery, (snap) => {
      setDeliverables(snap.docs.map(d => ({ id: d.id, ...d.data() } as Deliverable)));
    }));

    const approvalsQuery = query(collection(db, "approvals"), where("workspaceId", "==", currentWorkspace.id));
    unsubs.push(onSnapshot(approvalsQuery, (snap) => {
      setApprovals(snap.docs.map(d => ({ id: d.id, ...d.data() } as Approval)));
    }));

    return () => unsubs.forEach(u => u());
  }, [user, currentWorkspace]);

  const addClient = async (client: Partial<Client>) => {
    if (!currentWorkspace) return;
    const now = new Date().toISOString();
    await addDoc(collection(db, "clients"), {
      workspaceId: currentWorkspace.id,
      name: client.name || "New Client",
      status: client.status || "PROSPECTIVE",
      teamIds: [],
      tags: [],
      ...client,
      createdAt: now,
      updatedAt: now,
    });
  };

  const updateClient = async (id: string, updates: Partial<Client>) => {
    await updateDoc(doc(db, "clients", id), { ...updates, updatedAt: new Date().toISOString() });
  };

  const deleteClient = async (id: string) => {
    await deleteDoc(doc(db, "clients", id));
  };

  const addContact = async (contact: Partial<Contact>) => {
    if (!currentWorkspace || !contact.clientId) return;
    const now = new Date().toISOString();
    await addDoc(collection(db, "contacts"), {
      workspaceId: currentWorkspace.id,
      clientId: contact.clientId,
      name: contact.name || "New Contact",
      designation: contact.designation || "OTHER",
      email: contact.email || "",
      ...contact,
      createdAt: now,
      updatedAt: now,
    });
  };

  const updateContact = async (id: string, updates: Partial<Contact>) => {
    await updateDoc(doc(db, "contacts", id), { ...updates, updatedAt: new Date().toISOString() });
  };

  const deleteContact = async (id: string) => {
    await deleteDoc(doc(db, "contacts", id));
  };

  const addDeliverable = async (deliverable: Partial<Deliverable>) => {
    if (!currentWorkspace || !deliverable.clientId) return;
    const now = new Date().toISOString();
    await addDoc(collection(db, "deliverables"), {
      workspaceId: currentWorkspace.id,
      clientId: deliverable.clientId,
      title: deliverable.title || "New Deliverable",
      taskIds: [],
      status: deliverable.status || "PLANNED",
      ownerId: deliverable.ownerId || user?.id,
      attachments: [],
      version: 1,
      ...deliverable,
      createdAt: now,
      updatedAt: now,
    });
  };

  const updateDeliverable = async (id: string, updates: Partial<Deliverable>) => {
    await updateDoc(doc(db, "deliverables", id), { ...updates, updatedAt: new Date().toISOString() });
  };

  const deleteDeliverable = async (id: string) => {
    await deleteDoc(doc(db, "deliverables", id));
  };

  const updateApproval = async (id: string, updates: Partial<Approval>) => {
    await updateDoc(doc(db, "approvals", id), { ...updates, updatedAt: new Date().toISOString() });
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
