# TikTok Da'wah Studio

Générateur automatique de scripts et vidéos TikTok 9:16 (MP4 H.264) multilingues — sans musique de fond, et sans humains, animaux ni oiseaux.

## Hébergement sur GitHub Pages (100 % gratuit)

Ce dépôt est prêt pour **GitHub Pages** grâce au workflow [deploy-pages.yml](.github/workflows/deploy-pages.yml) et au fichier `.nojekyll`.

### Étapes pour publier sur GitHub :
1. Créez un nouveau dépôt sur GitHub (ex. `tiktok-dawah-studio`).
2. Initialisez Git et poussez les fichiers dans ce dossier :
   ```bash
   git init
   git add .
   git commit -m "Initial commit - TikTok Dawah Studio"
   git branch -M main
   git remote add origin https://github.com/VOTRE_COMPTE/tiktok-dawah-studio.git
   git push -u origin main
   ```
3. Sur GitHub, ouvrez **Settings → Pages → Build and deployment → Source** et choisissez **GitHub Actions**.
4. Votre site sera en ligne sur `https://VOTRE_COMPTE.github.io/tiktok-dawah-studio/`.

### Fonctionnalités sur GitHub Pages vs Serveur Local (`server.py`)
- **100 % fonctionnel sur GitHub Pages (statique)** :
  - Configuration des 4 variables (10 langues, 67 sujets, 32 structures) et génération de prompts/scripts + légendes & hashtags
  - Rédaction IA gratuite (Pollinations) + traduction arabe automatique
  - Images Pexels, Wikimedia Commons, Pollinations IA et import local (`upload`), éditeur de scènes, miniature `.png`
  - Sous-titres karaoké, transitions douces (crossfade), export MP4 H.264 (WebCodecs / MediaRecorder) avec voix off importée (`.mp3` / `.wav`) ou aperçu vocal navigateur
- **Nécessite le serveur Python (`Lancer_Site.bat` en local ou Render gratuit)** :
  - Synthèse vocale neurale `edge-tts` (`/api/tts`) et génération vidéo IA LTX-Video (`/api/ai_video`).

## Hébergement Python gratuit sur Render (tout-en-un ou backend pour GitHub Pages)

Ce dépôt inclut [requirements.txt](requirements.txt) et [render.yaml](render.yaml) :
1. Poussez ce dossier sur votre dépôt GitHub.
2. Sur [render.com](https://render.com), cliquez sur **New + → Web Service** (ou **Blueprint**), puis sélectionnez votre dépôt GitHub.
3. Render détectera automatiquement `render.yaml` (`pip install -r requirements.txt` et `python server.py`, plan **Free**).
4. Une fois déployé (ex. `https://tiktok-dawah-studio.onrender.com`), vous pouvez :
   - soit utiliser directement l'URL Render (site + voix `edge-tts` + IA réunis),
   - soit ouvrir le site sur GitHub Pages et cliquer sur la pastille **`🌐 Mode Statique`** en haut pour y coller votre URL Render.
