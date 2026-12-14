window.Titipin = window.Titipin || {};

/**
 * Format angka menjadi mata uang Rupiah (contoh: Rp12.000).
 * @param {number} amount
 * @returns {string}
 */
window.Titipin.formatRupiah = function formatRupiah(amount) {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return "Rp" + safeAmount.toLocaleString("id-ID");
}

/**
 * Buat ID unik sederhana untuk item, pesanan, menu, atau kategori.
 * @param {string} prefix
 * @returns {string}
 */
window.Titipin.createId = function createId(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Hitung total tagihan satu pemesan dari daftar itemnya.
 * @param {Array<{qty: number, price: number}>} items
 * @returns {number}
 */
window.Titipin.calculateOrderTotal = function calculateOrderTotal(items) {
  if (!Array.isArray(items)) return 0;
  return items.reduce((sum, item) => {
    const qty = Math.max(0, Number(item.qty) || 0);
    const price = Math.max(0, Number(item.price) || 0);
    return sum + qty * price;
  }, 0);
}

/**
 * Hitung ringkasan dashboard dari seluruh pesanan.
 * Memastikan: Total Seluruh Pesanan = Total Sudah Dibayar + Total Belum Dibayar.
 * @param {Array<{paid: boolean, items: Array}>} orders
 */
window.Titipin.calculateDashboardStats = function calculateDashboardStats(orders) {
  let totalAll = 0;
  let totalPaid = 0;
  let totalUnpaid = 0;
  let paidCount = 0;
  let unpaidCount = 0;
  let totalItems = 0;

  for (const order of orders) {
    const orderTotal = window.Titipin.calculateOrderTotal(order.items);
    totalAll += orderTotal;
    totalItems += Array.isArray(order.items) ? order.items.length : 0;

    if (order.paid) {
      totalPaid += orderTotal;
      paidCount += 1;
    } else {
      totalUnpaid += orderTotal;
      unpaidCount += 1;
    }
  }

  return {
    totalAll,
    totalPaid,
    totalUnpaid,
    totalPeople: orders.length,
    paidCount,
    unpaidCount,
    totalItems,
  };
}
