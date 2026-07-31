/* ANIMATIONS  */
document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initTypingAnimation();
  initMouseParallax();
  initGlowCards();
  initRippleButtons();
});
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const skillBars = document.querySelectorAll('.skill-bar-progress');
  const statsCounters = document.querySelectorAll('.stat-number');

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');

        if (entry.target.classList.contains('skill-bar-progress')) {
          const progress = entry.target.getAttribute('data-progress');
          entry.target.style.width = `${progress}%`;
        }

        if (entry.target.classList.contains('stat-number')) {
          animateCounter(entry.target);
        }

        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);


  revealElements.forEach(el => revealObserver.observe(el));

  // Observe skill progress bars specifically (to animate width on entering viewport)
  skillBars.forEach(bar => revealObserver.observe(bar));

  // Observe statistics counters specifically
  statsCounters.forEach(counter => revealObserver.observe(counter));
}

// Stats count-up animation function
function animateCounter(counterElement) {
  const target = parseInt(counterElement.getAttribute('data-count'), 10) || 0;
  const suffix = counterElement.getAttribute('data-suffix') || '';
  const duration = 2000; // ms
  const frameRate = 1000 / 60; // 60fps
  const totalFrames = Math.round(duration / frameRate);
  let frame = 0;

  const countInterval = setInterval(() => {
    frame++;
    const progress = frame / totalFrames;
    // Ease out quad
    const easedProgress = progress * (2 - progress);
    const currentValue = Math.round(easedProgress * target);

    counterElement.textContent = currentValue + suffix;

    if (frame >= totalFrames) {
      counterElement.textContent = target + suffix;
      clearInterval(countInterval);
    }
  }, frameRate);
}

/* 2. Typing Text Animation (Hero Section) */
function initTypingAnimation() {
  const typingEl = document.querySelector('.typing-text');
  if (!typingEl) return;

  const words = JSON.parse(typingEl.getAttribute('data-words') || '["Full Stack Developer"]');
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 100;

  function type() {
    const currentWord = words[wordIndex];

    if (isDeleting) {
      charIndex--;
      typingSpeed = 50; // erase faster
    } else {
      charIndex++;
      typingSpeed = 100;
    }

    typingEl.textContent = currentWord.substring(0, charIndex);

    if (!isDeleting && charIndex === currentWord.length) {
      // Completed typing, pause
      typingSpeed = 2000; // stay visible
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      typingSpeed = 500; // brief pause before next word
    }

    setTimeout(type, typingSpeed);
  }

  // Start after brief delay
  setTimeout(type, 1000);
}

/* 3. Mouse Parallax (Hero Profile & Floating Card Assets) */
function initMouseParallax() {
  const parallaxItems = document.querySelectorAll('[data-parallax-factor]');
  if (parallaxItems.length === 0) return;

  window.addEventListener('mousemove', (e) => {
    const mouseX = e.clientX;
    const mouseY = e.clientY;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const offsetX = (mouseX - centerX) / centerX; // -1 to 1 range
    const offsetY = (mouseY - centerY) / centerY; // -1 to 1 range

    parallaxItems.forEach(item => {
      const factor = parseFloat(item.getAttribute('data-parallax-factor')) || 10;
      const x = offsetX * factor;
      const y = offsetY * factor;
      item.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  });
}

/* 4. Glowing Cards (Radial hover gradient coordinates) */
function initGlowCards() {
  const cards = document.querySelectorAll('.glow-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/* 5. Ripple Button Click Effects */
function initRippleButtons() {
  const buttons = document.querySelectorAll('.btn');

  buttons.forEach(button => {
    button.addEventListener('click', function (e) {
      // Create ripple element
      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      this.appendChild(ripple);

      // Get click coordinates
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      // Style ripple
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;

      // Remove after animation completes
      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });
}
