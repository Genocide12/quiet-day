#!/usr/bin/env python3
"""Set GitHub Actions secret via API.
Usage: python3 set-gh-secret.py <repo> <secret_name> <secret_value> <token>
"""
import sys
import json
import base64
import urllib.request
from urllib.parse import quote
from nacl import public, encoding

def main():
    repo = sys.argv[1]
    name = sys.argv[2]
    value = sys.argv[3]
    token = sys.argv[4]

    api = "https://api.github.com"
    headers = {
        "Authorization": f"token {token}",
        "Accept": "application/vnd.github+json",
    }

    # Get public key
    req = urllib.request.Request(f"{api}/repos/{repo}/actions/secrets/public-key", headers=headers)
    with urllib.request.urlopen(req) as r:
        key_data = json.load(r)

    pub_key = public.PublicKey(key_data["key"].encode(), encoding.Base64Encoder())
    sealed = public.SealedBox(pub_key)
    encrypted = sealed.encrypt(value.encode())
    body = {
        "encrypted_value": base64.b64encode(encrypted).decode(),
        "key_id": key_data["key_id"],
    }

    req = urllib.request.Request(
        f"{api}/repos/{repo}/actions/secrets/{name}",
        data=json.dumps(body).encode(),
        headers={**headers, "Content-Type": "application/json"},
        method="PUT",
    )
    with urllib.request.urlopen(req) as r:
        print(f"Set secret {name}: HTTP {r.status}")

if __name__ == "__main__":
    main()
