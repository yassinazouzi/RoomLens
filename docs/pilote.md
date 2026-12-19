# Exploiter le pilote RoomLens

Avec Node 24, exécuter `npm ci` puis `npm start`. Ouvrir [l’espace hôtel](http://127.0.0.1:4173/). Les données sont dans SQLite. Les sessions expirent après douze heures ou au redémarrage.

## Guide et QR

- Pour une autre chambre, choisir la reconnaissance à partir des photos et placer les premiers repères sur des détails contrastés. La comparaison visuelle retrouve des objets déjà référencés.
- Le concierge utilise Ollama avec `ollama pull qwen2.5:0.5b`. Le modèle sélectionne des passages. La recherche locale fonctionne également sans modèle. Essayer « montre-moi » après une question sur un équipement.
- Ajouter une ligne par plat avec son tarif, puis associer un GLB 2.0 autonome. Vérifier les associations après modification des libellés.
- Le service en chambre est facultatif. Toute personne disposant du lien peut alors déposer des demandes. Confirmer la chambre et le tarif avant livraison. Aucun paiement automatique.
- Équipe de réception donne accès aux demandes depuis le PC à un compte existant. Le propriétaire peut retirer cet accès. Actualisation toutes les quinze secondes.

## Adresse stable

Le QR utilise par défaut le réseau local. Le direct sur téléphone nécessite une origine HTTPS reconnue. Utiliser un domaine et un proxy TLS sur la machine hébergeant RoomLens. Remplacer le domaine fictif dans les deux exemples.

```powershell
$env:ROOMLENS_PUBLIC_ORIGIN='https://guide.example.org'
npm start
```

Exemple Caddy sur la même machine.

```caddyfile
guide.example.org {
    reverse_proxy 127.0.0.1:4175
}
```

Conserver l’en-tête Host du domaine. Seul le port 4175 doit être transmis par le proxy. Le port 4173 inclut l’administration. Les liens donnent accès aux textes, images, modèles et références publiés. Éviter les URL complètes dans les journaux. Remplacer les QR papier portant l’ancienne adresse IP. Une mise à jour garde le même jeton, une révocation l’invalide.

Tester le même QR sur Chrome Android et Safari iOS. Vérifier le direct sous plusieurs angles, les notices, les prix, le refus d’autorisation et l’import photo.

## Sauvegardes et tests

Exécuter `npm run backup`. Le script vérifie l’intégrité SQLite puis copie les photos, modèles et références AR dans un nouveau sous-dossier de backups. Conserver une copie chiffrée hors du PC. Pour restaurer, arrêter le serveur, sauvegarder l’état actuel et rétablir la base et les dossiers du même instantané.

`npm test` utilise Edge et les médias privés du pilote dans PHOTOS et local-preview. Ces médias sont exclus de Git. `node tests/gateway.cjs` teste le port de publication sans exposition Internet.

## Reconnaissance des objets

Après installation, exécuter `npm run install-vision` une fois pour télécharger et vérifier EfficientDet Lite0. La détection a lieu dans le navigateur de l’éditeur. Les repères de référence sont prioritaires. Le modèle propose aussi des équipements courants sur une photo inédite. Vérifier les emplacements avant publication. Sans ce fichier, le placement utilise uniquement les références. Le test de placement complet nécessite le modèle.

## Abonnements

Les nouveaux hôtels démarrent en mode Pilote sans limite. Dans **Mes hôtels → Abonnements et capacité**, le propriétaire consulte le nombre de guides et peut enregistrer une demande d’extension. Les demandes sont locales, sans notification externe ni débit.

Sur le PC hébergeant la base, le gestionnaire peut afficher les demandes avec `npm run plans -- list`. Pour appliquer une formule convenue, utiliser `npm run plans -- assign ID_HOTEL NOM_FORMULE QUOTA AAAA-MM-JJ`. Le quota compte les guides publiés. La date inclut le dernier jour en UTC. Le dépassement ou l’expiration bloque seulement les nouvelles publications. Les guides existants restent consultables, modifiables et révocables.

## Langues et visite panoramique

À la première ouverture du guide dans un onglet, le client choisit français, anglais ou arabe. Le choix est conservé dans la session pour le lien de cette chambre. Le sélecteur en haut permet de le modifier. Les textes libres de l’hôtel conservent leur langue d’origine sauf si une traduction est ajoutée dans **Guide et QR → Téléphone, dépliants et activités**. Chaque ligne prend la forme « Français | English | العربية ».

Un panorama partiel reste défilable sans raccord artificiel. Pour activer **Visite 360°**, utiliser **Importer une vue 360°** avec une image équirectangulaire couvrant toute la sphère (rapport 2:1), placer les repères sur l’image à plat puis actualiser le guide. La visite accepte plusieurs points de vue. Sans WebGL, les vues sont présentées à plat.
