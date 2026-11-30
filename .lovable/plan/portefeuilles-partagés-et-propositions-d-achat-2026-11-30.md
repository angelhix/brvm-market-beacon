# Portefeuilles partagés et propositions d’achat

## Ce qui va changer

- **Transactions enrichies** : chaque opération peut avoir une description ; les achats comportent aussi un prix de vente visé.
- **Plusieurs portefeuilles** : création d’un portefeuille, choix du portefeuille affiché et séparation de ses opérations.
- **Gestion à plusieurs** : le créateur invite des gestionnaires déjà inscrits avec leur adresse e-mail.
- **Propositions d’achat** : dans un portefeuille partagé, un achat devient une proposition visible par tous les gestionnaires, avec description, quantité, prix d’achat, frais et prix de vente visé.
- **Validation unanime** : le proposeur est compté comme favorable. Chaque autre membre valide une fois. Après la dernière validation, l’achat est immédiatement ajouté aux transactions, une seule fois.
- **Démo complète** : les mêmes écrans fonctionnent avec des données fictives stockées uniquement dans le navigateur.

## Règles de sécurité et de calcul

- Seuls les membres voient les opérations et propositions de leur portefeuille.
- Seul le créateur invite les gestionnaires.
- La base de données contrôle l’unanimité et la création de l’achat afin d’éviter les doublons.
- Les anciennes opérations sont rattachées à un portefeuille principal.

## Détails techniques

- Nouvelles tables pour les portefeuilles, leurs membres, les propositions et les validations.
- Fonctions de base de données protégées pour la création, l’invitation et la validation.
- Nouvelles pages « Portefeuilles » et « Propositions », disponibles aussi dans la démo.
- Tests ciblés sur l’attente des validations et la comptabilisation unique de l’achat.
