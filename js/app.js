(function () {
  const data = window.IRONVOLT_DATA;

  // Navbar scroll elevation
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    if (window.scrollY > 24) {
      navbar.classList.add('navbar--scrolled');
    } else {
      navbar.classList.remove('navbar--scrolled');
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile Drawer
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const iconMenu = document.getElementById('icon-menu');
  const iconClose = document.getElementById('icon-close');
  const drawerLinks = mobileDrawer.querySelectorAll('a, button');

  function toggleMobileDrawer(forceOpen) {
    const isOpen = typeof forceOpen === 'boolean' ? forceOpen : mobileDrawer.classList.contains('hidden');
    mobileDrawer.classList.toggle('hidden', !isOpen);
    iconMenu.classList.toggle('hidden', isOpen);
    iconClose.classList.toggle('hidden', !isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  }

  menuBtn.addEventListener('click', () => toggleMobileDrawer());
  drawerLinks.forEach((el) => {
    el.addEventListener('click', () => toggleMobileDrawer(false));
  });

  // Scroll Reveal Observer
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealItems.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // Billing Cycle Toggle
  let currentCycle = 'monthly';
  const cycleButtons = document.querySelectorAll('.billing-toggle__btn');
  const priceElements = document.querySelectorAll('[data-plan-price]');
  const periodElements = document.querySelectorAll('[data-plan-period]');

  function updateBillingDisplay(cycle) {
    currentCycle = cycle;
    cycleButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.cycle === cycle);
    });

    priceElements.forEach((el) => {
      const planId = el.dataset.planPrice;
      const plan = data.plans[planId];
      if (plan) el.textContent = String(plan[cycle]);
    });

    periodElements.forEach((el) => {
      el.textContent = cycle === 'annual' ? '/ month · billed yearly' : '/ month';
    });

    updateModalTiers();
  }

  cycleButtons.forEach((btn) => {
    btn.addEventListener('click', () => updateBillingDisplay(btn.dataset.cycle));
  });

  // Join Modal Logic
  const modal = document.getElementById('join-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalFormView = document.getElementById('modal-form-view');
  const modalSuccessView = document.getElementById('modal-success-view');
  const modalForm = document.getElementById('join-form');
  const modalCycleLabel = document.getElementById('modal-cycle-label');
  const modalProgramSelect = document.getElementById('join-program');
  const modalSubmitBtn = document.getElementById('modal-submit-btn');
  const tierButtons = document.querySelectorAll('.tier-option');
  const modalDoneBtn = document.getElementById('modal-done-btn');

  let selectedPlanId = 'pro';

  function updateModalTiers() {
    modalCycleLabel.textContent = currentCycle;
    tierButtons.forEach((btn) => {
      const id = btn.dataset.tier;
      const plan = data.plans[id];
      btn.classList.toggle('is-selected', id === selectedPlanId);
      const priceEl = btn.querySelector('.tier-option__price');
      if (priceEl && plan) {
        priceEl.textContent = `$${plan[currentCycle]}/mo`;
      }
    });
    const active = data.plans[selectedPlanId] || data.plans.pro;
    modalSubmitBtn.textContent = `JOIN NOW — $${active[currentCycle]}/MO`;
  }

  function openJoinModal({ planId = 'pro', program = '', cycle = null } = {}) {
    if (cycle && (cycle === 'monthly' || cycle === 'annual')) {
      updateBillingDisplay(cycle);
    }
    selectedPlanId = data.plans[planId] ? planId : 'pro';
    if (program && data.programs.includes(program)) {
      modalProgramSelect.value = program;
    } else {
      modalProgramSelect.value = data.programs[0];
    }

    modalFormView.classList.remove('hidden');
    modalSuccessView.classList.add('hidden');
    updateModalTiers();
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    document.getElementById('join-name').focus();
  }

  function closeJoinModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-join]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openJoinModal({
        planId: trigger.dataset.plan || 'pro',
        program: trigger.dataset.program || '',
      });
    });
  });

  tierButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedPlanId = btn.dataset.tier;
      updateModalTiers();
    });
  });

  modalCloseBtn.addEventListener('click', closeJoinModal);
  modalDoneBtn.addEventListener('click', closeJoinModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeJoinModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      closeJoinModal();
    }
  });

  modalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('join-name').value.trim() || 'ATHLETE';
    const email = document.getElementById('join-email').value.trim();
    const planName = (data.plans[selectedPlanId] || data.plans.pro).name;
    const selectedProgram = modalProgramSelect.value;

    document.getElementById('success-athlete-name').textContent = name.toUpperCase();
    document.getElementById('success-plan-summary').textContent = `${planName} (${currentCycle})`;
    document.getElementById('success-program-summary').textContent = selectedProgram;
    document.getElementById('success-email-summary').textContent = email;

    modalFormView.classList.add('hidden');
    modalSuccessView.classList.remove('hidden');
  });

  // Footer dynamic year
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
