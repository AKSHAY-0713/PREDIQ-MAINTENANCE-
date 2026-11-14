import os, re
for root, dirs, files in os.walk('.'):
    dirs[:] = [d for d in dirs if d != '.git']
    for f in files:
        if f.endswith(('.html','.js','.py','.ps1','.json','.md')):
            path = os.path.join(root, f)
            try:
                with open(path, 'r', encoding='utf-8', errors='ignore') as fh:
                    content = fh.read()
                cleaned = re.sub(r'gsk_[A-Za-z0-9]{30,}', 'YOUR_GROQ_API_KEY_HERE', content)
                if cleaned != content:
                    with open(path, 'w', encoding='utf-8') as fh:
                        fh.write(cleaned)
            except:
                pass
