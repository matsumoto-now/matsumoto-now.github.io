# Matsumoto Now · 松本なう

An unofficial live dashboard for the people of Matsumoto City (松本市), Nagano, in 13
languages: weather, warnings, air quality, earthquakes, crime statistics,
city buses, evacuation shelters and AEDs, emergency and medical contacts, fire and
rescue, city offices, and the household waste calendar.

A volunteer community project, not affiliated with Matsumoto City or any data provider.
Data may be late or wrong: in an emergency follow official guidance (110 police,
119 fire and ambulance).

## What is here

The pages are built by code shared between several cities, kept in a separate private
repository. This one holds what is specific to Matsumoto:

| | |
|---|---|
| `city.ts`, `features.ts` | codes, coordinates, feeds, what the site shows |
| `facts.json` | hours, phones and fees, each with its official page and the wording found there |
| `offices.ts`, `links.ts` | city hall and branches, useful links, sources |
| `gtfs.mjs` | the bus feeds, readings of the line names, timetable PDFs |
| `scripts/` | the waste calendar's parser; the fire bureau and waste dictionary ones, switched off |
| `locales/`, `sections/`, `lib/` | Matsumoto's own sentences and parts of pages |
| `photos.ts`, `art/`, `public/` | photos, drawings, and `public/data/`, written by scripts only |

Corrections are welcome as issues, with a link to the official page. Checks do not run
on pull requests from forks, which cannot read the shared code.

## Data and permissions

