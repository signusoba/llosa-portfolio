'use strict';

// Shared setup; all enhancements leave readable HTML behind.
document.documentElement.classList.add('js');
document.querySelector('[data-year]').textContent = new Date().getFullYear();

// Theme: default to system preference and safely remember explicit choices.
function initTheme() {
  const button = document.querySelector('#theme-toggle');
  let theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  try { const saved = localStorage.getItem('portfolio-theme'); if (['dark', 'light'].includes(saved)) theme = saved; } catch {}
  const apply = value => {
    document.documentElement.dataset.theme = value;
    button.setAttribute('aria-pressed', String(value === 'dark'));
  };
  apply(theme);
  button.hidden = false;
  button.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    apply(theme);
    try { localStorage.setItem('portfolio-theme', theme); } catch {}
  });
}

// Mobile menu: native buttons, Escape support, and close after navigation.
function initMenu() {
  const button = document.querySelector('#menu-toggle'), links = document.querySelector('#nav-links');
  const setOpen = open => {
    button.setAttribute('aria-expanded', String(open));
    button.lastElementChild.textContent = open ? 'Close' : 'Menu';
    links.classList.toggle('is-open', open);
  };
  button.hidden = false;
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') { setOpen(false); button.focus(); }
  });
  matchMedia('(min-width: 48rem)').addEventListener('change', () => setOpen(false));
}

// Reveal each element once; skip animation when reduced motion is requested.
function initReveal() {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.08 });
  document.querySelectorAll('[data-reveal]').forEach(element => { element.classList.add('reveal'); observer.observe(element); });
}

// Filtering uses hidden so excluded cards also leave the keyboard/tab order.
function initFilters() {
  const group = document.querySelector('.filters'), cards = [...document.querySelectorAll('.project-card')];
  group.hidden = false;
  group.addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    group.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    cards.forEach(card => { card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter; });
    document.querySelector('#project-status').textContent = cards.filter(card => !card.hidden).length + ' projects shown.';
  });
}

// Active section: one requestAnimationFrame update per scroll frame.
function initActiveNav() {
  const sections = [...document.querySelectorAll('main > section')], links = document.querySelectorAll('.nav-links a');
  let pending = false;
  const update = () => {
    let current = sections[0];
    sections.forEach(section => { if (section.getBoundingClientRect().top <= innerHeight * 0.4) current = section; });
    links.forEach(link => {
      if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    pending = false;
  };
  addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
}

// Contact: URL-encode a readable draft; never claim that the message was sent.
function initContact() {
  const form = document.querySelector('#contact-form');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const subject = encodeURIComponent('Portfolio inquiry from ' + data.get('name'));
    const body = encodeURIComponent('Name: ' + data.get('name') + '\r\nEmail: ' + data.get('email') + '\r\n\r\n' + data.get('message'));
    document.querySelector('#form-status').textContent = "Review the draft in your email app. If it doesn't open, use the email link.";
    window.location.href = form.getAttribute('action') + '?subject=' + subject + '&body=' + body;
  });
}

// Project expansion uses HTML <details>; no custom JavaScript is needed.
initTheme(); initMenu(); initReveal(); initFilters(); initActiveNav(); initContact();