// La classe mère regroupe les propriétés communes à toutes les cibles.
export class Cible {
    constructor(symbole, duree) {
        this.symbole = symbole;
        this.duree = duree;
    }

    toucher(jeu) {
        // Chaque classe fille définit sa propre réaction à un clic.
        throw new Error("Une cible doit redéfinir la méthode toucher(jeu).");
    }
}

export class Taupe extends Cible {
    constructor() {
        super("🐹", 1000);
        this.nom = "Taupe";
    }

    toucher(jeu) {
        jeu.modifierScore(1);
    }
}

export class Bonus extends Cible {
    constructor() {
        super("⭐", 700);
        this.nom = "Bonus";
    }

    toucher(jeu) {
        jeu.modifierScore(3);
    }
}

export class Piege extends Cible {
    constructor() {
        super("💣", 1200);
        this.nom = "Piège";
    }

    toucher(jeu) {
        jeu.modifierScore(-2);
    }
}
