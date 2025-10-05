// optimizer.js
// Handles courier scheduling and optimization UI

const optimizerBtn = document.createElement('button');
optimizerBtn.className = 'primary';
optimizerBtn.textContent = 'Optimize Courier Schedule';
optimizerBtn.style.marginTop = '32px';
optimizerBtn.onclick = showOptimizerPanel;

document.addEventListener('DOMContentLoaded', () => {
  const actions = document.querySelector('.actions');
  // Don't inject on homepage; keep hero single-button centered
  const isHome = /\/index\.html$/i.test(window.location.pathname);
  if (isHome) return;
  if (actions && !document.getElementById('optimizerBtn')) {
    optimizerBtn.id = 'optimizerBtn';
    actions.appendChild(optimizerBtn);
  }
});

function showOptimizerPanel() {
  mainContent.innerHTML = `
    <h2>Courier Scheduling Optimizer</h2>
    <form id="optimizerForm">
      <label>Number of Deliveries<input name="deliveries" type="number" min="1" required /></label>
      <label>Number of Couriers<input name="couriers" type="number" min="1" required /></label>
      <label>Algorithm
        <select name="algorithm">
          <option value="greedy">Greedy</option>
          <option value="roundrobin">Round Robin</option>
          <option value="custom">Custom</option>
        </select>
      </label>
      <button class="primary" type="submit">Run Optimization</button>
    </form>
    <div id="optimizerResult"></div>
  `;
  document.getElementById('optimizerForm').onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = {
      deliveries: form.deliveries.value,
      couriers: form.couriers.value,
      algorithm: form.algorithm.value
    };
    try {
      const res = await fetch(`${API_BASE}/api/optimize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      document.getElementById('optimizerResult').innerHTML =
        res.ok ? renderOptimizationResult(result)
        : `<span style='color:#ff5c5c'>${result.message || 'Error optimizing.'}</span>`;
    } catch (err) {
      document.getElementById('optimizerResult').innerHTML = `<span style='color:#ff5c5c'>Network error.</span>`;
    }
  };
}

function renderOptimizationResult(result) {
  if (!result || !result.assignments) return '<div style="color:#bdbde6">No optimization result.</div>';
  let html = '<h3>Assignments</h3><ul>';
  result.assignments.forEach((a, i) => {
    html += `<li>Courier <b>${a.courier}</b>: Deliveries - ${a.deliveries.join(', ')}</li>`;
  });
  html += '</ul>';
  return html;
}
