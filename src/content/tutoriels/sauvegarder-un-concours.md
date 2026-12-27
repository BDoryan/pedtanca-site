---
titre: "Sauvegarder un concours et le retrouver ailleurs"
titreGoogle: "Sauvegarder et restaurer un concours dans Concors"
nom: "Sauvegarder"
description: "Gardez une copie de votre concours pour le retrouver sur un autre appareil ou le restaurer à partir d’un fichier de sauvegarde."
etape: "Après le concours"
ordre: 14
image: ../../assets/captures/sauvegarde.png
alt: "Menu de Concors avec le bouton « Restaurer » et, à côté du concours, le bouton de téléchargement"
voir: ["/concors/hors-ligne/", "/tutoriels/concors/imprimer/", "/confidentialite/"]
---

Vos modifications sont enregistrées au fil du concours sur l’appareil que vous utilisez. Une copie conservée ailleurs vous permettra de reprendre le travail sur un autre appareil si nécessaire.

## Le plus simple : se connecter à un compte

1. En bas du menu, cliquez sur **Se connecter**. Vous pouvez [créer un compte gratuit](/inscription/) si vous n’en avez pas encore.
2. Saisissez votre adresse e-mail et votre mot de passe.
3. Attendez la mention **Enregistré en ligne** à côté de votre concours.

Après avoir vérifié que la copie est en ligne, ouvrez le même compte sur l’autre appareil pour retrouver le concours. Consultez le [fonctionnement de la copie en ligne](/concors/compte-en-ligne/) si vous souhaitez savoir quand elle est actualisée.

Sans compte, suivez les étapes ci-dessous.

## Dans un navigateur : faire une sauvegarde

1. Dans le menu, repérez votre concours sous **Vos concours**.
2. Cliquez sur l'icône de téléchargement, à côté de son nom.
3. Repérez le fichier `.pedtanca.json` dans vos téléchargements et gardez-le sur une clé USB ou dans votre messagerie.

La copie reprend les équipes, les tirages et les scores saisis au moment de l’export. Refaites une sauvegarde après le dernier résultat si vous souhaitez garder le concours complet.

## Dans un navigateur : la restaurer

1. Ouvrez Concors sur l'autre appareil.
2. Cliquez sur **Restaurer**, à côté de **Vos concours**, et choisissez le fichier.
3. Vérifiez le nombre d'équipes et le dernier score avant de continuer.

Si un concours identique est déjà présent sur l’appareil, la restauration crée une copie et conserve l’original.

## Avec la version installée

La version installée utilise un dossier local. Fermez Concors avant de copier le dossier `contests` à l’emplacement indiqué pour votre système.

| Système | Où le trouver |
| --- | --- |
| Windows | `%APPDATA%\PetanqueManager\contests` |
| Mac | `~/Library/Application Support/PetanqueManager/contests` |
| Linux | `~/.config/PetanqueManager/contests` |

Le dossier porte encore le premier nom du logiciel, c'est normal.

## Ce qui peut effacer vos concours

Sans compte, faites attention à :

- Vider les données du navigateur, ou utiliser la navigation privée.
- Sur tablette, laisser Concors fermé très longtemps.
- La corbeille à côté du concours : cette suppression ne s'annule pas, et elle vaut aussi pour la copie en ligne.
