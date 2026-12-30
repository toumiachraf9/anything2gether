/* L'ancien accent turquoise du thème Océan devient le bleu du site, aussi pour les thèmes déjà enregistrés. */
try { var t = localStorage.getItem('samaraf-theme'); if (t && /#7ee8d4/i.test(t)) localStorage.setItem('samaraf-theme', t.replace(/#7ee8d4/gi, '#8ab4ff')); } catch (e) {}
