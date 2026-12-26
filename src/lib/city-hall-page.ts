/** City Hall page: map of the main office and its branches, ranked by distance
 *  once the visitor shares their location (which never leaves the browser). */

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ui, getLang, type UIKey } from '../i18n/ui';
import { addLocateControl } from './geolocate';
import { addExpandControl, mapError } from './map-expand';
import { branches, cityHall, mapsUrl, officeName, type Office } from './city-offices';
import { formatDistance } from './format-distance';

function make(tag: string, className?: string, text?: string): HTMLElement {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function initCityHallPage(): void {
  const host = document.querySelector<HTMLElement>('#office-map');
  if (!host) return;
  const lang = getLang();
  const t = (k: UIKey): string => ui[lang][k];
  try {
    const css = getComputedStyle(document.documentElement);
    const color = (name: string): string => css.getPropertyValue(name).trim();
    const offices = [cityHall, ...branches];
    const map = L.map(host);
    // Open on the plain, where 17 of the 21 offices are: fitting 奈川 and 安曇
    // too would shrink the city itself to a few pixels.
    map.setView([36.222, 137.95], 11);
    L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution:
        '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">国土地理院</a>',
    }).addTo(map);

    const popup = (o: Office): HTMLElement => {
      const box = make('div');
      box.append(make('strong', undefined, officeName(o, lang)), make('div', undefined, o.address));
      const tel = make('a', undefined, o.tel) as HTMLAnchorElement;
      tel.href = `tel:${o.tel.replaceAll('-', '')}`;
      box.appendChild(tel);
      return box;
    };
    const markers = new Map(
      offices.map((o) => [
        o,
        L.circleMarker([o.lat, o.lon], {
          radius: o.main ? 11 : 8,
          color: '#ffffff',
          weight: 2,
          fillColor: color(o.main ? '--status-critical' : '--accent'),
          fillOpacity: 1,
        })
          .bindPopup(popup(o))
          .bindTooltip(officeName(o, lang))
          .addTo(map),
      ]),
    );

    const list = document.querySelector<HTMLElement>('[data-nearest-list]');
    const locate = addLocateControl(map, t, (here) => {
      const ranked = offices
        .map((o) => ({ o, d: map.distance(here, [o.lat, o.lon]) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 3);
      markers.get(ranked[0].o)?.openPopup();
      list?.replaceChildren(
        ...ranked.map(({ o, d }) => {
          const li = make('li', 'nearest-item');
          const main = make('button', 'nearest-main') as HTMLButtonElement;
          main.type = 'button';
          main.append(
            make('strong', undefined, officeName(o, lang)),
            make('span', 'nearest-dist', formatDistance(d)),
            make('span', 'nearest-meta', `${o.address} · ${o.tel}`),
          );
          main.addEventListener('click', () => {
            map.setView([o.lat, o.lon], Math.max(map.getZoom(), 16));
            markers.get(o)?.openPopup();
            host.scrollIntoView({ behavior: 'smooth', block: 'center' });
          });
          const dir = make('a', 'nearest-dir', t('shelter.directions')) as HTMLAnchorElement;
          dir.href = mapsUrl(o);
          dir.target = '_blank';
          dir.rel = 'noopener';
          li.append(main, dir);
          return li;
        }),
      );
    });
    const btn = document.querySelector<HTMLButtonElement>('[data-nearest-btn]');
    if (btn) {
      btn.disabled = false;
      btn.addEventListener('click', locate);
    }
    addExpandControl(map, t);
  } catch {
    mapError(host, t);
  }
}
