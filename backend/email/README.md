# Confirmation dans Hide Me !

Le formulaire du jeu accepte les codes numériques Supabase de 6 à 10 chiffres. Pour changer le contenu des messages, appliquer les modèles dans le tableau de bord du projet **hide-me**. Ajouter les fichiers dans Git ne modifie pas les messages envoyés.

## Activer le code

1. Dans **Authentication → Emails → Templates**, ouvrir **Confirm signup**. Conserver une copie du modèle existant, puis remplacer le corps par le contenu brut de [confirmation.html](confirmation.html). Utiliser « Ton code de confirmation Hide Me ! » comme objet.
2. Pour **Reset password**, faire de même avec [recovery.html](recovery.html) et l’objet « Ton code de récupération Hide Me ! ».
3. Enregistrer les deux modèles. Conserver la confirmation obligatoire de l’adresse. Le champ `{{ .Token }}` est remplacé par Supabase à chaque demande. Les liens déjà envoyés ne sont pas modifiés. Le modèle de lien magique et celui du changement d’adresse restent indépendants.
4. Essayer une inscription avec une adresse de test autorisée. Garder les éventuels zéros initiaux. Essayer ensuite la récupération du mot de passe et vérifier qu’un ancien code est refusé.

## Utiliser le domaine de l’éditeur

Dans **Authentication → Emails → SMTP Settings**, activer le serveur personnalisé uniquement après avoir vérifié que la boîte a le droit d’envoyer des messages transactionnels. Indiquer **Hide Me !** comme nom et une adresse expéditrice autorisée. Pour Zoho Europe, vérifier dans les paramètres de la boîte si le serveur sortant indiqué est `smtp.zoho.eu` ou `smtppro.zoho.eu`. Utiliser le port 587 avec STARTTLS si pris en charge, le nom d’utilisateur complet et un mot de passe d’application dédié. Saisir le secret directement dans Supabase. Ne jamais le placer dans le jeu, le dépôt, une capture ou un message.

Vérifier SPF et DKIM chez le fournisseur du domaine, les limites d’envoi, l’absence de suivi des liens et la réception sur une boîte externe de test autorisée. Le service d’envoi par défaut de Supabase reste réservé aux membres de l’équipe, même si les modèles sont modifiés.
