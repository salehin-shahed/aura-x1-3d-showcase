/* ============================================================
   Aura X1 — Interactive 3D Showcase
   Three.js hero · GSAP scroll reveals · pricing calculator
   FAQ accordion · quote form validation · mobile nav
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- Helpers ---------------- */
  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }
  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }
  function money(n) {
    return '$' + n.toLocaleString('en-US');
  }

  /* ---------------- Footer year ---------------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------- Mobile nav ---------------- */
  var navToggle = $('#nav-toggle');
  var navLinks = $('#nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('a', navLinks).forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------- Three.js 3D hero ---------------- */
  var canvas = $('#hero-canvas');
  var canvasWrap = $('#canvas-wrap');
  var fallback = $('#canvas-fallback');
  var headphoneGroup = null;
  var bodyMaterial = null;
  var accentMaterial = null;
  var accentLights = [];
  var mouseX = 0;
  var mouseY = 0;
  var targetRotX = 0;
  var targetRotY = 0;

  function initThree() {
    if (!canvas || typeof THREE === 'undefined') {
      showFallback();
      return;
    }
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    } catch (e) {
      showFallback();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(canvasWrap.clientWidth, canvasWrap.clientHeight);
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0a0a10, 9, 16);

    var camera = new THREE.PerspectiveCamera(42, canvasWrap.clientWidth / canvasWrap.clientHeight, 0.1, 100);
    camera.position.set(0, 0.4, 7.2);

    /* Lights */
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    var keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    var rimLight = new THREE.DirectionalLight(0x22d3ee, 0.9);
    rimLight.position.set(-5, 2, -4);
    scene.add(rimLight);
    var accentLight = new THREE.PointLight(0x7c3aed, 60, 20);
    accentLight.position.set(0, -2.5, 2.5);
    scene.add(accentLight);
    accentLights.push(accentLight);

    /* Materials */
    bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a1a22, metalness: 0.75, roughness: 0.32
    });
    accentMaterial = new THREE.MeshStandardMaterial({
      color: 0x7c3aed, metalness: 0.4, roughness: 0.25, emissive: 0x7c3aed, emissiveIntensity: 0.9
    });
    var cushionMaterial = new THREE.MeshStandardMaterial({
      color: 0x0c0c12, metalness: 0.05, roughness: 0.95
    });
    var innerMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a2a38, metalness: 0.6, roughness: 0.45
    });

    /* Headphone model, built from primitives */
    headphoneGroup = new THREE.Group();

    // Headband — outer arc
    var band = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.1, 20, 80, Math.PI), bodyMaterial);
    band.position.y = 0.55;
    headphoneGroup.add(band);
    // Headband — inner cushion arc
    var bandInner = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.055, 14, 80, Math.PI), cushionMaterial);
    bandInner.position.y = 0.55;
    headphoneGroup.add(bandInner);

    // Ear cups + details, mirrored on both sides
    [-1, 1].forEach(function (side) {
      var x = side * 1.55;

      // Cup shell
      var cup = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.3, 48), bodyMaterial);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(x, 0.55, 0);
      headphoneGroup.add(cup);

      // Cup inner plate
      var plate = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 48), innerMaterial);
      plate.rotation.z = Math.PI / 2;
      plate.position.set(x - side * 0.14, 0.55, 0);
      headphoneGroup.add(plate);

      // Accent ring on the outer face
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 14, 64), accentMaterial);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(x + side * 0.17, 0.55, 0);
      headphoneGroup.add(ring);

      // Accent centre dot
      var dot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 24), accentMaterial);
      dot.position.set(x + side * 0.18, 0.55, 0);
      headphoneGroup.add(dot);

      // Ear cushion
      var cushion = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.13, 16, 48), cushionMaterial);
      cushion.rotation.y = Math.PI / 2;
      cushion.position.set(x - side * 0.16, 0.55, 0);
      headphoneGroup.add(cushion);

      // Yoke connecting band to cup
      var yoke = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.12), bodyMaterial);
      yoke.position.set(x, 1.35, 0);
      headphoneGroup.add(yoke);
    });

    headphoneGroup.rotation.y = -0.35;
    scene.add(headphoneGroup);

    /* Ambient particles */
    var particleCount = 260;
    var positions = new Float32Array(particleCount * 3);
    for (var i = 0; i < particleCount * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 10;
    }
    var particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    var particles = new THREE.Points(particleGeo, new THREE.PointsMaterial({
      color: 0x8b7cf6, size: 0.035, transparent: true, opacity: 0.7
    }));
    scene.add(particles);

    /* Mouse tracking — rotation follows the cursor */
    function onPointerMove(e) {
      var rect = canvasWrap.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width;
      var py = (e.clientY - rect.top) / rect.height;
      mouseX = px * 2 - 1;
      mouseY = py * 2 - 1;
      targetRotY = -0.35 + mouseX * 0.55;
      targetRotX = mouseY * 0.3;
    }
    canvasWrap.addEventListener('pointermove', onPointerMove);
    canvasWrap.addEventListener('pointerleave', function () {
      mouseX = 0; mouseY = 0;
      targetRotY = -0.35; targetRotX = 0;
    });

    /* Resize */
    function onResize() {
      var w = canvasWrap.clientWidth;
      var h = canvasWrap.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);

    /* Animation loop */
    var clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      var t = clock.getElapsedTime();
      if (headphoneGroup) {
        headphoneGroup.rotation.y += (targetRotY - headphoneGroup.rotation.y) * 0.06;
        headphoneGroup.rotation.x += (targetRotX - headphoneGroup.rotation.x) * 0.06;
        headphoneGroup.position.y = Math.sin(t * 0.9) * 0.09;
      }
      particles.rotation.y = t * 0.02;
      renderer.render(scene, camera);
    }
    animate();
  }

  function showFallback() {
    if (canvas) canvas.style.display = 'none';
    if (fallback) fallback.hidden = false;
  }

  initThree();

  /* ---------------- Colour swatches (change the 3D model) ---------------- */
  var swatches = $$('.swatch');
  var swatchName = $('#swatch-name');
  var COLOR_NAMES = { onyx: 'Onyx Black', arctic: 'Arctic White', midnight: 'Midnight Blue', crimson: 'Crimson Red' };

  swatches.forEach(function (swatch) {
    swatch.addEventListener('click', function () {
      swatches.forEach(function (s) { s.classList.remove('active'); });
      swatch.classList.add('active');
      var key = swatch.getAttribute('data-color');
      if (swatchName) swatchName.textContent = COLOR_NAMES[key] || key;
      if (bodyMaterial) {
        bodyMaterial.color.set(swatch.getAttribute('data-hex'));
      }
      var accentHex = swatch.getAttribute('data-accent');
      if (accentHex && typeof THREE !== 'undefined') {
        var accentColor = new THREE.Color(accentHex);
        if (accentMaterial) {
          accentMaterial.color.copy(accentColor);
          accentMaterial.emissive.copy(accentColor);
        }
        accentLights.forEach(function (light) { light.color.copy(accentColor); });
      }
    });
  });

  /* ---------------- GSAP scroll animations ---------------- */
  if (typeof gsap !== 'undefined') {
    if (typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);

    gsap.from('.hero-copy > *', {
      y: 28, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', delay: 0.15
    });
    gsap.from('.hero-visual', {
      y: 30, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.4
    });

    if (typeof ScrollTrigger !== 'undefined') {
      $$('.reveal').forEach(function (el) {
        if (el.closest('.hero')) return; // hero already animated above
        gsap.from(el, {
          y: 40, opacity: 0, duration: 0.85, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });
    }

    /* Animated stat counters */
    $$('[data-count]').forEach(function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10);
      if (isNaN(target)) return;
      if (typeof ScrollTrigger === 'undefined') {
        el.textContent = String(target); // no scroll plugin: show final value
        return;
      }
      var obj = { value: 0 };
      gsap.to(obj, {
        value: target, duration: 1.6, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: function () { el.textContent = String(Math.round(obj.value)); }
      });
    });
  }

  /* ---------------- Pricing calculator ---------------- */
  var tierCards = $$('.tier-card');
  var qtyOutput = $('#qty');
  var qtyMinus = $('#qty-minus');
  var qtyPlus = $('#qty-plus');
  var addonBoxes = $$('.addon');
  var summaryModel = $('#summary-model');
  var summaryModelPrice = $('#summary-model-price');
  var summaryAddonsRow = $('#summary-addons-row');
  var summaryAddonsPrice = $('#summary-addons-price');
  var summaryShipping = $('#summary-shipping');
  var summaryTotal = $('#summary-total');
  var deliveryNote = $('#delivery-note');

  var state = { tier: 'pro', price: 299, qty: 1 };
  var TIER_NAMES = { essential: 'Aura X1 Essential', pro: 'Aura X1 Pro', studio: 'Aura X1 Studio' };

  function deliveryDate() {
    var d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  }

  function renderSummary() {
    var addonsTotal = 0;
    addonBoxes.forEach(function (box) {
      if (box.checked) addonsTotal += parseInt(box.value, 10);
    });
    var unitTotal = state.price + addonsTotal;
    var total = unitTotal * state.qty;
    var shipping = total >= 150 || total === 0 ? 0 : 12;

    if (summaryModel) summaryModel.textContent = TIER_NAMES[state.tier] + ' × ' + state.qty;
    if (summaryModelPrice) summaryModelPrice.textContent = money(state.price * state.qty);
    if (summaryAddonsRow) {
      summaryAddonsRow.hidden = addonsTotal === 0;
      if (summaryAddonsPrice) summaryAddonsPrice.textContent = money(addonsTotal * state.qty);
    }
    if (summaryShipping) summaryShipping.textContent = shipping === 0 ? 'Free' : money(shipping);
    if (summaryTotal) summaryTotal.textContent = money(total + shipping);
    if (deliveryNote) {
      deliveryNote.textContent = 'Estimated delivery: ' + deliveryDate() +
        ' · 30-day free returns' + (shipping === 0 ? ' · Free shipping' : '');
    }
  }

  function selectTier(card) {
    tierCards.forEach(function (c) {
      c.classList.remove('selected');
      c.setAttribute('aria-checked', 'false');
    });
    card.classList.add('selected');
    card.setAttribute('aria-checked', 'true');
    state.tier = card.getAttribute('data-tier');
    state.price = parseInt(card.getAttribute('data-price'), 10);
    renderSummary();
  }

  tierCards.forEach(function (card) {
    card.addEventListener('click', function () { selectTier(card); });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectTier(card);
      }
    });
  });

  if (qtyMinus) qtyMinus.addEventListener('click', function () {
    if (state.qty > 1) { state.qty -= 1; if (qtyOutput) qtyOutput.textContent = String(state.qty); renderSummary(); }
  });
  if (qtyPlus) qtyPlus.addEventListener('click', function () {
    if (state.qty < 10) { state.qty += 1; if (qtyOutput) qtyOutput.textContent = String(state.qty); renderSummary(); }
  });
  addonBoxes.forEach(function (box) {
    box.addEventListener('change', renderSummary);
  });
  renderSummary();

  /* ---------------- FAQ accordion ---------------- */
  $$('.faq-item').forEach(function (item) {
    var btn = $('.faq-question', item);
    var answer = $('.faq-answer', item);
    if (!btn || !answer) return;
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      $$('.faq-item.open').forEach(function (openItem) {
        openItem.classList.remove('open');
        var openAnswer = $('.faq-answer', openItem);
        var openBtn = $('.faq-question', openItem);
        if (openAnswer) openAnswer.style.maxHeight = '0px';
        if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------------- Quote form ---------------- */
  var form = $('#quote-form');
  if (form) {
    var nameInput = $('#name');
    var emailInput = $('#email');
    var messageInput = $('#message');
    var nameError = $('#name-error');
    var emailError = $('#email-error');
    var messageError = $('#message-error');
    var successBox = $('#form-success');
    var refCode = $('#ref-code');

    function setError(input, errorEl, hasError) {
      if (!input || !errorEl) return;
      errorEl.hidden = !hasError;
      input.classList.toggle('invalid', hasError);
      if (hasError) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }

    [nameInput, emailInput, messageInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener('input', function () {
        input.classList.remove('invalid');
        input.removeAttribute('aria-invalid');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameOk = nameInput && nameInput.value.trim().length >= 2;
      var emailOk = emailInput && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput.value.trim());
      var messageOk = messageInput && messageInput.value.trim().length >= 10;

      setError(nameInput, nameError, !nameOk);
      setError(emailInput, emailError, !emailOk);
      setError(messageInput, messageError, !messageOk);

      if (!nameOk || !emailOk || !messageOk) {
        var firstInvalid = !nameOk ? nameInput : (!emailOk ? emailInput : messageInput);
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var ref = 'AURA-' + String(Math.floor(1000 + Math.random() * 9000));
      if (refCode) refCode.textContent = ref;
      if (successBox) successBox.hidden = false;
      form.reset();
      if (successBox) successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
})();
