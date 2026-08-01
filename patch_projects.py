import re

with open('src/contexts/ProjectContext.tsx', 'r') as f:
    content = f.read()

target = """    try {
      await addDoc(collection(db, "activities"), {
        projectId,
        action,
        userId: user.id,
        userName: user.name,
        details,
        timestamp: new Date().toISOString(),
      });
    }"""

replacement = """    try {
      const logData: any = {
        projectId,
        action,
        userId: user.id,
        userName: user.name,
        timestamp: new Date().toISOString(),
      };
      if (details !== undefined) logData.details = details;
      await addDoc(collection(db, "activities"), logData);
    }"""

content = content.replace(target, replacement)

target2 = """    await setDoc(doc(db, "projects", newProjectId), newProject);"""
replacement2 = """    const cleanProject = Object.fromEntries(Object.entries(newProject).filter(([_, v]) => v !== undefined));
    await setDoc(doc(db, "projects", newProjectId), cleanProject);"""
content = content.replace(target2, replacement2)

target3 = """  const updateProject = async (id: string, updates: Partial<Project>) => {
    if (!user) return;
    const projectRef = doc(db, "projects", id);
    await updateDoc(projectRef, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  };"""
replacement3 = """  const updateProject = async (id: string, updates: Partial<Project>) => {
    if (!user) return;
    const projectRef = doc(db, "projects", id);
    const cleanUpdates = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));
    await updateDoc(projectRef, {
      ...cleanUpdates,
      updatedAt: new Date().toISOString(),
    });
  };"""
content = content.replace(target3, replacement3)

with open('src/contexts/ProjectContext.tsx', 'w') as f:
    f.write(content)

