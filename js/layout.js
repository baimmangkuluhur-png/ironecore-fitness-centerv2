(function () {
  function getCurrentFile() {
    const path = window.location.pathname;
    const file = path.substring(path.lastIndexOf('/') + 1);
    return file === '' ? 'index.html' : file;
  }

  function renderAnnouncementBar(container, announcement) {
    if (!container || !announcement) return;

    const storageKey = `announcement_dismissed_${announcement.id}`;
    let isDismissed = false;
    try {
      isDismissed = sessionStorage.getItem(storageKey) === 'true';
    } catch (_) {
      isDismissed = false;
    }

    if (isDismissed) {
      container.hidden = true;
      return;
    }

    container.className = 'announcement-bar';
    container.setAttribute('role', 'region');
    container.setAttribute('aria-label', 'Pengumuman terbaru');
    container.innerHTML = `
      <div class="container announcement-bar__inner">
        <span class="announcement-bar__badge">${announcement.badge}</span>
        <p class="announcement-bar__text">${announcement.message}</p>
        <a href="${announcement.ctaHref}" class="announcement-bar__cta">
          <span>${announcement.ctaLabel}</span>
          <span aria-hidden="true">→</span>
        </a>
      </div>
      <button
        type="button"
        class="announcement-bar__close"
        id="announcementClose"
        aria-label="Tutup pengumuman"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    `;

    const closeBtn = document.getElementById('announcementClose');
    closeBtn?.addEventListener('click', () => {
      container.hidden = true;
      try {
        sessionStorage.setItem(storageKey, 'true');
      } catch (_) {
        // Ignore storage restrictions
      }
    });
  }

  function renderHeader(container, data) {
    if (!container || !data) return;

    const currentFile = getCurrentFile();
    const { brand, navigation, headerActions } = data;

    const desktopLinks = navigation
      .map((item) => {
        const isActive = item.href === currentFile;
        return `
          <a
            href="${item.href}"
            class="nav-desktop__link ${isActive ? 'is-active' : ''}"
            ${isActive ? 'aria-current="page"' : ''}
          >${item.label}</a>
        `;
      })
      .join('');

    const mobileLinks = navigation
      .map((item) => {
        const isActive = item.href === currentFile;
        return `
          <a
            href="${item.href}"
            class="mobile-drawer__link ${isActive ? 'is-active' : ''}"
            ${isActive ? 'aria-current="page"' : ''}
          >${item.label}</a>
        `;
      })
      .join('');

    container.className = 'site-header';
    container.innerHTML = `
      <div class="container site-header__inner">
        <a href="index.html" class="brand-wordmark" aria-label="${brand.fullName} Beranda">
          ${brand.name}<span class="brand-wordmark__dot">.</span>
        </a>

        <nav class="nav-desktop" aria-label="Navigasi Utama">
          ${desktopLinks}
        </nav>

        <div class="header-actions">
          <button
            type="button"
            class="cart-trigger"
            id="cartTrigger"
            aria-label="Buka keranjang program"
            aria-expanded="false"
            aria-controls="cartDrawer"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <span class="cart-trigger__label">Keranjang</span>
            <span class="cart-trigger__badge" id="cartBadge">0</span>
          </button>
          <a href="${headerActions.primaryCta.href}" class="btn btn--dark header-cta">${headerActions.primaryCta.label}</a>
          <button
            type="button"
            class="menu-toggle"
            id="menuToggle"
            aria-label="Buka menu navigasi"
            aria-expanded="false"
            aria-controls="mobileDrawer"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <line x1="4" y1="8" x2="20" y2="8"></line>
              <line x1="4" y1="16" x2="20" y2="16"></line>
            </svg>
          </button>
        </div>
      </div>
    `;

    // Render mobile drawer directly in body so sticky header backdrop-filter does not trap fixed overlay
    let drawer = document.getElementById('mobileDrawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'mobileDrawer';
      document.body.appendChild(drawer);
    }

    drawer.className = 'mobile-drawer';
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = `
      <div>
        <div class="mobile-drawer__top">
          <a href="index.html" class="brand-wordmark">
            ${brand.name}<span class="brand-wordmark__dot">.</span>
          </a>
          <button type="button" class="mobile-drawer__close" id="menuClose" aria-label="Tutup menu navigasi">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <nav class="mobile-drawer__nav" aria-label="Navigasi Mobile">
          ${mobileLinks}
        </nav>
      </div>

      <div class="mobile-drawer__actions">
        <a href="${headerActions.primaryCta.href}" class="btn btn--dark">${headerActions.primaryCta.label} →</a>
      </div>
    `;

    const menuToggle = document.getElementById('menuToggle');
    const menuClose = document.getElementById('menuClose');

    const setDrawerOpen = (isOpen) => {
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', String(!isOpen));
      menuToggle?.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    menuToggle?.addEventListener('click', () => setDrawerOpen(true));
    menuClose?.addEventListener('click', () => setDrawerOpen(false));
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });
  }

  function renderFooter(container, data) {
    if (!container || !data?.footer) return;

    const { brand, footer } = data;
    const colsHtml = footer.columns
      .map(
        (col) => `
          <div>
            <h3 class="footer-col__title">${col.title}</h3>
            <ul class="footer-col__list">
              ${col.links
                .map(
                  (link) =>
                    `<li><a href="${link.href}" class="footer-col__link">${link.label}</a></li>`
                )
                .join('')}
            </ul>
          </div>
        `
      )
      .join('');

    container.className = 'site-footer';
    container.innerHTML = `
      <div class="container">
        <div class="footer-top">
          <div>
            <a href="index.html" class="brand-wordmark brand-wordmark--light">
              ${brand.name}<span class="brand-wordmark__dot">.</span>
            </a>
            <p class="footer-brand__tagline">${brand.tagline}</p>
            <address class="footer-brand__address">${footer.address}</address>
            <a href="mailto:${footer.email}" class="footer-brand__email">${footer.email}</a>
          </div>
          ${colsHtml}
        </div>

        <div class="footer-newsletter">
          <div>
            <h3 class="footer-newsletter__title">Lebih kuat setiap minggu.</h3>
            <p class="footer-newsletter__desc">
              Dapatkan tips latihan, panduan nutrisi, dan jadwal kelas terbaru langsung di kotak masuk Anda.
            </p>
          </div>

          <div class="footer-newsletter__form-wrap">
            <form class="newsletter-form" id="newsletterForm" novalidate>
              <label for="newsletterEmail" class="sr-only">Alamat email Anda</label>
              <input
                type="email"
                id="newsletterEmail"
                class="newsletter-form__input"
                placeholder="nama@email.com"
                required
              >
              <button type="submit" class="btn btn--primary btn--sm">Subscribe →</button>
            </form>
            <p class="newsletter-feedback" id="newsletterFeedback" role="status" aria-live="polite"></p>
          </div>
        </div>

        <div class="footer-bottom">
          <p>${footer.copyright}</p>
          <p>${footer.locations}</p>
        </div>
      </div>
    `;

    const form = document.getElementById('newsletterForm');
    const emailInput = document.getElementById('newsletterEmail');
    const feedback = document.getElementById('newsletterFeedback');

    try {
      const savedEmail = localStorage.getItem('ironcore_newsletter_email');
      if (savedEmail && feedback) {
        feedback.textContent = `Terdaftar dengan ${savedEmail}.`;
      }
    } catch (_) {
      // Ignore storage errors
    }

    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = emailInput?.value.trim() || '';
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!isValid) {
        if (feedback) {
          feedback.textContent = 'Masukkan alamat email yang valid terlebih dahulu.';
        }
        emailInput?.focus();
        return;
      }

      try {
        localStorage.setItem('ironcore_newsletter_email', email);
      } catch (_) {
        // Ignore storage errors
      }

      if (feedback) {
        feedback.textContent = `Terima kasih! Update mingguan akan dikirim ke ${email}.`;
      }
      form.reset();
    });
  }

  const CART_STORAGE_KEY = 'ironcore_cart_v1';

  function parsePrice(priceText) {
    const digits = String(priceText || '').replace(/\D/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }

  function formatRupiah(amount) {
    return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
  }

  function findVariant(variantId, programs) {
    if (!Array.isArray(programs)) return null;
    for (const program of programs) {
      const variant = program.variants.find((item) => item.id === variantId);
      if (variant) {
        return { program, variant };
      }
    }
    return null;
  }

  function initCart(data) {
    const programs = data?.programs || [];
    const phone = data?.whatsapp?.phone || '6282231176180';

    const loadCart = () => {
      try {
        const raw = localStorage.getItem(CART_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(
          (entry) =>
            entry &&
            typeof entry.id === 'string' &&
            Number(entry.qty) > 0 &&
            findVariant(entry.id, programs)
        );
      } catch (_) {
        return [];
      }
    };

    let cartItems = loadCart();

    const saveCart = () => {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
      } catch (_) {
        // Ignore storage restrictions
      }
    };

    let backdrop = document.getElementById('cartBackdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'cartBackdrop';
      backdrop.className = 'cart-backdrop';
      document.body.appendChild(backdrop);
    }

    let drawer = document.getElementById('cartDrawer');
    if (!drawer) {
      drawer = document.createElement('aside');
      drawer.id = 'cartDrawer';
      drawer.className = 'cart-drawer';
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('aria-labelledby', 'cartDrawerTitle');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(drawer);
    }

    let customerName = '';

    const getDetailedItems = () =>
      cartItems
        .map((entry) => {
          const match = findVariant(entry.id, programs);
          if (!match) return null;
          const unitPrice = parsePrice(match.variant.price);
          return {
            id: entry.id,
            qty: Number(entry.qty),
            unitPrice,
            subtotal: unitPrice * Number(entry.qty),
            programTitle: match.program.shortLabel,
            variant: match.variant,
          };
        })
        .filter(Boolean);

    const buildCartWaUrl = (detailedItems, name) => {
      const lines = detailedItems.map(
        (item, index) =>
          `${index + 1}. ${item.variant.title} (${item.programTitle}) × ${item.qty} — ${formatRupiah(item.subtotal)}`
      );
      const total = detailedItems.reduce((sum, item) => sum + item.subtotal, 0);
      const buyerNote = name.trim() ? `\nNama Pemesan: ${name.trim()}` : '';
      const message = `Halo IRONCORE FITNESS CENTER, saya ingin order program latihan berikut:\n\n${lines.join('\n')}\n\nTotal Biaya: ${formatRupiah(total)}${buyerNote}\n\nMohon info jadwal dan langkah pendaftarannya.`;
      return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    };

    const updateBadge = () => {
      const badge = document.getElementById('cartBadge');
      const totalCount = cartItems.reduce((sum, item) => sum + Number(item.qty), 0);
      if (badge) {
        badge.textContent = String(totalCount);
        badge.classList.toggle('has-items', totalCount > 0);
      }
    };

    const openDrawer = () => {
      drawer.classList.add('is-open');
      backdrop.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      document.getElementById('cartTrigger')?.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };

    const closeDrawer = () => {
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      document.getElementById('cartTrigger')?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    const renderDrawer = () => {
      const detailedItems = getDetailedItems();
      const totalCount = detailedItems.reduce((sum, item) => sum + item.qty, 0);
      const totalAmount = detailedItems.reduce((sum, item) => sum + item.subtotal, 0);

      updateBadge();

      const bodyHtml =
        detailedItems.length === 0
          ? `
            <div class="cart-empty">
              <p class="cart-empty__title">Keranjang program masih kosong</p>
              <p class="cart-empty__desc">
                Pilih program latihan favorit Anda terlebih dahulu untuk melihat ringkasan jadwal dan total biaya.
              </p>
              <a href="courses.html" class="btn btn--dark btn--sm" id="cartBrowseLink">Jelajahi Program →</a>
            </div>
          `
          : `
            <ul class="cart-items">
              ${detailedItems
                .map(
                  (item) => `
                    <li class="cart-item">
                      <img src="${item.variant.image}" alt="${item.variant.alt}" class="cart-item__img">
                      <div class="cart-item__info">
                        <p class="cart-item__program">${item.programTitle} · ${item.variant.typeLabel}</p>
                        <h3 class="cart-item__title">${item.variant.title}</h3>
                        <p class="cart-item__meta">${item.variant.meta}</p>
                        <div class="cart-item__bottom">
                          <span class="cart-item__price">${formatRupiah(item.subtotal)}</span>
                          <div class="cart-qty">
                            <button type="button" class="cart-qty__btn" data-cart-dec="${item.id}" aria-label="Kurangi jumlah ${item.variant.title}">−</button>
                            <span class="cart-qty__val">${item.qty}</span>
                            <button type="button" class="cart-qty__btn" data-cart-inc="${item.id}" aria-label="Tambah jumlah ${item.variant.title}">+</button>
                            <button type="button" class="cart-item__remove" data-cart-remove="${item.id}" aria-label="Hapus ${item.variant.title}">Hapus</button>
                          </div>
                        </div>
                      </div>
                    </li>
                  `
                )
                .join('')}
            </ul>
          `;

      const footerHtml =
        detailedItems.length === 0
          ? ''
          : `
            <div class="cart-drawer__footer">
              <div class="cart-customer">
                <label for="cartCustomerName" class="cart-customer__label">Nama Lengkap (opsional)</label>
                <input
                  type="text"
                  id="cartCustomerName"
                  class="cart-customer__input"
                  placeholder="Contoh: Budi Santoso"
                  value="${customerName.replace(/"/g, '&quot;')}"
                >
              </div>

              <div class="cart-summary">
                <div>
                  <span class="cart-summary__label">Total (${totalCount} Program)</span>
                </div>
                <span class="cart-summary__total">${formatRupiah(totalAmount)}</span>
              </div>

              <div class="cart-checkout-actions">
                <a
                  href="${buildCartWaUrl(detailedItems, customerName)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  id="cartCheckoutWa"
                  class="btn btn--primary cart-checkout-btn"
                >
                  Order via WhatsApp →
                </a>
                <button type="button" class="btn btn--outline-light btn--xs" id="cartClearBtn">
                  Kosongkan Keranjang
                </button>
              </div>
            </div>
          `;

      drawer.innerHTML = `
        <div class="cart-drawer__header">
          <div>
            <p class="eyebrow eyebrow--dark">
              <span class="eyebrow__dash" aria-hidden="true"></span>
              Ringkasan Order
            </p>
            <h2 class="cart-drawer__title" id="cartDrawerTitle">Keranjang Program</h2>
          </div>
          <button type="button" class="mobile-drawer__close" id="cartCloseBtn" aria-label="Tutup keranjang">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div class="cart-drawer__body">
          ${bodyHtml}
        </div>

        ${footerHtml}
      `;

      document.getElementById('cartCloseBtn')?.addEventListener('click', closeDrawer);
      document.getElementById('cartBrowseLink')?.addEventListener('click', closeDrawer);
      document.getElementById('cartClearBtn')?.addEventListener('click', () => {
        cartItems = [];
        saveCart();
        renderDrawer();
      });

      const nameInput = document.getElementById('cartCustomerName');
      const waCheckoutLink = document.getElementById('cartCheckoutWa');
      nameInput?.addEventListener('input', (event) => {
        customerName = event.target.value;
        if (waCheckoutLink) {
          waCheckoutLink.href = buildCartWaUrl(detailedItems, customerName);
        }
      });

      drawer.querySelectorAll('[data-cart-inc]').forEach((btn) => {
        btn.addEventListener('click', () => api.updateQty(btn.dataset.cartInc, 1));
      });
      drawer.querySelectorAll('[data-cart-dec]').forEach((btn) => {
        btn.addEventListener('click', () => api.updateQty(btn.dataset.cartDec, -1));
      });
      drawer.querySelectorAll('[data-cart-remove]').forEach((btn) => {
        btn.addEventListener('click', () => api.removeItem(btn.dataset.cartRemove));
      });
    };

    const api = {
      addItem(variantId, options = { openDrawer: true }) {
        if (!findVariant(variantId, programs)) return false;
        const existing = cartItems.find((item) => item.id === variantId);
        if (existing) {
          existing.qty += 1;
        } else {
          cartItems.push({ id: variantId, qty: 1 });
        }
        saveCart();
        renderDrawer();
        if (options.openDrawer) {
          openDrawer();
        }
        return true;
      },
      updateQty(variantId, delta) {
        const index = cartItems.findIndex((item) => item.id === variantId);
        if (index === -1) return;
        const nextQty = Number(cartItems[index].qty) + delta;
        if (nextQty <= 0) {
          cartItems.splice(index, 1);
        } else {
          cartItems[index].qty = nextQty;
        }
        saveCart();
        renderDrawer();
      },
      removeItem(variantId) {
        cartItems = cartItems.filter((item) => item.id !== variantId);
        saveCart();
        renderDrawer();
      },
      clear() {
        cartItems = [];
        saveCart();
        renderDrawer();
      },
      getItems: getDetailedItems,
      getTotalCount: () => cartItems.reduce((sum, item) => sum + Number(item.qty), 0),
      getTotalPrice: () =>
        getDetailedItems().reduce((sum, item) => sum + item.subtotal, 0),
      open: openDrawer,
      close: closeDrawer,
    };

    document.getElementById('cartTrigger')?.addEventListener('click', openDrawer);
    backdrop.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });

    window.IroncoreCart = api;
    renderDrawer();
  }

  window.initIroncoreLayout = function () {
    const data = window.IRONCORE_DATA;
    if (!data) return;

    renderAnnouncementBar(document.getElementById('site-announcement'), data.announcement);
    renderHeader(document.getElementById('site-header'), data);
    renderFooter(document.getElementById('site-footer'), data);
    initCart(data);
  };
})();
