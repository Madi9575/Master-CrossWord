# Activer Google, Play Games, Apple, Facebook & E-mail (Firebase Auth)

L’application intègre **Firebase Auth** (chargé dynamiquement dans `src/utils/authService.ts` pour ne pas alourdir le démarrage). Tant que les clés Firebase ne sont pas renseignées, les joueurs peuvent créer un **profil local** (pseudo + e-mail optionnel + pays) ou jouer en **Mode visiteur**, et un message explicite s’affiche si l’on clique sur Google/Play Games/Apple/Facebook.

## 1. Créer le projet Firebase
1. Ouvrez [https://console.firebase.google.com](https://console.firebase.google.com) et créez un projet (ex. `master-crossword`).
2. Allez dans **Authentication → Sign-in method** et activez les fournisseurs souhaités :
   * **Google** (obligatoire pour Google Sign-In)
   * **E-mail / Mot de passe**
   * **Apple** *(optionnel — nécessite un compte Apple Developer)*
   * **Facebook** *(optionnel — nécessite une app Meta Developers)*
   * **Play Games** *(optionnel — à activer aussi dans Google Play Console)*
3. Dans **Authentication → Settings → Authorized domains**, ajoutez votre domaine web (ex. `votre-app.vercel.app`).

## 2. Configurer le Web (Vercel / Vite)
1. Dans **Paramètres du projet → Vos applications**, ajoutez une application **Web** (`</>`).
2. Copiez `.env.example` en `.env` à la racine du projet et collez les 6 valeurs `VITE_FIREBASE_*`.
3. *(Sur Vercel : ajoutez ces 6 mêmes variables dans **Project Settings → Environment Variables**.)*

## 3. Configurer Android (Capacitor)
1. Dans **Paramètres du projet → Vos applications**, ajoutez une application **Android** avec le package exact : `com.mastercrossword.app`.
2. Ajoutez l’empreinte **SHA-1** de votre keystore de debug/release (`cd android && ./gradlew signingReport`).
3. Téléchargez **`google-services.json`** et placez-le dans :
   ```
   android/app/google-services.json
   ```
   *(Le fichier `android/app/build.gradle` est déjà configuré pour appliquer automatiquement `google-services` dès que ce fichier est présent !)*
4. *(Optionnel — Google Play Games v2 natif sur Android)* : installez `@capacitor-firebase/authentication` puis lancez `npx cap sync android` (Node 22+).

## 4. Recompiler
```bash
npm install
npm run build
npx cap sync android
```
