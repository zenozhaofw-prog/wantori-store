class FacetFiltersForm extends HTMLElement {
  constructor() {
    super();
    this.onActiveFilterClick = this.onActiveFilterClick.bind(this);

    this.debouncedOnSubmit = debounce((event) => {
      this.onSubmitHandler(event);
    }, 350);

    const facetForm = this.querySelector('form');
    if (facetForm) {
      facetForm.addEventListener('input', this.debouncedOnSubmit.bind(this));
      facetForm.addEventListener('change', this.debouncedOnSubmit.bind(this));
    }

    const facetWrapper = this.querySelector('#FacetsWrapperDesktop');
    if (facetWrapper && typeof onKeyUpEscape === 'function') {
      facetWrapper.addEventListener('keyup', onKeyUpEscape);
    }
  }

  static setListeners() {
    const onHistoryChange = (event) => {
      const searchParams = event.state ? event.state.searchParams : FacetFiltersForm.searchParamsInitial;
      if (searchParams === FacetFiltersForm.searchParamsPrev) return;
      FacetFiltersForm.renderPage(searchParams, null, false);
    };
    window.addEventListener('popstate', onHistoryChange);

    // Close open desktop filter dropdowns when clicking outside
    document.addEventListener('click', (event) => {
      document.querySelectorAll('.wt-facet-drop[open]').forEach((details) => {
        if (!details.contains(event.target)) {
          details.removeAttribute('open');
        }
      });
    });

    // Top-Layer <dialog> Mobile Filter Drawer controls + Safari closedby fallback
    const getFilterDialog = () => document.querySelector('[data-wt-filter-dialog]');

    document.addEventListener('click', (event) => {
      const openBtn = event.target.closest('[data-wt-filter-open]');
      if (openBtn) {
        event.preventDefault();
        const dialog = getFilterDialog();
        if (dialog) {
          if (typeof dialog.showModal === 'function') {
            if (!dialog.open) dialog.showModal();
          } else {
            dialog.setAttribute('open', '');
          }
        }
        return;
      }

      const closeBtn = event.target.closest('[data-wt-filter-close]');
      if (closeBtn) {
        event.preventDefault();
        const dialog = closeBtn.closest('dialog') || getFilterDialog();
        if (dialog) {
          if (typeof dialog.close === 'function' && dialog.open) dialog.close();
          else dialog.removeAttribute('open');
        }
        return;
      }

      // Progressive Ajax "Load More" for collection grid
      const loadMoreBtn = event.target.closest('[data-wt-load-more]');
      if (loadMoreBtn) {
        event.preventDefault();
        FacetFiltersForm.handleLoadMore(loadMoreBtn);
      }
    });

    const filterDialog = getFilterDialog();
    if (filterDialog && !('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const r = filterDialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      filterDialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e);
      });
      filterDialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e) && filterDialog.open) filterDialog.close();
      });
    }
  }

  static async handleLoadMore(btn) {
    if (btn.classList.contains('is-loading')) return;
    const nextUrl = btn.getAttribute('href');
    if (!nextUrl) return;

    const labelEl = btn.querySelector('[data-wt-load-more-label]');
    const originalText = labelEl ? labelEl.textContent : '';
    btn.classList.add('is-loading');
    if (labelEl) labelEl.textContent = 'Loading…';

    try {
      const res = await fetch(nextUrl);
      if (!res.ok) throw new Error('Failed to load page');
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const newItems = doc.querySelectorAll('#product-grid > .wt-col-grid__item');
      const liveGrid = document.getElementById('product-grid');

      if (liveGrid && newItems.length) {
        newItems.forEach((item) => {
          liveGrid.appendChild(document.importNode(item, true));
        });
      }

      const newPagination = doc.querySelector('[data-wt-pagination]');
      const livePagination = document.querySelector('[data-wt-pagination]');
      if (livePagination) {
        if (newPagination && newPagination.querySelector('[data-wt-load-more]')) {
          livePagination.innerHTML = newPagination.innerHTML;
        } else {
          livePagination.remove();
        }
      }
    } catch (err) {
      btn.classList.remove('is-loading');
      if (labelEl) labelEl.textContent = originalText;
      window.location.href = nextUrl;
    }
  }

  static toggleActiveFacets(disable = true) {
    document.querySelectorAll('.js-facet-remove').forEach((element) => {
      element.classList.toggle('disabled', disable);
    });
  }

  static renderPage(searchParams, event, updateURLHash = true) {
    FacetFiltersForm.searchParamsPrev = searchParams;
    const sections = FacetFiltersForm.getSections();
    const gridCollection = document.getElementById('ProductGridContainer')?.querySelector('.collection');
    if (gridCollection) gridCollection.classList.add('loading');

    sections.forEach((section) => {
      const url = `${window.location.pathname}?section_id=${section.section}${searchParams ? '&' + searchParams : ''}`;
      const filterDataUrl = (element) => element.url === url;

      if (FacetFiltersForm.filterData.some(filterDataUrl)) {
        FacetFiltersForm.renderSectionFromCache(filterDataUrl, event);
      } else {
        FacetFiltersForm.renderSectionFromFetch(url, event);
      }
    });

    if (updateURLHash) FacetFiltersForm.updateURLHash(searchParams);
  }

  static renderSectionFromFetch(url, event) {
    fetch(url)
      .then((response) => response.text())
      .then((html) => {
        FacetFiltersForm.filterData = [...FacetFiltersForm.filterData, { html, url }];
        FacetFiltersForm.renderFilters(html, event);
        FacetFiltersForm.renderProductGridContainer(html);
        FacetFiltersForm.renderProductCount(html);
      });
  }

  static renderSectionFromCache(filterDataUrl, event) {
    const html = FacetFiltersForm.filterData.find(filterDataUrl).html;
    FacetFiltersForm.renderFilters(html, event);
    FacetFiltersForm.renderProductGridContainer(html);
    FacetFiltersForm.renderProductCount(html);
  }

  static renderProductGridContainer(html) {
    const parsed = new DOMParser().parseFromString(html, 'text/html');
    const source = parsed.getElementById('ProductGridContainer');
    const target = document.getElementById('ProductGridContainer');
    if (source && target) {
      target.innerHTML = source.innerHTML;
    }
  }

  static renderProductCount(html) {
    const parsed = new DOMParser().parseFromString(html, 'text/html');
    const sourceMob = parsed.getElementById('ProductCount');
    const sourceDesk = parsed.getElementById('ProductCountDesktop');
    const targetMob = document.getElementById('ProductCount');
    const targetDesk = document.getElementById('ProductCountDesktop');
    if (sourceMob && targetMob) targetMob.innerHTML = sourceMob.innerHTML;
    if (sourceDesk && targetDesk) targetDesk.innerHTML = sourceDesk.innerHTML;
  }

  static renderFilters(html, event) {
    const parsedHTML = new DOMParser().parseFromString(html, 'text/html');

    const facetDetailsElements = parsedHTML.querySelectorAll(
      '#FacetFiltersForm .js-filter, #FacetFiltersFormMobile .js-filter'
    );
    const matchesIndex = (element) => {
      const jsFilter = event && event.target ? event.target.closest('.js-filter') : undefined;
      return jsFilter ? element.dataset.index === jsFilter.dataset.index : false;
    };
    const facetsToRender = Array.from(facetDetailsElements).filter((element) => !matchesIndex(element));
    const countsToRender = Array.from(facetDetailsElements).find(matchesIndex);

    facetsToRender.forEach((element) => {
      const liveEl = document.querySelector(`.js-filter[data-index="${element.dataset.index}"]`);
      if (liveEl) liveEl.innerHTML = element.innerHTML;
    });

    FacetFiltersForm.renderActiveFacets(parsedHTML);
    FacetFiltersForm.renderAdditionalElements(parsedHTML);

    if (countsToRender && event && event.target) {
      FacetFiltersForm.renderCounts(countsToRender, event.target.closest('.js-filter'));
    }
  }

  static renderActiveFacets(html) {
    ['.active-facets-mobile', '.active-facets-desktop'].forEach((selector) => {
      const source = html.querySelector(selector);
      const target = document.querySelector(selector);
      if (source && target) {
        target.innerHTML = source.innerHTML;
        target.classList.toggle('is-empty', source.classList.contains('is-empty'));
      }
    });
    FacetFiltersForm.toggleActiveFacets(false);
  }

  static renderAdditionalElements(html) {
    ['.mobile-facets__open', '.mobile-facets__count'].forEach((selector) => {
      const source = html.querySelector(selector);
      const target = document.querySelector(selector);
      if (source && target) target.innerHTML = source.innerHTML;
    });

    // Keep desktop & mobile sort dropdowns in sync
    const newSort = html.querySelector('#SortBy')?.value;
    if (newSort) {
      const deskSort = document.getElementById('SortBy');
      const mobSort = document.getElementById('SortBy-mobile-bar');
      if (deskSort) deskSort.value = newSort;
      if (mobSort) mobSort.value = newSort;
    }
  }

  static renderCounts(source, target) {
    if (!source || !target) return;
    const targetSelected = target.querySelector('.facets__selected');
    const sourceSelected = source.querySelector('.facets__selected');
    if (sourceSelected && targetSelected) {
      targetSelected.outerHTML = sourceSelected.outerHTML;
    }
  }

  static updateURLHash(searchParams) {
    history.pushState(
      { searchParams },
      '',
      `${window.location.pathname}${searchParams ? '?'.concat(searchParams) : ''}`
    );
  }

  static getSections() {
    const gridEl = document.getElementById('product-grid');
    if (!gridEl) return [];
    return [{ section: gridEl.dataset.id }];
  }

  createSearchParams(form) {
    const formData = new FormData(form);
    return new URLSearchParams(formData).toString();
  }

  onSubmitHandler(event) {
    event.preventDefault();
    const activeForm = event.target.closest('form');
    if (!activeForm) return;

    if (activeForm.id === 'FacetSortFormMobile') {
      const deskSort = document.getElementById('SortBy');
      const mobSort = document.getElementById('SortBy-mobile-bar');
      if (deskSort && mobSort) deskSort.value = mobSort.value;
      const deskForm = document.getElementById('FacetFiltersForm');
      const params = deskForm ? this.createSearchParams(deskForm) : this.createSearchParams(activeForm);
      FacetFiltersForm.renderPage(params, event);
      return;
    }

    if (activeForm.id === 'FacetFiltersFormMobile') {
      const params = new URLSearchParams(new FormData(activeForm));
      const mobSort = document.getElementById('SortBy-mobile-bar');
      if (mobSort && mobSort.value) params.set('sort_by', mobSort.value);
      FacetFiltersForm.renderPage(params.toString(), event);
      return;
    }

    const searchParams = this.createSearchParams(activeForm);
    FacetFiltersForm.renderPage(searchParams, event);
  }

  onActiveFilterClick(event) {
    event.preventDefault();
    FacetFiltersForm.toggleActiveFacets();
    const href = event.currentTarget.href || '';
    const queryIndex = href.indexOf('?');
    const url = queryIndex === -1 ? '' : href.slice(queryIndex + 1);
    FacetFiltersForm.renderPage(url);
  }
}

