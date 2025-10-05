// Simple binary search helpers for rookie DSA
// lowerBound: first index where keyFn(item) >= targetDate
function lowerBound(arr, targetDate, keyFn) {
  let l = 0, r = arr.length;
  while (l < r) {
    const m = Math.floor((l + r) / 2);
    if (new Date(keyFn(arr[m])) < targetDate) l = m + 1; else r = m;
  }
  return l;
}

function deliveriesOnOrAfter(arr, targetDate, keyFn = d => d.deliveryDate) {
  if (!Array.isArray(arr) || arr.length === 0) return [];
  // Ensure array is sorted by the key (ascending)
  const sorted = arr.slice().sort((a, b) => new Date(keyFn(a)) - new Date(keyFn(b)));
  const idx = lowerBound(sorted, targetDate, keyFn);
  return sorted.slice(idx);
}

// Expose globally
window.lowerBound = lowerBound;
window.deliveriesOnOrAfter = deliveriesOnOrAfter;
