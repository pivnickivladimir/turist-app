import { useEffect } from 'react'
import L from 'leaflet'
import { MapContainer, TileLayer, Marker, ZoomControl, useMap } from 'react-leaflet'
import { gradovi } from '../data/gradovi'

const SRBIJA = [[42.25, 18.85], [46.19, 23.0]]
const MAX_GRANICE = [[39.5, 13.5], [48.5, 28.5]]
const ZUM_GRADA = 13

// Prostor koji zauzimaju kartica (levo) i fade (dole), da se ništa ne sakrije ispod njih.
function razmak(map) {
  return map.getSize().x < 800
    ? { gl: [24, 80], dd: [24, 110] }
    : { gl: [480, 90], dd: [60, 190] }
}

// HTML marker: Leaflet ga pomera tokom zumiranja, ne uvećava ga kao SVG.
const ikone = new Map()
function ikona(naziv, aktivan) {
  const kljuc = `${naziv}|${aktivan}`
  if (!ikone.has(kljuc)) {
    ikone.set(
      kljuc,
      L.divIcon({
        className: `tacka-omot${aktivan ? ' aktivna' : ''}`,
        html: `<div class="tacka"><span class="tacka-puls"></span><span class="tacka-jezgro"></span><span class="tacka-oznaka">${naziv}</span></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      }),
    )
  }
  return ikone.get(kljuc)
}

function Kamera({ izabran }) {
  const map = useMap()

  useEffect(() => {
    const kontejner = map.getContainer()
    const zavrsi = () => kontejner.classList.remove('leti')
    kontejner.classList.add('leti')
    map.once('moveend', zavrsi)

    const { gl, dd } = razmak(map)
    if (izabran) {
      // Grad postavljamo u centar vidljivog dela mape, ne u centar ekrana.
      const pomeraj = L.point((gl[0] - dd[0]) / 2, (gl[1] - dd[1]) / 2)
      const tacka = map.project([izabran.lat, izabran.lng], ZUM_GRADA).subtract(pomeraj)
      map.flyTo(map.unproject(tacka, ZUM_GRADA), ZUM_GRADA, { duration: 1.8, easeLinearity: 0.2 })
    } else {
      map.flyToBounds(SRBIJA, { paddingTopLeft: gl, paddingBottomRight: dd, duration: 1.5 })
    }

    return () => {
      map.off('moveend', zavrsi)
      zavrsi()
    }
  }, [izabran, map])

  return null
}

export default function MapaSrbije({ izabran, onIzbor }) {
  return (
    <MapContainer
      bounds={SRBIJA}
      maxBounds={MAX_GRANICE}
      minZoom={6}
      zoomSnap={0.25}
      zoomControl={false}
      scrollWheelZoom={false}
      className="mapa"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> saradnici'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ZoomControl position="topright" />
      <Kamera izabran={izabran} />
      {gradovi.map((g) => (
        <Marker
          key={g.slug}
          position={[g.lat, g.lng]}
          icon={ikona(g.naziv, izabran?.slug === g.slug)}
          riseOnHover
          keyboard
          title={g.naziv}
          eventHandlers={{ click: () => onIzbor(g) }}
        />
      ))}
    </MapContainer>
  )
}
