


import React, { useState, useEffect, useRef } from "react";

import {
  GoogleMap,
  LoadScript,
  Marker,
  InfoWindow,
  DirectionsRenderer,
} from "@react-google-maps/api";
import "./Maps.css";

// ✅ Google Maps settings
const containerStyle = {
  width: "100%",
  height: "80vh",
};

const defaultCenter = { lat: 40.7128, lng: -74.006 }; // fallback
const libraries = ["places"]; // ✅ keep outside component to prevent reloading

const Maps = () => {
  const [userLocation, setUserLocation] = useState(null);
  const [places, setPlaces] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [error, setError] = useState(null);
  const [directions, setDirections] = useState(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const mapRef = useRef(null);

  // ✅ Get user location
  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported by your browser.");
      setUserLocation(defaultCenter);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        setError("Couldn't get location. Using default.");
        setUserLocation(defaultCenter);
      }
    );
  }, []);

  // ✅ Fetch nearby hospitals & pharmacies
  useEffect(() => {
    if (!userLocation || !isMapLoaded || !window.google?.maps?.places) return;

    const fetchPlaces = (type) => {
      return new Promise((resolve, reject) => {
        const service = new window.google.maps.places.PlacesService(
          document.createElement("div")
        );

        service.nearbySearch(
          {
            location: userLocation,
            radius: 5000,
            keyword: type, // ✅ FIX for Places API (New)
          },
          (results, status) => {
            if (
              status === window.google.maps.places.PlacesServiceStatus.OK &&
              results
            ) {
              resolve(
                results.map((place) => ({
                  id: place.place_id,
                  name: place.name,
                  latitude: place.geometry.location.lat(),
                  longitude: place.geometry.location.lng(),
                  address: place.vicinity,
                  type,
                  specialization: place.types?.join(", ") || "",
                }))
              );
            } else {
              reject(`Failed to fetch ${type}: ${status}`);
            }
          }
        );
      });
    };

    Promise.all([fetchPlaces("hospital"), fetchPlaces("pharmacy")])
      .then(([hospitals, pharmacies]) => setPlaces([...hospitals, ...pharmacies]))
      .catch((err) => {
        console.error(err);
        setError("Could not fetch nearby hospitals & pharmacies.");
      });
  }, [userLocation, isMapLoaded]);

  // ✅ Get place details on marker click
  const fetchPlaceDetails = (placeId, callback) => {
    const service = new window.google.maps.places.PlacesService(
      document.createElement("div")
    );

    service.getDetails(
      {
        placeId,
        fields: [
          "name",
          "formatted_phone_number",
          "formatted_address",
          "opening_hours",
          "website",
        ],
      },
      (place, status) => {
        callback(
          status === window.google.maps.places.PlacesServiceStatus.OK
            ? place
            : null
        );
      }
    );
  };

  const handleMarkerClick = (place) => {
    fetchPlaceDetails(place.id, (details) => {
      setSelectedPlace({
        ...place,
        phone: details?.formatted_phone_number || "",
        address: details?.formatted_address || place.address,
        website: details?.website || "",
      });

      if (userLocation) {
        const directionsService = new window.google.maps.DirectionsService();
        directionsService.route(
          {
            origin: userLocation,
            destination: {
              lat: place.latitude,
              lng: place.longitude,
            },
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            setDirections(status === "OK" ? result : null);
          }
        );
      }
    });
  };

  const handleMapLoad = (map) => {
    mapRef.current = map;
    setIsMapLoaded(true);
  };

  return (
    <div className="map-page">
      <div className="map-header">
        <h1 className="map-title">Nearby Hospitals & Pharmacies</h1>
        {error && <p className="map-error">{error}</p>}
      </div>

      <div className="map-container">
        <LoadScript
          googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
          libraries={libraries}
        >
          <GoogleMap
            mapContainerStyle={containerStyle}
            center={userLocation || defaultCenter}
            zoom={14}
            onLoad={handleMapLoad}
            options={{
              zoomControl: true,
              mapTypeControl: false,
              streetViewControl: false,
              fullscreenControl: true,
            }}
          >
            {/* User location marker */}
            {userLocation && (
              <Marker
                position={userLocation}
                icon={{
                  url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
                  scaledSize: new window.google.maps.Size(40, 40),
                }}
                title="Your Location"
              />
            )}

            {/* Places markers */}
            {places.map((place) => (
              <Marker
                key={place.id}
                position={{ lat: place.latitude, lng: place.longitude }}
                onClick={() => handleMarkerClick(place)}
                icon={{
                  url:
                    place.type === "hospital"
                      ? "http://maps.google.com/mapfiles/ms/icons/red-dot.png"
                      : "http://maps.google.com/mapfiles/ms/icons/green-dot.png",
                  scaledSize: new window.google.maps.Size(30, 30),
                }}
                title={place.name}
              />
            ))}

            {/* Info popup */}
            {selectedPlace && (
              <InfoWindow
                position={{
                  lat: selectedPlace.latitude,
                  lng: selectedPlace.longitude,
                }}
                onCloseClick={() => {
                  setSelectedPlace(null);
                  setDirections(null);
                }}
              >
                <div className="info-window">
                  <h2>{selectedPlace.name}</h2>
                  <p>
                    <b>Type:</b> {selectedPlace.type}
                  </p>
                  <p>
                    <b>Address:</b> {selectedPlace.address}
                  </p>
                  {selectedPlace.phone && (
                    <p>
                      <b>Phone:</b> {selectedPlace.phone}
                    </p>
                  )}
                  {selectedPlace.website && (
                    <p>
                      <b>Website:</b>{" "}
                      <a
                        href={selectedPlace.website}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {selectedPlace.website}
                      </a>
                    </p>
                  )}
                </div>
              </InfoWindow>
            )}

            {/* Route line */}
            {directions && (
              <DirectionsRenderer
                directions={directions}
                options={{
                  suppressMarkers: true,
                  polylineOptions: {
                    strokeColor: "#4F46E5",
                    strokeWeight: 5,
                  },
                }}
              />
            )}
          </GoogleMap>
        </LoadScript>
      </div>

      <footer className="map-footer">
        <div className="footer-icons">
          <span className="legend hospital">🔴 Hospital</span>
          <span className="legend pharmacy">🟢 Pharmacy</span>
          <span className="legend user">🔵 You</span>
        </div>
        <p className="footer-text">HealthEase © 2025 — All rights reserved</p>
      </footer>
    </div>
  );
};

export default Maps;
