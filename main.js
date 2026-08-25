/**
 * SUNFRONT DESIGN - PLANTER BLOCK WALL SYSTEM
 * Interactive Client Script (Updated for Screen 44D6)
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeSwitcher();
  initNavigation();
  initWallCalculator();
  initBlueprintHotspots();
  initGalleryAndLightbox();
  initModals();
  initInquiryForm();
});

/* ==========================================================================
   1. THEME SWITCHER
   ========================================================================== */
function initThemeSwitcher() {
  const themeBtns = document.querySelectorAll('.theme-btn');
  const htmlRoot = document.documentElement;

  // Restore saved theme or default to forest-graphite
  const savedTheme = localStorage.getItem('sunfront-theme') || 'forest-graphite';
  applyTheme(savedTheme);

  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const theme = btn.getAttribute('data-theme-set');
      applyTheme(theme);
      showToast(`Theme switched to: ${formatThemeName(theme)}`);
    });
  });

  function applyTheme(theme) {
    htmlRoot.setAttribute('data-theme', theme);
    localStorage.setItem('sunfront-theme', theme);

    themeBtns.forEach(btn => {
      if (btn.getAttribute('data-theme-set') === theme) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  function formatThemeName(theme) {
    switch (theme) {
      case 'forest-graphite': return 'Forest & Graphite';
      case 'earth-stone': return 'Earth & Stone';
      case 'moss-mist': return 'Moss & Mist';
      case 'dark': return 'Dark Mode';
      default: return theme;
    }
  }
}

/* ==========================================================================
   2. NAVIGATION, SCROLL SPY & MOBILE DRAWER
   ========================================================================== */
function initNavigation() {
  const header = document.getElementById('siteHeader');
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  // Header scroll shadow
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      mobileDrawer.classList.toggle('open');
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
      });
    });
  }

  // Scroll Spy for Active Navigation Link
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 140;
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  });
}

/* ==========================================================================
   3. INTERACTIVE WALL CONFIGURATOR & ESTIMATOR
   ========================================================================== */
function initWallCalculator() {
  const lengthInput = document.getElementById('wallLength');
  const heightInput = document.getElementById('wallHeight');
  const materialSelect = document.getElementById('materialSelect');
  const applicationSelect = document.getElementById('applicationSelect');

  const lengthDisplay = document.getElementById('lengthDisplay');
  const heightDisplay = document.getElementById('heightDisplay');

  const resBlocks = document.getElementById('resBlocks');
  const resPlants = document.getElementById('resPlants');
  const resWater = document.getElementById('resWater');
  const resSound = document.getElementById('resSound');
  const resWeight = document.getElementById('resWeight');
  const calcExportBtn = document.getElementById('calcExportBtn');

  if (!lengthInput || !heightInput) return;

  function calculate() {
    const length = parseFloat(lengthInput.value); // in meters
    const height = parseFloat(heightInput.value); // in meters
    const material = materialSelect ? materialSelect.value : 'standard';
    const application = applicationSelect ? applicationSelect.value : 'outdoor';

    // Display update
    lengthDisplay.textContent = `${length} meters (${(length * 3.28084).toFixed(1)} ft)`;
    heightDisplay.textContent = `${height.toFixed(1)} meters (${(height * 3.28084).toFixed(1)} ft)`;

    // Calculations based on standard Planter Block unit size (0.4m length x 0.2m height)
    const area = length * height;
    const blocks = Math.round(area * 12.5); // ~12.5 blocks per m²
    const plants = blocks * 2; // 2 plant cavities per modular block
    const waterLitres = Math.round(blocks * 3.0); // ~3 Liters reservoir capacity per block

    // Sound Damping dB estimation
    let soundDb = 24 + Math.min(14, Math.round(height * 2.5));
    if (application === 'highway') soundDb += 4;

    // Weight per block depending on material
    let blockWeightKg = 24; // standard
    if (material === 'lightweight') blockWeightKg = 16;
    if (material === 'flyash') blockWeightKg = 21;

    const totalWeightKg = Math.round(blocks * blockWeightKg);

    // Update DOM
    resBlocks.textContent = blocks.toLocaleString();
    resPlants.textContent = plants.toLocaleString();
    resWater.textContent = waterLitres.toLocaleString();
    resSound.textContent = `-${soundDb}`;
    resWeight.textContent = totalWeightKg.toLocaleString();
  }

  lengthInput.addEventListener('input', calculate);
  heightInput.addEventListener('input', calculate);
  if (materialSelect) materialSelect.addEventListener('change', calculate);
  if (applicationSelect) applicationSelect.addEventListener('change', calculate);

  // Initial calculation
  calculate();

  // Export calculation specs
  if (calcExportBtn) {
    calcExportBtn.addEventListener('click', () => {
      const summary = `Sunfront Planter Block Specification Estimate:\n- Wall Dimensions: ${lengthInput.value}m x ${heightInput.value}m\n- Required Blocks: ${resBlocks.textContent} units\n- Plant Capacity: ${resPlants.textContent} pockets\n- Water Reservoir: ${resWater.textContent} Litres\n- Est. Structural Weight: ${resWeight.textContent} kg\n- Acoustic Damping: ${resSound.textContent} dB(A)`;
      
      const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Sunfront-PlanterWall-Estimate-${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);

      showToast('Calculation specification sheet exported successfully!');
    });
  }
}

