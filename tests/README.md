# Tests d’acceptation à automatiser

| Cas | Action | Résultat attendu |
| --- | --- | --- |
| Isolation | Un membre de A demande une chambre ou un média privé de B par identifiant | Accès refusé |
| Rôle | Un rédacteur tente de publier | Publication refusée |
| Génération | Créer 201 à 210 avec 204 existante | Doublon signalé, aucune chambre écrasée |
| Héritage | Changer la consigne TV du modèle | Nouvelle consigne en 204 et 205, positions locales conservées |
| Réinitialisation | Reprendre le modèle pour la position de la 205 | Repère à gauche |
| Masquage | Chercher « eau » en 205 | Aucun article du minibar masqué |
| Brouillon | Modifier un tarif sans publier | Ancien prix visible sur le QR |
| Photo | Remplacer la vue du lit | Publication bloquée avant revalidation des repères |
| QR | Révoquer puis ouvrir l’ancien lien | Aucun contenu de chambre |
| Mobile | Ouvrir le guide sans caméra | Toutes les fiches restent consultables |

Reprendre le [jeu fictif](../examples/hotel-demo/README.md) pour les scénarios 204 et 205.
