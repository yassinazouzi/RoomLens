# RoomLens · SaaS hôtelier

RoomLens est un nom de travail. Ce dépôt contient le cadrage et les dossiers de développement. Ouvrir [le configurateur](apps/admin/index.html) dans Edge ou Chrome. Importer un fichier depuis [PHOTOS](PHOTOS/README.md). Les données restent dans le navigateur local. Les copies sont indépendantes. Le serveur SaaS et les QR ne sont pas encore disponibles.

Le premier parcours à livrer permet à un hôtel de configurer une chambre témoin, de réutiliser sa configuration pour un étage et de publier un guide mobile accessible par QR code.

## Par où commencer

1. Lire le [périmètre produit](docs/produit.md) et les [règles du configurateur](docs/configurateur.md).
2. Essayer le scénario des [chambres 204 et 205](examples/hotel-demo/README.md) sur papier.
3. Suivre le [plan de développement](docs/plan.md) et les [tests d’acceptation](tests/README.md).

## Organisation du dépôt

| Dossier | Responsabilité |
| --- | --- |
| [apps/admin](apps/admin/README.md) | Gestion de l’hôtel et configuration |
| [apps/guest](apps/guest/README.md) | Guide mobile du client |
| [packages/domain](packages/domain/README.md) | Règles communes de configuration et publication |
| [supabase](supabase/README.md) | Données, stockage et isolation des hôtels |
| [assets](assets/README.md) | Préparation des photos et modèles 3D |
| [templates](templates/chambre.md) | Fiche vierge à remplir pour une chambre témoin |

Les choix techniques et les limites du QR sont détaillés dans [Architecture](docs/architecture.md).

[Visite locale de la Suite Fell](apps/guest/index.html) · 20 photos dans PHOTOS/Suite Fell. Ce dossier est exclu de Git et doit accompagner la démo. La visite partage les données locales du configurateur.

## Pilote multi-hôtels sur le réseau local

Avec Node 24, lancer npm ci puis npm start dans le projet. Ouvrir http://127.0.0.1:4173/ depuis ce PC. Créer un compte local puis un établissement. Le premier hôtel créé récupère les publications précédentes et les brouillons compatibles du navigateur utilisé. Utiliser le navigateur d’origine. Les autres hôtels reçoivent une copie indépendante de la Suite Fell, dont les photos de démonstration sont communes à tous les comptes.

Les comptes utilisent un mot de passe de 12 caractères minimum. La session expire après 12 heures ou un redémarrage. Il n’existe pas encore de récupération par e-mail, de comptes collaborateurs ni de contrôle de l’adresse e-mail. Réserver ce pilote à un PC de confiance.

L’éditeur sauvegarde automatiquement les modifications dans roomlens.sqlite. Vérifier le statut avant de quitter. Si une autre fenêtre a enregistré une version plus récente, conserver une copie des changements en cours avant de recharger. Le configurateur ouvert directement depuis le fichier HTML reste une démo indépendante.

Guide et QR permet de publier une copie du guide, de la mettre à jour et de désactiver le lien. Un téléphone sur le même réseau peut ouvrir le lien HTTP si le PC reste joignable. Les liens sont transférables. Ne pas publier de données confidentielles. Les photos de démonstration restent référencées sur disque. Sauvegarder la base et le dossier PHOTOS ensemble.

Tests avec Edge et playwright-core disponible localement via node tests/publish.cjs, node tests/editor.cjs et node tests/tour.cjs.

## Caméra et concierge du guide publié

Dans Guide et QR, choisir Imprimer les étiquettes AR. Le grand QR du guide ouvre la visite. Les petits QR de la planche identifient les repères dans la caméra de la visite. Utiliser un seul petit code par cadrage. Réimprimer si le lien, le nom, la vue ou l’ordre des repères changent. Les images sont traitées par jsQR dans le navigateur et ne sont pas envoyées au serveur. Sa licence est accessible via /jsqr-license.

Tester sur ce PC utilise 127.0.0.1. Sur téléphone en HTTP, utiliser Prendre une photo. Pour le direct, définir ROOMLENS_CERT et ROOMLENS_KEY avec les chemins de fichiers PEM avant le lancement du serveur. Le certificat doit couvrir l’adresse IP du serveur et être reconnu par le téléphone. Le port HTTPS du guide est 4174 par défaut. Télécharger le nouveau QR après activation. Les anciens liens HTTP restent disponibles.

