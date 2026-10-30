class LiveEQNavbar extends HTMLElement {
  connectedCallback() {
    const items = [['index.html','Übersicht','home'],['lessons.html','Academy','lessons'],['eq-lab.html','EQ Lab','eq'],['ear-training.html','Ear Training','ear'],['mixer.html','Mixer','mixer'],['mixer-console.html','Live-Mixer Training','visual-mixer'],['progress.html','Fortschritt','progress'],['resources.html','Bibliothek','resources']];
    const current = document.body.dataset.page;
    this.innerHTML = `<header class="topbar"><div class="shell nav-inner"><a class="brand" href="index.html" aria-label="LiveEQ Academy – Startseite"><span class="brand-mark">≋</span><span>Live<span class="brand-highlight">EQ</span><small>ACADEMY</small></span></a><button id="nav-toggle" class="nav-toggle" type="button" aria-expanded="false" aria-controls="main-nav">☰ <span>Menü</span></button><nav id="main-nav" class="nav-links" aria-label="Hauptnavigation">${items.map(([url,label,page])=>`<a href="${url}" ${current===page?'aria-current="page"':''}>${label}</a>`).join('')}</nav><div class="nav-pill">● Lokal & privat</div></div></header>`;
    const toggle = this.querySelector('#nav-toggle');
    toggle.addEventListener('click', ()=> { const open = this.querySelector('#main-nav').classList.toggle('open'); toggle.setAttribute('aria-expanded',String(open)); });
  }
}
customElements.define('liveeq-navbar',LiveEQNavbar);
