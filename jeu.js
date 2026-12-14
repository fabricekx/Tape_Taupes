import { Taupe, Bonus, Piege } from "./cibles.js";

const DUREE_PARTIE = 30;
const NOMBRE_CASES = 9;
const MILLISECONDES_PAR_SECONDE = 1000;

export class Jeu {
    #score = 0;

    constructor() {
        this.tempsRestant = DUREE_PARTIE;
        this.cibleActive = null;
        this.caseActive = null;
        this.enCours = false;
        this.cases = [];
        this.timerCible = null;
        this.timerPartie = null;
        this.finPartie = 0;

        this.plateau = document.querySelector("#plateau");
        this.affichageScore = document.querySelector("#score");
        this.affichageTemps = document.querySelector("#temps");
        this.boutonDemarrer = document.querySelector("#demarrer");
        this.resultat = document.querySelector("#resultat");

        this.initialiserPlateau();
        this.actualiserAffichage();
        this.boutonDemarrer.addEventListener("click", () => {
            this.demarrer();
        });
    }

    initialiserPlateau() {
        for (let numero = 1; numero <= NOMBRE_CASES; numero++) {
            const bouton = document.createElement("button");
            bouton.type = "button";
            bouton.className = "case";
            bouton.setAttribute("aria-label", `Case ${numero}, vide`);

            // La fonction fléchée conserve le « this » de l'instance de Jeu.
            bouton.addEventListener("click", () => {
                this.gererClic(bouton);
            });

            this.cases.push(bouton);
            this.plateau.append(bouton);
        }
    }

    demarrer() {
        // On annule les deux temporisations avant de réinitialiser la partie.
        clearInterval(this.timerPartie);
        this.masquerCible();

        this.#score = 0;
        this.tempsRestant = DUREE_PARTIE;
        this.enCours = true;
        this.finPartie = performance.now() + DUREE_PARTIE * MILLISECONDES_PAR_SECONDE; // performance.now() est plus précis que Date.now()
        this.boutonDemarrer.disabled = true;
        this.resultat.textContent = "";
        this.actualiserAffichage();

        // L'intervalle rafraîchit l'affichage. L'heure de fin évite de
        // rallonger la partie si le navigateur retarde un appel.
        this.timerPartie = setInterval(() => {
            if (this.verifierPartieEnCours()) {
                this.tempsRestant = Math.ceil(
                    (this.finPartie - performance.now()) / MILLISECONDES_PAR_SECONDE
                );
                this.actualiserAffichage();
            }
        }, MILLISECONDES_PAR_SECONDE);

        this.afficherCible();
    }

    creerCible() {
        // Math.random() fournit un nombre entre 0 inclus et 1 exclu.
        const tirage = Math.random();

        if (tirage < 0.65) {
            return new Taupe();
        }
        if (tirage < 0.85) {
            return new Bonus();
        }
        return new Piege();
    }

    afficherCible() {
        if (!this.verifierPartieEnCours()) {
            return;
        }

        const casesDisponibles = [];
        // La case précédente est écartée pour qu'un double-clic au même
        // endroit ne touche pas aussi la cible suivante.
        for (const bouton of this.cases) {
            if (bouton !== this.caseActive) {
                casesDisponibles.push(bouton);
            }
        }
        this.masquerCible();

        const indice = Math.floor(Math.random() * casesDisponibles.length);
        const bouton = casesDisponibles[indice];
        const cible = this.creerCible();

        this.caseActive = bouton;
        this.cibleActive = cible;
        const symbole = document.createElement("span");
        symbole.className = "cible";
        symbole.textContent = cible.symbole;
        symbole.setAttribute("aria-hidden", "true");
        bouton.append(symbole);

        const numero = this.cases.indexOf(bouton) + 1;
        bouton.setAttribute("aria-label", `Case ${numero}, ${cible.nom}`);
        bouton.classList.add("occupee");

        this.timerCible = setTimeout(() => {
            // Seule la cible qui a lancé ce délai peut être remplacée.
            if (this.cibleActive === cible) {
                this.afficherCible();
            }
        }, cible.duree);
    }

    masquerCible() {
        clearTimeout(this.timerCible);
        this.timerCible = null;

        if (this.caseActive !== null) {
            const numero = this.cases.indexOf(this.caseActive) + 1;
            this.caseActive.textContent = "";
            this.caseActive.setAttribute("aria-label", `Case ${numero}, vide`);
            this.caseActive.classList.remove("occupee");
        }

        this.caseActive = null;
        this.cibleActive = null;
    }

    gererClic(caseCliquee) {
        if (!this.verifierPartieEnCours() || caseCliquee !== this.caseActive) {
            return;
        }

        // Polymorphisme : la cible applique elle-même sa règle de score.
        this.cibleActive.toucher(this);
        this.afficherCible();
    }

    modifierScore(points) {
        if (this.verifierPartieEnCours()) {
            this.#score += points;
            this.actualiserAffichage();
        }
    }

    verifierPartieEnCours() {
        // La date de fin est aussi contrôlée lors d'un clic ou d'une apparition.
        if (this.enCours && performance.now() >= this.finPartie) {
            this.terminerPartie();
        }
        return this.enCours;
    }

    actualiserAffichage() {
        this.affichageScore.textContent = this.#score;
        this.affichageTemps.textContent = this.tempsRestant;
    }

    terminerPartie() {
        this.enCours = false;
        clearInterval(this.timerPartie);
        this.timerPartie = null;
        this.masquerCible();

        this.tempsRestant = 0;
        this.actualiserAffichage();
        const unite = Math.abs(this.#score) > 1 ? "points" : "point";
        this.resultat.textContent = `Partie terminée ! Score final : ${this.#score} ${unite}.`;
        this.boutonDemarrer.textContent = "Rejouer";
        this.boutonDemarrer.disabled = false;
    }
}

new Jeu();
