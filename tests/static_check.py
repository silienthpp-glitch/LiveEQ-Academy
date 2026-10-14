"""Prüft interne HTML-Verweise und JS-Syntax ohne Browser, Internet oder Pakete."""
from pathlib import Path
from html.parser import HTMLParser
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


class AssetParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.references = []

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name in {"href", "src"} and value and not value.startswith(("http:", "https:", "#", "data:", "mailto:", "tel:")):
                self.references.append(value.split("?", 1)[0].split("#", 1)[0])


def main():
    errors = []
    for page in sorted(ROOT.glob("*.html")):
        parser = AssetParser()
        parser.feed(page.read_text(encoding="utf-8"))
        for ref in parser.references:
            if ref and not (page.parent / ref).is_file():
                errors.append(f"{page.name}: Datei fehlt: {ref}")
    node = shutil.which("node")
    if node:
        for script in sorted(ROOT.glob("*.js")):
            result = subprocess.run([node, "--check", str(script)], capture_output=True, text=True)
            if result.returncode:
                errors.append(f"JavaScript: {script.name}: {result.stderr.strip()}")
    else:
        print("Hinweis: Node.js fehlt, JS-Syntaxprüfung übersprungen.")
    if errors:
        print("\n".join(errors), file=sys.stderr)
        sys.exit(1)
    print("OK: interne Dateiverweise vorhanden" + (" und JavaScript-Syntax geprüft" if node else ""))


if __name__ == "__main__":
    main()
