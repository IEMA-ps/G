#!/usr/bin/env python3
# رجوع صور المتاجر من publicStoreMedia إلى publicMerchantProfiles (عكس migrate-store-media.py).
# يتشغّل من Cloud Shell بجلسة صاحب المشروع: python3 restore-store-media.py [--dry-run]
import json, sys, subprocess, urllib.request, urllib.error

PROJECT = 'ala-babk'
BASE = f'https://firestore.googleapis.com/v1/projects/{PROJECT}/databases/(default)/documents'
MEDIA_KEYS = ['logoUrl', 'coverUrl', 'coverMobileUrl']
DRY = '--dry-run' in sys.argv

def token():
    return subprocess.check_output(['gcloud', 'auth', 'print-access-token']).decode().strip()

TOK = token()

def req(method, url, body=None):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(url, data=data, method=method,
                               headers={'Authorization': 'Bearer ' + TOK, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as resp:
            return json.loads(resp.read().decode() or '{}')
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{method} {url} -> {e.code}: {e.read().decode()[:400]}')

def list_media():
    docs, tok = [], None
    while True:
        url = f'{BASE}/publicStoreMedia?pageSize=100' + (f'&pageToken={tok}' if tok else '')
        d = req('GET', url)
        docs += d.get('documents', [])
        tok = d.get('nextPageToken')
        if not tok:
            return docs

def get_profile(mid):
    try:
        return req('GET', f'{BASE}/publicMerchantProfiles/{mid}')
    except SystemExit:
        return None

def main():
    docs = list_media()
    print(f'media docs: {len(docs)}  dry_run={DRY}')
    restored = skipped = missing = 0
    for doc in docs:
        mid = doc['name'].rsplit('/', 1)[-1]
        mf = doc.get('fields', {})
        media = {k: mf[k] for k in MEDIA_KEYS if k in mf}
        if not media:
            skipped += 1
            print(f'  - {mid}: no images in media doc, skipped')
            continue
        prof = get_profile(mid)
        if not prof:
            missing += 1
            print(f'  ! {mid}: no public profile (متجر متشال أو مش عام) — skipped')
            continue
        pf = prof.get('fields', {})
        need = {k: v for k, v in media.items() if pf.get(k) != v}
        if not need:
            skipped += 1
            print(f'  = {mid}: already in profile, skipped')
            continue
        sizes = ', '.join(f'{k}={len(v.get("stringValue",""))//1024}KB' for k, v in need.items())
        if DRY:
            print(f'  ~ {mid}: would restore {sizes}')
            restored += 1
            continue
        # بنكتب الحقول المطلوبة بس (updateMask) عشان مانلمسش أي حقل تاني في البروفايل
        mask = '&'.join(f'updateMask.fieldPaths={k}' for k in need)
        req('PATCH', f'{BASE}/publicMerchantProfiles/{mid}?{mask}', {'fields': need})
        restored += 1
        print(f'  + {mid}: restored {sizes}')
    print(f'done: restored={restored} skipped={skipped} missing_profile={missing}')

if __name__ == '__main__':
    main()
