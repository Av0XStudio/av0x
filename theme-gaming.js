// Applique le thème Gaming mémorisé AVANT le premier affichage (évite le flash Braise → thème choisi). app.js gère ensuite les clics.
try{var t=localStorage.getItem("av0x-gaming-theme");if(["abysses","braise","classique","cyberpunk","dot","girly","glitch","liquide","neotokyo","terminal","warfare"].indexOf(t)>=0)document.documentElement.dataset.theme=t}catch(e){}
