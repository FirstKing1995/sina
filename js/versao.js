/* Versão do jogo (carimbada por tools/versao.mjs). Se o servidor tiver outra, a página se recarrega
   com os arquivos novos. A conferência é só ao abrir, nunca no meio da partida. */
(function () {
  'use strict';
  var VERSAO = '0.51.0';
  window.VERSAO = VERSAO;
  function conferir() {
    fetch('versao.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      var v = d && d.v;
      if (!/^\d+\.\d+\.\d+$/.test(v || '') || v === VERSAO || sessionStorage.getItem('atualizou') === v) return;
      sessionStorage.setItem('atualizou', v);
      var busca = location.search.slice(1);
      location.replace(location.pathname + '?atualizar=' + v + (busca ? '&' + busca : '') + location.hash);
    }).catch(function () { /* sem internet ou sem armazenamento: segue com o que tem */ });
  }
  if (location.search.indexOf('atualizar=') >= 0) {
    var resto = location.search.slice(1).split('&').filter(function (p) { return p.indexOf('atualizar=') !== 0; }).join('&');
    history.replaceState(null, '', location.pathname + (resto ? '?' + resto : '') + location.hash);
  }
  conferir();
})();
