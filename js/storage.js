window.Titipin = window.Titipin || {};

const STORAGE_KEY = "titipin_app_data_v1";

const DEFAULT_CATEGORIES = [
  { id: "cat_makanan", name: "Makanan" },
  { id: "cat_minuman", name: "Minuman" },
  { id: "cat_barang", name: "Barang" },
];

const DEFAULT_MENUS = [
  { id: "menu_nasgor", categoryId: "cat_makanan", name: "Nasi Goreng", price: 15000 },
  { id: "menu_mieayam", categoryId: "cat_makanan", name: "Mie Ayam", price: 13000 },
  { id: "menu_kopi", categoryId: "cat_minuman", name: "Kopi Susu", price: 12000 },
  { id: "menu_esteh", categoryId: "cat_minuman", name: "Es Teh Manis", price: 5000 },
  { id: "menu_pulpen", categoryId: "cat_barang", name: "Pulpen", price: 4000 },
];

/**
 * Muat data aplikasi dari LocalStorage.
 * Jika belum ada, inisialisasi dengan kategori & menu awal yang fleksibel.
 */
window.Titipin.loadState = function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = {
        orders: [],
        logs: [],
        categories: DEFAULT_CATEGORIES,
        menus: DEFAULT_MENUS,
      };
      saveState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    return {
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
      categories: Array.isArray(parsed.categories) ? parsed.categories : DEFAULT_CATEGORIES,
      menus: Array.isArray(parsed.menus) ? parsed.menus : DEFAULT_MENUS,
    };
  } catch {
    return {
      orders: [],
      logs: [],
      categories: DEFAULT_CATEGORIES,
      menus: DEFAULT_MENUS,
    };
  }
}

/**
 * Simpan seluruh state aplikasi ke LocalStorage.
 * @param {{orders: Array, categories: Array, menus: Array}} state
 */
window.Titipin.saveState = function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error("Gagal menyimpan ke LocalStorage:", err);
  }
}
