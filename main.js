// Smoke & Patty — burger joint fictício (projeto de portfólio)

// Número de WhatsApp FICTÍCIO, no formato internacional (55 + DDD + número).
// Troque aqui para usar um número de verdade; todos os botões e o pedido usam esta constante.
const WHATSAPP_NUMBER = '5511900000000';

const whatsappUrl = (message) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Bom dia';
  if (hour >= 12 && hour < 18) return 'Boa tarde';
  return 'Boa noite';
};

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     Hero: o burger se abre conforme a rolagem (vídeo controlado pelo scroll)
     ------------------------------------------------------------------ */
  const video = document.getElementById('hero-video');
  const heroWrapper = document.getElementById('hero-wrapper');

  if (video && heroWrapper) {
    const hero = heroWrapper.querySelector('.hero');
    const tags = heroWrapper.querySelectorAll('.hero-tag');
    const hint = document.getElementById('scroll-hint');

    video.pause();

    const clamp01 = (n) => Math.max(0, Math.min(1, n));

    // Progresso da rolagem dentro do wrapper, de 0 (fechado) a 1 (aberto)
    const getScrollProgress = () => {
      const rect = heroWrapper.getBoundingClientRect();
      const totalScroll = heroWrapper.offsetHeight - hero.offsetHeight;
      if (totalScroll <= 0) return 0;
      return clamp01(-rect.top / totalScroll);
    };

    const applyProgress = (progress) => {
      heroWrapper.style.setProperty('--p', progress.toFixed(3));

      tags.forEach((tag) => {
        tag.classList.toggle('is-on', progress >= parseFloat(tag.dataset.at));
      });
      if (hint) hint.classList.toggle('is-hidden', progress > 0.04);

      if (video.duration) {
        const targetTime = progress * video.duration;
        if (!video.seeking && Math.abs(video.currentTime - targetTime) > 0.02) {
          video.currentTime = targetTime;
        }
      }
    };

    if (reduceMotion) {
      // Sem animação: mostra o burger já aberto
      tags.forEach((tag) => tag.classList.add('is-on'));
      const showOpen = () => {
        if (video.duration) video.currentTime = video.duration * 0.97;
      };
      if (video.readyState >= 1) showOpen();
      else video.addEventListener('loadedmetadata', showOpen);
    } else {
      let current = getScrollProgress();
      let target = current;
      let running = false;

      // Suaviza o caminho até o ponto alvo para evitar pulos
      const loop = () => {
        current += (target - current) * 0.2;
        if (Math.abs(target - current) < 0.0008) current = target;
        applyProgress(current);
        if (current !== target) requestAnimationFrame(loop);
        else running = false;
      };

      const update = () => {
        target = getScrollProgress();
        if (!running) {
          running = true;
          requestAnimationFrame(loop);
        }
      };

      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      video.addEventListener('loadedmetadata', update);
      applyProgress(current);
    }
  }

  /* ------------------------------------------------------------------
     Menu mobile
     ------------------------------------------------------------------ */
  const mobileToggle = document.querySelector('.mobile-menu-toggle');
  const navMenu = document.querySelector('.nav-desktop');

  const setMobileMenu = (open) => {
    if (!mobileToggle || !navMenu) return;
    mobileToggle.classList.toggle('active', open);
    navMenu.classList.toggle('active', open);
    mobileToggle.setAttribute('aria-expanded', String(open));
    mobileToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => setMobileMenu(!navMenu.classList.contains('active')));

    document.querySelectorAll('.nav-link, .nav-desktop .btn').forEach((link) => {
      link.addEventListener('click', () => {
        if (navMenu.classList.contains('active')) setMobileMenu(false);
      });
    });
  }

  /* ------------------------------------------------------------------
     Header ao rolar
     ------------------------------------------------------------------ */
  const header = document.querySelector('.header');
  window.addEventListener(
    'scroll',
    () => header.classList.toggle('scrolled', window.scrollY > 50),
    { passive: true }
  );

  /* ------------------------------------------------------------------
     Animação de entrada (reveal)
     ------------------------------------------------------------------ */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    document.querySelectorAll('.card, .section-title, .about-text').forEach((el) => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------
     Carrossel de avaliações
     ------------------------------------------------------------------ */
  const track = document.querySelector('.carousel-track');
  const prevBtn = document.querySelector('.carousel-btn.prev');
  const nextBtn = document.querySelector('.carousel-btn.next');

  if (track && prevBtn && nextBtn) {
    const step = () => track.querySelector('.review-card').offsetWidth + 30; // 30 = gap
    prevBtn.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    nextBtn.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  }

  /* ------------------------------------------------------------------
     Carrinho
     ------------------------------------------------------------------ */
  let cart = [];

  const cartToggleBtn = document.getElementById('cart-toggle');
  const cartSidebar = document.getElementById('cart-sidebar');
  const closeCartBtn = document.getElementById('close-cart');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartBadge = document.getElementById('cart-badge');
  const cartItemsContainer = document.getElementById('cart-items');
  const checkoutBtn = document.getElementById('checkout-btn');
  const checkoutModal = document.getElementById('checkout-modal');
  const closeCheckoutModal = document.getElementById('close-checkout-modal');
  const checkoutForm = document.getElementById('checkout-form');
  const addButtons = document.querySelectorAll('.btn-add-cart');
  const modal = document.getElementById('product-modal');
  const closeModal = document.getElementById('close-product-modal');

  let lastFocused = null;

  const setCart = (open) => {
    cartSidebar.classList.toggle('active', open);
    cartOverlay.classList.toggle('active', open);
    if (open) {
      lastFocused = document.activeElement;
      closeCartBtn.focus();
    } else if (lastFocused) {
      lastFocused.focus();
      lastFocused = null;
    }
  };

  const setOverlay = (el, open, focusTarget) => {
    el.classList.toggle('active', open);
    if (open) {
      lastFocused = document.activeElement;
      if (focusTarget) focusTarget.focus();
    } else if (lastFocused) {
      lastFocused.focus();
      lastFocused = null;
    }
  };

  if (cartToggleBtn) cartToggleBtn.addEventListener('click', () => setCart(true));
  if (closeCartBtn) closeCartBtn.addEventListener('click', () => setCart(false));
  if (cartOverlay) cartOverlay.addEventListener('click', () => setCart(false));

  const updateCartUI = () => {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadge.textContent = totalItems;
    cartToggleBtn.setAttribute('aria-label', `Abrir carrinho (${totalItems} ${totalItems === 1 ? 'item' : 'itens'})`);

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p class="empty-cart">Sua cesta está vazia.</p>';
      checkoutBtn.disabled = true;
      return;
    }

    checkoutBtn.disabled = false;
    cartItemsContainer.innerHTML = cart
      .map(
        (item, index) => `
        <div class="cart-item">
          <div class="cart-item-info">
            <h4>${escapeHtml(item.name)}</h4>
            <span class="text-muted">Quantidade: ${item.quantity}</span>
          </div>
          <div class="cart-item-controls">
            <button type="button" class="cart-item-btn btn-minus" data-index="${index}" aria-label="Diminuir ${escapeHtml(item.name)}">-</button>
            <span>${item.quantity}</span>
            <button type="button" class="cart-item-btn btn-plus" data-index="${index}" aria-label="Aumentar ${escapeHtml(item.name)}">+</button>
          </div>
        </div>`
      )
      .join('');
  };

  // Botões + e - do carrinho (delegação de eventos)
  cartItemsContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.cart-item-btn');
    if (!btn) return;
    const index = Number(btn.dataset.index);
    if (btn.classList.contains('btn-plus')) {
      cart[index].quantity++;
    } else if (cart[index].quantity > 1) {
      cart[index].quantity--;
    } else {
      cart.splice(index, 1);
    }
    updateCartUI();
  });

  const showToast = (message) => {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      if (container.contains(toast)) container.removeChild(toast);
    }, 2300);
  };

  const addToCart = (name, quantity = 1) => {
    const existingItem = cart.find((item) => item.name === name);
    if (existingItem) existingItem.quantity += quantity;
    else cart.push({ name, quantity });
    showToast(`${name} adicionado!`);
    updateCartUI();
  };

  addButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation(); // não abre o modal ao clicar direto no botão
      addToCart(btn.dataset.name);
    });
  });

  /* ------------------------------------------------------------------
     Modal de produto (cards no celular)
     ------------------------------------------------------------------ */
  const cards = document.querySelectorAll('.menu-item.card');
  const mobileQuery = window.matchMedia('(max-width: 768px)');
  let currentModalProduct = '';
  let currentModalQty = 1;
  const modalQty = document.getElementById('modal-quantity');

  if (modal) {
    const openProduct = (card) => {
      const name = card.querySelector('.item-name').textContent;
      const desc = card.querySelector('.item-desc').textContent;
      const imgEl = card.querySelector('.menu-item-image');

      const modalImg = document.getElementById('modal-product-img');
      modalImg.src = imgEl.src;
      modalImg.alt = imgEl.alt;
      document.getElementById('modal-product-title').textContent = name;
      document.getElementById('modal-product-desc').textContent = desc;

      currentModalProduct = name;
      currentModalQty = 1;
      modalQty.textContent = currentModalQty;

      setOverlay(modal, true, closeModal);
    };

    cards.forEach((card) => {
      card.addEventListener('click', () => {
        if (mobileQuery.matches) openProduct(card); // só abre o modal no celular
      });
      card.addEventListener('keydown', (e) => {
        if (mobileQuery.matches && e.target === card && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          openProduct(card);
        }
      });
    });

    // No celular os cards viram "botões" acessíveis por teclado
    const syncCardRole = () => {
      cards.forEach((card) => {
        if (mobileQuery.matches) {
          card.setAttribute('tabindex', '0');
          card.setAttribute('role', 'button');
        } else {
          card.removeAttribute('tabindex');
          card.removeAttribute('role');
        }
      });
    };
    syncCardRole();
    mobileQuery.addEventListener('change', syncCardRole);

    closeModal.addEventListener('click', () => setOverlay(modal, false));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) setOverlay(modal, false);
    });

    document.getElementById('modal-btn-minus').addEventListener('click', () => {
      if (currentModalQty > 1) {
        currentModalQty--;
        modalQty.textContent = currentModalQty;
      }
    });

    document.getElementById('modal-btn-plus').addEventListener('click', () => {
      currentModalQty++;
      modalQty.textContent = currentModalQty;
    });

    document.getElementById('modal-btn-add').addEventListener('click', () => {
      addToCart(currentModalProduct, currentModalQty);
      setOverlay(modal, false);
    });
  }

  /* ------------------------------------------------------------------
     Finalizar pedido: envia o carrinho pelo WhatsApp
     ------------------------------------------------------------------ */
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0 || !checkoutModal) return;
      setOverlay(checkoutModal, true, document.getElementById('checkout-bairro'));
    });
  }

  if (closeCheckoutModal) {
    closeCheckoutModal.addEventListener('click', () => setOverlay(checkoutModal, false));
  }

  if (checkoutModal) {
    checkoutModal.addEventListener('click', (e) => {
      if (e.target === checkoutModal) setOverlay(checkoutModal, false);
    });
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (cart.length === 0) return;

      const bairro = document.getElementById('checkout-bairro').value.trim();
      const rua = document.getElementById('checkout-rua').value.trim();
      const complemento = document.getElementById('checkout-complemento').value.trim();
      const obs = document.getElementById('checkout-obs').value.trim();

      let message = `Olá, ${getGreeting()}! Gostaria de fazer o seguinte pedido:\n\n`;

      cart.forEach((item) => {
        message += `- ${item.quantity}x ${item.name}\n`;
      });

      if (obs) {
        message += `\n*Observações:*\n${obs}\n`;
      }

      if (bairro || rua || complemento) {
        message += `\n*Endereço de Entrega:*\n`;
        if (bairro) message += `Bairro: ${bairro}\n`;
        if (rua) message += `Rua: ${rua}\n`;
        if (complemento) message += `Complemento: ${complemento}\n`;
      }

      message += `\nAguardo as instruções para envio e pagamento.`;

      window.open(whatsappUrl(message), '_blank', 'noopener');
      setOverlay(checkoutModal, false);
    });
  }

  /* ------------------------------------------------------------------
     Botões "Pedir via WhatsApp"
     ------------------------------------------------------------------ */
  document.querySelectorAll('.btn-whatsapp-dynamic').forEach((btn) => {
    btn.href = whatsappUrl(`Olá, ${getGreeting()}! Gostaria de fazer um pedido.`);
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.open(whatsappUrl(`Olá, ${getGreeting()}! Gostaria de fazer um pedido.`), '_blank', 'noopener');
    });
  });

  /* ------------------------------------------------------------------
     Tecla Esc fecha menu, carrinho e modais
     ------------------------------------------------------------------ */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (checkoutModal && checkoutModal.classList.contains('active')) setOverlay(checkoutModal, false);
    else if (modal && modal.classList.contains('active')) setOverlay(modal, false);
    else if (cartSidebar.classList.contains('active')) setCart(false);
    else if (navMenu && navMenu.classList.contains('active')) setMobileMenu(false);
  });
});
