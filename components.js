document.addEventListener('DOMContentLoaded', () => {
  initProjectFilter();
  initCertificatesLightbox();
  initTestimonialsSlider();
  initFaqAccordion();
  initContactForm();
  initGithubGrid();
});

/* 1. Projects Category Filtering & Real-time Search */
function initProjectFilter() {
  const filterTabs = document.querySelectorAll('.filter-tab');
  const searchInput = document.getElementById('project-search');
  const projectCards = document.querySelectorAll('.project-card-item'); // item container
  const noProjectsMessage = document.getElementById('no-projects-msg');

  if (projectCards.length === 0) return;

  let currentCategory = 'all';
  let searchQuery = '';

  // Get category filter from URL search parameter (e.g. ?filter=internship)
  const urlParams = new URLSearchParams(window.location.search);
  const filterParam = urlParams.get('filter');
  if (filterParam) {
    const matchingTab = Array.from(filterTabs).find(tab => tab.getAttribute('data-filter') === filterParam);
    if (matchingTab) {
      filterTabs.forEach(t => t.classList.remove('active'));
      matchingTab.classList.add('active');
      currentCategory = filterParam;
    }
  }

  function applyFilterAndSearch() {
    let matchCount = 0;

    projectCards.forEach(cardContainer => {
      const card = cardContainer.querySelector('.project-card');
      const categories = (cardContainer.getAttribute('data-category') || '').split(' ');
      const title = card.querySelector('.project-title').textContent.toLowerCase();
      const desc = card.querySelector('.project-desc').textContent.toLowerCase();
      const tags = Array.from(card.querySelectorAll('.project-tag')).map(tag => tag.textContent.toLowerCase());

      const categoryMatch = currentCategory === 'all' || categories.includes(currentCategory);
      const searchMatch = title.includes(searchQuery) || desc.includes(searchQuery) || tags.some(tag => tag.includes(searchQuery));

      if (categoryMatch && searchMatch) {
        cardContainer.style.display = 'block';
        matchCount++;
      } else {
        cardContainer.style.display = 'none';
      }
    });

    if (noProjectsMessage) {
      noProjectsMessage.style.display = matchCount === 0 ? 'block' : 'none';
    }
  }

  // Filter tab click event
  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentCategory = tab.getAttribute('data-filter');
      applyFilterAndSearch();
    });
  });

  // Search input change event
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      applyFilterAndSearch();
    });
  }

  // Trigger initial filter query check
  if (filterParam) {
    applyFilterAndSearch();
  }
}

/* 2. Certificates Gallery Lightbox Preview (Keyboard & Swipable controls) */
function initCertificatesLightbox() {
  const certCards = document.querySelectorAll('.certificate-card-item'); // card items
  const lightbox = document.getElementById('lightbox');

  if (!lightbox || certCards.length === 0) return;

  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let activeIndex = 0;
  // Store certificates data for sliding
  const certsData = Array.from(certCards).map(cardItem => {
    const card = cardItem.querySelector('.certificate-card');
    const img = card.querySelector('img');
    const title = card.querySelector('.certificate-title').textContent;
    const issuer = card.querySelector('.certificate-issuer').textContent;
    return {
      src: img.getAttribute('src') || img.src,
      title: `${title} - ${issuer}`
    };
  });

  function openLightbox(index) {
    activeIndex = index;
    updateLightboxContent();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden'; // prevent scrolling behind lightbox
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = ''; // restore scrolling
  }

  function updateLightboxContent() {
    const activeCert = certsData[activeIndex];
    if (activeCert && lightboxImg && lightboxCaption) {
      lightboxImg.src = activeCert.src;
      lightboxCaption.textContent = activeCert.title;
    }
  }

  function showNext() {
    activeIndex = (activeIndex + 1) % certsData.length;
    updateLightboxContent();
  }

  function showPrev() {
    activeIndex = (activeIndex - 1 + certsData.length) % certsData.length;
    updateLightboxContent();
  }

  // Attach card clicks
  certCards.forEach((cardItem, index) => {
    const card = cardItem.querySelector('.certificate-card');
    card.addEventListener('click', () => {
      openLightbox(index);
    });
  });

  // Attach navigation buttons
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxNext) lightboxNext.addEventListener('click', showNext);
  if (lightboxPrev) lightboxPrev.addEventListener('click', showPrev);

  // Close lightbox clicking backdrop
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
      closeLightbox();
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;

    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') showNext();
    if (e.key === 'ArrowLeft') showPrev();
  });
}

