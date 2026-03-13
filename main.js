(function () {
  'use strict';

  // Menu mobile : ouvrir/fermer en CSS (checkbox), fermer au clic lien + bloquer le scroll
  var navCheck = document.getElementById('nav-check');
  var navLinks = document.querySelector('.nav-links');

  if (navCheck) {
    navCheck.addEventListener('change', function () {
      document.body.style.overflow = this.checked ? 'hidden' : '';
    });
  }
  if (navCheck && navLinks) {
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navCheck.checked = false;
        document.body.style.overflow = '';
      });
    });
  }

  // Header au scroll
  var header = document.querySelector('.header');
  if (header) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 80) {
        header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.2)';
      } else {
        header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
      }
    });
  }

  // Animation des statistiques
  var stats = document.querySelectorAll('.stat-num');
  var animated = false;

  function animateValue(el, end, duration) {
    var start = 0;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var easeOut = 1 - Math.pow(1 - progress, 2);
      var current = Math.floor(easeOut * end);
      el.textContent = current;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = end;
      }
    }

    window.requestAnimationFrame(step);
  }

  function throttle(func, wait) {
    var time = Date.now();
    return function() {
      if ((time + wait - Date.now()) < 0) {
        func();
        time = Date.now();
      }
    }
  }

  function checkStats() {
    var sectionClub = document.querySelector('.section-club');
    if (!sectionClub || animated) return;
    var rect = sectionClub.getBoundingClientRect();
    if (rect.top < window.innerHeight - 100) {
      animated = true;
      stats.forEach(function (stat) {
        var target = parseInt(stat.getAttribute('data-target'), 10);
        animateValue(stat, target, 1500);
      });
    }
  }

  window.addEventListener('scroll', throttle(checkStats, 100));
  window.addEventListener('load', checkStats);

  // Formulaire de contact
  var form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var originalText = btn.textContent;
      btn.textContent = 'Envoi...';
      btn.disabled = true;

      setTimeout(function () {
        btn.textContent = 'Message envoyé ! Hala Madrid';
        btn.style.background = '#006233';
        form.reset();
        setTimeout(function () {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      }, 800);
    });
  }

  // Onglets Vue 3D / Vue 2D (plan stade)
  var stadiumTabs = document.querySelectorAll('.stadium-tab');
  var stadium3dWrapper = document.querySelector('.stadium-view-3d-wrapper');
  var stadium2dWrapper = document.querySelector('.stadium-view-2d-wrapper');
  if (stadiumTabs.length && stadium3dWrapper && stadium2dWrapper) {
    stadiumTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var view = this.getAttribute('data-view');
        stadiumTabs.forEach(function (t) {
          t.classList.toggle('active', t === tab);
          t.setAttribute('aria-pressed', t === tab ? 'true' : 'false');
        });
        if (view === '3d') {
          stadium3dWrapper.setAttribute('data-visible', 'true');
          stadium2dWrapper.setAttribute('data-visible', 'false');
        } else {
          stadium3dWrapper.setAttribute('data-visible', 'false');
          stadium2dWrapper.setAttribute('data-visible', 'true');
        }
      });
    });
  }

  // ==== Payment Page Logic ====
  var paymentForm = document.getElementById('paymentForm');
  var ticketQty = document.getElementById('ticket-qty');
  var totalPrice = document.getElementById('total-price');
  var btnText = document.querySelector('.btn-text');
  
  // Update price based on quantity
  if (ticketQty && totalPrice && btnText) {
    var pricePerTicket = 150;
    ticketQty.addEventListener('change', function() {
      var total = parseInt(this.value, 10) * pricePerTicket;
      totalPrice.textContent = total + ' €';
      btnText.textContent = 'Payer ' + total + ' €';
    });
  }

  // Credit Card Formatting
  var cardNumber = document.getElementById('cardNumber');
  if (cardNumber) {
    cardNumber.addEventListener('input', function (e) {
      var value = e.target.value.replace(/\D/g, '');
      var formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1 ');
      e.target.value = formattedValue.substring(0, 19);
    });
  }

  // Expiry Date Formatting
  var cardExpiry = document.getElementById('cardExpiry');
  if (cardExpiry) {
    cardExpiry.addEventListener('input', function (e) {
      var value = e.target.value.replace(/\D/g, '');
      if (value.length > 2) {
        e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
      } else {
        e.target.value = value;
      }
    });
  }

  // Simulate payment processing
  if (paymentForm) {
    paymentForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      var btn = paymentForm.querySelector('.payment-btn');
      var loader = paymentForm.querySelector('.btn-loader');
      var text = paymentForm.querySelector('.btn-text');
      
      // Show loading state
      btn.style.pointerEvents = 'none';
      btn.style.opacity = '0.8';
      text.style.display = 'none';
      loader.style.display = 'inline-block';
      
      // Simulate API call delay
      setTimeout(function() {
        // Hide form fields
        var formGroups = paymentForm.querySelectorAll('.form-group, .form-section-title, .card-element-container, .payment-actions');
        formGroups.forEach(function(el) {
          el.style.display = 'none';
        });
        
        // Show success message
        var successMsg = document.getElementById('payment-success');
        if (successMsg) {
          successMsg.style.display = 'block';
        }
      }, 2000); // 2 second fake delay
    });
  }

  // Simple Cart Logic for the Boutique
  const addCartBtns = document.querySelectorAll('.btn-add-cart');
  addCartBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      const productId = this.getAttribute('data-id');
      const productName = this.parentElement.querySelector('.product-name').innerText;
      
      // Visual feedback
      const originalText = this.innerText;
      this.innerText = 'Ajouté ! ✓';
      this.classList.add('added');
      this.disabled = true;
      
      setTimeout(() => {
        this.innerText = originalText;
        this.classList.remove('added');
        this.disabled = false;
      }, 2000);
      
      console.log(`Produit ajouté : ${productName} (ID: ${productId})`);
    });
  });

})();
