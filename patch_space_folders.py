import re

with open('src/components/knowledge/KnowledgeTree.tsx', 'r') as f:
    content = f.read()

target = """  const spaceFolders = activeSpaceId 
    ? folders.filter(f => f.spaceId === activeSpaceId)
    : folders.filter(f => !f.spaceId || f.spaceId === "default");
    
  const spaceNotes = activeSpaceId
    ? notes.filter(n => n.spaceId === activeSpaceId && !n.isFolder)
    : notes.filter(n => (!n.spaceId || n.spaceId === "default") && !n.isFolder);"""

replacement = """  const legacyFolders = activeSpaceId 
    ? notes.filter(n => n.spaceId === activeSpaceId && n.isFolder).map(n => ({ ...n, name: n.title, spaceId: n.spaceId || "default" }) as any)
    : notes.filter(n => (!n.spaceId || n.spaceId === "default") && n.isFolder).map(n => ({ ...n, name: n.title, spaceId: n.spaceId || "default" }) as any);

  const spaceFolders = [
    ...(activeSpaceId ? folders.filter(f => f.spaceId === activeSpaceId) : folders.filter(f => !f.spaceId || f.spaceId === "default")),
    ...legacyFolders
  ];
    
  const spaceNotes = activeSpaceId
    ? notes.filter(n => n.spaceId === activeSpaceId && !n.isFolder)
    : notes.filter(n => (!n.spaceId || n.spaceId === "default") && !n.isFolder);"""

content = content.replace(target, replacement)

# We also need to fix `childrenNotes = spaceNotes.filter(n => (n.folderId || null) === parentId);`
# Because legacy notes use `parentId` instead of `folderId`.
target2 = """    const childrenNotes = spaceNotes.filter(n => (n.folderId || null) === parentId);"""
replacement2 = """    const childrenNotes = spaceNotes.filter(n => ((n.folderId || (n as any).parentId) || null) === parentId);"""
content = content.replace(target2, replacement2)

with open('src/components/knowledge/KnowledgeTree.tsx', 'w') as f:
    f.write(content)
