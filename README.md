# Valutazione Mensile 2026

App per tracciare i progressi mensili sugli obiettivi prefissati.
Login con Google, dati salvati su Firebase Firestore.

---

## DEPLOY IN 4 STEP

### 1. Carica su GitHub

1. Vai su [github.com/new](https://github.com/new)
2. Nome repository: `valutazione-mensile-2026` → Crea
3. Sul tuo PC, apri il terminale nella cartella del progetto ed esegui:

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/TUO-USERNAME/valutazione-mensile-2026.git
git push -u origin main
```

### 2. Deploy su Vercel (gratis)

1. Vai su [vercel.com](https://vercel.com) → Sign up con GitHub
2. Clicca **"Add New Project"**
3. Importa il repo `valutazione-mensile-2026`
4. Framework Preset: **Vite** (dovrebbe auto-detectarlo)
5. Clicca **Deploy** → attendi 1-2 minuti
6. Vercel ti darà un URL tipo: `valutazione-mensile-2026.vercel.app`

### 3. Autorizza il dominio in Firebase

1. Vai su [Firebase Console](https://console.firebase.google.com)
2. Seleziona il progetto `valutazione-pianificazione`
3. Vai in **Authentication → Settings → Authorized domains**
4. Clicca **Add domain** → aggiungi il dominio Vercel (es. `valutazione-mensile-2026.vercel.app`)

### 4. Imposta le regole Firestore

1. In Firebase Console → **Firestore Database → Rules**
2. Sostituisci le regole con il contenuto del file `firestore.rules`:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /valutazioni/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

3. Clicca **Publish**

---

## FATTO!

Condividi il link Vercel con il tuo team.
Ogni persona accede con Google e vede solo i propri dati.

---

## Sviluppo locale

```bash
npm install
npm run dev
```

Apri `http://localhost:5173`
