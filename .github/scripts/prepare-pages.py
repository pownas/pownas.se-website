import html
import json
import os
import re
import shutil
import sys
from pathlib import Path


token = os.environ.get("CLOUDFLARE_TOKEN")
if not token:
    print("::error::Required GitHub Actions secret CLOUDFLARE_TOKEN is not set.")
    sys.exit(1)

if len(sys.argv) != 3:
    print("Usage: prepare-pages.py SOURCE DESTINATION", file=sys.stderr)
    sys.exit(2)

source = Path(sys.argv[1])
destination = Path(sys.argv[2])
if source.resolve() == destination.resolve():
    print("Source and destination must be different directories.", file=sys.stderr)
    sys.exit(2)

shutil.copytree(source, destination, dirs_exist_ok=True)

beacon = (
    "<!-- Cloudflare Web Analytics -->"
    "<script type='module' src='https://static.cloudflareinsights.com/beacon.min.js'"
    f" data-cf-beacon='{html.escape(json.dumps({'token': token}), quote=True)}'></script>"
    "<!-- End Cloudflare Web Analytics -->"
)

for page in destination.rglob("*.html"):
    contents = page.read_text(encoding="utf-8")
    if "<!-- Cloudflare Web Analytics -->" in contents:
        print(f"Analytics beacon already exists in {page}.", file=sys.stderr)
        sys.exit(1)

    if len(re.findall(r"</head\s*>", contents, flags=re.IGNORECASE)) != 1:
        print(f"Expected exactly one </head> element in {page}.", file=sys.stderr)
        sys.exit(1)

    contents = re.sub(
        r"</head\s*>",
        f"  {beacon}\n</head>",
        contents,
        count=1,
        flags=re.IGNORECASE,
    )
    page.write_text(contents, encoding="utf-8")