| Source | Used for | Terms |
|---|---|---|
| [気象庁](https://www.jma.go.jp/) | observations (4 stations), warnings | attribution |
| [Open-Meteo](https://open-meteo.com/) | forecast, UV, modelled air quality | CC BY 4.0, non-commercial use |
| [P2P地震情報](https://www.p2pquake.net/) | earthquakes | secondary use permitted |
| [環境省 熱中症予防情報サイト](https://www.wbgt.env.go.jp/) | heat index (松本), heat alerts | PDL 1.0, attribution |
| [国土地理院](https://www.gsi.go.jp/) | shelters, map tiles | attribution |
| [長野県警察](https://www.pref.nagano.lg.jp/police/toukei/hanzai/opendata.html) | crime statistics | free reuse, CC BY 4.0-compatible; attribution, and saying that the data was processed |
| 松本市 GTFS ([gtfs-data.jp](https://gtfs-data.jp/)) | bus lines and stops | CC BY 4.0, attribution |
| 松本市 バス時刻表ページ | links to each line's timetable and fare PDF | no licence stated; only the addresses are stored |
| 松本市オープンデータ | AED locations | CC BY 4.0, attribution |
| 松本市 ごみ・資源物収集日程表 | waste calendar, 41 districts | in the city's open-data catalogue, CC BY 4.0, attribution |
| City, prefecture, police, fire bureau, immigration, medical association and Clean Center pages | addresses, hours, phones, fees | plain facts restated in our own words; every page is listed in `facts.json` |

Off, until the permission is written here:

- `alertsPage`: the city's RSS feeds and 松本安心ネット. The city's
  [terms](https://www.city.matsumoto.nagano.jp/site/userguide/58387.html) forbid reuse
  without permission: ask 秘書広報室 (0263-34-3271).
- `garbageDictionary`: the city's 「ごみ処理辞典（ごみだす）」. The city's site forbids reuse
  without permission (`/site/userguide/58387.html`), except for the datasets its open-data
  catalogue names, and the dictionary is not one of them: ask 環境業務課. The page links it.
  Only the script exists, not the search on the page.
- `fireLiveData`: 松本広域消防局's incident feed, 119 call counts and yearly statistics. No
  licence is published: ask the bureau (m-kouiki119.jp, 0263-25-0119). Both scripts are
  ready, and no fire data is committed while the flag is off.
- `measuredAir`: 環境省 そらまめくん. Preliminary values; the station is the prefecture's, so
  ask 長野県. The script is ready.
- `pollen`: Weathernews' Pollen Robo. Attribution required; confirm that a public site is
  acceptable.

## Set-up

Only once `alertsPage` is allowed, one optional secret besides the settings common to every city: `DEEPL_API_KEY` (free
DeepL account) translates the titles of city alerts into English and French, the only two
that fit in the free quota. The other languages show the English title. Without the key,
titles stay in Japanese.

The job for live data asks for two runs an hour, but GitHub drops most of them: in December 2026
one came through every 4 to 8 hours. The alerts page shows when each feed was last read,
and warns after 6 hours.

## Waste calendar

The city publishes one A3 PDF per district, with no table to download.
`scripts/fetch-garbage-data.mjs` reads them with `pdftotext` and recovers the grid from
the position of the words. A district is shown only if all three hold; otherwise the page
links its PDF:

- twelve months, in fiscal order;
- every day present once, in the column of its real weekday. A shift of one column would
  move everyone's collection day, and nothing on the page would look wrong;
- every collection code is known. A new code is reported, never guessed: it means that the
  city changed something people should read.

島内A/B print the month at the top left of its block instead of the right, which is
handled. 安曇 uses another layout, does not parse, and stays a PDF link. The attachment
numbers and the fiscal year are read again from the index page at every run: the city
replaces the whole set each April.

Residents choose by 町会 as well as by district, because few know their district's name.
The 467 names come from the same PDFs; `scripts/garbage-romaji.mjs` holds their readings.

## Ideas for later

- Live police reports (bears, suspicious persons, scams): the prefecture's map
  (map.police.nagano.dsvc.jp) has fresh data, but the terms forbid republication: ask
  生活安全企画課. The safety page links the map.
- Duty doctors (休日当番医): matsu-med.or.jp has a clean daily rotation, but forbids
  reproduction without written permission. The medical page links it.
- "What leaves from my stop": `bus-times.json` has no stop order, so
  `fetch-bus-data.mjs` would have to carry `stop_sequence` through.
- Live bus positions (checked 2026-10-12): the city's バスロケーション map reads
  `https://dashboard.wakoticket.net/information/<net>/latlon.csv` every 10 s, `<net>` being
  `matsumotoshiei`, `alpicokotsu` or `matsumotoshicombus`. It is an internal feed without
  a licence (the GTFS licence covers static data only): ask 交通ネットワーク課 (0263-34-3286).
  It has no CORS headers, so it needs a small proxy, and some rows are years old: filter by
  age.
- Crime map: the police files name neighbourhoods without coordinates, so they would need
  matching with 位置参照情報.
- The 特別収集 dates (tyres, fire extinguishers, gas cylinders, car batteries) are printed on
  the district calendars and nowhere else, outside the part the script reads.
- No fire-station map: people dial 119 rather than travel to a station, and some 15 fires a
  year are too few, and too close to sensationalism, to map.

## Photos

Cropped. Each keeps its author's licence:

| Author | Licence | Photos |
|---|---|---|
| Adrián Pérez | CC BY-SA 2.0 | [spring-cherry-bridge](https://commons.wikimedia.org/wiki/File:Matsumoto_Castle_Moat_Bridge_%2826828913331%29.jpg) |
| 663highland | CC BY-SA 4.0 | [spring-castle-alps](https://commons.wikimedia.org/wiki/File:250425_Mount_Nabekanmuri_and_Matsumoto_Castle_Matsumoto_Nagano_pref_Japan01s3.jpg) |
| CHIRDSAK SRICHAITON | Pexels License | [spring-kamikochi-peaks](https://www.pexels.com/photo/4615048/) |
| Dariusz Jemielniak ("Pundit") | CC BY-SA 3.0 | [summer-castle](https://commons.wikimedia.org/wiki/File:Matsumoto_castle_3.jpg) |
| Lii Chun | Pexels License | [summer-kamikochi-river](https://www.pexels.com/photo/32901389/) |
| Miwa | Pexels License | [summer-taisho-pond](https://www.pexels.com/photo/33286871/) |
| suradeach saetang | Pexels License | [autumn-castle-maple](https://www.pexels.com/photo/16553942/) |
| miyou_ 77 | Pexels License | [autumn-kamikochi-larch](https://www.pexels.com/photo/40757381/) |
| 柑橘類 | CC BY-SA 3.0 | [autumn-castle-clear](https://commons.wikimedia.org/wiki/File:Matsumoto_Castle_1-1.jpg) |
| Brian Jeffery Beggerly | CC BY 2.0 | [winter-castle-snow](https://commons.wikimedia.org/wiki/File:Kasteel_van_Matsumoto_in_de_sneeuw,_-7_februari_2014_a.jpg) |
| tsuruta yosuke | CC BY 2.0 | [winter-castle-alps](https://commons.wikimedia.org/wiki/File:%E6%9D%BE%E6%9C%AC%E5%9F%8E_-_Matsumoto_Castle_-_Flickr_-_tsuruta_yosuke.jpg) |
| Robs Quiambao | Pexels License | [winter-castle-alps-2](https://www.pexels.com/photo/21077158/) |
| Radek Kucharski | CC BY 2.0 | [night-castle-reflection](https://commons.wikimedia.org/wiki/File:Matsumoto_Castle_Reflection_-_Flickr_-_radkuch.13.jpg) |

The drawings in `art/` and the icon were made for this site.
