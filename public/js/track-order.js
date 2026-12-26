/* global io, L */

const socket = io({
    auth: {
        token: localStorage.getItem("token")
    }
});

const orderId = "69eb8df2a001cf28d3a53596";

socket.emit("joinOrder", orderId);

const map = L.map("map").setView([31.2, 30.99], 13);


L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "OpenStreetMap"
}).addTo(map);

const driverMarker = L.marker([31.160078, 30.970066]).addTo(map);
driverMarker.bindPopup("Driver");

const customerMarker = L.marker([31.160078, 30.970066]).addTo(map);
customerMarker.bindPopup("Customer");

function updateMapView() {
    map.fitBounds(
        [
            driverMarker.getLatLng(),
            customerMarker.getLatLng()
        ],
        {
            padding: [50, 50]
        }
    );
}

socket.on("driverLocationUpdated", (location) => {

    driverMarker.setLatLng([
        location.lat,
        location.lng
    ]);

    updateMapView();
});

socket.on("customerLocationUpdated", (location) => {

    customerMarker.setLatLng([
        location.lat,
        location.lng
    ]);

    updateMapView();
});