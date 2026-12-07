class LiveEQNavbar extends HTMLElement {
  connectedCallback() {
    const items = [['index.html','Übersicht','home'],['lessons.html','Academy','lessons'],['eq-lab.html','EQ Lab','eq'],['ear-training.html','Gehörtraining','ear'],['mixer-console.html','Pult-Simulator','visual-mixer'],['mixer.html','Stem-Mixer','mixer'],['progress.html','Fortschritt','progress'],['resources.html','Bibliothek','resources']];
    const current = document.body.dataset.page;
    const themes = window.LiveEQTheme ? window.LiveEQTheme.themes : [];
    const active = window.LiveEQTheme ? window.LiveEQTheme.get() : 'studio';
    const switcher = themes.length ? `<div class="theme-switch" role="group" aria-label="Design wählen"><span class="theme-switch-label">Design</span>${themes.map(t=>`<button type="button" data-theme-choice="${t.id}" aria-pressed="${t.id===active}" title="${t.hint}">${t.label}</button>`).join('')}</div>` : '';
    this.innerHTML = `<header class="topbar"><div class="shell nav-inner"><a class="brand" href="index.html" aria-label="LiveEQ Academy – Startseite"><span class="brand-mark">≋</span><span>Live<span class="brand-highlight">EQ</span><small>ACADEMY</small></span></a><button id="nav-toggle" class="nav-toggle" type="button" aria-expanded="false" aria-controls="main-nav">☰ <span>Menü</span></button><nav id="main-nav" class="nav-links" aria-label="Hauptnavigation">${items.map(([url,label,page])=>`<a href="${url}" ${current===page?'aria-current="page"':''}>${label}</a>`).join('')}</nav>${switcher}</div></header>`;
    const toggle = this.querySelector('#nav-toggle');
    toggle.addEventListener('click', ()=> { const open = this.querySelector('#main-nav').classList.toggle('open'); toggle.setAttribute('aria-expanded',String(open)); });
    this.querySelectorAll('[data-theme-choice]').forEach(button => button.addEventListener('click', () => {
      window.LiveEQTheme.set(button.dataset.themeChoice);
      this.querySelectorAll('[data-theme-choice]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    }));
  }
}
customElements.define('liveeq-navbar',LiveEQNavbar);
