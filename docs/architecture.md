# Architecture proposée

Deux interfaces Next.js et TypeScript partagent un module métier. Supabase fournirait PostgreSQL, l’authentification des équipes et le stockage. Valider ces choix au premier sprint.

## Séparation des hôtels

Un hôtel constitue le périmètre d’accès. Chaque donnée métier porte un hotel_id. Les relations utilisent des clés composites incluant hotel_id pour interdire les associations entre établissements. Contrôler les droits côté serveur et par politiques PostgreSQL RLS, y compris pour les médias. Un changement d’hôtel dans l’interface ne confère aucun droit.

## Modèle logique

| Entité | Données et contraintes principales |
| --- | --- |
| hotels, memberships | Hôtel, devise, langue par défaut, membre, rôle unique par couple hôtel et utilisateur |
| room_templates, rooms | Modèle, bâtiment, étage, numéro texte unique par hôtel et bâtiment |
| scenes, markers | Vue, média, identifiant stable du repère, position et fiche traduite |
| room_overrides | Chambre, cible stable, champ, valeur ou masquage explicite |
| products, minibar_items | Produit, montant entier en unités monétaires mineures, devise, statut inclus ou payant, association au modèle |
| guide_entries | Services, horaires, menus et traductions de l’hôtel |
| publications | Version immuable du guide résolu par chambre et référence de la version active |
| qr_links | Empreinte du jeton aléatoire, chambre, date de révocation |

## Lecture publique

Le QR ouvre /g/{jeton}. Le serveur vérifie le lien actif et retourne uniquement les champs publics de la version publiée. Aucun accès anonyme direct aux tables internes. Ne pas mettre de données de séjour, codes privés ou noms de clients dans ce guide. Le QR est copiable et ne prouve pas l’occupation de la chambre.

La publication recalcule les chambres concernées, valide les résultats puis bascule leurs versions actives dans une transaction. Le QR reste stable. Une révocation invalide le lien, y compris en présence de cache. Réimprimer un nouveau QR en cas de rotation.
