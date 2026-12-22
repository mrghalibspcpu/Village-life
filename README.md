# Gaon Ki Yaadein (گاؤں کی یادیں)

1960s ke Punjab ka aik gaon, Android ke liye. Tayyar APK: [`release/GaonKiYaadein.apk`](release/GaonKiYaadein.apk) (Android 7+, internet ki zaroorat nahi).

## Design prompt

> Subah ke baad ka narm sunehra waqt. Bohar ke purane darakht ke neeche charpaiyan bichi hain, baba ji hookah gurgura rahe hain aur bachay qissa sun rahe hain. Kuwen par auratein matkay bhar rahi hain, kisi aangan mein charkha chal raha hai, tandoor se roti ki khushbu aa rahi hai. Khula maidan bachon ka hai: gulli danda, kanche, tyre, peengh, patang. Gaon ke bahar gandum aur sarson, hal chalate bail, rahat ka pani, aamon ka baagh aur thandi naher. Bijli ka khamba nahi, gaari nahi, jaldi nahi. Raat ko laltain, alaao, chhat ki charpai aur taaron ke neeche dadi ki kahani. Koi score nahi, koi dushman nahi: sirf 22 yaadein jo khilari khud jeeta hai. Buzurg kahein "haan, aisa hi tha", bachay kahein "kaash hum ne bhi dekha hota".

## Folders

| Folder | Kya hai |
|---|---|
| `blender/` | Blender (bpy) scripts jo log, janwar, makan, darakht aur cheezein banate hain |
| `game/src/` | Game ka code (three.js, WebGL 2) |
| `game/assets/` | Models, textures, fonts |
| `android/` | App ka shell (full-screen WebView), icon aur `build.sh` |

Models dobara banane ke baad `blender/export.py`, phir `android/build.sh` chalayein. Script ke upar likha hai ke kaun se tools chahiye. Signing key repo mein nahi hai.

## Credits

Insani jism ka base mesh MakeHuman/MPFB2 (CC0) se hai. three.js (MIT). Fonts: Yatra One, Mukta, Noto Nastaliq Urdu (SIL OFL). Kuch material textures AI se banaye gaye hain.
