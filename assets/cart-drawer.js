class CartDrawer extends HTMLElement {
  constructor() {
    super();
    this.dialog = this.querySelector('[data-wt-cart-dialog]');
    this.isMutating = false;
    this.setupDialogLightDismissFallback();
    this.bindHeaderCartTrigger();
    this.bindDrawerActions();
  }

  setupDialogLightDismissFallback() {
    if (!this.dialog) return;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (event) => {
        const rect = this.dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };
      this.dialog.addEventListener('pointerdown', (event) => {
        pressedOutside = isOutside(event);
      });
      this.dialog.addEventListener('pointerup', (event) => {
        if (pressedOutside && isOutside(event) && this.dialog.open) {
          this.close();
        }
      });
    }
  }

  bindHeaderCartTrigger() {
    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('#cart-icon-bubble');
      if (!trigger) return;
      event.preventDefault();
      this.open(trigger);
    });

    document.addEventListener('keydown', (event) => {
      if (event.code !== 'Space') return;
      const trigger = event.target.closest('#cart-icon-bubble');
      if (!trigger) return;
      event.preventDefault();
      this.open(trigger);
    });
  }

  bindDrawerActions() {
    this.addEventListener('click', (event) => {
      const closeBtn = event.target.closest('[data-wt-cart-close]');
      if (closeBtn) {
        event.preventDefault();
        this.close();
        return;
      }

      const qtyBtn = event.target.closest('[data-wt-qty-btn]');
      if (qtyBtn) {
        event.preventDefault();
        const line = Number(qtyBtn.dataset.line);
        const qty = Math.max(0, Number(qtyBtn.dataset.qty));
        if (Number.isFinite(line) && line >= 1) {
          this.updateLineQuantity(line, qty);
        }
        return;
      }

      const removeBtn = event.target.closest('[data-wt-cart-remove]');
      if (removeBtn) {
        event.preventDefault();
        const line = Number(removeBtn.dataset.line);
        if (Number.isFinite(line) && line >= 1) {
          this.updateLineQuantity(line, 0);
        }
        return;
      }

      const upsellBtn = event.target.closest('[data-wt-upsell-add]');
      if (upsellBtn) {
        event.preventDefault();
        const variantId = upsellBtn.dataset.variantId;
        if (variantId) {
          this.addUpsellVariant(variantId, upsellBtn);
        }
      }
    });
  }

  open(triggeredBy) {
    if (triggeredBy) this.setActiveElement(triggeredBy);
    if (!this.dialog) return;

    if (typeof this.dialog.showModal === 'function') {
      if (!this.dialog.open) {
        this.dialog.showModal();
      }
    } else {
      this.dialog.setAttribute('open', '');
    }
  }

  close() {
    if (!this.dialog) return;
    if (typeof this.dialog.close === 'function') {
      if (this.dialog.open) this.dialog.close();
    } else {
      this.dialog.removeAttribute('open');
    }
  }

  setActiveElement(element) {
    this.activeElement = element;
  }

  getSectionsToRender() {
    return [
      {
        id: 'cart-drawer',
        selector: '#CartDrawerInner',
      },
      {
        id: 'cart-icon-bubble',
        selector: '.shopify-section',
      },
    ];
  }

  getSectionInnerHTML(html, selector = '.shopify-section') {
    if (!html) return null;
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const target = selector ? doc.querySelector(selector) : doc.body;
    return target ? target.innerHTML : null;
  }

  syncCartBadges(itemCount) {
    if (typeof itemCount !== 'number') return;
    document.querySelectorAll('[data-wt-cart-count]').forEach((badge) => {
      badge.dataset.count = String(itemCount);
      const numEl = badge.querySelector('span[aria-hidden="true"]');
      if (numEl) {
        numEl.textContent = itemCount < 100 ? String(itemCount) : '99+';
      } else {
        badge.textContent = String(itemCount);
      }
    });
  }

  showError(message) {
    const errEl = this.querySelector('#CartDrawer-CartErrors');
    if (!errEl) return;
    errEl.textContent = message || (window.cartStrings && window.cartStrings.error) || 'Could not update your bag.';
    errEl.hidden = false;
  }

  applySectionUpdates(sections, itemCount) {
    if (sections && sections['cart-drawer']) {
      const innerHTML = this.getSectionInnerHTML(sections['cart-drawer'], '#CartDrawerInner');
      const liveInner = this.querySelector('#CartDrawerInner');
      if (innerHTML !== null && liveInner) {
        liveInner.innerHTML = innerHTML;
      }
    }

    if (sections && sections['cart-icon-bubble']) {
      const bubbleHTML = this.getSectionInnerHTML(sections['cart-icon-bubble'], '.shopify-section');
      const liveBubble = document.getElementById('cart-icon-bubble');
      if (bubbleHTML !== null && liveBubble) {
        liveBubble.innerHTML = bubbleHTML;
      }
    }

    if (typeof itemCount === 'number') {
      this.classList.toggle('is-empty', itemCount === 0);
      this.syncCartBadges(itemCount);
    }
  }

  async refreshFromServer() {
    const [sectionsRes, cartRes] = await Promise.all([
      fetch(`${window.location.pathname}?sections=cart-drawer,cart-icon-bubble`),
      fetch('/cart.js'),
    ]);
    const sections = sectionsRes.ok ? await sectionsRes.json() : null;
    const cartData = cartRes.ok ? await cartRes.json() : null;
    this.applySectionUpdates(sections, cartData ? cartData.item_count : undefined);
  }

  renderContents(parsedState) {
    if (parsedState && parsedState.sections) {
      const count = typeof parsedState.item_count === 'number' ? parsedState.item_count : undefined;
      this.applySectionUpdates(parsedState.sections, count);
      if (typeof count !== 'number') {
        fetch('/cart.js')
          .then((r) => (r.ok ? r.json() : null))
          .then((c) => {
            if (c) {
              this.classList.toggle('is-empty', c.item_count === 0);
              this.syncCartBadges(c.item_count);
            }
          })
          .catch(() => {});
      }
      this.open();
    } else {
      this.refreshFromServer()
        .then(() => this.open())
        .catch(() => this.open());
    }
  }

  async updateLineQuantity(line, quantity) {
    if (this.isMutating) return;
    this.isMutating = true;

    const itemRow = this.querySelector(`[data-wt-cart-line="${line}"]`);
    if (itemRow) itemRow.classList.add('is-loading');

    try {
      const changeUrl = (window.routes && window.routes.cart_change_url) || '/cart/change';
      const res = await fetch(`${changeUrl}.js`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          line,
          quantity,
          sections: ['cart-drawer', 'cart-icon-bubble'],
          sections_url: window.location.pathname,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.status) {
        throw new Error(data.description || data.message || 'Could not update quantity.');
      }

      if (data.sections) {
        this.applySectionUpdates(data.sections, data.item_count);
      } else {
        await this.refreshFromServer();
      }
    } catch (err) {
      if (itemRow) itemRow.classList.remove('is-loading');
      this.showError(err.message);
    } finally {
      this.isMutating = false;
    }
  }

  async addUpsellVariant(variantId, btn) {
    if (this.isMutating) return;
    this.isMutating = true;

    const labelEl = btn ? btn.querySelector('[data-wt-upsell-label]') : null;
    if (btn) btn.disabled = true;
    if (labelEl) labelEl.textContent = 'Adding…';

    try {
      const addUrl = (window.routes && window.routes.cart_add_url) || '/cart/add';
      const res = await fetch(`${addUrl}.js`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          id: Number(variantId) || variantId,
          quantity: 1,
          sections: ['cart-drawer', 'cart-icon-bubble'],
          sections_url: window.location.pathname,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.status) {
        throw new Error(data.description || data.message || 'Could not add item.');
      }

      if (data.sections) {
        this.applySectionUpdates(data.sections);
        const cartRes = await fetch('/cart.js');
        if (cartRes.ok) {
          const cartJson = await cartRes.json();
          this.classList.toggle('is-empty', cartJson.item_count === 0);
          this.syncCartBadges(cartJson.item_count);
        }
      } else {
        await this.refreshFromServer();
      }
    } catch (err) {
      if (btn) btn.disabled = false;
      if (labelEl) labelEl.textContent = '+ Add';
      this.showError(err.message);
    } finally {
      this.isMutating = false;
    }
  }
}

if (!customElements.get('cart-drawer')) {
  customElements.define('cart-drawer', CartDrawer);
}
