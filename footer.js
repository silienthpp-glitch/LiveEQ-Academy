class LiveEQFooter extends HTMLElement {
  connectedCallback(){this.innerHTML = `<footer class="footer"><div class="shell footer-inner"><span>© ${new Date().getFullYear()} LiveEQ Academy · Lernen mit den Ohren.</span><span>Lokales Lernprojekt · Keine Cloud · Bitte mit moderater Lautstärke üben.</span></div></footer>`;}
}
customElements.define('liveeq-footer',LiveEQFooter);
