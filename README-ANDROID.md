# Master CrossWord — Générer le vrai fichier `.apk` Android autonome

Ce projet embarque **100 % du jeu, des 109 illustrations PNG transparentes et des 6 effets sonores MP3** directement dans l’application Android (aucun serveur web, aucune dépendance à Netlify/Vercel, zéro barre d’adresse, 100 % hors-ligne).

---

## Méthode A — Sans installer Android Studio (via GitHub Actions gratuit, ~3 min)

1. Créez un nouveau dépôt sur [github.com/new](https://github.com/new) (public ou privé).
2. Décompressez **`master-crossword-capacitor-android.zip`** et envoyez tous les fichiers dans ce dépôt (en incluant le dossier caché `.github/workflows/build-android-apk.yml`).
3. Sur GitHub, ouvrez l’onglet **Actions** → le workflow **Build Android APK (Master CrossWord)** se lance automatiquement.
4. Une fois terminé (coche verte), cliquez sur le run puis téléchargez l’artifact **`Master-CrossWord-APK`** → décompressez et installez **`app-debug.apk`** sur votre téléphone Android !

---

## Méthode B — Sur votre ordinateur avec Android Studio

```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Dans Android Studio : menu **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