/* ==========================================================================
   4. BLUEPRINT INTERACTIVE HOTSPOTS & ZOOM
   ========================================================================== */
function initBlueprintHotspots() {
  const hotspots = document.querySelectorAll('.hotspot');
  const blueprintInspectBtn = document.getElementById('blueprintInspectBtn');
  const blueprintTrigger = document.getElementById('blueprintTrigger');
  const blueprintImg = document.querySelector('.blueprint-img');

  hotspots.forEach(hotspot => {
    hotspot.addEventListener('click', (e) => {
      e.stopPropagation();
      const isActive = hotspot.classList.contains('active');
      hotspots.forEach(h => h.classList.remove('active'));
      if (!isActive) {
        hotspot.classList.add('active');
      }
    });
  });

  document.addEventListener('click', () => {
    hotspots.forEach(h => h.classList.remove('active'));
  });

  const openBlueprintZoom = () => {
    if (blueprintImg) {
      openLightboxModal(blueprintImg.src, 'Sunfront Design // System Architecture & Hydro-Cascade Schematic');
    }
  };

  if (blueprintInspectBtn) blueprintInspectBtn.addEventListener('click', openBlueprintZoom);
  if (blueprintTrigger) blueprintTrigger.addEventListener('click', (e) => {
    if (!e.target.closest('.hotspot')) {
      openBlueprintZoom();
    }
  });
}

/* ==========================================================================
   5. GALLERY & LIGHTBOX
   ========================================================================== */
function initGalleryAndLightbox() {
  const galleryCards = document.querySelectorAll('.gallery-card');
  const galleryAllBtn = document.getElementById('galleryAllBtn');
  const qrCodeCard = document.getElementById('qrCodeCard');

  galleryCards.forEach(card => {
    card.addEventListener('click', () => {
      const imgSrc = card.getAttribute('data-img');
      const title = card.getAttribute('data-title');
      openLightboxModal(imgSrc, title);
    });
  });

  if (galleryAllBtn && galleryCards.length > 0) {
    galleryAllBtn.addEventListener('click', () => {
      const firstCard = galleryCards[0];
      openLightboxModal(firstCard.getAttribute('data-img'), firstCard.getAttribute('data-title'));
    });
  }

  if (qrCodeCard) {
    qrCodeCard.addEventListener('click', () => {
      const img = qrCodeCard.querySelector('img');
      if (img) openLightboxModal(img.src, 'Sunfront Design // Digital Specification Portfolio QR Code');
    });
  }
}

