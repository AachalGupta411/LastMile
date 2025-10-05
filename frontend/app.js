// app.js
// Handles UI navigation and API calls to backend

const mainContent = document.getElementById('mainContent');
const API_BASE = 'http://localhost:5001'; // Adjust if backend runs elsewhere

// Navigation
const startShippingBtn = document.getElementById('startShipping');
const optimizeScheduleBtn = document.getElementById('optimizeSchedule');
const adminAccessBtn = document.getElementById('adminAccess');

if (startShippingBtn) startShippingBtn.onclick = () => window.location.href = 'customer.html';
if (optimizeScheduleBtn) optimizeScheduleBtn.onclick = () => window.location.href = 'admin.html';
if (adminAccessBtn) adminAccessBtn.onclick = () => showAdminPanel();

function showShippingForm() {
  mainContent.innerHTML = `
    <h2>Book a Delivery</h2>
    <form id="shippingForm">
      <label>Sender Name<input name="sender" required /></label>
      <label>Recipient Name<input name="recipient" required /></label>
      <label>Pickup Address<input name="pickup" required /></label>
      <label>Delivery Address<input name="delivery" required /></label>
      <button class="primary" type="submit">Book Delivery</button>
    </form>
    <div id="shippingResult"></div>
  `;
  document.getElementById('shippingForm').onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = {
      sender: form.sender.value,
      recipient: form.recipient.value,
      pickup: form.pickup.value,
      delivery: form.delivery.value
    };
    try {
      const res = await fetch(`${API_BASE}/api/deliveries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      document.getElementById('shippingResult').innerHTML =
        res.ok ? `<span style='color:#a259ff'>Delivery booked! ID: ${result._id || result.id}</span>`
        : `<span style='color:#ff5c5c'>${result.message || 'Error booking delivery.'}</span>`;
    } catch (err) {
      document.getElementById('shippingResult').innerHTML = `<span style='color:#ff5c5c'>Network error.</span>`;
    }
  };
}

function showAdminPanel() {
  mainContent.innerHTML = `
    <h2>Admin Panel</h2>
    <div class="admin-tabs">
      <button class="secondary" onclick="window.showAdminTab('couriers')">Couriers</button>
      <button class="secondary" onclick="window.showAdminTab('deliveries')">Deliveries</button>
      <button class="secondary" onclick="window.showAdminTab('users')">Users</button>
    </div>
    <div id="adminTabContent" style="margin-top:24px;"></div>
  `;
  window.showAdminTab = showAdminTab;
  showAdminTab('couriers');
}

async function showAdminTab(tab) {
  const tabContent = document.getElementById('adminTabContent');
  tabContent.innerHTML = '<div style="color:#bdbde6">Loading...</div>';
  let url = '';
  if (tab === 'couriers') url = '/api/couriers';
  else if (tab === 'deliveries') url = '/api/deliveries';
  else if (tab === 'users') url = '/api/users';
  try {
    const res = await fetch(API_BASE + url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error');
    tabContent.innerHTML = renderTable(tab, data);
  } catch (err) {
    tabContent.innerHTML = `<span style='color:#ff5c5c'>${err.message}</span>`;
  }
}

function renderTable(type, data) {
  if (!Array.isArray(data) || !data.length) return '<div style="color:#bdbde6">No data found.</div>';
  const keys = Object.keys(data[0]);
  let html = '<table class="admin-table"><thead><tr>';
  keys.forEach(k => html += `<th>${k}</th>`);
  html += '</tr></thead><tbody>';
  data.forEach(row => {
    html += '<tr>';
    keys.forEach(k => html += `<td>${row[k]}</td>`);
    html += '</tr>';
  });
  html += '</tbody></table>';
  return html;
}