/* 3. Testimonials Carousel / Auto-slider */
function initTestimonialsSlider() {
  const track = document.getElementById('testimonial-track');
  const slides = document.querySelectorAll('.testimonial-slide');
  const dotsContainer = document.getElementById('slider-dots');

  if (!track || slides.length === 0) return;

  let activeIndex = 0;
  let autoplayInterval;

  // Create dot indicators
  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    slides.forEach((_, index) => {
      const dot = document.createElement('div');
      dot.classList.add('slider-dot');
      if (index === 0) dot.classList.add('active');
      dot.addEventListener('click', () => {
        goToSlide(index);
        resetAutoplay();
      });
      dotsContainer.appendChild(dot);
    });
  }

  const dots = document.querySelectorAll('.slider-dot');

  function goToSlide(index) {
    activeIndex = index;
    track.style.transform = `translateX(-${activeIndex * 100}%)`;

    // Update dots
    dots.forEach((dot, idx) => {
      if (idx === activeIndex) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  }

  function nextSlide() {
    activeIndex = (activeIndex + 1) % slides.length;
    goToSlide(activeIndex);
  }

  function startAutoplay() {
    autoplayInterval = setInterval(nextSlide, 5000); // every 5 seconds
  }

  function resetAutoplay() {
    clearInterval(autoplayInterval);
    startAutoplay();
  }

  // Hover states to pause auto-slide
  const sliderContainer = document.querySelector('.testimonials-slider');
  if (sliderContainer) {
    sliderContainer.addEventListener('mouseenter', () => clearInterval(autoplayInterval));
    sliderContainer.addEventListener('mouseleave', startAutoplay);
  }

  startAutoplay();
}

/* 4. FAQ Accordion Toggle System */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    item.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all other accordion items
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
      });

      // Toggle active state on current
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}

