import { useEffect } from 'react'
import L from '@/lib/leaflet'
import { useMap } from 'react-leaflet'
import { createRoot } from 'react-dom/client'
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group'
import { ArrowRight, SearchIcon } from 'lucide-react';
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import { cn } from 'cn';
import type { Site } from './site-catalogue';

type ClusteredMarkersProps = {
  sites: Site[]
  onSelectSite: (site: Site) => void
}

type ClusterMouseEvent = Omit<L.LeafletMouseEvent, 'layer'> & { layer: L.MarkerCluster }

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

const INPUT_HEIGHT = 45;
const SITE_ITEM_HEIGHT = 65;
const OFFSET_Y = 30;
let popup: L.Popup;

function ClusteredMarkers({ sites, onSelectSite }: ClusteredMarkersProps) {
  const map = useMap()

  useEffect(() => {
    const group = L.markerClusterGroup({
      maxClusterRadius: 60,
      iconCreateFunction: createClusterIcon,
      showCoverageOnHover: false
    })

    let closeTimer: number | undefined

    const clearCloseTimer = () => {
      if (closeTimer !== undefined) {
        window.clearTimeout(closeTimer)
        closeTimer = undefined
      }
    }

    const scheduleClose = () => {
      clearCloseTimer()
      closeTimer = window.setTimeout(() => {
        closeTimer = undefined
        map.closePopup(popup)
      }, 250)
    }

    const openPopup = (event: L.LeafletEvent) => {
      const clusterEvent = event as ClusterMouseEvent
      const childMarkers = clusterEvent.layer.getAllChildMarkers()
      clearCloseTimer()

      const popupHeight = INPUT_HEIGHT + SITE_ITEM_HEIGHT * childMarkers.length - OFFSET_Y;
      popup = L.popup({ closeButton: false, className: 'cluster-hover-popup', offset: L.point(140, popupHeight) })

      let popupBound = false
      popup.on('add', () => {
        if (popupBound) return
        const element = popup.getElement()
        if (!element) return
        popupBound = true
        element.addEventListener('mouseenter', clearCloseTimer)
        element.addEventListener('mouseleave', scheduleClose)
      })

      const container = document.createElement('div')
      container.classList.add("w-[238px]")
      const root = createRoot(container)
      root.render(
        <>
          <InputGroup className="bg-white h-[45px] w-full border-b-1 rounded-b-none">
            <InputGroupAddon className="text-green-800"><SearchIcon size={20} strokeWidth={2} /></InputGroupAddon>
            <InputGroupInput placeholder="Search within selection" />
          </InputGroup>
          {childMarkers.map((m, idx) => (
            <div
              key={idx}
              className={cn("group flex items-center justify-between p-3 hover:bg-green-100",
                childMarkers.length - 1 === idx ? "" : "border-b-1 border-gray-200")}
              onClick={() => map.flyTo(m.getLatLng(), 10)}>
              <div className="flex flex-col gap-1">
                <p className="font-medium group-hover:text-green-800 text-gray-800 text-[16px]">Site 1</p>
                <p className="group-hover:text-green-800 text-gray-700 text-[16px]">{m.getLatLng().lat.toFixed(2)}, {m.getLatLng().lng.toFixed(2)}</p>
              </div>
              <ArrowRight className="hidden group-hover:block text-green-800" />
            </div>
          ))}
        </>
      )
      popup.setLatLng(clusterEvent.latlng).setContent(container).openOn(map)
    }

    group.on('clustermouseover', openPopup)
    group.on('clustermouseout', scheduleClose)

    const layers = sites.map((s) => {
      const marker = L.marker([s.lat, s.lng])
      marker.on('click', () => onSelectSite(s))
      return marker
    })
    group.addLayers(layers)
    map.addLayer(group)

    return () => {
      clearCloseTimer()
      map.removeLayer(group)
      group.clearLayers()
      map.closePopup(popup)
    }
  }, [map, sites])

  return null
}

export { ClusteredMarkers }
