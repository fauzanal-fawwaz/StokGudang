'use strict';

(() => {
  const {
    barang: barangAwal, sensor: sensorAwal, batasSuhu, jedaBacaan, jedaPeringatan,
    pengeluaranDemo, suhuTinggiDemo, suhuPulihDemo, riwayatSuhuAwal
  } = dataAwalGudang;
  const byId = (id) => document.getElementById(id);
  const stockForm = byId('stock-form');
  const itemInput = byId('item-input');
  const typeInput = byId('type-input');
  const quantityInput = byId('quantity-input');
  const noteInput = byId('note-input');
  const alertList = byId('alerts');
  const startButton = byId('start-demo');
  const pauseButton = byId('pause-demo');
  const heatButton = byId('heat-demo');
  const recoverButton = byId('recover-demo');
  const stockButton = byId('stock-demo');
  const dashboardView = byId('dashboard-view');
  const visualView = byId('visual-gudang');
  const demoControls = byId('demo-controls');
  const alertsPanel = byId('peringatan');
  const dateFormat = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
  const numberFormat = new Intl.NumberFormat('id-ID');
  const temperatureFormat = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 1, maximumFractionDigits: 1
  });
  const time = (value) => dateFormat.format(value);
  const number = (value) => numberFormat.format(value);
  const temperature = (value) => `${temperatureFormat.format(value)} °C`;
  const isLow = (item) => item.stok < item.minimum;
  const isNormal = (value) => value >= batasSuhu.minimum && value <= batasSuhu.maksimum;
  const activeAlert = (key) => state.alerts.find((alert) => alert.key === key && alert.recoveredAt === null);

  let state = initialState();
  let interval = null;
  let temperatureTimer = null;

  function initialState() {
    const now = Date.now();
    return {
      items: barangAwal.map((item) => ({ ...item })),
      readings: [
        { at: now, values: sensorAwal.map((sensor) => sensor.suhu) },
        ...riwayatSuhuAwal.map((values, index) => ({ at: now - (index + 1) * jedaBacaan, values: [...values] }))
      ],
      history: [],
      alerts: [],
      temperatureMode: 'normal',
      readingIndex: 0,
      stockDemoUsed: false
    };
  }

  function pill(label, tone) {
    return `<span class="pill" data-tone="${tone}">${label}</span>`;
  }

  function feedback(id, message = '', tone = 'neutral') {
    const element = byId(id);
    element.textContent = message;
    element.dataset.tone = tone;
  }

  function renderSummary() {
    const count = state.alerts.filter((alert) => alert.recoveredAt === null).length;
    const lowCount = state.items.filter(isLow).length;
    byId('summary-items').textContent = state.items.length;
    byId('summary-low').textContent = lowCount;
    byId('summary-low').dataset.attention = String(lowCount > 0);
    byId('summary-alerts').textContent = count;
    byId('summary-alerts').dataset.attention = String(count > 0);
    byId('alert-count').textContent = `${count} aktif`;
    byId('alert-count').dataset.tone = count ? 'warning' : 'neutral';
  }

  function renderReadings() {
    const latest = state.readings[0];
    const [door] = latest.values;
    const summaryTemp = byId('summary-temp');
    summaryTemp.textContent = temperature(door);
    summaryTemp.dataset.attention = String(!isNormal(door));
    byId('sensors').innerHTML = sensorAwal.map((sensor, index) => {
      const value = latest.values[index];
      const normal = isNormal(value);
      return `<article class="sensor-card" data-hot="${!normal}">
        <h3>${sensor.nama}</h3>
        <div class="sensor-value">${temperature(value)}</div>
        <div class="sensor-meta flex flex-wrap items-center gap-2">
          ${pill(normal ? 'Normal' : 'Terlalu Tinggi', normal ? 'good' : 'warning')}
          <span>Diperbarui ${time(latest.at)}</span>
        </div>
      </article>`;
    }).join('');

    byId('readings').innerHTML = state.readings.map(({ at, values }) =>
      `<tr><td>${time(at)}</td>${values.map((value) => `<td>${temperature(value)}</td>`).join('')}</tr>`
    ).join('');
    renderFloorSensors(latest);
  }

  function renderFloorSensors(latest) {
    ['visual-door', 'visual-back'].forEach((id, index) => {
      const card = byId(id);
      const value = latest.values[index];
      const normal = isNormal(value);
      card.dataset.hot = String(!normal);
      card.innerHTML = `<div class="floor-sensor-reading">
        <h3>${sensorAwal[index].nama}</h3>
        <p>Diperbarui ${time(latest.at)}</p>
      </div>
      <strong>${temperature(value)}</strong>
      ${pill(normal ? 'Normal' : 'Terlalu Tinggi', normal ? 'good' : 'warning')}`;
    });
  }

  function renderStockHint() {
    const item = state.items.find(({ id }) => id === itemInput.value);
    byId('stock-hint').textContent = item ? `Tersedia ${number(item.stok)} ${item.satuan}.` : '';
  }

  function renderItems() {
    byId('items').innerHTML = state.items.map((item) => {
      const low = isLow(item);
      return `<tr data-low="${low}">
        <th scope="row">${item.nama}</th>
        <td class="stock-value">${number(item.stok)}</td>
        <td>${item.satuan}</td>
        <td>${number(item.minimum)}</td>
        <td>${low ? pill('Perlu Ditambah', 'warning') : pill('Cukup', 'good')}</td>
      </tr>`;
    }).join('');
    renderStockHint();
    renderRacks();
  }

  function renderRacks() {
    const rack = (item) => {
      const low = isLow(item);
      return `<article class="stock-rack" data-low="${low}">
        <div class="rack-beam" aria-hidden="true"></div>
        <div class="rack-content">
          <h3>${item.nama}</h3>
          <p class="rack-stock"><strong>${number(item.stok)}</strong> ${item.satuan}</p>
          <p class="rack-minimum">Minimum ${number(item.minimum)} ${item.satuan}</p>
          ${low ? pill('Perlu Ditambah', 'warning') : pill('Cukup', 'good')}
        </div>
      </article>`;
    };
    byId('racks-left').innerHTML = state.items.slice(0, 3).map(rack).join('');
    byId('racks-right').innerHTML = state.items.slice(3).map(rack).join('');
  }

  function renderHistory() {
    const history = byId('history');
    if (!state.history.length) {
      history.innerHTML = '<tr><td class="empty-cell" colspan="5">Belum ada kegiatan. Transaksi yang disimpan akan muncul di sini.</td></tr>';
      return;
    }
    history.replaceChildren(...state.history.map(({ at, type, item, quantity, note }) => {
      const row = document.createElement('tr');
      const label = type === 'masuk' ? 'Barang Masuk' : 'Barang Keluar';
      for (const value of [time(at), label, item.nama, `${number(quantity)} ${item.satuan}`, note || '—']) {
        row.insertCell().textContent = value;
      }
      return row;
    }));
  }

  function renderAlerts() {
    if (!state.alerts.length) {
      alertList.innerHTML = '<div class="empty-state"><strong>Tidak ada peringatan</strong><p>Peringatan baru akan muncul di sini.</p></div>';
      return;
    }
    alertList.innerHTML = state.alerts.map((alert) => {
      const recovered = alert.recoveredAt !== null;
      const checked = alert.checkedAt !== null;
      let condition = alert.currentStatus;
      if (recovered) condition = alert.recoveredStatus;
      else if (alert.key === 'suhu' && state.temperatureMode === 'recovering') condition = 'Suhu normal sedang dikonfirmasi';
      return `<article class="alert-card" data-recovered="${recovered}">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div><h3>${alert.title}</h3><p class="alert-subject">${alert.subject}</p></div>
          ${pill(condition, recovered ? 'good' : 'warning')}
        </div>
        <p>${alert.description}</p>
        <p class="helper">Terjadi pukul ${time(alert.at)}${recovered ? ` · Pulih pukul ${time(alert.recoveredAt)}` : ''}</p>
        <div class="alert-actions flex flex-wrap items-center gap-2">
          <span tabindex="-1" data-check-status="${alert.id}">${pill(checked ? 'Sudah diperiksa' : 'Belum diperiksa', checked ? 'info' : 'neutral')}</span>
          ${checked ? '' : `<button class="button compact" type="button" data-check-alert="${alert.id}">Tandai Sudah Diperiksa</button>`}
        </div>
      </article>`;
    }).join('');
  }

  function renderControls() {
    const running = interval !== null;
    const status = byId('simulation-status');
    status.textContent = running ? 'Simulasi berjalan' : 'Simulasi dijeda';
    status.dataset.tone = running ? 'good' : 'neutral';
    startButton.disabled = running;
    pauseButton.disabled = !running;
    heatButton.disabled = state.temperatureMode === 'high';
    recoverButton.disabled = state.temperatureMode !== 'high';
    stockButton.disabled = state.stockDemoUsed;
  }

  function readTemperature(door, back, at = Date.now()) {
    state.readings.unshift({ at, values: [door, back] });
    if (state.readings.length > 3) state.readings.pop();
    renderReadings();
  }

  function automaticReading() {
    const [door, back] = sensorAwal;
    const index = state.readingIndex;
    let doorValue = door.pola[index];
    if (state.temperatureMode === 'high') doorValue = suhuTinggiDemo;
    if (state.temperatureMode === 'recovering') doorValue = suhuPulihDemo;
    readTemperature(doorValue, back.pola[index]);
    state.readingIndex = (index + 1) % door.pola.length;
  }

  function startSimulation() {
    if (interval !== null) return;
    interval = window.setInterval(automaticReading, jedaBacaan);
    renderControls();
    feedback('demo-message', 'Suhu diperbarui setiap 2 detik.', 'info');
  }

  function pauseSimulation() {
    window.clearInterval(interval);
    interval = null;
    renderControls();
    feedback('demo-message', 'Pembaruan suhu otomatis dijeda.', 'info');
  }

  function clearTemperatureTimer() {
    window.clearTimeout(temperatureTimer);
    temperatureTimer = null;
  }

  function createAlert(details) {
    state.alerts.unshift({
      ...details,
      id: state.alerts.length + 1,
      checkedAt: null,
      recoveredAt: null
    });
  }

  function heatSimulation() {
    if (state.temperatureMode === 'high') return;
    clearTemperatureTimer();
    state.temperatureMode = 'high';
    const now = Date.now();
    readTemperature(suhuTinggiDemo, state.readings[0].values[1], now);
    renderControls();
    if (activeAlert('suhu')) {
      renderAlerts();
      feedback('demo-message', 'Sensor Dekat Pintu kembali ke 9,0 °C. Peringatan masih aktif.', 'warning');
      return;
    }
    feedback('demo-message', 'Sensor Dekat Pintu naik ke 9,0 °C. Peringatan muncul dalam 3 detik.', 'warning');
    temperatureTimer = window.setTimeout(() => {
      temperatureTimer = null;
      createAlert({
        key: 'suhu',
        title: 'Suhu Terlalu Tinggi',
        subject: sensorAwal[0].nama,
        at: now,
        description: 'Suhu mencapai 9,0 °C, di atas batas normal 8 °C.',
        currentStatus: 'Suhu masih tinggi',
        recoveredStatus: 'Suhu kembali normal'
      });
      renderAlerts();
      renderSummary();
      feedback('demo-message', 'Peringatan suhu tinggi muncul di bagian Peringatan.', 'warning');
    }, jedaPeringatan);
  }

  function recoverSimulation() {
    if (state.temperatureMode !== 'high') return;
    clearTemperatureTimer();
    const alert = activeAlert('suhu');
    state.temperatureMode = alert ? 'recovering' : 'normal';
    readTemperature(suhuPulihDemo, state.readings[0].values[1]);
    renderControls();
    if (!alert) {
      feedback('demo-message', 'Suhu kembali normal sebelum peringatan muncul.', 'good');
      return;
    }
    renderAlerts();
    feedback('demo-message', 'Suhu turun ke 6,0 °C. Pemulihan dikonfirmasi dalam 3 detik.', 'info');
    temperatureTimer = window.setTimeout(() => {
      temperatureTimer = null;
      state.temperatureMode = 'normal';
      alert.recoveredAt = Date.now();
      renderAlerts();
      renderSummary();
      feedback('demo-message', 'Suhu Sensor Dekat Pintu sudah kembali normal.', 'good');
    }, jedaPeringatan);
  }

  function updateStockAlert(item, at) {
    const alert = activeAlert(item.id);
    if (!isLow(item)) {
      if (alert) alert.recoveredAt = at;
      return;
    }
    if (alert) return;
    createAlert({
      key: item.id,
      title: 'Stok Perlu Ditambah',
      subject: item.nama,
      at,
      description: `Stok turun menjadi ${number(item.stok)} ${item.satuan}. Batas stok minimum ${number(item.minimum)} ${item.satuan}.`,
      currentStatus: 'Stok masih rendah',
      recoveredStatus: 'Stok kembali cukup'
    });
  }

  function saveTransaction(item, type, quantity, note) {
    if (type === 'keluar' && quantity > item.stok) {
      return `Barang keluar tidak dapat disimpan karena jumlahnya melebihi stok tersedia. Stok saat ini ${number(item.stok)} ${item.satuan}.`;
    }
    const next = item.stok + (type === 'masuk' ? quantity : -quantity);
    if (!Number.isSafeInteger(next)) return 'Jumlah terlalu besar. Masukkan jumlah yang lebih kecil.';
    const at = Date.now();
    item.stok = next;
    state.history.unshift({ at, type, item, quantity, note });
    updateStockAlert(item, at);
    renderItems();
    renderHistory();
    renderAlerts();
    renderSummary();
    return '';
  }

  function formError(field, message) {
    field.setAttribute('aria-invalid', 'true');
    field.focus();
    feedback('form-message', message, 'warning');
  }

  function clearFormFeedback() {
    for (const field of [itemInput, typeInput, quantityInput]) field.removeAttribute('aria-invalid');
    feedback('form-message');
  }

  function submitTransaction(event) {
    event.preventDefault();
    clearFormFeedback();
    const item = state.items.find(({ id }) => id === itemInput.value);
    if (!item) return formError(itemInput, 'Pilih jenis barang terlebih dahulu.');
    const type = typeInput.value;
    if (type !== 'masuk' && type !== 'keluar') return formError(typeInput, 'Pilih barang masuk atau barang keluar.');
    const raw = quantityInput.value.trim();
    if (!raw) return formError(quantityInput, 'Isi jumlah karton terlebih dahulu.');
    if (raw.startsWith('-') || Number(raw) === 0) return formError(quantityInput, 'Jumlah karton harus lebih dari 0.');
    if (!/^\d+$/.test(raw)) return formError(quantityInput, 'Masukkan jumlah dalam karton utuh, misalnya 10.');
    const quantity = Number(raw);
    if (!Number.isSafeInteger(quantity)) return formError(quantityInput, 'Jumlah terlalu besar. Masukkan jumlah yang lebih kecil.');
    const error = saveTransaction(item, type, quantity, noteInput.value.trim());
    if (error) return formError(quantityInput, error);
    const direction = type === 'masuk' ? 'masuk' : 'keluar';
    feedback('form-message', `${number(quantity)} ${item.satuan} ${item.nama} berhasil dicatat sebagai barang ${direction}. Stok sekarang ${number(item.stok)} ${item.satuan}.`, 'good');
    quantityInput.value = '';
    noteInput.value = '';
  }

  function simulateStockOut() {
    if (state.stockDemoUsed) return;
    const item = state.items.find(({ id }) => id === pengeluaranDemo.barang);
    const quantity = pengeluaranDemo.jumlah;
    const error = saveTransaction(item, 'keluar', quantity, 'Simulasi barang keluar');
    if (error) {
      feedback('demo-message', error, 'warning');
      return;
    }
    state.stockDemoUsed = true;
    renderControls();
    const status = isLow(item) ? 'Stok perlu ditambah.' : 'Stok masih cukup.';
    feedback('demo-message', `${number(quantity)} ${item.satuan} ${item.nama} keluar. Tersisa ${number(item.stok)} ${item.satuan}. ${status}`, isLow(item) ? 'warning' : 'good');
  }

  function checkAlert(event) {
    const button = event.target.closest('[data-check-alert]');
    if (!button) return;
    const alert = state.alerts.find(({ id }) => id === Number(button.dataset.checkAlert));
    if (!alert || alert.checkedAt !== null) return;
    alert.checkedAt = Date.now();
    renderAlerts();
    alertList.querySelector(`[data-check-status="${alert.id}"]`).focus();
    feedback('alert-message', `Pemeriksaan untuk ${alert.subject} sudah dicatat.`, 'good');
  }

  function renderAll() {
    renderSummary();
    renderReadings();
    renderItems();
    renderHistory();
    renderAlerts();
    renderControls();
  }

  function resetDemo() {
    window.clearInterval(interval);
    interval = null;
    clearTemperatureTimer();
    state = initialState();
    stockForm.reset();
    clearFormFeedback();
    feedback('alert-message');
    renderAll();
    feedback('demo-message', 'Demo dikembalikan ke kondisi awal.', 'good');
  }

  function updateNavigation(event) {
    const current = window.location.hash || '#ringkasan';
    const showVisual = current === '#visual-gudang';
    const viewChanged = dashboardView.hidden !== showVisual;
    dashboardView.hidden = showVisual;
    visualView.hidden = !showVisual;
    const view = showVisual ? 'visual' : 'dashboard';
    const controlsSlot = byId(`${view}-controls`);
    const alertsSlot = byId(`${view}-alerts`);
    if (demoControls.parentNode !== controlsSlot) controlsSlot.append(demoControls);
    if (alertsPanel.parentNode !== alertsSlot) alertsSlot.append(alertsPanel);

    for (const link of document.querySelectorAll('.navigation a')) {
      if (link.hash === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    if (showVisual && viewChanged) window.scrollTo(0, 0);
    if (!showVisual && viewChanged && event) byId(current.slice(1))?.scrollIntoView();
  }

  for (const item of state.items) itemInput.add(new Option(item.nama, item.id));
  stockForm.addEventListener('submit', submitTransaction);
  stockForm.addEventListener('input', clearFormFeedback);
  itemInput.addEventListener('change', renderStockHint);
  alertList.addEventListener('click', checkAlert);
  startButton.addEventListener('click', startSimulation);
  pauseButton.addEventListener('click', pauseSimulation);
  heatButton.addEventListener('click', heatSimulation);
  recoverButton.addEventListener('click', recoverSimulation);
  stockButton.addEventListener('click', simulateStockOut);
  byId('reset-demo').addEventListener('click', resetDemo);
  window.addEventListener('hashchange', updateNavigation);
  updateNavigation();
  renderAll();
})();
