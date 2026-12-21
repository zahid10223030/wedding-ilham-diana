const MAX_NAME_LENGTH = 80;
const CONTROL_CHARS = /[\u0000-\u001F\u007F]/g;

/**
 * Ambil dan amankan nama tamu dari ?to=.
 * Mengembalikan teks biasa untuk dirender React (React akan escape -> anti-XSS).
 * TIDAK boleh dimasukkan ke dangerouslySetInnerHTML.
 */
export function getGuestNameFromSearch(params: URLSearchParams | null): string {
  if (!params) return "Tamu Undangan";
  const raw = params.get("to");
  if (!raw) return "Tamu Undangan";

  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    // Biarkan nilai asli jika decode gagal; tetap dibersihkan di bawah.
  }

  const clean = decoded.replace(CONTROL_CHARS, "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH);
  return clean.length > 0 ? clean : "Tamu Undangan";
}

/** Buat link undangan personal; memakai SITE_URL + ?to= yang sudah di-encode. */
export function buildGuestLink(baseUrl: string, name: string): string {
  const cleanBase = baseUrl.replace(/\/$/, "");
  return `${cleanBase}/?to=${encodeURIComponent(name.trim())}`;
}

/** Encode seluruh pesan untuk wa.me (tanpa nomor -> klien pilih kontak sendiri). */
export function buildWhatsAppLink(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
