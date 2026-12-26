/** The pages and data this site points to. Names, descriptions and licences are
 *  in the locale dictionaries: res.<slug>.*, src.<slug>.*. */
import type { SiteLink, LinkGroup } from '@/links';
import { features } from './features';

/** Which doctor is on duty on Sundays and holidays.
 *  The medical association's site policy asks that links point to the top page. */
export const dutyDoctors = { url: 'https://www.matsu-med.or.jp/', name: 'matsu-med.or.jp' };

export const resources: SiteLink[] = [
  { slug: 'city', url: 'https://www.city.matsumoto.nagano.jp/' },
  { slug: 'bousai', url: 'https://www.city.matsumoto.nagano.jp/site/bousai/' },
  { slug: 'anshin', url: 'https://www.city.matsumoto.nagano.jp/soshiki/7/2746.html' },
  { slug: 'garbage', url: 'https://www.city.matsumoto.nagano.jp/soshiki/58/78317.html' },
  { slug: 'dutyDoctor', url: dutyDoctors.url },
  { slug: 'kawabou', url: 'https://www.river.go.jp/index' },
  { slug: 'soramame', url: 'https://soramame.env.go.jp/' },
  { slug: 'raipolice', url: 'https://www.raipolice-nagano.jp/' },
  { slug: 'bus', url: 'https://www.city.matsumoto.nagano.jp/soshiki/222/3237.html' },
  { slug: 'line', url: 'https://page.line.me/ric7546t' },
];

/** Grouped by when you'd need them: emergencies first. */
export const resourceGroups: LinkGroup[] = [
  { title: 'res.groupEmergency', slugs: ['bousai', 'kawabou', 'dutyDoctor', 'raipolice', 'anshin'] },
  { title: 'res.groupCity', slugs: ['city', 'garbage', 'bus'] },
  { title: 'res.groupInfo', slugs: ['line', 'soramame'] },
];

/** Rows of the data table on the about page. */
export const sources: SiteLink[] = [
  { slug: 'jma', url: 'https://www.jma.go.jp/' },
  { slug: 'om', url: 'https://open-meteo.com/' },
  ...(features.pollen ? [{ slug: 'pollen', url: 'https://wxtech.weathernews.com/' }] : []),
  { slug: 'p2p', url: 'https://www.p2pquake.net/' },
  ...(features.alertsPage ? [{ slug: 'city', url: 'https://www.city.matsumoto.nagano.jp/' }] : []),
  { slug: 'crime', url: 'https://www.pref.nagano.lg.jp/police/toukei/hanzai/opendata.html' },
  // Gated on fireLiveData, not firePage: with the scraped feeds off we only link
  // to the bureau, so crediting them as a data source would be inaccurate.
  ...(features.fireLiveData ? [{ slug: 'fire', url: 'https://www.m-kouiki119.jp/' }] : []),
  ...(features.heatIndex ? [{ slug: 'heat', url: 'https://www.wbgt.env.go.jp/' }] : []),
  ...(features.garbagePage
    ? [{ slug: 'garbage', url: 'https://www.city.matsumoto.nagano.jp/soshiki/53/104597.html' }]
    : []),
  { slug: 'gtfs', url: 'https://gtfs-data.jp/' },
  { slug: 'shelter', url: 'https://www.gsi.go.jp/bousaichiri/hinanbasho.html' },
  { slug: 'aed', url: 'https://www.city.matsumoto.nagano.jp/soshiki/5/4172.html' },
  { slug: 'gsi', url: 'https://maps.gsi.go.jp/' },
];
