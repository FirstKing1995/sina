/* FIRST · roda antes de tudo: troca de endereço levando o save e nova tentativa quando um arquivo não vem. */
// FIRST mudou de endereço: sina.obrasa.com.br -> first.obrasa.com.br. O save fica no navegador, preso ao endereço,
// então o endereço antigo leva tudo junto no link; o novo só grava o que ainda não tiver.
(function () {
  var NOVO = 'first.obrasa.com.br';
  try {
    if (location.hostname === 'sina.obrasa.com.br') {
      var d = {}, n = 0;
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); d[k] = localStorage.getItem(k); n++; }
      var resto = location.hash.replace(/^#/, ''), leva = n ? 'mudou=' + encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(d))))) : '';
      var h = [resto, leva].filter(Boolean).join('&');
      location.replace('https://' + NOVO + location.pathname + location.search + (h ? '#' + h : ''));
      document.write('<style>body{display:none}</style>');
      return;
    }
    var m = /[#&]mudou=([^&]+)/.exec(location.hash);
    if (m) {
      var v = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
      for (var c in v) if (localStorage.getItem(c) === null) localStorage.setItem(c, v[c]);
      var r = location.hash.replace(/[#&]mudou=[^&]+/, '').replace(/^&/, '#');
      history.replaceState(null, '', location.pathname + location.search + (r && r !== '#' ? r : ''));
    }
  } catch (e) { /* sem acesso ao armazenamento: segue sem levar o save */ }
})();
// se um arquivo do jogo não vier (servidor ocupado), tenta de novo até quatro vezes em vez de travar
addEventListener('error', function (e) {
  var t = e.target; if (!t || t.tagName !== 'SCRIPT') return;
  var n = 0; try { n = +sessionStorage.getItem('sina_tenta') || 0; sessionStorage.setItem('sina_tenta', n + 1); } catch (x) { n = 9; }
  var c = document.getElementById('carrega'); if (c) c.textContent = n < 4 ? 'O servidor demorou. Tentando de novo...' : 'Não foi possível carregar. Recarregue a página em instantes.';
  if (n < 4 && !window._tenta) { window._tenta = 1; setTimeout(function () { location.reload(); }, 900 + n * 1200); }
}, true);
