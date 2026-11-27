(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Desktop Navigation Dropdowns (Button + aria-expanded + Hover Preview)
     ------------------------------------------------------------------------ */
  const initDesktopNav = () => {
    const navItems = document.querySelectorAll('[data-wt-nav-dropdown]');
    if (!navItems.length) return;

    const canHover = window.matchMedia('(hover: hover)').matches;

    const closeItem = (item) => {
      const trigger = item.querySelector('[data-wt-nav-trigger]');
      const panel = item.querySelector('[data-wt-nav-panel]');
      if (!trigger || !panel) return;
      trigger.setAttribute('aria-expanded', 'false');
      panel.hidden = true;
      item.dataset.hoverPreview = 'false';
    };

    const closeAllExcept = (exceptItem) => {
      navItems.forEach((item) => {
        if (item !== exceptItem) closeItem(item);
      });
    };

    navItems.forEach((item) => {
      const trigger = item.querySelector('[data-wt-nav-trigger]');
      const panel = item.querySelector('[data-wt-nav-panel]');
      if (!trigger || !panel) return;

      trigger.addEventListener('click', (event) => {
        const isOpen = trigger.getAttribute('aria-expanded') === 'true';
        if (item.dataset.hoverPreview === 'true' && isOpen) {
          event.preventDefault();
          item.dataset.hoverPreview = 'false';
          return;
        }
        closeAllExcept(item);
        const nextOpen = !isOpen;
        trigger.setAttribute('aria-expanded', String(nextOpen));
        panel.hidden = !nextOpen;
        item.dataset.hoverPreview = 'false';
      });

      if (canHover) {
        item.addEventListener('pointerenter', (event) => {
          if (event.pointerType === 'touch') return;
          if (trigger.getAttribute('aria-expanded') === 'true') return;
          closeAllExcept(item);
          trigger.setAttribute('aria-expanded', 'true');
          panel.hidden = false;
          item.dataset.hoverPreview = 'true';
        });

        item.addEventListener('pointerleave', (event) => {
          if (event.pointerType === 'touch') return;
          if (item.dataset.hoverPreview === 'true') {
            closeItem(item);
          }
        });
      }

      item.addEventListener('focusout', (event) => {
        if (event.relatedTarget && !item.contains(event.relatedTarget)) {
          closeItem(item);
        }
      });

      item.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          closeItem(item);
          trigger.focus();
        }
      });
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('[data-wt-nav-dropdown]')) {
        closeAllExcept(null);
      }
    });
  };

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const initMobileDrawer = () => {
    const openBtn = document.querySelector('[data-wt-mobile-open]');
    const drawer = document.querySelector('[data-wt-mobile-drawer]');
    if (!openBtn || !drawer) return;

    const closeBtns = drawer.querySelectorAll('[data-wt-mobile-close]');

    const openDrawer = () => {
      drawer.hidden = false;
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      const firstClose = drawer.querySelector('.wt-mobile-drawer__close');
      if (firstClose) firstClose.focus();
    };

    const closeDrawer = () => {
      drawer.hidden = true;
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      openBtn.focus();
    };

    openBtn.addEventListener('click', openDrawer);
    closeBtns.forEach((btn) => btn.addEventListener('click', closeDrawer));

    drawer.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeDrawer();
    });

    drawer.querySelectorAll('[data-wt-mobile-subtrigger]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const targetId = trigger.getAttribute('aria-controls');
        const sublist = targetId ? document.getElementById(targetId) : null;
        if (!sublist) return;
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        trigger.setAttribute('aria-expanded', String(!expanded));
        sublist.hidden = expanded;
      });
    });
  };

  /* ------------------------------------------------------------------------
     3. Mobile Announcement Bar Rotator
     ------------------------------------------------------------------------ */
  const initAnnouncementRotator = () => {
    const el = document.querySelector('[data-wt-announcement-rotator]');
    if (!el) return;
    let items = [];
    try {
      items = JSON.parse(el.dataset.messages || '[]');
    } catch (e) {
      items = [];
    }
    if (items.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let idx = 0;
    window.setInterval(() => {
      idx = (idx + 1) % items.length;
      el.textContent = items[idx];
    }, 4000);
  };

  /* ------------------------------------------------------------------------
     4. Wishlist State (localStorage + Header Badge Sync)
     ------------------------------------------------------------------------ */
  const initWishlist = () => {
    const STORAGE_KEY = 'wantori_wishlist_v1';
    const readList = () => {
      try {
        const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    };

    const writeList = (list) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      } catch (e) {
        // Ignore storage quota errors
      }
    };

    const syncUI = (list) => {
      document.querySelectorAll('[data-wt-wishlist-btn]').forEach((btn) => {
        const handle = btn.dataset.productHandle;
        const saved = handle ? list.includes(handle) : false;
        btn.setAttribute('aria-pressed', String(saved));
      });
      document.querySelectorAll('[data-wt-wishlist-count]').forEach((badge) => {
        badge.textContent = String(list.length);
        badge.dataset.count = String(list.length);
      });
    };

    syncUI(readList());

    document.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-wt-wishlist-btn]');
      if (!btn) return;
      event.preventDefault();
      const handle = btn.dataset.productHandle;
      if (!handle) return;
      const list = readList();
      const idx = list.indexOf(handle);
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        list.push(handle);
      }
      writeList(list);
      syncUI(list);
    });
  };

  /* ------------------------------------------------------------------------
     5. Ajax Quick Add for Unified Product Cards
     ------------------------------------------------------------------------ */
  const initQuickAdd = () => {
    document.addEventListener('submit', async (event) => {
      const form = event.target.closest('form[data-wt-quick-add]');
      if (!form) return;
      event.preventDefault();

      const btn = form.querySelector('[type="submit"]');
      const labelEl = btn ? btn.querySelector('[data-wt-btn-label]') : null;
      if (!btn || btn.disabled) return;

      const originalLabel = labelEl ? labelEl.textContent : btn.textContent;
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
      if (labelEl) labelEl.textContent = 'Adding to your bag…';

      const cartDrawer = document.querySelector('cart-drawer');
      const cartNotification = document.querySelector('cart-notification');
      const cartEl = cartDrawer || cartNotification;

      try {
        const formData = new FormData(form);
        if (cartEl && typeof cartEl.getSectionsToRender === 'function') {
          formData.append(
            'sections',
            cartEl.getSectionsToRender().map((section) => section.id).join(',')
          );
          formData.append('sections_url', window.location.pathname);
          if (typeof cartEl.setActiveElement === 'function') {
            cartEl.setActiveElement(document.activeElement);
          }
        }

        const addUrl = (window.routes && window.routes.cart_add_url) || '/cart/add';
        const res = await fetch(`${addUrl}.js`, {
          method: 'POST',
          headers: {
            Accept: 'application/javascript',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: formData
        });
        const data = await res.json();
        if (!res.ok || data.status) {
          throw new Error(data.description || 'Could not add item');
        }

        if (cartEl && typeof cartEl.renderContents === 'function') {
          cartEl.classList.remove('is-empty');
          cartEl.renderContents(data);
        } else {
          // Update header cart badge via /cart.js fallback
          const cartRes = await fetch('/cart.js');
          if (cartRes.ok) {
            const cartJson = await cartRes.json();
            document.querySelectorAll('[data-wt-cart-count]').forEach((badge) => {
              badge.textContent = String(cartJson.item_count);
              badge.dataset.count = String(cartJson.item_count);
            });
          }
        }

        if (labelEl) labelEl.textContent = 'Added to Your Bag';
        window.setTimeout(() => {
          if (labelEl) labelEl.textContent = originalLabel;
        }, 1600);
      } catch (err) {
        if (labelEl) labelEl.textContent = 'Try Again';
        window.setTimeout(() => {
          if (labelEl) labelEl.textContent = originalLabel;
        }, 1800);
      } finally {
        btn.disabled = false;
        btn.removeAttribute('aria-busy');
      }
    });
  };

  /* ------------------------------------------------------------------------
     6. Post-Interaction Form Validation (:user-invalid + ARIA sync)
     ------------------------------------------------------------------------ */
  const initFormValidation = () => {
    const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap();

    const linkError = (input, show) => {
      const errorId = input.dataset.error;
      if (!errorId) return;
      const ids = (input.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (show) ids.push(errorId);
      if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
      else input.removeAttribute('aria-describedby');
    };

    const syncField = (input) => {
      if (!input || !input.matches || !input.matches('.wt-input')) return;
      const invalid = supportsUserInvalid
        ? input.matches(':user-invalid')
        : !input.validity.valid;

      if (!supportsUserInvalid) {
        input.classList.toggle('user-invalid-fallback', invalid);
      }
      input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
      linkError(input, invalid);
    };

    document.querySelectorAll('.wt-input').forEach((el) => {
      if (!el.hasAttribute('aria-invalid')) el.setAttribute('aria-invalid', 'false');
    });

    document.addEventListener(
      'blur',
      (event) => {
        const input = event.target;
        if (!input || !input.matches || !input.matches('.wt-input')) return;
        const st = dirtyState.get(input) || { interacted: false, blurred: false };
        st.blurred = true;
        dirtyState.set(input, st);
        if (supportsUserInvalid || st.interacted) syncField(input);
      },
      true
    );

    document.addEventListener('input', (event) => {
      const input = event.target;
      if (!input || !input.matches || !input.matches('.wt-input')) return;
      const st = dirtyState.get(input) || { interacted: false, blurred: false };
      st.interacted = true;
      dirtyState.set(input, st);
      if (supportsUserInvalid || st.blurred) syncField(input);
    });

    document.addEventListener(
      'invalid',
      (event) => {
        const input = event.target;
        if (!input || !input.matches || !input.matches('.wt-input')) return;
        dirtyState.set(input, { interacted: true, blurred: true });
        syncField(input);
      },
      true
    );
  };

  /* ------------------------------------------------------------------------
     7. Before / After Interactive Comparison Slider (Native Range + Touch)
     ------------------------------------------------------------------------ */
  const initBeforeAfter = () => {
    document.querySelectorAll('[data-wt-compare]').forEach((stage) => {
      const range = stage.querySelector('[data-wt-compare-range]');
      if (!range) return;

      const sync = () => {
        const val = Math.min(100, Math.max(0, Number(range.value) || 50));
        stage.style.setProperty('--compare-pos', `${val}%`);
        range.style.setProperty('--attr-min', range.min || 0);
        range.style.setProperty('--attr-max', range.max || 100);
        range.style.setProperty('--control-value', val);
        range.setAttribute('aria-valuetext', `${Math.round(val)}% before, ${Math.round(100 - val)}% after`);
      };

      sync();
      range.addEventListener('input', sync);
      range.addEventListener('change', sync);
    });
  };

  /* ------------------------------------------------------------------------
     8. Marquee Strip Pause/Play & Nudge Controls (WCAG 2.2.2)
     ------------------------------------------------------------------------ */
  const initMarquee = () => {
    document.querySelectorAll('[data-wt-marquee]').forEach((root) => {
      const toggleBtn = root.querySelector('[data-wt-marquee-toggle]');
      const viewport = root.querySelector('[data-wt-marquee-viewport]');
      const prevBtn = root.querySelector('[data-wt-marquee-prev]');
      const nextBtn = root.querySelector('[data-wt-marquee-next]');

      if (toggleBtn) {
        const pauseLabel = toggleBtn.dataset.pauseLabel || 'Pause promotions';
        const playLabel = toggleBtn.dataset.playLabel || 'Play promotions';
        const iconPause = toggleBtn.querySelector('[data-icon-pause]');
        const iconPlay = toggleBtn.querySelector('[data-icon-play]');

        const syncToggle = (paused) => {
          root.classList.toggle('is-paused', paused);
          toggleBtn.setAttribute('aria-label', paused ? playLabel : pauseLabel);
          toggleBtn.setAttribute('title', paused ? playLabel : pauseLabel);
          if (iconPause) iconPause.hidden = paused;
          if (iconPlay) iconPlay.hidden = !paused;
        };

        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) syncToggle(true);

        toggleBtn.addEventListener('click', () => {
          const nextPaused = !root.classList.contains('is-paused');
          syncToggle(nextPaused);
        });
      }

      if (viewport && prevBtn && nextBtn) {
        const nudge = (dir) => {
          root.classList.add('is-paused');
          viewport.scrollBy({ left: dir * 240, behavior: 'smooth' });
        };
        prevBtn.addEventListener('click', () => nudge(-1));
        nextBtn.addEventListener('click', () => nudge(1));
      }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    initDesktopNav();
    initMobileDrawer();
    initAnnouncementRotator();
    initWishlist();
    initQuickAdd();
    initFormValidation();
    initBeforeAfter();
    initMarquee();
  });
})();
