---
titre: "Sauvegarder un concours et le retrouver ailleurs"
titreGoogle: "Sauvegarder et restaurer un concours dans Concors"
nom: "Sauvegarder"
description: "Garder une copie de votre concours, le reprendre sur un autre ordinateur et éviter de le perdre en nettoyant son navigateur."
etape: "Après le concours"
ordre: 14
image: ../../assets/captures/sauvegarde.png
alt: "Menu de Concors avec le bouton « Restaurer » et, à côté du concours, le bouton de téléchargement"
voir: ["/concors/hors-ligne/", "/tutoriels/concors/imprimer/", "/confidentialite/"]
---

Concors enregistre tout au fur et à mesure, sur votre appareil. Une sauvegarde est une copie de plus, à garder ailleurs.

## Dans un navigateur : faire une sauvegarde

1. Dans le menu, repérez votre concours sous **Vos concours**.
2. Cliquez sur l'icône de téléchargement, à côté de son nom.
3. Un fichier qui finit par `.pedtanca.json` arrive dans vos téléchargements. Copiez-le sur une clé USB ou envoyez-le-vous par mail.

La copie contient les équipes, les tirages et les scores saisis jusque-là. Refaites-en une après le dernier score.

## Dans un navigateur : la restaurer

1. Ouvrez Concors sur l'autre appareil.
2. Cliquez sur **Restaurer**, à côté de **Vos concours**, et choisissez le fichier.
3. Vérifiez le nombre d'équipes et le dernier score avant de continuer.

Si le concours existe déjà, Concors en crée une copie. L'original n'est pas touché.

## Avec la version installée

Elle n'a pas encore ces boutons. Fermez Concors, puis copiez le dossier `contests` :

| Système | Où le trouver |
| --- | --- |
| Windows | `%APPDATA%\PetanqueManager\contests` |
| Mac | `~/Library/Application Support/PetanqueManager/contests` |
| Linux | `~/.config/PetanqueManager/contests` |

Le dossier porte encore le premier nom du logiciel, c'est normal.

## Ce qui peut effacer vos concours

- Vider les données du navigateur, ou utiliser la navigation privée.
- Sur tablette, laisser Concors fermé très longtemps.
- La corbeille à côté du concours : cette suppression ne s'annule pas.
