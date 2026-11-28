(() => {
  'use strict';

  const formatMoneyCents = (cents, currencySymbol = '$') => {
    const num = (Number(cents) || 0) / 100;
    return `${currencySymbol}${num.toFixed(2)}`;
  };

  const initPdpController = () => {
    document.querySelectorAll('[data-wt-pdp]').forEach((root) => {
      if (root.dataset.wtBound === 'true') return;
      root.dataset.wtBound = 'true';

      const variantsScript = root.querySelector('[data-wt-pdp-variants]');
      let variants = [];
      try {
        variants = JSON.parse(variantsScript ? variantsScript.textContent : '[]');
      } catch (e) {
        variants = [];
      }

      const currencySymbol = root.dataset.currencySymbol || '$';
      const variantInput = root.querySelector('[data-wt-variant-id]');
      const qtyInput = root.querySelector('[data-wt-qty-input]');
      const qtyValEl = root.querySelector('[data-wt-qty-val]');
      const priceEl = root.querySelector('[data-wt-pdp-price]');
      const compareEl = root.querySelector('[data-wt-pdp-compare]');
      const saveEl = root.querySelector('[data-wt-pdp-save]');
      const addBtn = root.querySelector('[data-wt-pdp-submit]');
      const addLabel = addBtn ? addBtn.querySelector('[data-wt-btn-label]') : null;
      const optionBtns = Array.from(root.querySelectorAll('[data-wt-option-btn]'));

      const getSelectedOptions = () => {
        const selected = {};
        optionBtns.forEach((btn) => {
          if (btn.getAttribute('aria-pressed') === 'true') {
            selected[Number(btn.dataset.optionPosition)] = btn.dataset.optionValue;
          }
        });
        return [selected[1], selected[2], selected[3]].filter((v) => v !== undefined);
      };

      const findVariant = (selectedOpts) => {
        if (!variants.length) return null;
        if (!selectedOpts.length) {
          const currentId = variantInput ? Number(variantInput.value) : null;
          return variants.find((v) => v.id === currentId) || variants[0];
        }
        return (
          variants.find((v) =>
            selectedOpts.every((val, idx) => v.options && v.options[idx] === val)
          ) || null
        );
      };

      const syncOptionAvailability = (selectedOpts) => {
        if (!optionBtns.length || !variants.length) return;
        optionBtns.forEach((btn) => {
          const pos = Number(btn.dataset.optionPosition) - 1;
          const candidateVal = btn.dataset.optionValue;
          const testOpts = [...selectedOpts];
          testOpts[pos] = candidateVal;
          const match = variants.find((v) =>
            testOpts.every((val, idx) => val === undefined || (v.options && v.options[idx] === val))
          );
          const isAvailable = Boolean(match && match.available);
          btn.classList.toggle('is-unavailable', !isAvailable);
        });
      };

      let activeVariant = findVariant(getSelectedOptions());

      const renderBuyState = (updateUrl = false) => {
        const qty = Math.max(1, Number(qtyInput ? qtyInput.value : 1) || 1);
        if (qtyValEl) qtyValEl.textContent = String(qty);

        if (!activeVariant) {
          if (addBtn) addBtn.disabled = true;
          if (addLabel) {
            addLabel.textContent = 'Unavailable';
            if (addBtn) addBtn.dataset.wtDynamicLabel = 'Unavailable';
          }
          return;
        }

        if (variantInput) variantInput.value = String(activeVariant.id);

        const unitPrice = Number(activeVariant.price) || 0;
        const comparePrice = Number(activeVariant.compare_at_price) || 0;
        const formattedUnit = formatMoneyCents(unitPrice, currencySymbol);
        const formattedTotal = formatMoneyCents(unitPrice * qty, currencySymbol);

        if (priceEl) priceEl.textContent = formattedUnit;

        if (compareEl) {
          if (comparePrice > unitPrice) {
            compareEl.textContent = formatMoneyCents(comparePrice, currencySymbol);
            compareEl.hidden = false;
          } else {
            compareEl.hidden = true;
          }
        }

        if (saveEl) {
          if (comparePrice > unitPrice) {
            const pct = Math.round(((comparePrice - unitPrice) * 100) / comparePrice);
            saveEl.textContent = `Save ${pct}%`;
            saveEl.hidden = false;
          } else {
            saveEl.hidden = true;
          }
        }

        if (addBtn && addLabel) {
          if (activeVariant.available) {
            const ctaText = `Add to Bag — ${formattedTotal}`;
            addBtn.disabled = false;
            addBtn.removeAttribute('aria-disabled');
            addLabel.textContent = ctaText;
            addBtn.dataset.wtDynamicLabel = ctaText;
          } else {
            addBtn.disabled = true;
            addBtn.setAttribute('aria-disabled', 'true');
            addLabel.textContent = 'Sold Out';
            addBtn.dataset.wtDynamicLabel = 'Sold Out';
          }
        }

        if (updateUrl && window.history && window.history.replaceState) {
          const url = new URL(window.location.href);
          url.searchParams.set('variant', String(activeVariant.id));
          window.history.replaceState({}, '', url.toString());
        }
      };

      optionBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const pos = btn.dataset.optionPosition;
          optionBtns
            .filter((b) => b.dataset.optionPosition === pos)
            .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

          const currentLabel = root.querySelector(`[data-wt-option-current="${pos}"]`);
          if (currentLabel) currentLabel.textContent = btn.dataset.optionValue || '';

          const nextOpts = getSelectedOptions();
          activeVariant = findVariant(nextOpts);
          syncOptionAvailability(nextOpts);
          renderBuyState(true);
        });
      });

      root.querySelectorAll('[data-wt-pdp-qty-step]').forEach((stepBtn) => {
        stepBtn.addEventListener('click', () => {
          const delta = Number(stepBtn.dataset.wtPdpQtyStep) || 0;
          const current = Math.max(1, Number(qtyInput ? qtyInput.value : 1) || 1);
          const next = Math.max(1, Math.min(99, current + delta));
          if (qtyInput) qtyInput.value = String(next);
          renderBuyState(false);
        });
      });

      syncOptionAvailability(getSelectedOptions());
      renderBuyState(false);

      /* --------------------------------------------------------------------
         Mobile Scroll-Snap Gallery Carousel + Dot Markers + Live Status
         -------------------------------------------------------------------- */
      const track = root.querySelector('[data-wt-pdp-track]');
      const dots = Array.from(root.querySelectorAll('[data-wt-pdp-dot]'));
      const slides = track ? Array.from(track.querySelectorAll('[data-wt-pdp-slide]')) : [];
      const statusEl = root.querySelector('[data-wt-pdp-gallery-status]');

      if (track && dots.length > 1 && slides.length > 1) {
        let currentIdx = 0;
        let settledIdx = 0;
        let pendingTarget = null;
        let rafPending = false;
        let fallbackTimer = null;

        const setActiveDot = (idx) => {
          if (idx === currentIdx && dots[idx]?.getAttribute('aria-current') === 'true') return;
          currentIdx = idx;
          dots.forEach((dot, i) => {
            dot.setAttribute('aria-current', i === idx ? 'true' : 'false');
          });
        };

        const computeNearestIndex = () => {
          const width = track.clientWidth || 1;
          return Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / width)));
        };

        const onScrollSettled = () => {
          pendingTarget = null;
          const idx = computeNearestIndex();
          setActiveDot(idx);
          if (idx !== settledIdx) {
            settledIdx = idx;
            if (statusEl) {
              statusEl.textContent = `Slide ${idx + 1} of ${slides.length}`;
            }
          }
        };

        dots.forEach((dot, idx) => {
          dot.addEventListener('click', () => {
            pendingTarget = idx;
            setActiveDot(idx);
            const targetSlide = slides[idx];
            if (!targetSlide) return;
            const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            track.scrollTo({
              left: targetSlide.offsetLeft,
              behavior: prefersReduced ? 'instant' : 'smooth',
            });
          });
        });

        track.addEventListener(
          'scroll',
          () => {
            if (pendingTarget === null && !rafPending) {
              rafPending = true;
              window.requestAnimationFrame(() => {
                rafPending = false;
                setActiveDot(computeNearestIndex());
              });
            }
            if (!('onscrollend' in window)) {
              if (fallbackTimer) window.clearTimeout(fallbackTimer);
              fallbackTimer = window.setTimeout(onScrollSettled, 140);
            }
          },
          { passive: true }
        );

        if ('onscrollend' in window) {
          track.addEventListener('scrollend', onScrollSettled);
        }
      }
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPdpController);
  } else {
    initPdpController();
  }

  document.addEventListener('shopify:section:load', initPdpController);
})();
