import React, { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import '../styles/MiniMap.css'

export default function MiniMap({ position }) {
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current) return
    // initialize map once
    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current, {
        center: position ? [position.latitude, position.longitude] : [0, 0],
        zoom: position ? 15 : 2,
        zoomControl: false,
        attributionControl: false
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19
      }).addTo(mapRef.current)
    }

    return () => {
      // don't destroy map to keep component light; let Leaflet cleanup on unmount
      if (mapRef.current) {
        try { mapRef.current.remove() } catch (e) {}
        mapRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!mapRef.current) return
    if (!position) return

    const latlng = [position.latitude, position.longitude]
    if (!markerRef.current) {
      markerRef.current = L.circleMarker(latlng, {
        radius: 8,
        fillColor: '#06b6d4',
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9
      }).addTo(mapRef.current)
    } else {
      markerRef.current.setLatLng(latlng)
    }

    mapRef.current.setView(latlng, 16, { animate: true })
  }, [position])

  return (
    <div className="mini-map-wrapper">
      <div ref={containerRef} className="mini-map-container" />
    </div>
  )
}
