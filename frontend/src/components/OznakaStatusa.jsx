// Oznaka statusa (zahtev ponuđača, usluga). nazivi: mapa status -> tekst; boja po klasi status-<status>.
export default function OznakaStatusa({ status, nazivi }) {
  return <span className={`oznaka-statusa status-${status.toLowerCase()}`}>{nazivi[status] ?? status}</span>
}
