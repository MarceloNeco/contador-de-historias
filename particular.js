/* Histórias particulares da conta (v1.32.0, ficha docs/specs/livro-particular.md).
   A conta SolverONE pode ter uma pasta no depósito fechado "contador-particular" do servidor da plataforma:
   <id da conta>/acervo.json (a lista) e <id da conta>/<pasta>/ (partitura e faixas de cada história).
   Aqui mora só a conversa com o depósito: pedir a lista e abrir uma história (partitura + endereços assinados,
   de curta duração, para o áudio tocar direto de lá). Quem pode ler o quê é o servidor que decide, não este arquivo. */
(function (raiz) {
  'use strict';
  var BALDE = 'contador-particular', VALE = 6 * 3600;   // endereço assinado: 6 horas
  var PASTA = /^[\w-]+\/$/, ARQUIVO = /^[\w.-]+$/;

  // o: { base, chave, token() -> Promise<texto ou null>, uid() -> id da conta ou '' }
  function criar(o) {
    var api = o.base + '/storage/v1';
    function pedir(caminho, corpo) {
      return o.token().then(function (t) {
        if (!t) throw new Error('sem conta');
        var opc = { headers: { Authorization: 'Bearer ' + t, apikey: o.chave } };
        if (corpo) { opc.method = 'POST'; opc.headers['Content-Type'] = 'application/json'; opc.body = JSON.stringify(corpo); }
        return fetch(api + '/' + caminho, opc);
      }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
    }
    // a lista da conta. Conta sem pasta = lista vazia. Sem internet ou servidor fora = null (não deu para saber:
    // quem chama mantém o que já tinha). Nunca erro na tela.
    function listar() {
      var id = o.uid();
      if (!id) return Promise.resolve([]);
      return pedir('object/authenticated/' + BALDE + '/' + id + '/acervo.json').then(function (j) {
        return ((j && j.historias) || []).filter(function (h) {
          return h && h.id && h.titulo && h.texto && PASTA.test(h.pasta || '');
        }).map(function (h) {
          return { id: String(h.id), titulo: String(h.titulo), texto: String(h.texto), idade: h.idade || '6-9', tema: h.tema || '', personagens: h.personagens || '',
            serie: h.serie || '', ordem: Number(h.ordem) || 0, criadaEm: h.criadaEm || '', origem: 'particular', pasta: h.pasta, particular: id };
        });
      }, function (e) { return /^http 4\d\d$/.test(String(e && e.message)) ? [] : null; });
    }
    // abre uma história: devolve a partitura conferida e url(arquivo) com o endereço assinado de cada arquivo dela
    function abrir(h) {
      var id = o.uid();
      if (!id || !h || h.particular !== id || !PASTA.test(h.pasta || '')) return Promise.reject(new Error('sem direito'));
      var pasta = id + '/' + h.pasta;
      return pedir('object/authenticated/' + BALDE + '/' + pasta + 'partitura.json').then(function (p) {
        p = raiz.ContadorFaixas.validar(p, h.id);
        var f = p.faixas, arqs = [f.vozes.arquivo];
        if (f.efeitos && f.efeitos.arquivo) arqs.push(f.efeitos.arquivo);
        if (f.musica && f.musica.arquivo) arqs.push(f.musica.arquivo);
        if (typeof p.capa === 'string') arqs.push(p.capa); else p.capa = false;   // particular só mostra a capa que a partitura nomeia
        if (!arqs.every(function (a) { return ARQUIVO.test(a); })) throw new Error('arquivo');
        return pedir('object/sign/' + BALDE, { expiresIn: VALE, paths: arqs.map(function (a) { return pasta + a; }) }).then(function (l) {
          var mapa = {};
          (l || []).forEach(function (x, i) { if (x && x.signedURL && !x.error) mapa[arqs[i]] = api + x.signedURL; });
          if (!mapa[f.vozes.arquivo]) throw new Error('assinatura');
          return { partitura: p, url: function (a) { return mapa[a] || ''; } };
        });
      });
    }
    return { listar: listar, abrir: abrir };
  }
  raiz.ContadorParticular = { criar: criar, BALDE: BALDE };
})(typeof window !== 'undefined' ? window : this);
