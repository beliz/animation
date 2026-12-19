# Pingouin Motion Studio — version locale 0.2.2

## Utilisation

Installation initiale depuis GitHub, dans un dossier de ton choix :

```powershell
git clone https://github.com/beliz/animation.git Pingouin-Motion-Studio
cd Pingouin-Motion-Studio
```

Double-cliquer sur `Lancer-Pingouin-Motion-Studio.bat` et laisser sa fenêtre ouverte.
Ouvrir http://127.0.0.1:4317 si le navigateur ne s'ouvre pas automatiquement.

Pour les prochaines mises à jour, fermer le serveur, double-cliquer sur `Mettre-a-jour.bat`, puis relancer le studio. Les modifications locales Git ne sont pas écrasées de force. Les variantes et la charte enregistrées dans le navigateur restent disponibles à la même adresse locale. Le dossier `exports` est exclu du dépôt.

Prérequis : Node.js 20+ et FFmpeg accessible dans le PATH. Les deux sont déjà installés sur le PC de Kévin au moment de la création du prototype. Aucun paquet npm externe, abonnement, serveur distant ou compte n'est nécessaire.

## Modèles

- Graphique : barres, courbe, anneau, données modifiables ou CSV/Excel collées.
- Commentaires : cartes personnalisables, avatars ou captures importés, placement pseudo-aléatoire reproductible, pop successifs.
- Entourage ellipse/rectangle, flèche droite/courbée, souligné simple/double.
- Sommaire : progression dans des cartes modernes (cartes, rubans ou minimaliste) ou chapitre seul. Titre facultatif, coches animées, couleurs indépendantes des états actif/terminé/à venir, fonds personnalisables et panneau facultatif. Un seul fichier continu, repères temporels visibles dans l'éditeur.
- Lecteur vidéo : cadre de lecteur original dans la charte, titre, chaîne, progression et trou transparent au centre pour placer une vidéo en dessous dans Resolve.
- Recherche Google : mockup original compact, sans onglets, avec le logo Google, requête tapée progressivement à vitesse réglable, délai et clic de souris optionnels, bruitages de clavier synchronisés. Pas de connexion ni de recherche réelle.
- Cadre de navigateur : barre unique sans onglets, taille, coins, hauteur de barre, adresse, contrôles et couleurs personnalisables ; fenêtre intérieure transparente ou remplie d'une couleur à opacité réglable. Les coins inférieurs de la découpe alpha suivent les arrondis du cadre.

Le logo Google identifie le service dans une illustration de recherche, sans prétendre à un partenariat ou à une approbation par Google. Source : https://www.google.com/images/branding/googlelogo/2x/googlelogo_color_272x92dp.png ; respecter les consignes d'utilisation de marque de Google.

Les éléments sont des modèles repositionnables et redimensionnables à la souris. L'onglet Style donne les mêmes réglages numériques. Un modèle est édité à la fois, sans système de calques pour cette première version.

## Export

Prévisualiser sur un damier, un fond blueprint, une image de rush ou un fond uni. L'arrière-plan **exporté** se règle séparément dans Style (transparent par défaut).

Exporter en PNG alpha (image à la position courante du lecteur), MOV ProRes 4444 alpha pour le montage, MP4 H.264 pour une vidéo opaque, ou WebM VP9 alpha. Résolutions HD, Full HD, 4K. Fréquence 25 i/s par défaut. Les sons originaux sont synthétisés, synchronisés et inclus en audio. Les fichiers sont enregistrés dans le dossier `exports`, et téléchargeables depuis l'interface.

Pour le cadre de navigateur dans Resolve : choisir PNG si le cadre est fixe, ou MOV s'il est animé. Déposer le cadre sur la piste au-dessus du rush. Si le rush doit être visible **seulement** dans le navigateur, choisir un fond extérieur exporté opaque dans Style ; le trou intérieur reste transparent. Si l'extérieur est transparent aussi, recadrer le rush dans Resolve. Le mode intérieur coloré est une alternative pour un chroma key.

La palette sonore utilise des transitoires texturées et plus courtes : Soft pop, Micro snap, Dry brush, Air swipe, Soft key, Tactile click et Muted impact. Chaque son est prévisualisable, réglable et désactivable. Tous les sons sont générés par le code, sans fichiers audio sous licence tierce.

En 4K, le rendu image par image peut prendre du temps et produire des fichiers volumineux. Garder l'onglet ouvert jusqu'à la fin du calcul. Les rendus alpha doivent être importés dans DaVinci Resolve sur une piste au-dessus du rush.

## Charte

La palette des neuf couleurs est intégrée. Le choix de police manuscrite utilise une police système de secours. Pour DK Lemon, importer le fichier de police dont on possède les droits via Charte graphique. La police importée, les paramètres et les variantes sont stockés dans le navigateur local.
Utiliser le bouton JSON pour conserver ou transférer un projet complet, surtout lorsqu'il contient des images ou des polices personnalisées : le stockage local du navigateur peut saturer.

## Architecture

- `public/animations.js` : registre des modèles, paramètres par défaut, fonction de dessin pure pour chaque instant, palette, géométrie, événements sonores.
- `public/app.js` : interface, lecture, placement, paramètres, sauvegarde et envoi des images au serveur de rendu.
- `public/sound.js` : génération des sons originaux pour la prévisualisation et la vidéo.
- `server.mjs` : serveur HTTP accessible uniquement sur 127.0.0.1, export FFmpeg image par image avec flux PNG et audio.

Vérifications : `npm run check` et `npm test` (nécessite FFmpeg et FFprobe).

Le prototype privilégie Canvas 2D et FFmpeg plutôt que Remotion pour éviter toute dépendance externe et obtenir immédiatement un outil autonome et modifiable. Il garde une architecture de modèles paramétrables compatible avec l'ajout de nouveaux types de rendu à l'avenir.

## Étendre un modèle

Ajouter un objet à `MODELS` et une fonction de rendu dans `DRAW`. Le moteur de rendu reçoit les paramètres, la charte et le temps en secondes ; les mouvements ne dépendent pas de la vitesse de lecture. Compléter les champs d'édition dans `contentFields`, et les sons dans `soundEvents` si nécessaire.
