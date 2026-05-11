document.addEventListener('DOMContentLoaded', function () {
  var seatInputs = Array.from(document.querySelectorAll('[data-seat-input]'));
  var selectedList = document.querySelector('[data-selected-seats]');
  var totalEl = document.querySelector('[data-booking-total]');
  var submitButton = document.querySelector('[data-booking-submit]');
  var formatter = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

  function updateSummary() {
    var selected = seatInputs.filter(function (input) { return input.checked; });
    var total = selected.reduce(function (sum, input) {
      return sum + Number(input.dataset.price || 0);
    }, 0);

    if (selectedList) {
      if (selected.length === 0) {
        selectedList.innerHTML = '<span class="text-muted">Chưa chọn ghế</span>';
      } else {
        selectedList.innerHTML = selected.map(function (input) {
          return '<div class="selected-seat-item"><span>' + input.value + '</span><span>' + formatter.format(Number(input.dataset.price || 0)) + '</span></div>';
        }).join('');
      }
    }
    if (totalEl) totalEl.textContent = formatter.format(total);
    if (submitButton) submitButton.disabled = selected.length === 0;
  }

  seatInputs.forEach(function (input) {
    input.addEventListener('change', updateSummary);
  });
  updateSummary();
});
