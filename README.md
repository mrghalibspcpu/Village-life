# Vil Age (وِل ایج)

1960s ke Punjab ka aik gaon, Android ke liye. Version 1.0.2, tayyar APK: [`release/VilAge-1.0.2.apk`](release/VilAge-1.0.2.apk) (Android 7+, internet ki zaroorat nahi).

## Design prompt

> Subah ke baad ka narm sunehra waqt. Bohar ke purane darakht ke neeche charpaiyan bichi hain, baba ji hookah gurgura rahe hain aur bachay qissa sun rahe hain. Kuwen par auratein matkay bhar rahi hain, kisi aangan mein charkha chal raha hai, tandoor se roti ki khushbu aa rahi hai. Khula maidan bachon ka hai: gulli danda, kanche, tyre, peengh, patang. Gaon ke bahar gandum aur sarson, hal chalate bail, rahat ka pani, aamon ka baagh aur thandi naher. Bijli ka khamba nahi, gaari nahi, jaldi nahi. Raat ko laltain, alaao, chhat ki charpai aur taaron ke neeche dadi ki kahani. Buzurg kahein "haan, aisa hi tha", bachay kahein "kaash hum ne bhi dekha hota".

> **1.0.2:** Barson baad aap gaon lautte hain. Barande mein dada Karim Bakhsh ka band sandook para hai aur us ki chaabi teen yaaron mein banti hui hai. Chaabi jorte jorte aap har ghar, khet aur baagh se milte hain, aur aakhir mein poora gaon dada ki laltain ke gird luddi dalta hai. Har shakhs ka apna din hai: subah masjid, phir kaam, dopehr ghar, shaam chaupal, raat neend. Kumhar ka chaak, julahe ki khaddi, lohar ki bhatti, mela, chandol, tonga, daakiya, halwai aur gurr, sab zinda hain.

## 1.0.2 mein kya hai

- 7 baab ki kahani aur 10 alag kaam (menu: "Kaam")
- 34 yaadein, 78 gaon wale jin ka apna rozana ka mamool hai
- 197 bole hue jumlay, 6 awazein (baba, mard, dadi, aurat, larka, larki)
- Asli physics: gend, matke, phal, pithu ke pathar
- Naya film jaisa rang aur roshni (`game/src/post.js`)

## Folders

| Folder | Kya hai |
|---|---|
| `blender/` | Blender (bpy) scripts jo log, janwar, makan, darakht aur cheezein banate hain |
| `game/src/` | Game ka code (three.js, cannon-es, WebGL 2). `kahani.js` kahani, `kaam.js` missions, `life.js` logon ki zindagi, `phys.js` physics |
| `game/assets/` | Models, textures, fonts, awazein |
| `android/` | App ka shell (full-screen WebView), icon, `setup.sh` aur `build.sh` |
| `tools/` | Awazein kaatne aur jaanchne ke scripts, aur game ke khud-kaar test |

Pehle `android/setup.sh`, phir `android/build.sh`. Signing key `android/keys/` mein hoti hai aur repo mein nahi jati.

## Credits

Insani jism ka base mesh MakeHuman/MPFB2 (CC0) se hai. three.js aur cannon-es (MIT). Fonts: Yatra One, Mukta, Noto Nastaliq Urdu (SIL OFL). Kuch material textures aur tamam awazein AI se banayi gayi hain.
