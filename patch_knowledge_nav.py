import re

with open('src/components/knowledge/KnowledgeNav.tsx', 'r') as f:
    content = f.read()

# Update props interface
props_target = """  onGoHome: () => void;
  onAddSpace: () => void;
}"""
props_replacement = """  onGoHome: () => void;
  onAddSpace: () => void;
  onSearchClick?: () => void;
}"""
content = content.replace(props_target, props_replacement)

# Update component signature
sig_target = """export function KnowledgeNav({ spaces, activeSpaceId, onSelectSpace, onGoHome, onAddSpace }: Props) {"""
sig_replacement = """export function KnowledgeNav({ spaces, activeSpaceId, onSelectSpace, onGoHome, onAddSpace, onSearchClick }: Props) {"""
content = content.replace(sig_target, sig_replacement)

# Update button onClick
button_target = """        <Button variant="outline" className="w-full justify-start text-left bg-white dark:bg-gray-800 shadow-sm border-gray-200 dark:border-gray-700 h-10" onClick={() => {}}>"""
button_replacement = """        <Button variant="outline" className="w-full justify-start text-left bg-white dark:bg-gray-800 shadow-sm border-gray-200 dark:border-gray-700 h-10" onClick={onSearchClick}>"""
content = content.replace(button_target, button_replacement)

with open('src/components/knowledge/KnowledgeNav.tsx', 'w') as f:
    f.write(content)