/* 5. Contact Form Validator & Submission Mock / Real Integration */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  // Set this to true to enable real email sending via Web3Forms (https://web3forms.com)
  // Fill in your access key if you have one.
  const USE_REAL_EMAIL = true;
  const WEB3FORMS_ACCESS_KEY = "YOUR_WEB3FORMS_ACCESS_KEY";

  const nameInput = document.getElementById('form-name');
  const emailInput = document.getElementById('form-email');
  const subjectInput = document.getElementById('form-subject');
  const messageInput = document.getElementById('form-message');
  const submitBtn = form.querySelector('button[type="submit"]');

  function validateEmail(email) {
    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
  }

  function checkInput(input, condition, errorMsg) {
    const group = input.closest('.form-group');
    const errorEl = group.querySelector('.form-error');

    if (condition) {
      group.classList.remove('invalid');
      if (errorEl) errorEl.style.opacity = '0';
      return true;
    } else {
      group.classList.add('invalid');
      if (errorEl) {
        errorEl.textContent = errorMsg;
        errorEl.style.opacity = '1';
      }
      return false;
    }
  }

  // Real-time validations on blur and input to clear errors dynamically
  if (nameInput) {
    nameInput.addEventListener('blur', () => {
      checkInput(nameInput, nameInput.value.trim().length >= 2, 'Name must be at least 2 characters long.');
    });
    nameInput.addEventListener('input', () => {
      if (nameInput.value.trim().length >= 2) {
        checkInput(nameInput, true);
      }
    });
  }

  if (emailInput) {
    emailInput.addEventListener('blur', () => {
      const val = emailInput.value.trim();
      checkInput(emailInput, val.length > 0 && validateEmail(val), 'Please enter a valid email address.');
    });
    emailInput.addEventListener('input', () => {
      const val = emailInput.value.trim();
      if (val.length > 0 && validateEmail(val)) {
        checkInput(emailInput, true);
      }
    });
  }

  if (subjectInput) {
    subjectInput.addEventListener('blur', () => {
      checkInput(subjectInput, subjectInput.value.trim().length >= 3, 'Subject must be at least 3 characters long.');
    });
    subjectInput.addEventListener('input', () => {
      if (subjectInput.value.trim().length >= 3) {
        checkInput(subjectInput, true);
      }
    });
  }

  if (messageInput) {
    messageInput.addEventListener('blur', () => {
      checkInput(messageInput, messageInput.value.trim().length >= 5, 'Message must be at least 5 characters long.');
    });
    messageInput.addEventListener('input', () => {
      if (messageInput.value.trim().length >= 5) {
        checkInput(messageInput, true);
      }
    });
  }

  function showSuccessNotification(message) {
    submitBtn.innerHTML = `<span>Sent Successfully!</span>`;
    submitBtn.style.background = '#00ff66';
    submitBtn.style.boxShadow = '0 0 20px rgba(0, 255, 102, 0.4)';

    const successMessage = document.createElement('div');
    successMessage.classList.add('glass-panel');
    successMessage.style.position = 'fixed';
    successMessage.style.bottom = '2rem';
    successMessage.style.right = '2rem';
    successMessage.style.padding = '1rem 2rem';
    successMessage.style.borderColor = '#00ff66';
    successMessage.style.color = '#fff';
    successMessage.style.background = 'rgba(0, 40, 15, 0.9)';
    successMessage.style.zIndex = '9999';
    successMessage.style.boxShadow = '0 10px 30px rgba(0, 255, 102, 0.2)';
    successMessage.style.borderRadius = 'var(--radius-lg)';
    successMessage.innerHTML = `<h4 style="margin-bottom:0.25rem;color:#00ff66">Message Sent!</h4><p style="font-size:0.9rem;color:#ccc">${message}</p>`;
    document.body.appendChild(successMessage);

    setTimeout(() => {
      successMessage.remove();
    }, 5000);
  }

  function showErrorNotification(message) {
    submitBtn.innerHTML = `<span>Error Sending</span>`;
    submitBtn.style.background = '#ff3366';
    submitBtn.style.boxShadow = '0 0 20px rgba(255, 51, 102, 0.4)';

    const errorMessage = document.createElement('div');
    errorMessage.classList.add('glass-panel');
    errorMessage.style.position = 'fixed';
    errorMessage.style.bottom = '2rem';
    errorMessage.style.right = '2rem';
    errorMessage.style.padding = '1rem 2rem';
    errorMessage.style.borderColor = '#ff3366';
    errorMessage.style.color = '#fff';
    errorMessage.style.background = 'rgba(40, 0, 10, 0.9)';
    errorMessage.style.zIndex = '9999';
    errorMessage.style.boxShadow = '0 10px 30px rgba(255, 51, 102, 0.2)';
    errorMessage.style.borderRadius = 'var(--radius-lg)';
    errorMessage.innerHTML = `<h4 style="margin-bottom:0.25rem;color:#ff3366">Submission Error</h4><p style="font-size:0.9rem;color:#ccc">${message}</p>`;
    document.body.appendChild(errorMessage);

    setTimeout(() => {
      errorMessage.remove();
    }, 5000);
  }

  function resetSubmitButton(originalBtnHtml) {
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
      submitBtn.style.background = '';
      submitBtn.style.boxShadow = '';
    }, 2000);
  }

  // Form submit handler
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Run all validations
    const isNameValid = checkInput(nameInput, nameInput.value.trim().length >= 2, 'Name must be at least 2 characters long.');
    const isEmailValid = checkInput(emailInput, emailInput.value.trim().length > 0 && validateEmail(emailInput.value.trim()), 'Please enter a valid email address.');
    const isSubjectValid = checkInput(subjectInput, subjectInput.value.trim().length >= 3, 'Subject must be at least 3 characters long.');
    const isMessageValid = checkInput(messageInput, messageInput.value.trim().length >= 5, 'Message must be at least 5 characters long.');

    if (isNameValid && isEmailValid && isSubjectValid && isMessageValid) {
      const originalBtnHtml = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Sending...</span> <div class="loader-spinner" style="width:18px;height:18px;border-width:2px;display:inline-block;vertical-align:middle;margin-left:0.5rem"></div>`;

      if (USE_REAL_EMAIL && WEB3FORMS_ACCESS_KEY && WEB3FORMS_ACCESS_KEY !== "YOUR_WEB3FORMS_ACCESS_KEY") {
        // Real submission via Web3Forms API
        const formData = new FormData(form);
        formData.append('access_key', WEB3FORMS_ACCESS_KEY);

        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData
        })
        .then(response => response.json())
        .then(data => {
          if (data.success) {
            showSuccessNotification(`Thank you, ${nameInput.value.trim()}. Aditya will get back to you soon.`);
            form.reset();
          } else {
            showErrorNotification(data.message || 'Submission failed. Please try again.');
          }
        })
        .catch(err => {
          console.error(err);
          showErrorNotification('Network error. Please try again later.');
        })
        .finally(() => {
          resetSubmitButton(originalBtnHtml);
        });
      } else {
        // Mock simulation
        setTimeout(() => {
          showSuccessNotification(`[Simulation] Thank you, ${nameInput.value.trim()}. Aditya will get back to you soon.`);
          form.reset();
          resetSubmitButton(originalBtnHtml);
        }, 1500);
      }
    }
  });
}

/* 6. GitHub Contribution Grid Simulator */
function initGithubGrid() {
  const grid = document.getElementById('github-grid');
  if (!grid) return;

  grid.innerHTML = '';
  const totalBoxes = 371; // 53 weeks * 7 days

  for (let i = 0; i < totalBoxes; i++) {
    const box = document.createElement('div');
    box.classList.add('github-box');

    // Weight the contribution levels randomly (mostly empty/light, few dark)
    const rand = Math.random();
    let level = 0;
    if (rand > 0.9) level = 4;
    else if (rand > 0.8) level = 3;
    else if (rand > 0.6) level = 2;
    else if (rand > 0.35) level = 1;

    box.setAttribute('data-level', level);

    // Calculate dates backwards from today
    const date = new Date();
    date.setDate(date.getDate() - (totalBoxes - 1 - i));
    const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    // Set text tooltip
    let contributions = 'No contributions';
    if (level > 0) contributions = `${level * 2 + Math.floor(Math.random() * 2)} contributions`;
    box.setAttribute('title', `${contributions} on ${dateString}`);

    grid.appendChild(box);
  }
}
