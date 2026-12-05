// Datum (i, po želji, vreme) za prikaz, npr. "5. 12. 2026." ili "5. 12. 2026. 17:56".
export function datum(iso, saVremenom = false) {
  if (!iso) return ''
  const d = new Date(iso)
  return saVremenom
    ? d.toLocaleString('sr-Latn-RS', { dateStyle: 'short', timeStyle: 'short' })
    : d.toLocaleDateString('sr-Latn-RS')
}
