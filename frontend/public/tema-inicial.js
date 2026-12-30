(function () {
  var CHAVE = 'protagoniza.tema';
  var pref = 'auto';
  try {
    var salvo = window.localStorage.getItem(CHAVE);
    if (salvo === 'claro' || salvo === 'escuro' || salvo === 'auto') {
      pref = salvo;
    }
  } catch (e) {
    pref = 'auto';
  }
  var prefereEscuro =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  var efetivo = pref === 'auto' ? (prefereEscuro ? 'escuro' : 'claro') : pref;
  var raiz = document.documentElement;
  raiz.dataset.tema = efetivo;
  raiz.dataset.temaPreferencia = pref;
  raiz.style.colorScheme = efetivo === 'escuro' ? 'dark' : 'light';
})();
