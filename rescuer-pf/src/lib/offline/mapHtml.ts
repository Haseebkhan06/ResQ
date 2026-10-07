import { MAPLIBRE_CSS, MAPLIBRE_JS, PMTILES_JS } from './mapLibs.generated';

/**
 * The page that runs inside the WebView. It draws the map with MapLibre GL JS
 * and reads the downloaded .pmtiles files through the React Native side:
 *
 *   PMTiles needs bytes [offset, offset+length) of a file
 *     -> page posts {type:'range'} to React Native
 *     -> React Native reads that slice of the local file (expo-file-system)
 *     -> React Native calls window.__rangeResult(id, base64) in the page
 *
 * Page -> RN messages: ready, range, interaction, log
 * RN -> page messages (window.__fromRN): init, style, data, easeTo, fitBounds
 *
 * NOTE: PAGE_SCRIPT lives inside a template literal, so never use backticks or
 * dollar-brace sequences inside it.
 */
const PAGE_SCRIPT = `
(function () {
  var RN = window.ReactNativeWebView;
  function send(m) { RN.postMessage(JSON.stringify(m)); }
  window.onerror = function (msg) { send({ type: 'log', message: String(msg) }); };

  if (!window.maplibregl || !window.pmtiles) {
    send({ type: 'log', message: 'Map libraries failed to load' });
    return;
  }

  // ---- byte-range bridge ----------------------------------------------------
  var pending = {};
  var nextId = 1;

  window.__rangeResult = function (id, b64, err) {
    var p = pending[id];
    if (!p) return;
    delete pending[id];
    if (err) { p.reject(new Error(err)); return; }
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    p.resolve({ data: bytes.buffer });
  };

  function BridgeSource(key) { this.key = key; }
  BridgeSource.prototype.getKey = function () { return this.key; };
  BridgeSource.prototype.getBytes = function (offset, length, signal) {
    var key = this.key;
    return new Promise(function (resolve, reject) {
      var id = nextId++;
      pending[id] = { resolve: resolve, reject: reject };
      if (signal) {
        signal.addEventListener('abort', function () {
          if (!pending[id]) return;
          delete pending[id];
          var e = new Error('aborted');
          e.name = 'AbortError';
          reject(e);
        });
      }
      send({ type: 'range', id: id, key: key, offset: offset, length: length });
    });
  };

  var protocol = new pmtiles.Protocol();
  maplibregl.addProtocol('pmtiles', protocol.tilev4);
  var registered = {};

  function registerPacks(style) {
    var src = style.sources || {};
    Object.keys(src).forEach(function (id) {
      var url = src[id].url || '';
      if (url.indexOf('pmtiles://') !== 0) return;
      var key = url.slice(10);
      if (registered[key]) return;
      registered[key] = true;
      protocol.add(new pmtiles.PMTiles(new BridgeSource(key)));
    });
  }

  // ---- map + overlays -------------------------------------------------------
  var EMPTY = { type: 'FeatureCollection', features: [] };
  var overlay = { route: EMPTY, rescuer: EMPTY, victim: EMPTY };
  var map = null;

  function addLayer(l) { if (!map.getLayer(l.id)) map.addLayer(l); }

  // Runs after every style load (setStyle wipes the previous sources/layers).
  function addOverlays() {
    ['route', 'rescuer', 'victim'].forEach(function (id) {
      if (!map.getSource(id)) map.addSource(id, { type: 'geojson', data: overlay[id] });
    });
    addLayer({ id: 'route-line', type: 'line', source: 'route',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#12A88A', 'line-width': 4, 'line-dasharray': [2, 1.5] } });
    addLayer({ id: 'rescuer-halo', type: 'circle', source: 'rescuer',
      paint: { 'circle-radius': 16, 'circle-color': '#2563EB', 'circle-opacity': 0.2 } });
    addLayer({ id: 'rescuer-dot', type: 'circle', source: 'rescuer',
      paint: { 'circle-radius': 7, 'circle-color': '#2563EB', 'circle-stroke-color': '#FFFFFF', 'circle-stroke-width': 3 } });
    addLayer({ id: 'victim-halo', type: 'circle', source: 'victim',
      paint: { 'circle-radius': 22, 'circle-color': '#E5484D', 'circle-opacity': 0.18 } });
    addLayer({ id: 'victim-dot', type: 'circle', source: 'victim',
      paint: { 'circle-radius': 11, 'circle-color': '#E5484D', 'circle-stroke-color': '#FFFFFF', 'circle-stroke-width': 3 } });
  }

  function init(m) {
    Object.keys(m.data || {}).forEach(function (k) { overlay[k] = m.data[k]; });
    registerPacks(m.style);
    map = new maplibregl.Map({
      container: 'map',
      style: m.style,
      center: m.center,
      zoom: m.zoom,
      maxZoom: m.maxZoom,
      attributionControl: { compact: true },
      dragRotate: false,
      pitchWithRotate: false
    });
    map.touchZoomRotate.disableRotation();
    map.on('style.load', addOverlays);
    // originalEvent is only set for finger gestures, not for easeTo/fitBounds.
    map.on('movestart', function (e) { if (e.originalEvent) send({ type: 'interaction' }); });
    map.on('error', function (e) {
      send({ type: 'log', message: (e && e.error && e.error.message) || 'map error' });
    });
  }

  function clamp(v, max) { return Math.max(0, Math.min(v || 0, max)); }

  // Padding that keeps the focus inside the part of the map not covered by the
  // bottom sheet. Top + bottom can never eat more than 85% of the height, so
  // some map always stays visible.
  function pad(p, c) {
    p = p || {};
    var h = c.clientHeight, w = c.clientWidth;
    var top = clamp(p.top, h * 0.8);
    var bottom = clamp(p.bottom, h * 0.8);
    var max = h * 0.85;
    if (top + bottom > max) {
      var s = max / (top + bottom);
      top *= s;
      bottom *= s;
    }
    return {
      top: top,
      bottom: bottom,
      left: clamp(p.left, w * 0.3),
      right: clamp(p.right, w * 0.3)
    };
  }

  window.__fromRN = function (m) {
    if (m.type === 'init') { init(m); return; }
    if (!map) return;
    if (m.type === 'style') {
      registerPacks(m.style);
      map.setStyle(m.style);
    } else if (m.type === 'data') {
      Object.keys(m.data).forEach(function (k) {
        overlay[k] = m.data[k];
        var s = map.getSource(k);
        if (s) s.setData(m.data[k]);
      });
    } else if (m.type === 'easeTo') {
      map.easeTo({
        center: m.center,
        zoom: m.zoom,
        duration: m.duration || 0,
        padding: pad(m.padding, map.getContainer())
      });
    } else if (m.type === 'fitBounds') {
      map.fitBounds(m.bounds, {
        padding: pad(m.padding, map.getContainer()),
        maxZoom: 17,
        duration: m.duration || 0
      });
    }
  };

  send({ type: 'ready' });
})();
`;

export const MAP_HTML = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<style>${MAPLIBRE_CSS}</style>
<style>
  html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #F6F8F8; }
  body { overflow: hidden; -webkit-tap-highlight-color: transparent; }
</style>
</head>
<body>
<div id="map"></div>
<script>${MAPLIBRE_JS}</script>
<script>${PMTILES_JS}</script>
<script>${PAGE_SCRIPT}</script>
</body>
</html>`;