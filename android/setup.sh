#!/bin/bash
# Rebuilds the scratch toolchain in ~/tools from PyPI, npm and GitHub (needs python3, node, gcc, gh).
set -uo pipefail
T=${VL_TOOLS:-/home/user/tools}; mkdir -p "$T/apk" "$T/web" "$T/stub"
get(){ [ -s "$3" ] || gh api -H "Accept: application/vnd.github.raw" "repos/$1/contents/$2" > "$3"; }
get iBotPeaches/Apktool brut.apktool/apktool-lib/src/main/resources/prebuilt/linux/aapt2 "$T/apk/aapt2"
U=src/main/resources; R=patrickfav/uber-apk-signer
get $R $U/binary-lib/linux-lib64-33_0_2/libc++.so "$T/apk/libc++.so"
get $R $U/lib/apksigner_33_0_2.jar "$T/apk/apksigner.jar"
get $R $U/linux-zipalign-33_0_2 "$T/apk/zipalign"
get TOSPlus/TPS build/tools/apktool/smali-2.0.3.jar "$T/apk/smali.jar"
get Sable/android-platforms android-35/android.jar "$T/apk/android.jar"
chmod +x "$T/apk/aapt2" "$T/apk/zipalign"
[ -d "$T/v" ] || { python3 -m venv "$T/v"; "$T/v/bin/pip" -q install bpy==4.5.18 pillow scipy scikit-image imageio-ffmpeg jdk4py androguard; }
[ -d "$T/web/node_modules" ] || (cd "$T/web" && npm init -y >/dev/null && npm i --silent three@0.170.0 cannon-es @sparticuz/chromium playwright-core esbuild)
# headless Chromium needs the NSS libraries that come packed with it
[ -d "$T/web/nss" ] || (mkdir -p "$T/web/nss" && cd "$T/web" && node -e "const z=require('zlib'),f=require('fs');for(const n of ['al2023','swiftshader','fonts'])f.writeFileSync('nss/'+n+'.tar',z.brotliDecompressSync(f.readFileSync('node_modules/@sparticuz/chromium/bin/'+n+'.tar.br')))" && cd nss && for i in *.tar; do tar xf $i; rm $i; done)
# bpy links against X11/GL which a headless box does not have: build empty stand-ins for them
B=$(ls "$T"/v/lib/python3*/site-packages/bpy/__init__*.so 2>/dev/null || ls "$T"/v/lib/python3*/site-packages/bpy/*.so | head -1); P=$(dirname "$B")
miss=$(LD_LIBRARY_PATH=$P/lib:$P ldd "$B" | awk '/not found/{print $1}' | sort -u)
nm -D --undefined-only "$B" "$P"/lib/*.so* 2>/dev/null | awk 'NF==2{print $2}' | sed 's/@.*//' | grep -E '^(gl|X|Ice|Sm|xkb|_X|egl|wl_)' | sort -u | awk '{print "void "$1"(void){}"}' > "$T/stub/s.c"
for l in $miss; do gcc -w -shared -fPIC -Wl,-soname,$l -o "$T/stub/$l" "$T/stub/s.c"; done
printf 'export LD_LIBRARY_PATH=%s/stub; . %s/v/bin/activate\nexport JAVA=$(ls -d %s/v/lib/python3*/site-packages/jdk4py/java-runtime/bin)/java\n' "$T" "$T" "$T" > "$T/env.sh"
ls -la "$T/apk"; . "$T/env.sh"; python -c "import bpy;print('bpy',bpy.app.version_string)"
