with open('src/contexts/ProductivityContext.tsx', 'r') as f:
    content = f.read()

# Space
content = content.replace(
    'await addDoc(collection(db, "knowledgeSpaces"), { ...space, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });',
    'const cleanSpace = Object.fromEntries(Object.entries(space).filter(([_, v]) => v !== undefined));\n    await addDoc(collection(db, "knowledgeSpaces"), { ...cleanSpace, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });'
)

# Folder
content = content.replace(
    'await addDoc(collection(db, "knowledgeFolders"), { ...folder, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });',
    'const cleanFolder = Object.fromEntries(Object.entries(folder).filter(([_, v]) => v !== undefined));\n    await addDoc(collection(db, "knowledgeFolders"), { ...cleanFolder, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });'
)

# Goal
content = content.replace(
    'await addDoc(collection(db, "goals"), { ...goal, createdAt: new Date().toISOString() });',
    'const cleanGoal = Object.fromEntries(Object.entries(goal).filter(([_, v]) => v !== undefined));\n    await addDoc(collection(db, "goals"), { ...cleanGoal, createdAt: new Date().toISOString() });'
)

# Reminder
content = content.replace(
    'await addDoc(collection(db, "reminders"), { ...reminder, createdAt: new Date().toISOString() });',
    'const cleanReminder = Object.fromEntries(Object.entries(reminder).filter(([_, v]) => v !== undefined));\n    await addDoc(collection(db, "reminders"), { ...cleanReminder, createdAt: new Date().toISOString() });'
)

# TimeEntry
content = content.replace(
    'await addDoc(collection(db, "timeEntries"), newEntry);',
    'const cleanEntry = Object.fromEntries(Object.entries(newEntry).filter(([_, v]) => v !== undefined));\n      await addDoc(collection(db, "timeEntries"), cleanEntry);'
)

# UpdateDoc generic replacements (just to be safe)
content = content.replace(
    'await updateDoc(doc(db, "knowledgeSpaces", id), { ...updates, updatedAt: new Date().toISOString() });',
    'const cleanUpdates = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));\n    await updateDoc(doc(db, "knowledgeSpaces", id), { ...cleanUpdates, updatedAt: new Date().toISOString() });'
)

content = content.replace(
    'await updateDoc(doc(db, "knowledgeFolders", id), { ...updates, updatedAt: new Date().toISOString() });',
    'const cleanUpdates = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));\n    await updateDoc(doc(db, "knowledgeFolders", id), { ...cleanUpdates, updatedAt: new Date().toISOString() });'
)

content = content.replace(
    'await updateDoc(doc(db, "goals", id), { ...updates });',
    'const cleanUpdates = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));\n    await updateDoc(doc(db, "goals", id), { ...cleanUpdates });'
)

content = content.replace(
    'await updateDoc(doc(db, "reminders", id), { ...updates });',
    'const cleanUpdates = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));\n    await updateDoc(doc(db, "reminders", id), { ...cleanUpdates });'
)

content = content.replace(
    'await updateDoc(doc(db, "timeEntries", id), { ...updates });',
    'const cleanUpdates = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));\n    await updateDoc(doc(db, "timeEntries", id), { ...cleanUpdates });'
)

with open('src/contexts/ProductivityContext.tsx', 'w') as f:
    f.write(content)

