import re
import glob

files = glob.glob('src/components/knowledge/*.tsx')

for file in files:
    with open(file, 'r') as f:
        content = f.read()

    # Remove ScrollArea imports
    content = re.sub(r'import \{ ScrollArea \} from "\.\./\.\./components/ui/scroll-area";\n?', '', content)
    content = re.sub(r'import \{ ScrollArea \} from "\.\./ui/scroll-area";\n?', '', content)
    
    # Replace <ScrollArea className="..."> with <div className="... overflow-y-auto">
    content = re.sub(r'<ScrollArea([^>]*)>', r'<div\1 style={{ overflowY: "auto" }}>', content)
    content = re.sub(r'</ScrollArea>', r'</div>', content)

    # Remove Textarea imports
    content = re.sub(r'import \{ Textarea \} from "\.\./\.\./components/ui/textarea";\n?', '', content)
    content = re.sub(r'import \{ Textarea \} from "\.\./ui/textarea";\n?', '', content)
    
    # Replace <Textarea ... /> with <textarea ... />
    content = re.sub(r'<Textarea', r'<textarea', content)
    
    # Replace Button variant="link" with variant="ghost"
    content = re.sub(r'variant="link"', r'variant="ghost"', content)

    with open(file, 'w') as f:
        f.write(content)

