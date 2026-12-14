/* TechFone Wiki — consentimento de cookies/armazenamento (LGPD, Lei 13.709/2018)
   Como funciona: a classe GerenciadorCookies guarda a escolha da pessoa em
   localStorage ('tf_consent'). Itens opcionais (ex.: tema) só são gravados
   se houver consentimento. */
class GerenciadorCookies{
  constructor(chave = 'tf_consent', versao = 1){
    this.chave = chave;
    this.versao = versao;
  }

  // Lê a escolha salva (ou null se ainda não escolheu)
  ler(){
    try{
      const c = JSON.parse(localStorage.getItem(this.chave) || 'null');
      return (c && c.v === this.versao) ? c : null;
    }catch(e){ return null; }
  }

  // Salva a escolha; se recusou preferências, apaga o tema guardado
  salvar(preferencias){
    const c = {v: this.versao, preferencias: !!preferencias, data: new Date().toISOString()};
    try{ localStorage.setItem(this.chave, JSON.stringify(c)); }catch(e){}
    if(!preferencias){ try{ localStorage.removeItem('tf_theme'); }catch(e){} }
    return c;
  }

  // Pergunta usada pelo resto do site: "posso gravar esta categoria?"
  permite(categoria){
    if(categoria === 'necessarios') return true;
    const c = this.ler();
    return !!(c && c[categoria]);
  }

  fechar(){
    const b = document.getElementById('cookieBanner');
    if(b) b.remove();
  }

  montarBanner(reabrir){
    if(document.getElementById('cookieBanner')) return;
    const atual = this.ler();
    const b = document.createElement('div');
    b.id = 'cookieBanner';
    b.setAttribute('role','dialog');
    b.setAttribute('aria-label','Preferências de cookies');
    b.innerHTML = `
      <div class="cookie-text">
        <strong>Sua privacidade importa</strong>
        <p>Usamos armazenamento no seu navegador para o site funcionar (ex.: lista de comparação) e, se você permitir, para lembrar suas preferências (ex.: tema claro/escuro). Não usamos cookies de publicidade nem de rastreamento. Saiba mais na <a href="privacidade.html">Política de Privacidade</a>.</p>
        <div class="cookie-options" id="cookieOptions" hidden>
          <label><input type="checkbox" checked disabled> Necessários (sempre ativos)</label>
          <label><input type="checkbox" id="optPref" ${atual && atual.preferencias ? 'checked' : ''}> Preferências (tema do site)</label>
          <button class="pill" id="cookieSave" type="button">Salvar escolhas</button>
        </div>
      </div>
      <div class="cookie-actions">
        <button class="pill" id="cookieAccept" type="button">Aceitar tudo</button>
        <button class="pill pill-outline" id="cookieReject" type="button">Recusar opcionais</button>
        <button class="pill pill-outline" id="cookieCustom" type="button">Personalizar</button>
      </div>`;
    document.body.appendChild(b);

    b.querySelector('#cookieAccept').onclick = () => { this.salvar(true); this.fechar(); };
    b.querySelector('#cookieReject').onclick = () => { this.salvar(false); this.fechar(); };
    b.querySelector('#cookieCustom').onclick = () => { b.querySelector('#cookieOptions').hidden = false; };
    b.querySelector('#cookieSave').onclick = () => { this.salvar(b.querySelector('#optPref').checked); this.fechar(); };
    if(reabrir) b.querySelector('#cookieOptions').hidden = false;
  }

  iniciar(){
    if(!this.ler()) this.montarBanner(false);
    document.querySelectorAll('[data-cookie-settings]').forEach(el => {
      el.addEventListener('click', e => { e.preventDefault(); this.montarBanner(true); });
    });
  }
}

const gerenciadorCookies = new GerenciadorCookies();
// API pública usada pelo script.js (mesmo nome de antes, nada quebra)
window.TFConsent = {
  permite: c => gerenciadorCookies.permite(c),
  abrir: () => gerenciadorCookies.montarBanner(true)
};
document.addEventListener('DOMContentLoaded', () => gerenciadorCookies.iniciar());
