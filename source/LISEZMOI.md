# TidalSync — écouter Tidal ensemble, en synchro

Chacun garde **sa propre appli Tidal sur PC** et son abonnement. TidalSync pilote l'appli de
chacun pour que tout le monde entende le même morceau au même moment. Aucun son ne transite
par TidalSync : seulement « quel morceau, à quelle seconde, lecture ou pause ».

## Ce qu'il faut
- Windows avec l'appli **Tidal pour PC** téléchargée sur tidal.com/download
  (la version du Microsoft Store ne marche pas, elle bloque le pilotage).
- Rien d'autre à installer : tout est dans les .exe.
- Un serveur TidalSync joignable par tout le monde (voir plus bas).

## Utilisation (pour chaque ami)
1. Dézippe le dossier n'importe où (garde `selectors.json` à côté du .exe).
2. Double-clique sur **TidalSync.exe**.
   - Au premier lancement, Windows peut afficher « Windows a protégé votre ordinateur » :
     clique sur « Informations complémentaires » puis « Exécuter quand même »
     (le programme n'est pas signé, c'est normal pour un programme perso).
   - Si Tidal est ouvert, il est **redémarré automatiquement** avec la synchro activée.
   - L'interface s'ouvre dans ton navigateur : http://localhost:4747
3. Entre l'adresse du serveur, ton pseudo, le nom de la salle (+ mot de passe si besoin).
4. C'est parti : ajoute des morceaux, tout le monde suit.

## Fonctionnalités
- Salles avec code et mot de passe facultatif, jusqu'à 50 personnes.
- File d'attente partagée : ajouter, lire juste après, glisser-déposer, monter/descendre,
  retirer, mélanger, vider, historique (avec bouton pour remettre un morceau).
- Ajout par **lien Tidal** (Partager → Copier le lien) ou bouton
  **« + Ce que j'écoute dans Tidal »** : tu cherches dans ton appli Tidal comme d'habitude,
  tu lances le morceau, tu cliques.
- **Mode DJ** : coche-le et ce que tu fais dans ton appli Tidal (changer de morceau, pause,
  avancer) est envoyé à toute la salle.
- Lecture / pause / précédent / suivant / barre de progression cliquable.
- Vote pour passer un morceau (majorité de la salle).
- Hôte 👑 : peut réserver le contrôle à lui seul, donner son rôle, retirer quelqu'un.
- Chat, liste des membres avec leur état de synchro (vert = synchro, orange = en cours,
  rouge = Tidal non détecté).
- Recalage automatique : si quelqu'un dérive de plus d'une seconde, il est remis en place.
  Correction de la latence réseau (horloge du serveur).
- Reconnexion automatique si internet coupe.

## Version plugin TidaLuna (dans l'appli Tidal)
Au lieu de TidalSync.exe, tu peux utiliser le plugin : tout se passe dans Tidal, sans
programme à côté ni redémarrage. Plugin et .exe peuvent être dans la même salle.

**Il faut un serveur en ligne (adresse en https / wss)** : l'appli Tidal interdit les
connexions non sécurisées vers une autre machine. L'option B ci-dessous convient.

1. Installe TidaLuna : télécharge l'installateur sur
   https://github.com/jxnxsdev/TidaLuna-Installer/releases/latest et lance-le.
2. Ouvre Tidal → clique sur ton profil → **Luna Settings** → onglet **Plugin Store**.
3. Dans le champ « Install from URL », colle :
   `https://ADRESSE-DU-SERVEUR/luna/store.json`
   puis installe **TidalSync** dans la boutique qui apparaît.
   (Ou colle directement `https://ADRESSE-DU-SERVEUR/luna/TidalSync` pour l'installer.)
4. Ouvre TidalSync : **Ctrl+Shift+Y**, ou profil → **TidalSync**, ou le petit bouton en bas
   à droite.

En plus de tout ce que fait la version .exe :
- **Clic droit** sur un morceau, un album ou une playlist n'importe où dans Tidal →
  « TidalSync : ajouter » ou « lire juste après ». Pas besoin de copier des liens.
- Les liens d'album et de playlist marchent sans clé API.
- Synchro plus précise (lecture directe de la position du lecteur).
- Reconnexion automatique à ta dernière salle au démarrage de Tidal.
- Réglages dans Luna Settings → Plugins → TidalSync (latence, bouton flottant…).

## Héberger le serveur (une seule personne s'en occupe)
**Option A — sur ton PC :** double-clique sur **TidalSync-Serveur.exe** (port 8787).
Les amis entrent `ton-ip-publique:8787`. Il faut ouvrir/rediriger le port 8787 sur ta box
vers ton PC, et ton PC doit rester allumé. Pour tester seul : `localhost:8787`.

**Option B — en ligne, gratuit (conseillé) :** n'importe quel hébergeur Node.js qui accepte
les WebSockets (par exemple Render, Railway, Fly.io, ou un petit VPS). Envoie-y la version
« code source » (le dossier avec `server.js`), commande de démarrage : `node server.js`. Les amis entrent l'adresse donnée par l'hébergeur
(ex : `mon-tidalsync.onrender.com`, le `wss://` est ajouté tout seul).
Sur les offres gratuites, le serveur peut mettre ~30 s à se réveiller la première fois.

### Recherche et albums/playlists (facultatif)
Sans rien configurer, tu ajoutes des morceaux par lien ou depuis ton appli Tidal.
Pour avoir **la recherche** dans TidalSync et pouvoir coller un **lien d'album ou de
playlist**, crée une appli gratuite sur https://developer.tidal.com et donne au serveur ces
variables d'environnement : `TIDAL_CLIENT_ID`, `TIDAL_CLIENT_SECRET` (et `COUNTRY=FR`).

## Si quelque chose ne marche pas
- **Le .exe ne se lance pas / la fenêtre se ferme :** vérifie que tu as bien *extrait* le zip
  (clic droit → « Extraire tout… »). En cas d'erreur, la fenêtre reste ouverte avec le
  message, et un fichier `TidalSync-erreur.txt` est créé à côté du .exe : envoie son contenu.
- Si rien ne s'affiche du tout, ton antivirus a peut-être mis le .exe en quarantaine :
  regarde dans son historique et autorise-le.
- Bouton **Diagnostic** dans l'interface : il montre ce que TidalSync arrive à lire dans
  Tidal. Envoie ce texte si tu demandes de l'aide.
- « Pilotage interne (précis) » = idéal. « Pilotage par l'interface » = méthode de secours,
  précision ~2 secondes. TidalSync bascule tout seul sur celle qui fonctionne.
- Une mise à jour de Tidal peut casser la méthode de secours : les éléments repérés sont dans
  `selectors.json`, modifiables sans toucher au code.
- Réglages perso dans `config.json` (créé au premier lancement) : `seekLatencyMs` si tu es
  toujours un peu en retard ou en avance, `uiPort`, `cdpPort`.

## Bon à savoir
TidalSync n'est pas un produit officiel Tidal : il pilote l'appli comme le ferait un
utilisateur. Chacun doit avoir son propre abonnement Tidal.
