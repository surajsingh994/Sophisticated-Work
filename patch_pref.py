import re

with open('src/contexts/PreferenceContext.tsx', 'r') as f:
    content = f.read()

target = """  layout?: {
    myTasks?: {
      sectionOrder?: string[];
    };
  };"""

replacement = """  layout?: {
    myTasks?: {
      sectionOrder?: string[];
    };
    [key: string]: any;
  };"""

content = content.replace(target, replacement)

with open('src/contexts/PreferenceContext.tsx', 'w') as f:
    f.write(content)
