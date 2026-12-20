#!/usr/bin/env python3
# نقل صور المتاجر من publicMerchantProfiles إلى publicStoreMedia (تشغيل مرة واحدة).
# يتشغّل من Cloud Shell بجلسة صاحب المشروع: python3 migrate-store-media.py [--dry-run]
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

def list_profiles():
    docs, tok = [], None
    while True:
        url = f'{BASE}/publicMerchantProfiles?pageSize=100' + (f'&pageToken={tok}' if tok else '')
        d = req('GET', url)
        docs += d.get('documents', [])
        tok = d.get('nextPageToken')
        if not tok:
            return docs

def main():
    profiles = list_profiles()
    print(f'profiles: {len(profiles)}  dry_run={DRY}')
    moved = skipped = 0
    for doc in profiles:
        name = doc['name']
        mid = name.rsplit('/', 1)[-1]
        fields = doc.get('fields', {})
        # نتخطى الحقول الفاضية (0 بايت) عشان مانعملش مستند صور فاضي
        media = {k: fields[k] for k in MEDIA_KEYS if k in fields and str(fields[k].get('stringValue', '')) != ''}
        if not media:
            skipped += 1
            print(f'  - {mid}: no images, skipped')
            continue
        sizes = ', '.join(f'{k}={len(fields[k].get("stringValue",""))//1024}KB' for k in media)
        if DRY:
            print(f'  ~ {mid}: would move {sizes}')
            moved += 1
            continue
        # 1) write the media doc first (nothing is removed before this succeeds)
        req('PATCH', f'{BASE}/publicStoreMedia/{mid}',
            {'fields': {**media, 'migratedAt': {'integerValue': str(__import__('time').time_ns() // 10**6)}}})
        # 2) remove the image fields from the profile (updateMask deletes fields absent from the body)
        mask = '&'.join(f'updateMask.fieldPaths={k}' for k in media)
        req('PATCH', f'{BASE}/publicMerchantProfiles/{mid}?{mask}', {'fields': {}})
        moved += 1
        print(f'  + {mid}: moved {sizes}')
    print(f'done: moved={moved} skipped={skipped}')

if __name__ == '__main__':
    main()
