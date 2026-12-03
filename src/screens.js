import { ui } from './ui.js';
import { settings } from './settings.js';
import { openTextMode } from './a11y.js';

const wait = (ms) => new Promise((r) => setTimeout(r, settings.reducedMotion ? Math.min(ms, 60) : ms));

// --- Intro : faux terminal rétro « Le Prompt Obscur ».
export function showIntro(onDone) {
  const scr = ui.el('section', { id: 'intro', class: 'screen', 'aria-label': 'Introduction' });
  scr.innerHTML = `<div class="term" role="log" aria-live="polite"><div id="termLines"></div>
    <form id="termForm" hidden><label for="termIn" id="termLabel"></label><input id="termIn" autocomplete="off" maxlength="60" /></form>
    <p class="small">Entrée pour valider · Échap pendant la visite : menu ♿ (sous-titres, visite auto, mode texte)</p>
    <button class="btn ghost" id="introText" type="button">Lire le musée en mode texte</button></div>`;
  ui.root.append(scr);
  scr.querySelector('#introText').onclick = () => openTextMode(() => scr.querySelector('#termIn').focus());
  const lines = scr.querySelector('#termLines');
  const form = scr.querySelector('#termForm');
  const input = scr.querySelector('#termIn');
  const label = scr.querySelector('#termLabel');
  const answers = {};

  async function type(text) {
    const p = document.createElement('p'); lines.append(p);
    if (settings.reducedMotion) { p.textContent = text; return; }
    for (const ch of text) { p.textContent += ch; await wait(18); }
  }
  function ask(question) {
    return new Promise((resolve) => {
      label.textContent = question; input.value = ''; form.hidden = false; input.focus();
      form.onsubmit = (e) => {
        e.preventDefault();
        const v = input.value.trim(); form.hidden = true;
        const p = document.createElement('p'); p.textContent = question + ' ' + (v || '…'); lines.append(p);
        resolve(v);
      };
    });
  }

  (async () => {
    await type('NUIT DE L’INFO · 2026 · 03:12');
    await type('> Connexion à « oracle-obscur.ia »… OK');
    await type('> Cette IA ne connaît ni le sens, ni la mesure.');
    answers.pseudo = (await ask('Votre nom de Nuitudiant :')) || 'Nuitudiant·e anonyme';
    answers.prompt = (await ask('Saisissez n’importe quoi :')) || 'n’importe quoi';
    await type(`> Traitement de « ${answers.prompt} »…`);
    await type('> ERREUR TEMPORELLE ▓▒░ projection vers 2046 ░▒▓');
    if (!settings.reducedMotion) scr.classList.add('glitch');
    await wait(900);
    scr.remove();
    onDone(answers);
  })();
}

// --- Certificat d'Humanité (canvas → PNG).
export function drawCertificate(c, { pseudo, prompt, fragments, total, seen }) {
  c.width = 1200; c.height = 850;
  const g = c.getContext('2d');
  g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = '#1d3c8f'; g.lineWidth = 14; g.strokeRect(30, 30, c.width - 60, c.height - 60);
  g.strokeStyle = '#c0392b'; g.lineWidth = 4; g.strokeRect(54, 54, c.width - 108, c.height - 108);
  g.textAlign = 'center'; g.fillStyle = '#1d1d2b';
  g.font = 'bold 30px Georgia, serif'; g.fillText('RÉPUBLIQUE DES HUMAINS · MUSÉE MÉMOIRE VIVE', 600, 130);
  g.font = 'bold 72px Georgia, serif'; g.fillStyle = '#1d3c8f'; g.fillText('Certificat d’Humanité', 600, 230);
  g.fillStyle = '#1d1d2b'; g.font = '28px Georgia, serif';
  g.fillText('Le musée certifie que', 600, 310);
  g.font = 'bold 54px Georgia, serif'; g.fillText(pseudo, 600, 380, 1000);
  g.font = '26px Georgia, serif';
  g.fillText(`a retrouvé ${fragments}/${total} Fragments de mémoire et examiné ${seen} expositions,`, 600, 440, 1040);
  g.fillText('a râlé avec conviction, et reste donc, à ce titre, parfaitement humain·e.', 600, 480, 1040);
  g.font = 'italic 24px Georgia, serif'; g.fillStyle = '#555';
  g.fillText(`Prompt d’origine : « ${prompt} »`, 600, 545, 1000);
  g.fillStyle = '#1d1d2b'; g.font = '24px Georgia, serif';
  g.textAlign = 'left'; g.fillText('Fait au musée, le 3 décembre 2046', 110, 740);
  g.fillText('PIXEL, guide (ex-sous-module, reconverti)', 110, 775);
  g.save(); g.translate(930, 690); g.rotate(-0.25);
  g.strokeStyle = 'rgba(192,57,43,0.85)'; g.fillStyle = 'rgba(192,57,43,0.85)'; g.lineWidth = 6;
  g.beginPath(); g.arc(0, 0, 105, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(0, 0, 88, 0, Math.PI * 2); g.stroke();
  g.textAlign = 'center'; g.font = 'bold 22px Arial, sans-serif';
  g.fillText('HUMAIN', 0, -22); g.fillText('CERTIFIÉ', 0, 6); g.font = 'bold 12px Arial, sans-serif';
  g.fillText('RÂLE CONFORME · 100 %', 0, 34); g.fillText('NON OPTIMISABLE', 0, 56);
  g.restore();
}

export function showShop(data, onClose) {
  const scr = ui.el('section', { id: 'shop', class: 'screen', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'shopTitle' });
  scr.innerHTML = `<div class="box"><h2 id="shopTitle">La Boutique de Souvenirs</h2>
    <p>Fragments de mémoire : <b>${data.fragments}/${data.total}</b> · Expositions examinées : <b>${data.seen}</b></p>
    <p>Voici votre <b>Certificat d’Humanité</b>. Il ne vaut rien, et c’est ce qui le rend précieux.</p>
    <canvas id="cert" role="img" aria-label="Certificat d’Humanité au nom de ${ui.esc(data.pseudo)}"></canvas>
    <div class="row"><button class="btn" id="dl">Télécharger le certificat (PNG)</button>
    <button class="btn ghost" id="again">Revisiter librement</button></div></div>`;
  ui.root.append(scr);
  const c = scr.querySelector('#cert');
  drawCertificate(c, data);
  scr.querySelector('#dl').onclick = () => {
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png'); a.download = 'certificat-humanite-2046.png';
    document.body.append(a); a.click(); a.remove();
  };
  const close = () => { scr.remove(); onClose(); };
  scr.querySelector('#again').onclick = close;
  scr.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  scr.querySelector('#dl').focus();
}
