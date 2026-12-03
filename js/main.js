(function () {
  function renderCategoryShowcase() {
    const grid = document.getElementById('categoriesGrid');
    const categories = window.IRONCORE_DATA?.categories;
    if (!grid || !Array.isArray(categories)) return;

    grid.innerHTML = categories
      .map(
        (cat) => `
          <a href="courses.html?program=${encodeURIComponent(cat.programId)}" class="category-card">
            <img
              src="${cat.image}"
              alt="${cat.alt}"
              class="category-card__img"
              loading="lazy"
            >
            <div class="category-card__top" aria-hidden="true">
              <span class="category-card__arrow">↗</span>
            </div>
            <div class="category-card__content">
              <h3 class="category-card__title">${cat.title}</h3>
              <p class="category-card__count">${cat.lessons}</p>
            </div>
          </a>
        `
      )
      .join('');
  }

  function buildWhatsAppUrl(programName) {
    const waConfig = window.IRONCORE_DATA?.whatsapp;
    const phone = waConfig?.phone || '6282231176180';
    const message =
      typeof waConfig?.buildMessage === 'function'
        ? waConfig.buildMessage(programName)
        : `Halo IRONCORE FITNESS CENTER, saya tertarik untuk mendaftar program ${programName}. Bisa informasikan lebih lanjut mengenai jadwal latihan, fasilitas, dan biaya pendaftarannya?`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  function renderVariantCard(variant) {
    const waHref = buildWhatsAppUrl(variant.title);
    return `
      <article class="course-card">
        <div class="course-card__media">
          <span class="course-card__badge">${variant.typeLabel}</span>
          <img src="${variant.image}" alt="${variant.alt}" loading="lazy">
        </div>
        <div class="course-card__body">
          <p class="course-card__meta">${variant.meta}</p>
          <h4 class="course-card__title">${variant.title}</h4>
          <p class="course-card__desc">${variant.description}</p>
          <div class="course-card__stats">
            <div class="course-stats-row">
              <div class="course-stat">
                <div class="course-stat__label">Pelajaran</div>
                <div class="course-stat__value">${variant.lessons}</div>
              </div>
              <div class="course-stat">
                <div class="course-stat__label">Sesi</div>
                <div class="course-stat__value">${variant.sessions}</div>
              </div>
              <div class="course-stat">
                <div class="course-stat__label">Rating</div>
                <div class="course-stat__value">${variant.rating}</div>
              </div>
            </div>
            <div class="course-card__footer">
              <span class="course-card__price">${variant.price}</span>
              <a href="course-detail.html?id=${encodeURIComponent(variant.id)}" class="btn btn--outline-light btn--xs">
                Pilih Jenis ↗
              </a>
            </div>
            <div class="course-card__actions">
              <button
                type="button"
                class="btn btn--primary course-card__btn"
                data-add-to-cart="${variant.id}"
                aria-label="Order program ${variant.title} ke keranjang"
              >
                Order Program +
              </button>
              <a
                href="${waHref}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn--outline-light course-card__btn"
                aria-label="Daftar program ${variant.title} via WhatsApp"
              >
                Daftar via WhatsApp →
              </a>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderProgramGroup(program) {
    return `
      <section class="program-group" id="program-${program.id}" aria-labelledby="title-${program.id}">
        <div class="program-group__header">
          <div>
            <div class="program-group__title-wrap">
              <span class="program-group__num">${program.number}</span>
              <h3 class="program-group__title" id="title-${program.id}">${program.title}</h3>
            </div>
            <p class="program-group__subtitle">${program.subtitle}</p>
          </div>
          <span class="program-group__count">${program.variants.length} Jenis Program</span>
        </div>

        <div class="courses-grid">
          ${program.variants.map(renderVariantCard).join('')}
        </div>
      </section>
    `;
  }

  function initProgramsSection() {
    const container = document.getElementById('programGroups');
    const filterBar = document.getElementById('programFilterBar');
    const programs = window.IRONCORE_DATA?.programs;
    if (!container || !Array.isArray(programs)) return;

    const params = new URLSearchParams(window.location.search);
    const initialProgram = params.get('program');
    const hasValidInitial = programs.some((p) => p.id === initialProgram);
    let activeProgram = hasValidInitial ? initialProgram : 'all';

    if (filterBar) {
      filterBar.innerHTML = [
        `<button type="button" class="filter-pill ${activeProgram === 'all' ? 'is-active' : ''}" data-program-filter="all">Semua (6 Program)</button>`,
        ...programs.map(
          (p) =>
            `<button type="button" class="filter-pill ${activeProgram === p.id ? 'is-active' : ''}" data-program-filter="${p.id}">${p.number} · ${p.shortLabel}</button>`
        ),
      ].join('');
    }

    const renderGroups = (selectedId) => {
      const list =
        selectedId === 'all'
          ? programs
          : programs.filter((program) => program.id === selectedId);
      container.innerHTML = list.map(renderProgramGroup).join('');

      container.querySelectorAll('[data-add-to-cart]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const variantId = btn.dataset.addToCart;
          if (variantId && window.IroncoreCart) {
            window.IroncoreCart.addItem(variantId, { openDrawer: true });
          }
        });
      });
    };

    filterBar?.querySelectorAll('[data-program-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeProgram = btn.dataset.programFilter || 'all';
        filterBar.querySelectorAll('[data-program-filter]').forEach((item) => {
          item.classList.toggle('is-active', item === btn);
        });
        renderGroups(activeProgram);
      });
    });

    renderGroups(activeProgram);
  }

  function initCourseDetailStub() {
    const detailContainer = document.getElementById('courseDetailStage');
    const programs = window.IRONCORE_DATA?.programs;
    if (!detailContainer || !Array.isArray(programs)) return;

    const params = new URLSearchParams(window.location.search);
    const variantId = params.get('id');

    let matchedProgram = programs[0];
    let matchedVariant = programs[0].variants[0];

    for (const program of programs) {
      const found = program.variants.find((v) => v.id === variantId);
      if (found) {
        matchedProgram = program;
        matchedVariant = found;
        break;
      }
    }

    const siblingLinks = matchedProgram.variants
      .map(
        (v) => `
          <a
            href="course-detail.html?id=${encodeURIComponent(v.id)}"
            class="filter-pill ${v.id === matchedVariant.id ? 'is-active' : ''}"
          >${v.typeLabel}: ${v.title}</a>
        `
      )
      .join('');

    const focusHtml = matchedVariant.focusPoints
      .map((point) => `<li>• ${point}</li>`)
      .join('');

    detailContainer.innerHTML = `
      <p class="eyebrow eyebrow--dark">
        <span class="eyebrow__dash" aria-hidden="true"></span>
        ${matchedProgram.number} · ${matchedProgram.title} · ${matchedVariant.typeLabel}
      </p>
      <h1 class="phase-stage__title">${matchedVariant.title}</h1>
      <p class="phase-stage__desc">${matchedVariant.description}</p>
      <p class="phase-stage__desc" style="margin-top: 12px; font-weight: 600;">
        ${matchedVariant.meta} · ${matchedVariant.lessons} Pelajaran · ${matchedVariant.sessions} Sesi · Rating ${matchedVariant.rating} · ${matchedVariant.price}
      </p>
      <ul style="margin: 18px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; color: var(--color-text-muted-dark);">
        ${focusHtml}
      </ul>

      <div style="margin-top: 28px;">
        <p class="eyebrow eyebrow--dark" style="margin-bottom: 12px;">Jenis Lain dalam ${matchedProgram.shortLabel}</p>
        <div class="filter-bar" style="margin-bottom: 0;">
          ${siblingLinks}
        </div>
      </div>

      <div class="detail-actions">
        <button
          type="button"
          class="btn btn--primary btn--sm"
          id="detailAddToCart"
          data-add-to-cart="${matchedVariant.id}"
        >
          Order Program +
        </button>
        <a
          href="${buildWhatsAppUrl(matchedVariant.title)}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn--outline-light btn--sm"
        >
          Daftar via WhatsApp →
        </a>
        <a href="index.html#program-${matchedProgram.id}" class="btn btn--dark">← Kembali ke ${matchedProgram.shortLabel}</a>
      </div>
    `;

    document.getElementById('detailAddToCart')?.addEventListener('click', () => {
      if (window.IroncoreCart) {
        window.IroncoreCart.addItem(matchedVariant.id, { openDrawer: true });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (typeof window.initIroncoreLayout === 'function') {
      window.initIroncoreLayout();
    }
    renderCategoryShowcase();
    initProgramsSection();
    initCourseDetailStub();
  });
})();
