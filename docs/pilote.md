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
