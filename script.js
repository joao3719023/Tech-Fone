/* ============ CLASSES (POO — etapa 1) ============ */

// Celular: guarda os dados de um aparelho e sabe extrair números dos textos.
class Celular{
  static CORES = {Apple:"#6e6e73",Samsung:"#1b3a7a",Google:"#3367d6",Xiaomi:"#ff6900",OnePlus:"#eb0029",Motorola:"#0e7c7b",Sony:"#2b2b2e",Nothing:"#111111",Honor:"#1468e0",Asus:"#2447b5",Realme:"#ffc400"};
  constructor(dados){ Object.assign(this, dados); }
  cor(){ return Celular.CORES[this.brand] || "#0b7285"; }
  precoLinha(){
    const m = this.price.match(/R\$\s?[\d.,]+/);
    return m ? `A partir de ${m[0]}` : this.price;
  }
  precoNumerico(){ const m = this.price.match(/[\d.,]+/g); return m ? parseFloat(m[m.length-1].replace(/\./g,'').replace(',','.')) : null; }
  // Monta o texto de busca (ex.: "Apple iPhone 15 Pro") sem repetir a marca
  termoBusca(){
    const m = this.model.toLowerCase().startsWith(this.brand.toLowerCase()) ? this.model : `${this.brand} ${this.model}`;
    return m.replace(/\s*\(.*?\)/g, s => s.replace(/[()]/g, '')).trim();
  }
  // Versão "slug" do termo: minúsculas, sem acento, "+" vira "plus", espaços viram "-"
  termoSlug(){
    return this.termoBusca().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/\+/g, ' plus ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  // Links de BUSCA nas lojas (não quebram quando um anúncio sai do ar)
  linksLoja(){
    const q = encodeURIComponent(this.termoBusca()), slug = this.termoSlug();
    return [
      {loja:'Amazon', url:`https://www.amazon.com.br/s?k=${q}`},
      {loja:'Mercado Livre', url:`https://lista.mercadolivre.com.br/${slug}`},
      {loja:'KaBuM!', url:`https://www.kabum.com.br/busca/${slug}`}
    ];
  }
  bateriaMah(){ const m = this.battery.match(/(\d+)\s*mAh/); return m ? parseInt(m[1]) : null; }
  cameraMP(){ const m = this.camera.match(/(\d+)\s*MP/); return m ? parseInt(m[1]) : null; }
  pesoGramas(){ const m = this.weight.match(/(\d+)/); return m ? parseInt(m[1]) : null; }
  telaPolegadas(){ const m = this.display.match(/([\d.]+)"/); return m ? parseFloat(m[1]) : null; }
}

// Catalogo: guarda a lista de celulares e responde perguntas sobre ela.
class Catalogo{
  constructor(dados){ this.celulares = dados.map(d => new Celular(d)); }
  buscarPorId(id){ return this.celulares.find(p => p.id === id); }
  existe(id){ return this.celulares.some(p => p.id === id); }
  destaques(){
    const lista = this.celulares;
    const porBateria = [...lista].sort((a,b) => b.bateriaMah() - a.bateriaMah())[0];
    const porCamera = [...lista].sort((a,b) => b.cameraMP() - a.cameraMP())[0];
    const porPeso = [...lista].filter(p => p.pesoGramas()).sort((a,b) => a.pesoGramas() - b.pesoGramas())[0];
    const porPreco = [...lista].filter(p => p.precoNumerico()).sort((a,b) => a.precoNumerico() - b.precoNumerico())[0];
    return [
      {label:'Maior bateria', hl:'var(--hl-amber)', p:porBateria, value:porBateria.battery},
      {label:'Câmera de maior resolução', hl:'var(--hl-purple)', p:porCamera, value:`${porCamera.cameraMP()} MP`},
      {label:'Mais leve', hl:'var(--hl-green)', p:porPeso, value:porPeso.weight},
      {label:'Melhor custo-benefício', hl:'var(--hl-blue)', p:porPreco, value:porPreco.precoLinha()}
    ];
  }
  rankings(){
    const top5 = (fn, crescente=false) => [...this.celulares]
      .filter(p => fn(p) != null)
      .sort((a,b) => crescente ? fn(a)-fn(b) : fn(b)-fn(a))
      .slice(0,5);
    return [
      {title:'Maior bateria', hl:'var(--hl-amber)', unit:'mAh', list: top5(p=>p.bateriaMah()).map(p=>({p, value:p.bateriaMah()}))},
      {title:'Câmera de maior resolução', hl:'var(--hl-purple)', unit:'MP', list: top5(p=>p.cameraMP()).map(p=>({p, value:p.cameraMP()}))},
      {title:'Maior tela', hl:'var(--hl-blue)', unit:'"', list: top5(p=>p.telaPolegadas()).map(p=>({p, value:p.telaPolegadas()}))},
      {title:'Mais leve', hl:'var(--hl-green)', unit:'g', list: top5(p=>p.pesoGramas(), true).map(p=>({p, value:p.pesoGramas()}))},
      {title:'Menor preço inicial', hl:'var(--hl-amber)', unit:'R$', list: top5(p=>p.precoNumerico(), true).map(p=>({p, value:p.precoNumerico().toLocaleString('pt-BR')}))}
    ];
  }
}

// Comparador: cuida da lista de aparelhos escolhidos para comparar (até 3).
class Comparador{
  constructor(chave = 'tf_compare', limite = 3){ this.chave = chave; this.limite = limite; }
  listar(){
    try{ const r = JSON.parse(localStorage.getItem(this.chave) || '[]'); return Array.isArray(r) ? r : []; }
    catch(e){ return []; }
  }
  definir(ids){ try{ localStorage.setItem(this.chave, JSON.stringify(ids)); }catch(e){} }
  contem(id){ return this.listar().includes(id); }
  alternar(id){
    let c = this.listar();
    if(c.includes(id)) c = c.filter(x => x !== id);
    else { if(c.length >= this.limite) c.shift(); c.push(id); }
    this.definir(c);
  }
}

/* ============ DADOS ============ */
const DADOS_CELULARES = [
 {id:"iphone-15-pro",brand:"Apple",model:"iPhone 15 Pro",year:2023,display:'6.1" OLED ProMotion 120Hz, 2556×1179',chipset:"Apple A17 Pro",ram:"8 GB",storage:"128/256/512 GB / 1 TB",camera:"48 MP principal + 12 MP ultra-wide + 12 MP telefoto 3x",battery:"3274 mAh",charging:"Até 27 W com fio, 15 W MagSafe",os:"iOS 17",connectivity:"5G, Wi-Fi 6E, USB-C",weight:"187 g",price:"Alto (a partir de R$ 9.500)",audio:"Alto-falantes estéreo com áudio espacial e suporte a Dolby Atmos",durability:"Vidro Ceramic Shield frontal, corpo em titânio, resistência à água e poeira IP68",biometria:"Face ID (reconhecimento facial)"},
 {id:"iphone-15",brand:"Apple",model:"iPhone 15",year:2023,display:'6.1" OLED 60Hz, 2556×1179',chipset:"Apple A16 Bionic",ram:"6 GB",storage:"128/256/512 GB",camera:"48 MP principal + 12 MP ultra-wide",battery:"3349 mAh",charging:"Até 20 W com fio, 15 W MagSafe",os:"iOS 17",connectivity:"5G, Wi-Fi 6, USB-C",weight:"171 g",price:"Alto (a partir de R$ 6.500)",audio:"Alto-falantes estéreo com áudio espacial e suporte a Dolby Atmos",durability:"Vidro Ceramic Shield frontal, corpo em alumínio e vidro, resistência à água e poeira IP68",biometria:"Face ID (reconhecimento facial)"},
 {id:"galaxy-s24-ultra",brand:"Samsung",model:"Galaxy S24 Ultra",year:2024,display:'6.8" Dynamic AMOLED 2X 120Hz, 3120×1440',chipset:"Snapdragon 8 Gen 3 for Galaxy",ram:"12 GB",storage:"256/512 GB / 1 TB",camera:"200 MP principal + 12 MP ultra-wide + 10 MP tele 3x + 50 MP tele 5x",battery:"5000 mAh",charging:"45 W com fio, 15 W sem fio",os:"Android 14 / One UI 6.1",connectivity:"5G, Wi-Fi 7, USB-C",weight:"232 g",price:"Alto (a partir de R$ 9.000)",audio:"Alto-falantes estéreo afinados pela AKG, com Dolby Atmos",durability:"Corning Gorilla Armor frontal, moldura em titânio, resistência à água e poeira IP68",biometria:"Leitor de digital ultrassônico embutido na tela"},
 {id:"galaxy-a55",brand:"Samsung",model:"Galaxy A55",year:2024,display:'6.6" Super AMOLED 120Hz, 2340×1080',chipset:"Exynos 1480",ram:"8 GB",storage:"128/256 GB",camera:"50 MP principal + 12 MP ultra-wide + 5 MP macro",battery:"5000 mAh",charging:"25 W com fio",os:"Android 14 / One UI 6.1",connectivity:"5G, Wi-Fi 5, USB-C",weight:"213 g",price:"Médio (a partir de R$ 2.300)",audio:"Alto-falante único, sem suporte a áudio espacial",durability:"Corning Gorilla Glass Victus+, resistência à água e poeira IP67",biometria:"Leitor de digital óptico embutido na tela"},
 {id:"pixel-8-pro",brand:"Google",model:"Pixel 8 Pro",year:2023,display:'6.7" LTPO OLED 120Hz, 2992×1344',chipset:"Google Tensor G3",ram:"12 GB",storage:"128/256/512 GB",camera:"50 MP principal + 48 MP ultra-wide + 48 MP tele 5x",battery:"5050 mAh",charging:"30 W com fio, 23 W sem fio",os:"Android 14",connectivity:"5G, Wi-Fi 7, USB-C",weight:"213 g",price:"Alto (a partir de R$ 7.000)",audio:"Alto-falantes estéreo",durability:"Corning Gorilla Glass Victus 2, resistência à água e poeira IP68",biometria:"Leitor de digital óptico na tela + desbloqueio facial"},
 {id:"xiaomi-14",brand:"Xiaomi",model:"Xiaomi 14",year:2023,display:'6.36" AMOLED LTPO 120Hz, 2670×1200',chipset:"Snapdragon 8 Gen 3",ram:"12 GB",storage:"256/512 GB",camera:"50 MP principal (Leica) + 50 MP ultra-wide + 50 MP tele 3.2x",battery:"4610 mAh",charging:"90 W com fio, 50 W sem fio",os:"Android 14 / HyperOS",connectivity:"5G, Wi-Fi 7, USB-C",weight:"188 g",price:"Médio-alto (a partir de R$ 5.500)",audio:"Alto-falantes estéreo afinados pela Harman Kardon, com Dolby Atmos",durability:"Corning Gorilla Glass Victus, resistência à água e poeira IP68",biometria:"Leitor de digital óptico embutido na tela"},
 {id:"redmi-note-13-pro-plus",brand:"Xiaomi",model:"Redmi Note 13 Pro+",year:2024,display:'6.67" AMOLED 120Hz curvo, 2712×1220',chipset:"MediaTek Dimensity 7200 Ultra",ram:"8/12 GB",storage:"256/512 GB",camera:"200 MP principal + 8 MP ultra-wide + 2 MP macro",battery:"5000 mAh",charging:"120 W com fio",os:"Android 13 / HyperOS",connectivity:"5G, Wi-Fi 6, USB-C",weight:"187 g",price:"Entrada-médio (a partir de R$ 2.800)",audio:"Alto-falantes estéreo com suporte a Dolby Atmos",durability:"Certificação IP68 de resistência à água e poeira",biometria:"Leitor de digital lateral"},
 {id:"oneplus-12",brand:"OnePlus",model:"OnePlus 12",year:2024,display:'6.82" AMOLED LTPO 120Hz, 3168×1440',chipset:"Snapdragon 8 Gen 3",ram:"12/16 GB",storage:"256/512 GB",camera:"50 MP principal + 64 MP tele 3x + 48 MP ultra-wide",battery:"5400 mAh",charging:"100 W com fio, 50 W sem fio",os:"Android 14 / OxygenOS 14",connectivity:"5G, Wi-Fi 7, USB-C",weight:"220 g",price:"Médio-alto (importado, a partir de R$ 5.800)",audio:"Alto-falantes estéreo com Dolby Atmos",durability:"Corning Gorilla Glass Victus 2, resistência à água e poeira IP65",biometria:"Leitor de digital ultrassônico embutido na tela"},
 {id:"edge-50-pro",brand:"Motorola",model:"Edge 50 Pro",year:2024,display:'6.7" POLED 144Hz, 2712×1220',chipset:"Snapdragon 7 Gen 3",ram:"8/12 GB",storage:"256/512 GB",camera:"50 MP principal + 10 MP tele 3x + 13 MP ultra-wide",battery:"4500 mAh",charging:"125 W com fio, 50 W sem fio",os:"Android 14",connectivity:"5G, Wi-Fi 6, USB-C",weight:"186 g",price:"Médio (a partir de R$ 3.800)",audio:"Alto-falantes estéreo com Dolby Atmos",durability:"Corning Gorilla Glass 5, resistência à água e poeira IP68",biometria:"Leitor de digital lateral"},
 {id:"moto-g84",brand:"Motorola",model:"Moto G84",year:2023,display:'6.55" POLED 120Hz, 2400×1080',chipset:"Snapdragon 695",ram:"8/12 GB",storage:"128/256 GB",camera:"50 MP principal + 8 MP ultra-wide",battery:"5000 mAh",charging:"33 W com fio",os:"Android 13",connectivity:"5G, Wi-Fi 5, USB-C",weight:"166 g",price:"Entrada (a partir de R$ 1.700)",audio:"Alto-falante único",durability:"Certificação IP54 (resistente a respingos de água)",biometria:"Leitor de digital lateral"},
 {id:"xperia-1-vi",brand:"Sony",model:"Xperia 1 VI",year:2024,display:'6.5" OLED 120Hz, 2340×1080',chipset:"Snapdragon 8 Gen 3",ram:"12 GB",storage:"256/512 GB",camera:"48 MP principal + 48 MP ultra-wide + 48 MP tele 3.5-7.1x",battery:"5000 mAh",charging:"30 W com fio, 15 W sem fio",os:"Android 14",connectivity:"5G, Wi-Fi 7, USB-C",weight:"192 g",price:"Alto (importado, a partir de R$ 9.000)",audio:"Alto-falantes estéreo frontais, Dolby Atmos e conector P2 de 3,5 mm",durability:"Corning Gorilla Glass Victus 2, resistência à água e poeira IP65/IP68",biometria:"Leitor de digital lateral"},
 {id:"nothing-phone-2",brand:"Nothing",model:"Phone (2)",year:2023,display:'6.7" OLED LTPO 120Hz, 2412×1080',chipset:"Snapdragon 8+ Gen 1",ram:"8/12 GB",storage:"128/256/512 GB",camera:"50 MP principal + 50 MP ultra-wide",battery:"4700 mAh",charging:"45 W com fio, 15 W sem fio",os:"Android 14 / Nothing OS 2.5",connectivity:"5G, Wi-Fi 6E, USB-C",weight:"201 g",price:"Médio (importado, a partir de R$ 4.000)",audio:"Alto-falantes estéreo",durability:"Corning Gorilla Glass Victus, resistência à água e poeira IP54",biometria:"Leitor de digital óptico embutido na tela"},
 {id:"honor-magic6-pro",brand:"Honor",model:"Magic6 Pro",year:2024,display:'6.8" LTPO OLED 120Hz, 2800×1280',chipset:"Snapdragon 8 Gen 3",ram:"12/16 GB",storage:"256/512 GB / 1 TB",camera:"50 MP principal + 180 MP tele periscópio 2.5x + 50 MP ultra-wide",battery:"5600 mAh (silício-carbono)",charging:"80 W com fio, 66 W sem fio",os:"Android 14 / MagicOS 8",connectivity:"5G, Wi-Fi 7, USB-C",weight:"225 g",price:"Alto (importado, a partir de R$ 7.500)",audio:"Alto-falantes estéreo",durability:"Vidro resistente a quedas, resistência à água e poeira IP68",biometria:"Leitor de digital ultrassônico embutido na tela"},
 {id:"rog-phone-8",brand:"Asus",model:"ROG Phone 8",year:2024,display:'6.78" AMOLED LTPO 165Hz, 2400×1080',chipset:"Snapdragon 8 Gen 3",ram:"12/16 GB",storage:"256/512 GB",camera:"50 MP principal + 13 MP ultra-wide + 32 MP tele 3x",battery:"5500 mAh",charging:"65 W com fio",os:"Android 14 / ROG UI",connectivity:"5G, Wi-Fi 7, USB-C",weight:"225 g",price:"Alto (importado, a partir de R$ 8.000)",audio:"Alto-falantes estéreo frontais com amplificador dedicado, voltados para jogos",durability:"Corning Gorilla Glass Victus 2, resistência à água IP68",biometria:"Leitor de digital embutido na tela"},
 {id:"realme-12-pro-plus",brand:"Realme",model:"12 Pro+",year:2024,display:'6.7" AMOLED curvo 120Hz, 2412×1080',chipset:"Snapdragon 7s Gen 2",ram:"8/12 GB",storage:"256/512 GB",camera:"50 MP principal + 64 MP tele periscópio 3x + 8 MP ultra-wide",battery:"5000 mAh",charging:"67 W com fio",os:"Android 14 / Realme UI 5.0",connectivity:"5G, Wi-Fi 6, USB-C",weight:"190 g",price:"Médio (importado, a partir de R$ 2.900)",audio:"Alto-falante único",durability:"Certificação IP65 (resistente a respingos de água)",biometria:"Leitor de digital embutido na tela"},
 {id:"iphone-se-3",brand:"Apple",model:"iPhone SE (3ª geração)",year:2022,display:'4.7" LCD Retina HD 60Hz, 1334×750',chipset:"Apple A15 Bionic",ram:"4 GB",storage:"64/128/256 GB",camera:"12 MP principal (câmera única)",battery:"2018 mAh",charging:"Até 20 W com fio, 7.5 W sem fio",os:"iOS 17",connectivity:"5G, Wi-Fi 6, Lightning",weight:"144 g",price:"Entrada-médio (a partir de R$ 3.900)",audio:"Alto-falante estéreo (viva-voz e auricular)",durability:"Vidro frontal e traseiro resistente, resistência à água IP67",biometria:"Touch ID (leitor de digital no botão Início)"},
 {id:"galaxy-z-flip5",brand:"Samsung",model:"Galaxy Z Flip5",year:2023,display:'6.7" Dynamic AMOLED 2X dobrável 120Hz (+ tela externa de 3.4")',chipset:"Snapdragon 8 Gen 2 for Galaxy",ram:"8 GB",storage:"256/512 GB",camera:"12 MP principal + 12 MP ultra-wide",battery:"3700 mAh",charging:"25 W com fio, 15 W sem fio",os:"Android 13 / One UI 5.1.1",connectivity:"5G, Wi-Fi 6E, USB-C",weight:"187 g",price:"Alto (a partir de R$ 7.000)",audio:"Alto-falantes estéreo",durability:"Corning Gorilla Glass Victus 2, dobradiça reforçada, resistência à água IPX8 (sem certificação contra poeira)",biometria:"Leitor de digital lateral"}
];

const catalogo = new Catalogo(DADOS_CELULARES);
const PHONES = catalogo.celulares; // atalho; será trocado na etapa 2
const comparador = new Comparador();

const app = document.getElementById('app');
const navLinks = document.querySelectorAll('nav a');

function deviceArt(p){
  const c = p.cor();
  const illustration = `<svg viewBox="0 0 100 180" fill="none">
    <rect x="4" y="4" width="92" height="172" rx="16" stroke="var(--ink)" stroke-width="3"/>
    <rect x="13" y="18" width="74" height="138" rx="4" fill="${c}" opacity=".16"/>
    <circle cx="50" cy="11" r="2" fill="var(--ink)"/>
    <rect x="37" y="163" width="26" height="3" rx="1.5" fill="var(--ink)"/>
  </svg>`;
  // A ilustração vem PRIMEIRO (fica por baixo) e a foto vem DEPOIS (fica por cima).
  // Se a foto não carregar, ela se esconde e a ilustração aparece como reserva.
  return `${illustration}<img src="images/${p.id}.jpg" alt="${p.model}" onerror="this.style.display='none'">`;
}
function lojasHTML(p, classe){
  return p.linksLoja().map(l => `<a class="${classe}" href="${l.url}" target="_blank" rel="noopener noreferrer">${l.loja}</a>`).join('');
}

function cardHTML(p){
  return `<div class="device">
    <a href="#${p.id}"><div class="device-art">${deviceArt(p)}</div></a>
    <h3>${p.model}</h3>
    <p class="price">${p.precoLinha()}</p>
    <div class="bullets">
      <p>${p.display.split(',')[0]}</p>
      <p>${p.camera.split('+')[0].trim()}</p>
      <p>${p.battery}, ${p.charging.split(',')[0]}</p>
    </div>
    <a class="pill" href="#${p.id}">Ver ficha técnica</a>
    <a class="textlink" href="#compare" onclick="comparador.alternar('${p.id}')">Comparar &rsaquo;</a>
    <p class="buy-line"><span>Comprar:</span> ${lojasHTML(p, 'buy-link')}</p>
  </div>`;
}

function renderRankings(){
  const rankings = catalogo.rankings();
  app.innerHTML = `
    <h1 class="section-title">Rankings</h1>
    <p class="section-sub">Os 5 primeiros colocados do catálogo em cada categoria.</p>
    ${rankings.map(r => `<div class="stat-block">
      <h2>${r.title}</h2>
      <div class="rank-list">
        ${r.list.map((item,i) => `<a class="rank-item" href="#${item.p.id}">
          <span class="rank-badge" style="background:${r.hl}">${i+1}</span>
          <span class="rank-name">${item.p.brand} ${item.p.model}</span>
          <span class="rank-value">${item.value} ${r.unit}</span>
        </a>`).join('')}
      </div>
    </div>`).join('')}
  `;
}

function renderHome(){
  const highlights = catalogo.destaques();
  app.innerHTML = `
    <section class="hero">
      <h1>Qual celular combina com você?</h1>
      <p>Compare ${PHONES.length} aparelhos de ${new Set(PHONES.map(p=>p.brand)).size} fabricantes e veja a ficha técnica completa de cada um.</p>
    </section>
    <div class="highlights">
      ${highlights.map(h => `<a class="highlight-card" style="--hl:${h.hl}" href="#${h.p.id}">
        <p class="label">${h.label}</p>
        <h4>${h.p.brand} ${h.p.model}</h4>
        <p class="value">${h.value}</p>
      </a>`).join('')}
    </div>
    <div class="controls">
      <input id="search" type="text" placeholder="Buscar por marca ou modelo">
      <select id="brandFilter"><option value="">Todas as marcas</option>${[...new Set(PHONES.map(p=>p.brand))].sort().map(b=>`<option value="${b}">${b}</option>`).join('')}</select>
      <select id="priceFilter">
        <option value="">Qualquer preço</option>
        <option value="Entrada">Entrada</option>
        <option value="Entrada-médio">Entrada-médio</option>
        <option value="Médio">Médio</option>
        <option value="Médio-alto">Médio-alto</option>
        <option value="Alto">Alto</option>
      </select>
      <select id="battFilter">
        <option value="0">Qualquer bateria</option>
        <option value="4000">4000+ mAh</option>
        <option value="5000">5000+ mAh</option>
        <option value="5500">5500+ mAh</option>
      </select>
      <label class="check"><input type="checkbox" id="fiveGFilter"> Apenas com 5G</label>
    </div>
    <div class="grid" id="grid"></div>
  `;
  const search = document.getElementById('search');
  const brandFilter = document.getElementById('brandFilter');
  const priceFilter = document.getElementById('priceFilter');
  const battFilter = document.getElementById('battFilter');
  const fiveGFilter = document.getElementById('fiveGFilter');
  const grid = document.getElementById('grid');
  function update(){
    const q = search.value.toLowerCase(), b = brandFilter.value, pr = priceFilter.value;
    const minBatt = parseInt(battFilter.value), precisa5G = fiveGFilter.checked;
    const list = PHONES.filter(p =>
      (p.brand+' '+p.model).toLowerCase().includes(q) &&
      (!b || p.brand === b) &&
      (!pr || p.price.split(' (')[0] === pr) &&
      ((p.bateriaMah() || 0) >= minBatt) &&
      (!precisa5G || p.connectivity.includes('5G'))
    );
    grid.innerHTML = list.map(cardHTML).join('') || '<p class="empty">Nenhum aparelho encontrado com esses filtros.</p>';
  }
  [search, brandFilter, priceFilter, battFilter].forEach(el => { el.oninput = update; el.onchange = update; });
  fiveGFilter.onchange = update;
  update();
}

function renderDetail(id){
  const p = PHONES.find(x => x.id === id);
  if(!p){ app.innerHTML = '<p>Aparelho não encontrado.</p>'; return; }
  const inCompare = comparador.contem(p.id);
  const rows = [
    ['Tela', p.display], ['Chip', p.chipset], ['Memória', `${p.ram} de RAM, ${p.storage}`],
    ['Câmera', p.camera], ['Som', p.audio], ['Bateria', p.battery], ['Carregamento', p.charging],
    ['Durabilidade', p.durability], ['Biometria', p.biometria],
    ['Sistema', p.os], ['Conectividade', p.connectivity], ['Peso', p.weight]
  ].filter(([,v]) => v);
  app.innerHTML = `
    <a class="back" href="#">Voltar à lista</a>
    <div class="detail">
      <div class="detail-head">
        <div class="device-art">${deviceArt(p)}</div>
        <div>
          <p class="brand-year">${p.brand}, ${p.year}</p>
          <h1>${p.model}</h1>
          <p class="price">${p.precoLinha()}</p>
        </div>
      </div>
      <dl>${rows.map(([k,v]) => `<div class="spec-row"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <button class="pill" id="cmpBtn">${inCompare ? 'Remover da comparação' : 'Adicionar à comparação'}</button>
      <div class="buy-box">
        <h2 class="section-title">Onde comprar</h2>
        <div class="buy-btns">${lojasHTML(p, 'pill pill-outline')}</div>
        <p class="buy-note"></p>
      </div>
    </div>
  `;
  document.getElementById('cmpBtn').onclick = () => { comparador.alternar(p.id); renderDetail(id); };
}

function numFrom(s){ const m = String(s).match(/[\d.]+/); return m ? parseFloat(m[0]) : null; }

const COMPARACOES_SUGERIDAS = [
  ['iphone-15-pro','galaxy-s24-ultra'],
  ['pixel-8-pro','xiaomi-14'],
  ['moto-g84','redmi-note-13-pro-plus'],
  ['nothing-phone-2','rog-phone-8'],
  ['iphone-se-3','galaxy-z-flip5']
];
function renderCompare(){
  let ids = comparador.listar().filter(id => PHONES.some(p => p.id === id));
  const options = PHONES.map(p => `<option value="${p.id}">${p.brand} ${p.model}</option>`).join('');
  const pickers = [0,1,2].map(i => `<select class="cmpSelect" data-i="${i}"><option value="">— selecione —</option>${options}</select>`).join('');
  const sugestoes = COMPARACOES_SUGERIDAS.map(par => {
    const nomes = par.map(id => catalogo.buscarPorId(id)).filter(Boolean);
    if(nomes.length < 2) return '';
    return `<button class="sugg-btn" data-ids="${par.join(',')}">${nomes[0].model} vs ${nomes[1].model}</button>`;
  }).join('');
  app.innerHTML = `
    <h1>Comparar aparelhos</h1>
    <p class="empty">Escolha até três aparelhos para ver as especificações lado a lado.</p>
    <p class="section-sub" style="margin-top:20px;">Comparações sugeridas</p>
    <div class="sugg-row">${sugestoes}</div>
    <div class="cmp-pickers">${pickers}</div>
    <div class="table-wrap" id="cmpTable"></div>
  `;
  document.querySelectorAll('.sugg-btn').forEach(btn => {
    btn.onclick = () => { comparador.definir(btn.dataset.ids.split(',')); renderCompare(); };
  });
  const selects = [...document.querySelectorAll('.cmpSelect')];
  selects.forEach((s,i) => {
    if(ids[i]) s.value = ids[i];
    s.onchange = () => { comparador.definir(selects.map(x => x.value).filter(Boolean)); renderCompare(); };
  });
  const chosen = ids.map(id => PHONES.find(p => p.id === id)).filter(Boolean);
  const cmpTable = document.getElementById('cmpTable');
  if(chosen.length < 2){ cmpTable.innerHTML = '<p class="empty">Selecione pelo menos dois aparelhos para comparar.</p>'; return; }
  const rows = [
    ['Marca e ano', p => `${p.brand}, ${p.year}`, false],
    ['Tela', p => p.display, false],
    ['Chip', p => p.chipset, false],
    ['RAM', p => p.ram, true],
    ['Armazenamento', p => p.storage, false],
    ['Câmera', p => p.camera, false],
    ['Som', p => p.audio, false],
    ['Bateria', p => p.battery, true],
    ['Carregamento', p => p.charging, false],
    ['Durabilidade', p => p.durability, false],
    ['Biometria', p => p.biometria, false],
    ['Sistema', p => p.os, false],
    ['Conectividade', p => p.connectivity, false],
    ['Peso', p => p.weight, false],
    ['Faixa de preço', p => p.price, false]
  ];
  const check = '<svg class="best-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12 9 17 20 6"/></svg>';
  cmpTable.innerHTML = `<table class="cmp"><thead><tr><th>Especificação</th>${chosen.map(p => `<th>${p.model}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([label,fn,numeric]) => {
      let best = null;
      if(numeric){ const vals = chosen.map(p => numFrom(fn(p))).filter(v => v != null); best = vals.length ? Math.max(...vals) : null; }
      return `<tr><td>${label}</td>${chosen.map(p => {
        const val = fn(p); const isBest = numeric && best != null && numFrom(val) === best;
        return `<td${isBest ? ' class="best"' : ''}>${isBest ? check : ''}${val}</td>`;
      }).join('')}</tr>`;
    }).join('')}</tbody></table>`;
}

const GLOSSARY = [
  {group:'Tela', items:[
    ['OLED / AMOLED', 'Tecnologia de tela em que cada pixel emite sua própria luz. Isso permite pretos mais profundos e maior contraste, já que um pixel apagado não emite luz nenhuma.'],
    ['LTPO', 'Variante do OLED que ajusta a taxa de atualização automaticamente conforme o conteúdo na tela, economizando bateria sem perder fluidez.'],
    ['Taxa de atualização (Hz)', 'Quantas vezes por segundo a imagem da tela é redesenhada. Valores mais altos (90Hz, 120Hz) deixam a rolagem e as animações mais suaves.']
  ]},
  {group:'Desempenho', items:[
    ['Chipset / SoC', 'O "cérebro" do aparelho, que reúne processador, GPU e outros componentes em um único chip. Define boa parte da velocidade do celular.'],
    ['RAM', 'Memória de curto prazo usada para manter aplicativos abertos. Mais RAM geralmente significa mais apps rodando ao mesmo tempo sem travar.'],
    ['Armazenamento (UFS)', 'Memória onde ficam salvos fotos, vídeos e aplicativos. UFS é um padrão rápido de armazenamento usado na maioria dos celulares atuais.']
  ]},
  {group:'Câmera', items:[
    ['Megapixel (MP)', 'Mede a resolução da foto, não necessariamente a qualidade. Sensores maiores e softwares de processamento costumam importar mais do que o número de MP.'],
    ['Zoom óptico / periscópio', 'Zoom feito por lentes físicas, sem perda de qualidade. Câmeras periscópio dobram o caminho da luz dentro do aparelho para permitir zooms maiores.']
  ]},
  {group:'Bateria e conectividade', items:[
    ['mAh', 'Unidade que mede a capacidade da bateria. Quanto maior o número, mais energia o aparelho pode armazenar, mas o consumo também depende da tela e do chipset.'],
    ['Carregamento rápido (W)', 'Potência máxima de carregamento com fio. Valores mais altos carregam a bateria mais rapidamente, desde que o carregador também suporte essa potência.'],
    ['5G', 'Geração de redes móveis mais rápida que o 4G, com menor latência. Já está presente na maioria dos lançamentos recentes.']
  ]}
];

function renderGlossary(){
  app.innerHTML = `
    <h1 class="section-title">Glossário técnico</h1>
    <p class="section-sub">Termos comuns em fichas técnicas de celulares, explicados de forma simples.</p>
    ${GLOSSARY.map(g => `<div class="glossary-group">
      <h2>${g.group}</h2>
      ${g.items.map(([term,def]) => `<div class="glossary-item"><dt>${term}</dt><dd>${def}</dd></div>`).join('')}
    </div>`).join('')}
  `;
}

function renderStats(){
  const brands = [...new Set(PHONES.map(p=>p.brand))].sort();
  const countByBrand = brands.map(b => ({b, n: PHONES.filter(p=>p.brand===b).length}));
  const maxCount = Math.max(...countByBrand.map(x=>x.n));
  const battByBrand = brands.map(b => {
    const vals = PHONES.filter(p=>p.brand===b).map(p=>p.bateriaMah()).filter(Boolean);
    return {b, avg: Math.round(vals.reduce((a,c)=>a+c,0)/vals.length)};
  });
  const maxBatt = Math.max(...battByBrand.map(x=>x.avg));
  const tiers = ['Entrada','Entrada-médio','Médio','Médio-alto','Alto'];
  const tierCount = tiers.map(t => ({t, n: PHONES.filter(p=>p.price.split(' (')[0]===t).length}));
  const maxTier = Math.max(...tierCount.map(x=>x.n));
  const bar = (label, value, max) => `<div class="bar-row"><span>${label}</span><div class="bar-track"><div class="bar-fill" style="width:${max?Math.round(value/max*100):0}%"></div></div><span class="val">${value}</span></div>`;
  app.innerHTML = `
    <h1 class="section-title">Estatísticas do catálogo</h1>
    <p class="section-sub">Números calculados a partir dos ${PHONES.length} aparelhos cadastrados no site.</p>
    <div class="stat-block">
      <h2>Aparelhos por marca</h2>
      ${countByBrand.map(x => bar(x.b, x.n, maxCount)).join('')}
    </div>
    <div class="stat-block">
      <h2>Bateria média por marca (mAh)</h2>
      ${battByBrand.map(x => bar(x.b, x.avg, maxBatt)).join('')}
    </div>
    <div class="stat-block">
      <h2>Aparelhos por faixa de preço</h2>
      ${tierCount.map(x => bar(x.t, x.n, maxTier)).join('')}
    </div>
  `;
}

function renderAbout(){
  app.innerHTML = `
    <div class="about">
      <h1>Sobre este site</h1>
      <p>Este site foi desenvolvido como projeto de estudo e reúne fichas técnicas de ${PHONES.length} smartphones de diferentes marcas e faixas de preço, lançados entre 2022 e 2024.</p>
      <p>As especificações foram compiladas a partir de informações públicas divulgadas pelos próprios fabricantes e podem apresentar pequenas variações de configuração ou preço conforme a região e a versão do aparelho.</p>
      <p>O site permite buscar e filtrar aparelhos por marca, preço, bateria mínima e presença de 5G; consultar a ficha técnica completa de cada modelo (incluindo som, durabilidade e biometria); comparar até três aparelhos lado a lado com comparações sugeridas; ver rankings dos 5 primeiros colocados em cada categoria; consultar o glossário de termos técnicos; e ver estatísticas gerais do catálogo.</p>
      <p>Construído com HTML, CSS e JavaScript puros, sem frameworks externos, para fins de estudo e apresentação acadêmica.</p>
      <div class="note">Para usar fotos reais dos aparelhos, crie uma pasta chamada "images" ao lado do arquivo index.html e salve cada foto com o nome do identificador do modelo (por exemplo, images/iphone-15-pro.jpg). A imagem substitui automaticamente a ilustração padrão.</div>
    </div>
  `;
}

// Roteador: lê o # da URL, escolhe a tela certa e marca o menu ativo.
class Roteador{
  constructor(links){
    this.links = links;
    this.rotas = {
      compare: () => renderCompare(),
      rankings: () => renderRankings(),
      glossario: () => renderGlossary(),
      estatisticas: () => renderStats(),
      sobre: () => renderAbout()
    };
  }
  marcarAtivo(hash){
    this.links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === (hash || '#')));
  }
  rotear(){
    const h = decodeURIComponent(location.hash.slice(1));
    if(this.rotas[h]){ this.rotas[h](); this.marcarAtivo('#' + h); }
    else if(h && catalogo.existe(h)){ renderDetail(h); this.marcarAtivo(''); }
    else { renderHome(); this.marcarAtivo(''); }
  }
  iniciar(){
    window.addEventListener('hashchange', () => this.rotear());
    this.rotear();
  }
}
const roteador = new Roteador(navLinks);
roteador.iniciar();

// Tema: cuida do claro/escuro e só salva a escolha se houver consentimento.
class Tema{
  static SOL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>';
  static LUA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/></svg>';
  constructor(botao, chave = 'tf_theme'){ this.botao = botao; this.chave = chave; }
  permitido(){ return !!(window.TFConsent && TFConsent.permite('preferencias')); }
  sistemaEscuro(){ return window.matchMedia('(prefers-color-scheme: dark)').matches; }
  atual(){ return document.documentElement.getAttribute('data-theme') || (this.sistemaEscuro() ? 'dark' : 'light'); }
  aplicar(t){
    if(t){ document.documentElement.setAttribute('data-theme', t); }
    else { document.documentElement.removeAttribute('data-theme'); }
    const escuro = t ? t === 'dark' : this.sistemaEscuro();
    this.botao.innerHTML = escuro ? Tema.SOL : Tema.LUA;
  }
  alternar(){
    const proximo = this.atual() === 'dark' ? 'light' : 'dark';
    if(this.permitido()){ try{ localStorage.setItem(this.chave, proximo); }catch(e){} }
    this.aplicar(proximo);
  }
  iniciar(){
    let salvo = null;
    try{ if(this.permitido()) salvo = localStorage.getItem(this.chave); }catch(e){}
    this.aplicar(salvo);
    this.botao.onclick = () => this.alternar();
  }
}
const tema = new Tema(document.getElementById('themeToggle'));
tema.iniciar();
