import * as FS from 'expo-file-system/legacy';
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { MAP_HTML } from '@/lib/offline/mapHtml';
import { packIdFromKey, type OfflineMapStyle } from '@/lib/offline/mapStyle';
import { packFileUri } from '@/lib/offline/offlineMaps';

/**
 * Offline map drawn with MapLibre GL JS inside a WebView, so it runs in Expo Go
 * (no custom native code). Tiles come from the downloaded .pmtiles files: the
 * page asks for byte ranges and this component reads them from disk.
 */

type Point = [lng: number, lat: number];
type FeatureCollection = { type: 'FeatureCollection'; features: unknown[] };

/** Pixels of the map that are covered by UI (e.g. the bottom sheet). */
export interface MapPadding {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface OfflineMapRef {
  easeTo(opts: { center: Point; zoom: number; duration?: number; padding?: MapPadding }): void;
  fitBounds(
    bounds: [west: number, south: number, east: number, north: number],
    opts?: { padding?: MapPadding; duration?: number },
  ): void;
}

interface Props {
  style?: StyleProp<ViewStyle>;
  mapStyle: OfflineMapStyle;
  initialCenter: Point;
  initialZoom: number;
  maxZoom?: number;
  route: FeatureCollection;
  rescuer: FeatureCollection;
  victim: FeatureCollection;
  /** Fires when the user drags or pinches the map. */
  onUserInteraction?: () => void;
}

// JSON that is safe to paste into injected JavaScript.
const js = (value: unknown) =>
  JSON.stringify(value).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const SOURCE = { html: MAP_HTML, baseUrl: 'https://localhost/' };

export const OfflineMap = forwardRef<OfflineMapRef, Props>(function OfflineMap(props, ref) {
  const { style, mapStyle, route, rescuer, victim, onUserInteraction } = props;
  const webRef = useRef<WebView>(null);
  const ready = useRef(false);
  const pendingCamera = useRef<object | null>(null);
  const latest = useRef(props);
  latest.current = props;

  const post = useCallback((msg: unknown) => {
    webRef.current?.injectJavaScript(`window.__fromRN && window.__fromRN(${js(msg)}); true;`);
  }, []);

  // Camera commands that arrive before the map is ready are kept (only the
  // latest one) and run as soon as the map starts.
  const sendCamera = useCallback(
    (msg: object) => {
      if (ready.current) post(msg);
      else pendingCamera.current = msg;
    },
    [post],
  );

  useImperativeHandle(
    ref,
    () => ({
      easeTo: (opts) => sendCamera({ type: 'easeTo', ...opts }),
      fitBounds: (bounds, opts) => sendCamera({ type: 'fitBounds', bounds, ...opts }),
    }),
    [sendCamera],
  );

  // Style changed (a pack was installed, removed or updated).
  useEffect(() => {
    if (ready.current) post({ type: 'style', style: mapStyle });
  }, [mapStyle, post]);

  // Route line and the two dots.
  useEffect(() => {
    if (ready.current) post({ type: 'data', data: { route, rescuer, victim } });
  }, [route, rescuer, victim, post]);

  const answerRange = useCallback(async (id: number, key: string, offset: number, length: number) => {
    try {
      const b64 = await FS.readAsStringAsync(packFileUri(packIdFromKey(key)), {
        encoding: FS.EncodingType.Base64,
        position: offset,
        length,
      });
      webRef.current?.injectJavaScript(`window.__rangeResult(${id}, ${js(b64)}); true;`);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'read failed';
      webRef.current?.injectJavaScript(`window.__rangeResult(${id}, '', ${js(message)}); true;`);
    }
  }, []);

  const onMessage = useCallback(
    (event: WebViewMessageEvent) => {
      let m: any;
      try {
        m = JSON.parse(event.nativeEvent.data);
      } catch {
        return;
      }
      switch (m.type) {
        case 'ready': {
          ready.current = true;
          const p = latest.current;
          post({
            type: 'init',
            style: p.mapStyle,
            center: p.initialCenter,
            zoom: p.initialZoom,
            maxZoom: p.maxZoom ?? 18,
            data: { route: p.route, rescuer: p.rescuer, victim: p.victim },
          });
          // Run the camera command that arrived while the map was loading.
          if (pendingCamera.current) {
            post(pendingCamera.current);
            pendingCamera.current = null;
          }
          break;
        }
        case 'range':
          answerRange(m.id, m.key, m.offset, m.length);
          break;
        case 'interaction':
          onUserInteraction?.();
          break;
        case 'log':
          if (__DEV__) console.warn('[map]', m.message);
          break;
      }
    },
    [answerRange, onUserInteraction, post],
  );

  return (
    <WebView
      ref={webRef}
      style={[styles.web, style]}
      source={SOURCE}
      originWhitelist={['*']}
      onMessage={onMessage}
      javaScriptEnabled
      domStorageEnabled
      scrollEnabled={false}
      bounces={false}
      overScrollMode="never"
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      setSupportMultipleWindows={false}
      onContentProcessDidTerminate={() => {
        // iOS killed the web process (memory). Reload and re-init.
        ready.current = false;
        webRef.current?.reload();
      }}
      onRenderProcessGone={() => {
        ready.current = false;
        webRef.current?.reload();
      }}
    />
  );
});

const styles = StyleSheet.create({
  web: { flex: 1, backgroundColor: '#F6F8F8' },
});