Le concierge effectue une recherche locale pondérée TF-IDF dans les textes publiés avec quelques synonymes français, derja, arabe et anglais. Les réponses reprennent les fiches sans traduction automatique ni modèle génératif. Le test tests/publish.cjs vérifie entre autres une étiquette en photo et un flux vidéo simulé.

## Essai de repérage sans étiquette · Suite Fell

Ouvrir local-preview/test-ar.html sur le PC avec Chrome ou Edge. Ce fichier autonome contient les deux films privés et fonctionne sans serveur. Ne pas le distribuer tel quel. Dans le film 2, choisir Téléphone (5,3 s), Bouilloire (12,3 s) ou Télécommande (13,5 s). Les boutons changent le moment du film. Les repères eux-mêmes sont calculés à partir des pixels, sans piste de coordonnées horodatées.

Pour le téléphone, se connecter à l’administration sur le PC, ouvrir la chambre publiée puis Guide et QR et déplier Caméra Android · essai HTTPS. Cocher le test sans étiquette pour cette suite. Partager le scanner démarre un accès public temporaire via cloudflared (à installer sur le PC et rendre accessible dans le PATH). Scanner le second QR dans Chrome sur Android. Autoriser la caméra, cadrer en paysage depuis le même côté de la pièce que dans les films. Pour tester hors de la suite, filmer la vidéo originale en plein écran sur le PC. Les repères peuvent disparaître avec les reflets ou les changements d’angle.

Le tunnel sert uniquement le scanner en mémoire, les noms et identifiants des étiquettes et, si le mode est coché, les descripteurs visuels de la Suite Fell. Toute personne détenant ce lien peut récupérer ces données. Les vidéos et les photos ne sont pas envoyées au tunnel. Les images de la caméra restent sur le téléphone. Le partage s’arrête au bout de 30 minutes, sur demande ou lors de la republication ou de la révocation de la chambre. Les pages déjà chargées peuvent continuer à fonctionner hors connexion. Le QR habituel du guide reste destiné au réseau local. En cas de changement de Wi-Fi, attendre 15 secondes puis rouvrir Guide et QR pour actualiser le code.

Limites du prototype : les correspondances de points FAST et de descripteurs ORB avec vérification géométrique donnent des positions 2D approximatives. La méthode repose sur des vues connues, y compris les détails voisins. Elle ne vérifie pas que chaque objet est toujours présent et ne produit pas de plan 3D. Les deux films servant à constituer les références ne permettent pas une mesure indépendante de précision.

### Reproduction sur le PC

Copier les vidéos originales dans local-preview/films/room1.mp4 et room2.mp4. Ce dossier est exclu de Git. Avec Edge et playwright-core, exécuter dans l’ordre les commandes suivantes.

1. node tests/films.cjs calcule les références et vérifie des images à des instants différents dans les deux mêmes films.
2. node tests/build-lab.cjs fabrique la démo locale et vérifie ses raccourcis.
3. node tests/mobile.cjs vérifie le scanner via une caméra et un tunnel simulés sans ouvrir d’accès public.
4. node tests/publish.cjs contrôle les accès, la publication et le mode QR.

### Suivi et mesures

Le suivi alterne une recherche complète et un suivi optique Lucas-Kanade des points associés à chaque objet. Le contrôle aller-retour élimine les points incohérents. La détection complète reprend après perte de points, changement de format, saut temporel ou au plus tard après six mises à jour ou 340 ms. La vue en direct et les repères sont affichés séparément. Le bouton Figer la vue met la vidéo en pause pour laisser le temps de lire les indications. Fermer la caméra libère le flux.

Lancer `node tests/vision-bench.cjs` avec les deux films dans local-preview/films et les références calculées. Le test traite 95 images, dont 92 avec vérification des noms attendus. Il contrôle également un mouvement synthétique et deux coupures. Si les fichiers locaux vision.before.js et refs.before.json sont présents dans local-preview, le test mesure aussi la version précédente sur les mêmes images. Le temps affiché exclut le décodage du film et le rendu de l’interface. Le test ne mesure pas le nombre d’images affichées par seconde sur un téléphone.

Après une modification du suivi, régénérer la démo avec `node tests/build-lab.cjs`. Pour les essais mobiles, tout nouveau lien embarque les scripts présents sur le PC au démarrage du partage. Un lien déjà ouvert conserve sa propre version.
Pour générer la démo complète avec les tags numérotés, lancer node tests/film-objects.cjs avant node tests/build-lab.cjs. Les médias sont privés et doivent être fournis localement, y compris PHOTOS/login.jpg.
