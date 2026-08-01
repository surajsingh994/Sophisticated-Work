import re

with open('src/contexts/ProductivityContext.tsx', 'r') as f:
    content = f.read()

def replacer(match):
    prefix = match.group(1)
    coll = match.group(2)
    obj = match.group(3)
    extra = match.group(4)
    return f"""{prefix}
    const clean_{coll} = Object.fromEntries(Object.entries({obj}).filter(([_, v]) => v !== undefined));
    await addDoc(collection(db, "{coll}"), {{ ...clean_{coll}{extra} }});"""

# This regex is too complex to write safely in Python for all, let's just use string replacements.
