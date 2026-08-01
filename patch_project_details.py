import re

with open("src/pages/projects/ProjectDetails.tsx", "r") as f:
    content = f.read()

# We need to replace everything from `const [isScrolled, setIsScrolled] = useState(false);`
# down to the end of the file. Actually, let's just write a completely new file, since we are doing a major structural refactor of the layout.