function openLightboxModal(src, title) {
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCaption = document.getElementById('lightboxCaption');

  if (!lightboxModal || !lightboxImg) return;
  lightboxImg.src = src;
  if (lightboxTitle) lightboxTitle.textContent = title || 'High-Resolution Asset Inspection';
  if (lightboxCaption) lightboxCaption.textContent = title || 'Sunfront Design System';
  lightboxModal.showModal();
}

/* ==========================================================================
   6. MODAL DIALOG CONTROLS (LIGHT DISMISS & TIER PRE-FILL)
   ========================================================================== */
function initModals() {
  const inquiryModal = document.getElementById('inquiryModal');
  const closeInquiryModal = document.getElementById('closeInquiryModal');
  const openInquiryBtn = document.getElementById('openInquiryBtn');
  const heroInquireBtn = document.getElementById('heroInquireBtn');
  const mobileInquiryBtn = document.getElementById('mobileInquiryBtn');
  const footerInquireBtn = document.getElementById('footerInquireBtn');
  const selectTierBtns = document.querySelectorAll('.select-tier-btn');

  const demoModal = document.getElementById('demoModal');
  const closeDemoModal = document.getElementById('closeDemoModal');
  const heroDemoBtn = document.getElementById('heroDemoBtn');
  const demoActionBtn = document.getElementById('demoActionBtn');
  const closeLightboxModal = document.getElementById('closeLightboxModal');
  const lightboxModal = document.getElementById('lightboxModal');

  // Open Inquiry Modal
  const openInquiry = (tierName) => {
    if (inquiryModal) {
      if (tierName) {
        const inqNotes = document.getElementById('inqNotes');
        if (inqNotes) inqNotes.value = `Selected Package: ${tierName}\nPlease provide detailed architectural quote and installation specifications.`;
      }
      inquiryModal.showModal();
    }
  };

  if (openInquiryBtn) openInquiryBtn.addEventListener('click', () => openInquiry());
  if (heroInquireBtn) heroInquireBtn.addEventListener('click', () => openInquiry());
  if (mobileInquiryBtn) mobileInquiryBtn.addEventListener('click', () => openInquiry());
  if (footerInquireBtn) footerInquireBtn.addEventListener('click', () => openInquiry());

  selectTierBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tier = btn.getAttribute('data-tier');
      openInquiry(tier);
    });
  });

  if (closeInquiryModal) closeInquiryModal.addEventListener('click', () => inquiryModal.close());
  if (closeLightboxModal && lightboxModal) closeLightboxModal.addEventListener('click', () => lightboxModal.close());

  // Demo Modal
  if (heroDemoBtn && demoModal) {
    heroDemoBtn.addEventListener('click', () => demoModal.showModal());
  }
  if (closeDemoModal) closeDemoModal.addEventListener('click', () => demoModal.close());
  if (demoActionBtn) {
    demoActionBtn.addEventListener('click', () => {
      demoModal.close();
      showToast('CAD/BIM (.RVT/.DWG) architectural link sent to your engineering team.');
    });
  }

  // Light dismiss on backdrop click for all native <dialog>
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('click', (e) => {
      const rect = dialog.getBoundingClientRect();
      const isInDialog = (
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width
      );
      if (!isInDialog) {
        dialog.close();
      }
    });
  });
}

/* ==========================================================================
   7. INQUIRY FORM SUBMISSION
   ========================================================================== */
function initInquiryForm() {
  const inquiryForm = document.getElementById('inquiryForm');
  const inquiryModal = document.getElementById('inquiryModal');

  if (!inquiryForm) return;

  inquiryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('inqName').value;

    if (inquiryModal) inquiryModal.close();
    inquiryForm.reset();

    showToast(`Thank you, ${name}! Your specification inquiry has been registered.`);
  });
}

/* ==========================================================================
   8. TOAST NOTIFICATIONS
   ========================================================================== */
function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <span style="color: var(--brand-leaf-vibrant); font-weight: bold;">●</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}