FacetFiltersForm.filterData = [];
FacetFiltersForm.searchParamsInitial = window.location.search.slice(1);
FacetFiltersForm.searchParamsPrev = window.location.search.slice(1);
if (!customElements.get('facet-filters-form')) {
  customElements.define('facet-filters-form', FacetFiltersForm);
}
FacetFiltersForm.setListeners();

class PriceRange extends HTMLElement {
  constructor() {
    super();
    this.querySelectorAll('input').forEach((element) =>
      element.addEventListener('change', this.onRangeChange.bind(this))
    );
    this.setMinAndMaxValues();
  }

  onRangeChange(event) {
    this.adjustToValidValues(event.currentTarget);
    this.setMinAndMaxValues();
  }

  setMinAndMaxValues() {
    const inputs = this.querySelectorAll('input');
    if (inputs.length < 2) return;
    const minInput = inputs[0];
    const maxInput = inputs[1];
    if (maxInput.value) minInput.setAttribute('max', maxInput.value);
    if (minInput.value) maxInput.setAttribute('min', minInput.value);
    if (minInput.value === '') maxInput.setAttribute('min', 0);
  }

  adjustToValidValues(input) {
    const value = Number(input.value);
    const min = Number(input.getAttribute('min'));
    const max = Number(input.getAttribute('max'));
    if (input.value !== '' && value < min) input.value = min;
    if (input.value !== '' && max > 0 && value > max) input.value = max;
  }
}

if (!customElements.get('price-range')) {
  customElements.define('price-range', PriceRange);
}

class FacetRemove extends HTMLElement {
  constructor() {
    super();
    const facetLink = this.querySelector('a');
    if (!facetLink) return;
    facetLink.setAttribute('role', 'button');
    facetLink.addEventListener('click', this.closeFilter.bind(this));
    facetLink.addEventListener('keyup', (event) => {
      if (event.code.toUpperCase() === 'SPACE') {
        event.preventDefault();
        this.closeFilter(event);
      }
    });
  }

  closeFilter(event) {
    event.preventDefault();
    const form = this.closest('facet-filters-form') || document.querySelector('facet-filters-form');
    if (form) form.onActiveFilterClick(event);
  }
}

if (!customElements.get('facet-remove')) {
  customElements.define('facet-remove', FacetRemove);
}
