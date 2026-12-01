// L’écran d’ouverture ne s’affiche qu’une fois par session (onglet).
export const SPLASH_KEY = "pepite:splash";

// Exécuté avant l’affichage : masque l’écran d’ouverture s’il a déjà été vu.
export const SPLASH_INIT_SCRIPT = `(function(){try{if(sessionStorage.getItem("${SPLASH_KEY}"))document.documentElement.dataset.splash="seen"}catch(e){}})();`;
