# Guntamatic

Chaudières biomasse : lisez en local les températures de votre Guntamatic.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Guntamatic** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Dans l'onglet **Configuration**, saisissez l'**adresse IP** de votre chaudière (son interface web intégrée doit être accessible depuis Gladys) et l'intervalle de rafraîchissement (une minute minimum). **Tester la connexion** permet de vérifier. Tout est local : pas de compte, pas de cloud.

## Utilisation

Les capteurs de température (°C) et de niveau (%) remontés par la chaudière apparaissent dans l'onglet Découverte : ajoutez-les à vos tableaux de bord. Ils sont en lecture seule. Les capteurs varient selon le modèle et le firmware ; ceux non installés (-20 ou -9) sont ignorés, et les autres unités ne sont pas encore exposées.

## Scènes et tableaux de bord

**Déclencheurs** : _Chaudière injoignable_ et _Chaudière de nouveau joignable_.  
**Action** : _Rafraîchir la chaudière_ (sorties `reachable` et `sensors`).  
**Widget** : _Chaudière_ affiche les températures en direct, l'état de la connexion et un bouton de rafraîchissement.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-guntamatic/issues).
