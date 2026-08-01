import re

with open('src/contexts/ProductivityContext.tsx', 'r') as f:
    content = f.read()

# Replace the imports
imports_target = """import type { TimeEntry, Goal, Note, Reminder, Task } from "../types";"""
imports_replacement = """import type { TimeEntry, Goal, Note, Reminder, Task, KnowledgeSpace, KnowledgeFolder } from "../types";"""
content = content.replace(imports_target, imports_replacement)

# Update interface
interface_target = """  notes: Note[];
  reminders: Reminder[];"""
interface_replacement = """  notes: Note[];
  reminders: Reminder[];
  knowledgeSpaces: KnowledgeSpace[];
  knowledgeFolders: KnowledgeFolder[];
  addKnowledgeSpace: (space: Omit<KnowledgeSpace, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateKnowledgeSpace: (id: string, updates: Partial<KnowledgeSpace>) => Promise<void>;
  deleteKnowledgeSpace: (id: string) => Promise<void>;
  addKnowledgeFolder: (folder: Omit<KnowledgeFolder, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateKnowledgeFolder: (id: string, updates: Partial<KnowledgeFolder>) => Promise<void>;
  deleteKnowledgeFolder: (id: string) => Promise<void>;"""
content = content.replace(interface_target, interface_replacement)

# Update state
state_target = """  const [notes, setNotes] = useState<Note[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);"""
state_replacement = """  const [notes, setNotes] = useState<Note[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [knowledgeSpaces, setKnowledgeSpaces] = useState<KnowledgeSpace[]>([]);
  const [knowledgeFolders, setKnowledgeFolders] = useState<KnowledgeFolder[]>([]);"""
content = content.replace(state_target, state_replacement)

# Update clear state
clear_target = """      setGoals([]);
      setNotes([]);
      setReminders([]);
      setTimeEntries([]);"""
clear_replacement = """      setGoals([]);
      setNotes([]);
      setReminders([]);
      setTimeEntries([]);
      setKnowledgeSpaces([]);
      setKnowledgeFolders([]);"""
content = content.replace(clear_target, clear_replacement)

# Update queries declaration
queries_decl_target = """    let qGoals: any, qNotes: any, qReminders: any, qTimeEntries: any;"""
queries_decl_replacement = """    let qGoals: any, qNotes: any, qReminders: any, qTimeEntries: any, qSpaces: any, qFolders: any;"""
content = content.replace(queries_decl_target, queries_decl_replacement)

# Update admin queries
admin_queries_target = """      qReminders = query(collection(db, "reminders"));
      qTimeEntries = query(collection(db, "timeEntries"));
    } else {"""
admin_queries_replacement = """      qReminders = query(collection(db, "reminders"));
      qTimeEntries = query(collection(db, "timeEntries"));
      qSpaces = query(collection(db, "knowledgeSpaces"));
      qFolders = query(collection(db, "knowledgeFolders"));
    } else {"""
content = content.replace(admin_queries_target, admin_queries_replacement)

# Update user queries
user_queries_target = """      qReminders = query(collection(db, "reminders"), where("userId", "==", user.id));
      qTimeEntries = query(collection(db, "timeEntries"), where("userId", "==", user.id));
    }"""
user_queries_replacement = """      qReminders = query(collection(db, "reminders"), where("userId", "==", user.id));
      qTimeEntries = query(collection(db, "timeEntries"), where("userId", "==", user.id));
      // For now, load all spaces and folders for the workspace. We don't have workspace isolation fully enforced yet, but we will assume it is accessible.
      qSpaces = query(collection(db, "knowledgeSpaces"));
      qFolders = query(collection(db, "knowledgeFolders"));
    }"""
content = content.replace(user_queries_target, user_queries_replacement)

# Add listeners
listeners_target = """    unsubs.push(onSnapshot(qReminders, (snap: any) => setReminders(snap.docs.map(d => ({ id: d.id, ...d.data() } as Reminder)))));"""
listeners_replacement = """    unsubs.push(onSnapshot(qReminders, (snap: any) => setReminders(snap.docs.map(d => ({ id: d.id, ...d.data() } as Reminder)))));
    unsubs.push(onSnapshot(qSpaces, (snap: any) => setKnowledgeSpaces(snap.docs.map(d => ({ id: d.id, ...d.data() } as KnowledgeSpace)))));
    unsubs.push(onSnapshot(qFolders, (snap: any) => setKnowledgeFolders(snap.docs.map(d => ({ id: d.id, ...d.data() } as KnowledgeFolder)))));"""
content = content.replace(listeners_target, listeners_replacement)

# Add methods
methods_target = """  const addGoal = async (goal: Omit<Goal, "id" | "createdAt">) => {"""
methods_replacement = """  const addKnowledgeSpace = async (space: Omit<KnowledgeSpace, "id" | "createdAt" | "updatedAt">) => {
    if (!user) return;
    await addDoc(collection(db, "knowledgeSpaces"), { ...space, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  };
  
  const updateKnowledgeSpace = async (id: string, updates: Partial<KnowledgeSpace>) => {
    await updateDoc(doc(db, "knowledgeSpaces", id), { ...updates, updatedAt: new Date().toISOString() });
  };
  
  const deleteKnowledgeSpace = async (id: string) => {
    await deleteDoc(doc(db, "knowledgeSpaces", id));
  };
  
  const addKnowledgeFolder = async (folder: Omit<KnowledgeFolder, "id" | "createdAt" | "updatedAt">) => {
    if (!user) return;
    await addDoc(collection(db, "knowledgeFolders"), { ...folder, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  };
  
  const updateKnowledgeFolder = async (id: string, updates: Partial<KnowledgeFolder>) => {
    await updateDoc(doc(db, "knowledgeFolders", id), { ...updates, updatedAt: new Date().toISOString() });
  };
  
  const deleteKnowledgeFolder = async (id: string) => {
    await deleteDoc(doc(db, "knowledgeFolders", id));
  };

  const addGoal = async (goal: Omit<Goal, "id" | "createdAt">) => {"""
content = content.replace(methods_target, methods_replacement)

# Add to provider value
provider_value_target = """        reminders,
        addGoal,"""
provider_value_replacement = """        reminders,
        knowledgeSpaces,
        knowledgeFolders,
        addKnowledgeSpace,
        updateKnowledgeSpace,
        deleteKnowledgeSpace,
        addKnowledgeFolder,
        updateKnowledgeFolder,
        deleteKnowledgeFolder,
        addGoal,"""
content = content.replace(provider_value_target, provider_value_replacement)

with open('src/contexts/ProductivityContext.tsx', 'w') as f:
    f.write(content)

