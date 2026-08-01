import re

with open('src/contexts/ProductivityContext.tsx', 'r') as f:
    content = f.read()

target = """  const addNote = async (note: Omit<Note, "id" | "createdAt" | "updatedAt">) => {
    if (!user) return;
    const now = new Date().toISOString();
    await addDoc(collection(db, "notes"), { ...note, createdAt: now, updatedAt: now });
  };"""

replacement = """  const addNote = async (note: Omit<Note, "id" | "createdAt" | "updatedAt">) => {
    if (!user) return;
    const now = new Date().toISOString();
    const cleanNote = Object.fromEntries(Object.entries(note).filter(([_, v]) => v !== undefined));
    const docRef = await addDoc(collection(db, "notes"), { ...cleanNote, createdAt: now, updatedAt: now });
    return docRef.id;
  };"""

content = content.replace(target, replacement)

target2 = """  const updateNote = async (id: string, updates: Partial<Note>) => {
    await updateDoc(doc(db, "notes", id), { ...updates, updatedAt: new Date().toISOString() });
  };"""

replacement2 = """  const updateNote = async (id: string, updates: Partial<Note>) => {
    const cleanUpdates = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));
    await updateDoc(doc(db, "notes", id), { ...cleanUpdates, updatedAt: new Date().toISOString() });
  };"""
content = content.replace(target2, replacement2)


with open('src/contexts/ProductivityContext.tsx', 'w') as f:
    f.write(content)

