// =======================
// BASEMAP
// =======================

const osmLayer = new ol.layer.Tile({
  source: new ol.source.OSM(),
  visible: true,
});

const satelliteLayer = new ol.layer.Tile({
  source: new ol.source.XYZ({
    url: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  }),
  visible: false,
});

// =======================
// MAP
// =======================

const map = new ol.Map({
  target: "map",
  layers: [osmLayer, satelliteLayer],
  view: new ol.View({
    center: ol.proj.fromLonLat([110.3695, -7.7956]),
    zoom: 12,
  }),
});

// =======================
// MARKER SOURCE
// =======================

const markerSource = new ol.source.Vector();

const markerLayer = new ol.layer.Vector({
  source: markerSource,
  style: function (feature) {
    const kategori = feature.get("kategori");

    let color = "blue";

    if (kategori === "landmark") color = "red";
    if (kategori === "museum") color = "green";
    if (kategori === "ruang_publik") color = "orange";

    return new ol.style.Style({
      image: new ol.style.Circle({
        radius: 7,
        fill: new ol.style.Fill({
          color: color,
        }),
        stroke: new ol.style.Stroke({
          color: "white",
          width: 2,
        }),
      }),
    });
  },
});

map.addLayer(markerLayer);

// =======================
// LOAD CSV
// =======================

fetch("data.csv")
  .then((response) => response.text())
  .then((data) => {
    const rows = data.split("\n").slice(1);

    rows.forEach((row) => {
      const cols = row.split(",");

      const nama = cols[0];
      const lon = parseFloat(cols[1]);
      const lat = parseFloat(cols[2]);
      const kategori = cols[3];
      const deskripsi = cols[4];

      if (!lon || !lat) return;

      const feature = new ol.Feature({
        geometry: new ol.geom.Point(ol.proj.fromLonLat([lon, lat])),
        nama: nama,
        kategori: kategori,
        deskripsi: deskripsi,
      });

      markerSource.addFeature(feature);
    });
  });

// =======================
// POPUP
// =======================

const popupElement = document.createElement("div");
popupElement.className = "popup";

popupElement.style.background = "white";
popupElement.style.padding = "10px";
popupElement.style.borderRadius = "8px";
popupElement.style.border = "1px solid gray";

const popup = new ol.Overlay({
  element: popupElement,
  positioning: "bottom-center",
  stopEvent: false,
  offset: [0, -10],
});

map.addOverlay(popup);

map.on("click", function (evt) {
  const feature = map.forEachFeatureAtPixel(evt.pixel, (f) => f);

  if (feature) {
    const coordinates = feature.getGeometry().getCoordinates();

    popup.setPosition(coordinates);

    popupElement.innerHTML = `
      <b>${feature.get("nama")}</b><br>
      Kategori: ${feature.get("kategori")}<br>
      ${feature.get("deskripsi")}
    `;
  } else {
    popup.setPosition(undefined);
  }
});

// =======================
// FILTER
// =======================

document.querySelectorAll("#filter button").forEach((button) => {
  button.addEventListener("click", () => {
    const kategori = button.dataset.cat;

    markerLayer.setStyle(function (feature) {
      const featureKategori = feature.get("kategori");

      if (kategori === "all" || kategori === featureKategori) {
        let color = "blue";

        if (featureKategori === "landmark") color = "red";
        if (featureKategori === "museum") color = "green";
        if (featureKategori === "ruang_publik") color = "orange";

        return new ol.style.Style({
          image: new ol.style.Circle({
            radius: 7,
            fill: new ol.style.Fill({
              color: color,
            }),
            stroke: new ol.style.Stroke({
              color: "white",
              width: 2,
            }),
          }),
        });
      }

      return null;
    });
  });
});

// =======================
// BASEMAP SWITCHER
// =======================

document.getElementById("osmBtn").addEventListener("click", () => {
  osmLayer.setVisible(true);
  satelliteLayer.setVisible(false);
});

document.getElementById("satBtn").addEventListener("click", () => {
  osmLayer.setVisible(false);
  satelliteLayer.setVisible(true);
});

// =======================
// WMS LAYER
// =======================

const wmsLayer = new ol.layer.Tile({
  source: new ol.source.TileWMS({
    url: "https://ahocevar.com/geoserver/wms",
    params: {
      LAYERS: "ne:ne",
      TILED: true,
    },
    serverType: "geoserver",
  }),
  opacity: 0.6,
  visible: true,
});

map.addLayer(wmsLayer);

// =======================
// TOGGLE WMS
// =======================

document.getElementById("toggle-wms").addEventListener("click", () => {
  const currentVisibility = wmsLayer.getVisible();

  wmsLayer.setVisible(!currentVisibility);

  if (currentVisibility) {
    alert("Layer WMS disembunyikan");
  } else {
    alert("Layer WMS ditampilkan");
  }
});
