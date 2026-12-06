import { useEffect } from 'react'
import L from '@/lib/leaflet'
import { type LatLngExpression } from 'leaflet'
import { useMap } from 'react-leaflet'
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'

type ClusteredMarkersProps = {
  markers: LatLngExpression[]
}

function createClusterIcon(cluster: L.MarkerCluster) {
  const count = cluster.getChildCount()
  const size = 28;
  const html = [
    '<div style="',
    `width:${count < 99 ? size : 35}px;height:${size}px;border-radius:50%;`,
    'display:flex;align-items:center;justify-content:center;',
    'background:#1c4a26;color:#ffffff;font-weight:500;',
    "font-family:'Readex Pro Variable',sans-serif;",
    '">',
    `<span style="font-size:16px;line-height:1">${count > 99 ? "99+" : count}</span>`,
    '</div>',
  ].join('')

  return new L.DivIcon({
    html,
    className: '',
    iconSize: new L.Point(size, size),
  })
}

function ClusteredMarkers({ markers }: ClusteredMarkersProps) {
  const map = useMap()

  useEffect(() => {
    const group = L.markerClusterGroup({
      maxClusterRadius: 60,
      iconCreateFunction: createClusterIcon,
      showCoverageOnHover: false
    })

    const layers = markers.map((position, index) =>
      L.marker(position).bindPopup(`Marker ${index + 1}`)
    )
    group.addLayers(layers)
    map.addLayer(group)

    return () => {
      map.removeLayer(group)
      group.clearLayers()
    }
  }, [map, markers])

  return null
}

export { ClusteredMarkers }
