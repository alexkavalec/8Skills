#!/usr/bin/env python3
"""template.html is generated from the parts in src/ (read and edit only the part you need; they join in file-name order).
    python3 skills/story/assemble.py        (build.py also runs it whenever a part is newer than template.html)"""
from pathlib import Path
H = Path(__file__).resolve().parent
SRC, OUT = H / 'src', H / 'template.html'


def assemble(force=False):
    parts = sorted(SRC.glob('*.*'))
    if not force and OUT.exists() and all(p.stat().st_mtime <= OUT.stat().st_mtime for p in parts):
        return False
    OUT.write_text(''.join(p.read_text(encoding='utf-8') for p in parts), encoding='utf-8')
    return True


if __name__ == '__main__':
    print('assembled template.html from', len(list(SRC.glob('*.*'))), 'parts' if assemble(True) else 'parts (unchanged)')
