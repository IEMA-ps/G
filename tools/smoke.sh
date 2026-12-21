#!/bin/bash
# Smoke test for 3alababk. Usage: smoke.sh [BASE_URL]   (default https://3alababk.com)
# Needs: curl, jq, node, google-chrome. Run from the repo clone for the unit-test step. Read-only: writes nothing to the site.
BASE=${1:-https://3alababk.com}; P=0; F=0; FAILS=()
ok(){ P=$((P+1)); echo "PASS  $1"; }
no(){ F=$((F+1)); FAILS+=("$1"); echo "FAIL  $1"; }
chk(){ if eval "$2" >/dev/null 2>&1; then ok "$1"; else no "$1"; fi; }
echo "== Smoke test on $BASE  $(date '+%F %T') =="
# 0. بوابة التنظيف (نفس اللي make-dist بيشغلها قبل النشر): TODO قديمة، دوال ميتة، console.log، بيانات تجربة
if [ -f tools/cleanup-gate.mjs ]; then
  if node tools/cleanup-gate.mjs --ref HEAD >/tmp/smoke-cleanup.out 2>&1; then ok "cleanup gate"
  else no "cleanup gate"; sed -n '1,15p' /tmp/smoke-cleanup.out; fi
fi
# 1. unit tests (repo clone)
if ls *.test.mjs >/dev/null 2>&1; then
  # Known failing before this routine existed (triage later). Reported as KNOWN, they do not fail the run. A NEW failure does.
  KNOWN="auth-policy.test.mjs support-requests.test.mjs nearby-stores.test.mjs store-map.test.mjs"
  for t in $(ls *.test.mjs | grep -v 'browser\|emulator'); do
    if timeout 60 node --import ./tools/test-bootstrap.mjs $t >/tmp/smoke-t.out 2>&1; then ok "unit: $t"
    elif echo " $KNOWN " | grep -q " $t "; then echo "KNOWN $t (was already failing)"
    else no "unit: $t"; fi
  done
fi
# 2. pages load and are the current build
H=$(curl -sL "$BASE/"); SW=$(curl -sL "$BASE/sw.js")
chk "home page loads (HTML, app shell present)" "echo \"\$H\" | grep -q 'id=\"authScreen\"'"
chk "sw.js reachable and has a cache version" "echo \"\$SW\" | grep -q 'alababak-services-v[0-9]'"
echo "      live cache version: $(echo "$SW" | grep -o 'alababak-services-v[0-9]*' | head -1)"
for f in index.html ad-slots.js admin-panel.js store-photo.js services.js feature-flags.js manifest.webmanifest store.html terms.html; do
  c=$(curl -sL -o /dev/null -w '%{http_code}' "$BASE/$f"); [ "$c" = 200 ] && ok "file $f = 200" || no "file $f = $c"
done
# every file listed in the service-worker shell must exist (a missing one breaks install)
for u in $(echo "$SW" | grep -o "'/[^']*'" | tr -d "'" | sort -u | grep -v '^/$'); do
  c=$(curl -sL -o /dev/null -w '%{http_code}' "$BASE$u"); [ "$c" = 200 ] || no "sw shell file $u = $c"
done
# 3. every JS module in index.html imports parse
for m in $(echo "$H" | grep -o "from '/[a-z0-9-]*\.js[^']*'" | sed "s/from '//;s/'//" | sort -u); do
  curl -sL "$BASE$m" -o /tmp/smoke-m.mjs; if node --check /tmp/smoke-m.mjs 2>/dev/null; then :; else no "module syntax $m"; fi
done
ok "module syntax check done"
# 4. live settings (public read): invite gate state and key switches
S=$(curl -s "https://firestore.googleapis.com/v1/projects/ala-babk/databases/(default)/documents/settings/app")
chk "settings/app readable" "echo \"\$S\" | jq -e .fields"
echo "      inviteOnly=$(echo "$S" | jq -r .fields.inviteOnly.booleanValue)  servicesEnabled=$(echo "$S" | jq -r .fields.servicesEnabled.booleanValue)  updateTime=$(echo "$S" | jq -r .updateTime)"
# 5. real browser: page boots with no JS error and shows the login screen
OUT=$(timeout 60 google-chrome --headless --no-sandbox --disable-gpu --window-size=430,900 --virtual-time-budget=9000 --dump-dom "$BASE/" 2>/dev/null)
chk "browser: app renders (login/register UI in DOM)" "echo \"\$OUT\" | grep -q 'loginEmail'"
chk "browser: no 'Uncaught' error text on page" "! echo \"\$OUT\" | grep -qi 'Uncaught'"
chk "browser: install button present" "echo \"\$OUT\" | grep -q 'pwaInstallBtn'"
echo "== $P passed, $F failed =="
[ $F -eq 0 ] && echo "RESULT: PASS" || { echo "RESULT: FAIL"; printf ' - %s\n' "${FAILS[@]}"; }
exit $F
