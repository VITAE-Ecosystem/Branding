const header = document.querySelector('.site-header');
const progress = document.querySelector('.progress');
const toast = document.querySelector('.toast');

let ticking = false;

function updateScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  header.classList.toggle('is-scrolled', y > 8);
  progress.style.width = `${max > 0 ? Math.min((y / max) * 100, 100) : 0}%`;
  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(updateScroll);
  }
}, { passive: true });

updateScroll();

const revealObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-in');
      revealObserver.unobserve(entry.target);
    }
  }
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

for (const element of document.querySelectorAll('[data-reveal]')) {
  revealObserver.observe(element);
}

const navLinks = [...document.querySelectorAll('.nav a')];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

const spyObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    for (const link of navLinks) {
      const isCurrent = link.getAttribute('href') === `#${entry.target.id}`;
      if (isCurrent) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }
}, { rootMargin: '-30% 0px -55% 0px', threshold: 0 });

for (const section of sections) {
  spyObserver.observe(section);
}

let toastTimer;

function announce(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 1800);
}

for (const trigger of document.querySelectorAll('[data-copy]')) {
  trigger.addEventListener('click', async () => {
    const value = trigger.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      announce(`${value} copiado`);
    } catch {
      announce('Não foi possível copiar');
    }
  });
}
