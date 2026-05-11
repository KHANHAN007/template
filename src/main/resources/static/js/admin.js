document.addEventListener('DOMContentLoaded', function () {
  if (document.body.dataset.openModal) {
    window.CinemaModal && window.CinemaModal.show(document.body.dataset.openModal);
  }

  const confirmTitle = document.getElementById('adminConfirmTitle');
  const confirmMessage = document.getElementById('adminConfirmMessage');
  const confirmButton = document.getElementById('adminConfirmSubmit');
  let pendingForm = null;

  document.addEventListener('submit', function (event) {
    const form = event.target.closest('form[data-confirm-modal]');
    if (!form || form.dataset.confirmed === 'true') {
      return;
    }

    event.preventDefault();
    pendingForm = form;

    const message = form.getAttribute('data-confirm-message') || 'Bạn có chắc muốn thực hiện thao tác này?';
    if (confirmTitle) {
      confirmTitle.textContent = form.getAttribute('data-confirm-title') || 'Xác nhận thao tác';
    }
    if (confirmMessage) {
      confirmMessage.textContent = message;
    }
    if (confirmButton) {
      confirmButton.textContent = form.getAttribute('data-confirm-button') || 'Xác nhận';
      confirmButton.className = 'btn ' + (form.getAttribute('data-confirm-button-class') || 'btn-danger');
    }

    showAdminConfirmModal();
  });

  if (confirmButton) {
    confirmButton.addEventListener('click', function () {
      if (!pendingForm) {
        return;
      }
      const confirmModalElement = document.getElementById('adminConfirmModal');
      if (confirmModalElement && window.bootstrap && window.bootstrap.Modal) {
        window.bootstrap.Modal.getOrCreateInstance(confirmModalElement).hide();
      }
      pendingForm.dataset.confirmed = 'true';
      HTMLFormElement.prototype.submit.call(pendingForm);
    });
  }

  document.querySelectorAll('[data-admin-confirm-close]').forEach(function (button) {
    button.addEventListener('click', hideAdminConfirmModal);
  });

  document.querySelectorAll('[data-banner-type]').forEach(function (select) {
    const form = select.closest('form');
    const syncBannerFields = function () {
      const selectedType = select.value || 'movie';
      form.querySelectorAll('[data-banner-group]').forEach(function (group) {
        const active = group.getAttribute('data-banner-group') === selectedType;
        group.hidden = !active;
        group.querySelectorAll('input, select, textarea').forEach(function (field) {
          field.disabled = !active;
        });
      });
    };
    select.addEventListener('change', syncBannerFields);
    syncBannerFields();
  });

  document.querySelectorAll('[data-image-input]').forEach(function (input) {
    input.addEventListener('change', function () {
      const file = input.files && input.files[0];
      const wrapper = input.closest('[data-image-upload]');
      const preview = wrapper && wrapper.querySelector('[data-image-preview]');
      if (!file || !preview) {
        return;
      }
      preview.src = URL.createObjectURL(file);
      preview.hidden = false;
      preview.onload = function () {
        URL.revokeObjectURL(preview.src);
      };
    });
  });

  document.querySelectorAll('[data-banner-movie-select]').forEach(function (select) {
    const preview = select.closest('[data-banner-group]')?.querySelector('[data-banner-movie-preview]');
    const syncMoviePreview = function () {
      if (!preview) {
        return;
      }
      const selected = select.options[select.selectedIndex];
      const image = selected ? selected.getAttribute('data-preview') : '';
      preview.hidden = !image;
      if (image) {
        preview.src = image;
      }
    };
    select.addEventListener('change', syncMoviePreview);
    syncMoviePreview();
  });

  document.querySelectorAll('[data-showtime-screen-select]').forEach(function (select) {
    const form = select.closest('form');
    const theaterSelect = form && form.querySelector('[data-showtime-theater-select]');
    const totalSeatsInput = form && form.querySelector('[data-showtime-total-seats]');
    const availableSeatsInput = form && form.querySelector('[data-showtime-available-seats]');
    const syncScreenOptions = function () {
      const selectedTheaterId = theaterSelect ? theaterSelect.value : '';
      Array.from(select.options).forEach(function (option) {
        if (!option.value) {
          option.disabled = false;
          return;
        }
        const baseDisabled = option.getAttribute('data-base-disabled') === 'true';
        const optionTheaterId = option.getAttribute('data-theater-id') || '';
        option.disabled = baseDisabled || !selectedTheaterId || optionTheaterId !== selectedTheaterId;
      });
      if (select.selectedOptions.length && select.selectedOptions[0].disabled) {
        select.value = '';
      }
    };
    const syncSeatFields = function (force) {
      const selected = select.options[select.selectedIndex];
      const totalSeats = selected ? Number(selected.getAttribute('data-total-seats') || 0) : 0;
      const value = Number.isFinite(totalSeats) && totalSeats > 0 ? String(totalSeats) : '0';
      if (totalSeatsInput && (force || !totalSeatsInput.value)) {
        totalSeatsInput.value = value;
      }
      if (availableSeatsInput && (force || !availableSeatsInput.value)) {
        availableSeatsInput.value = value;
      }
    };
    select.addEventListener('change', function () {
      syncSeatFields(true);
    });
    if (theaterSelect) {
      theaterSelect.addEventListener('change', function () {
        syncScreenOptions();
        syncSeatFields(true);
      });
    }
    syncScreenOptions();
    syncSeatFields(false);
  });

  function showAdminConfirmModal() {
    const confirmModalElement = document.getElementById('adminConfirmModal');
    if (!confirmModalElement) {
      return;
    }
    if (window.bootstrap && window.bootstrap.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(confirmModalElement).show();
      return;
    }
    confirmModalElement.classList.add('show');
    confirmModalElement.style.display = 'block';
    confirmModalElement.removeAttribute('aria-hidden');
    confirmModalElement.setAttribute('aria-modal', 'true');
    document.body.classList.add('modal-open');
    ensureManualBackdrop();
  }

  function hideAdminConfirmModal() {
    const confirmModalElement = document.getElementById('adminConfirmModal');
    if (!confirmModalElement) {
      return;
    }
    if (window.bootstrap && window.bootstrap.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(confirmModalElement).hide();
      return;
    }
    confirmModalElement.classList.remove('show');
    confirmModalElement.style.display = 'none';
    confirmModalElement.setAttribute('aria-hidden', 'true');
    confirmModalElement.removeAttribute('aria-modal');
    document.body.classList.remove('modal-open');
    document.querySelectorAll('.admin-confirm-backdrop').forEach(function (backdrop) {
      backdrop.remove();
    });
  }

  function ensureManualBackdrop() {
    if (document.querySelector('.admin-confirm-backdrop')) {
      return;
    }
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop fade show admin-confirm-backdrop';
    document.body.appendChild(backdrop);
  }
});
