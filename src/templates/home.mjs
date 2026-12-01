// Homepage: two services on one map, plus a crawlable places index.
// Markup inside <div class="app"> grew from design/design-source.html. Dynamic regions
// (#chips, the two location lists, …) are pre-rendered in their initial state so the page is
// complete before JavaScript runs and nothing shifts when it does.
//
// One page, three views. <html data-svc> says which one is showing (see SVC_BOOT below):
//   (none)   the main page: two service cards, "Plan my tour" and "Request my transfer"  (#svc)
//   "tour"   the guided tour planner (see "Guided trip planner" in README.md):
//              the map with one instruction (#guide) → a place opens as a dialog (#dcard)
//              → the compact itinerary (#trip) → review, details, send (#mbg)
//   "sh"     transfers (see "Airport shuttle" in README.md):
//              two locations, pickup A and drop-off B (#tcard) → details → review → send (#mbg)
// The two services keep separate state in src/js/app.js and never change each other.
// Phones (up to 600px wide) show the same three views as a full-height map with a sheet over its
// lower part: #sheet (place cards) and the trip panel. A place opens as the same dialog (#dcard)
// as on wider screens. See "Phones: the map is the menu" in README.md.
import { CATS, DESTS, TRANSFER_GROUPS, TRANSFER_PLACES } from '../data/destinations.mjs';
import { brand, esc, menu, picture, waLink } from './layout.mjs';

// Inline in <head>, before first paint: a visitor who comes back to a trip or transfer in
// progress, or who follows a link such as /#add=kandy or /#transfer, goes straight to that
// service instead of seeing the service cards flash by. src/js/app.js reads the same attribute.
export const SVC_BOOT = `(function(){try{var h=location.hash,s=JSON.parse(localStorage.getItem('eranorris-trip-v1')||'{}'),t=s.tr||{},m='';if(h==='#transfer')m='sh';else if(/^#(tour$|add=|place=|experiences=|exp=)/.test(h))m='tour';else if(s.mode==='shuttle'&&(t.from||t.to))m='sh';else if(s.mode==='tour'&&((s.stops||[]).length||s.pickup))m='tour';if(m)document.documentElement.setAttribute('data-svc',m)}catch(e){}})()`;

const SEARCH_ICON = (s) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>`;

const CHEVRON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>`;

function chips() {
  const counts = { all: DESTS.length };
  DESTS.forEach((d) => (counts[d.cat] = (counts[d.cat] || 0) + 1));
  return [['all', 'All', null], ...Object.entries(CATS).map(([k, v]) => [k, v.label, v.c])]
    .map(
      ([k, l, c]) =>
        `<button class="chip ${k === 'all' ? 'on' : ''}" data-f="${k}" aria-pressed="${k === 'all'}">${c ? `<i style="--c:${c}"></i>` : ''}${l}<small>${counts[k]}</small></button>`,
    )
    .join('');
}

// Phones: the round "back" button over the map (src/styles/app.css, "Phones").
const BACK = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"></path></svg>`;

const PLANE = `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"></path></svg>`;
const SWAP = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v16m0 0-3.5-3.5M7 20l3.5-3.5M17 20V4m0 0-3.5 3.5M17 4l3.5 3.5"></path></svg>`;

// The same list of places for "Pickup location" and "Drop-off location" (TRANSFER_PLACES).
function placeOptions(placeholder) {
  const groups = Object.entries(TRANSFER_GROUPS)
    .map(([g, label]) => `<optgroup label="${esc(label)}">${TRANSFER_PLACES.filter((p) => p.group === g).map((p) => `<option value="${p.id}">${esc(p.label)}</option>`).join('')}</optgroup>`)
    .join('');
  return `<option value="" disabled selected>${placeholder}</option>${groups}<option value="pin">Somewhere else: drop a pin on the map</option>`;
}

// One card per service on the main page. The pictures are drawn from what the map already
// uses (place photos, the airport marker, the dotted route), so the two cards belong together.
function serviceCards(ctx) {
  const med = (id) => `<span class="svc-m"><img src="${ctx.photos[id].med}" alt="" width="96" height="96" decoding="async"></span>`;
  return `<div class="svc" id="svc">
        <article class="svc-c" aria-labelledby="svcTour">
          <div class="svc-v tour" aria-hidden="true">${['sigiriya', 'kandy', 'ella', 'galle'].map(med).join('')}</div>
          <div class="svc-b">
            <h2 id="svcTour">Plan your private Sri Lanka tour</h2>
            <span class="svc-sh" aria-hidden="true">Plan a tour</span>
            <p>Pick the places and experiences you love, and we’ll shape them into a private tour with your own driver.</p>
            <p class="svc-s">Pick places on the map</p>
            <button type="button" class="btn primary" data-go="tour">Plan my tour</button>
          </div>
        </article>
        <article class="svc-c" aria-labelledby="svcSh">
          <div class="svc-v sh" aria-hidden="true"><span class="svc-pt a">${PLANE}</span><span class="svc-ln"></span><span class="svc-pt b"></span></div>
          <div class="svc-b">
            <h2 id="svcSh">Arrange your airport or private transfer</h2>
            <span class="svc-sh" aria-hidden="true">Airport transfer</span>
            <p>Airport pickups, drop-offs and city-to-city rides. Choose where and when, and we’ll send you a quote.</p>
            <p class="svc-s">Set pickup and drop-off</p>
            <button type="button" class="btn primary" data-go="shuttle">Request my transfer</button>
          </div>
        </article>
      </div>`;
}

function placeCards(ctx) {
  return DESTS.map((d) => {
    const ph = ctx.photos[d.id];
    return `<li class="pl-card">
      ${picture(ph, [['w480', 480], ['w640', 640], ['w800', 800]], { sizes: '(max-width: 560px) 108px, (max-width: 600px) calc(100vw - 32px), (max-width: 1240px) 33vw, 300px', alt: d.alt, width: 480, height: 320, attrs: 'loading="lazy" decoding="async"' })}
      <div class="pl-body">
        <div class="dc-meta"><span class="tag" style="--c:${CATS[d.cat].c}">${CATS[d.cat].label}</span><span>${esc(d.hl)}</span></div>
        <h3><a href="${ctx.u(`/places/${d.id}/`)}">${esc(d.name)}</a></h3>
        <p>${esc(d.desc)}</p>
      </div>
    </li>`;
  }).join('\n    ');
}

export function homeBody(ctx) {
  const { site } = ctx;
  return `<header class="top map-top">
  <button type="button" class="back" id="backBtn" aria-label="Back">${BACK}</button>
  ${brand(ctx)}
  <div class="top-r"><button class="trip-pill" id="tripPill" hidden><span id="pillLbl">Your tour</span> <b id="pillCount">0</b></button>${menu(ctx)}</div>
</header>

<main id="content">
<div class="app">
  <section class="mapwrap" id="mapwrap" aria-labelledby="h1">
    <div id="map" role="region" aria-label="Map of Sri Lanka with ${DESTS.length} places. Tab to a place and press Enter to open it."></div>
    <div class="shade"></div>
    <div class="overlay">
      <div class="svc-tabs" id="modes" role="group" aria-label="Choose a service"><button type="button" data-mode="tour" aria-pressed="false">Private tour</button><button type="button" data-mode="shuttle" aria-pressed="false">Private transfer</button></div>
      <p class="eyebrow">Two ways to travel with us</p>
      <h1 id="h1" data-m="home" tabindex="-1">Private tours and <em>airport transfers</em> in Sri Lanka</h1>
      <p class="guide" id="guide" data-k="home">Plan a private tour around the island, or get a transfer from the airport or between towns, always with your own driver.</p>

      ${serviceCards(ctx)}

      <div class="tour-ui">
        <div class="search" role="search">
          <label class="sbox">
            ${SEARCH_ICON(18)}
            <input id="q" type="text" placeholder="Search Sigiriya, Ella, leopards…" autocomplete="off" aria-label="Search places" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="results">
            <kbd aria-hidden="true">/</kbd>
          </label>
          <ul class="results" id="results" role="listbox" aria-label="Matching places" hidden></ul>
        </div>
        <div class="chips" id="chips" role="group" aria-label="Filter places by type">${chips()}</div>
      </div>

      <section class="tcard" id="tcard" aria-labelledby="tcH">
        <h2 class="tagl" id="tcH"><span class="svc-l">Your transfer</span><span class="svc-sh">Airport transfer</span></h2>
        <p class="tc-hint">Tap a place on the map to set A or B.</p>
        <!-- Phones: the two rows sit in one box. A row shows the short name of what was chosen
             (.tf-v); the list itself lies over the whole row, unseen, so a tap anywhere opens it. -->
        <div class="tfs">
        <div class="tf" id="tfFrom">
          <label for="tFrom"><b class="ab" aria-hidden="true">A</b><span>Pickup<span class="tf-x"> location</span></span></label>
          <div class="field"><select id="tFrom" aria-describedby="tFromErr">${placeOptions('Choose where we pick you up')}</select><span class="tf-v" id="tFromV" aria-hidden="true"></span></div>
          <p class="err" id="tFromErr" role="alert" hidden></p>
        </div>
        <button type="button" class="tswap" id="tSwap" aria-label="Swap pickup and drop-off" disabled>${SWAP}</button>
        <div class="tf" id="tfTo">
          <label for="tTo"><b class="ab" aria-hidden="true">B</b><span>Drop-off<span class="tf-x"> location</span></span></label>
          <div class="field"><select id="tTo" aria-describedby="tToErr">${placeOptions('Choose where we take you')}</select><span class="tf-v" id="tToV" aria-hidden="true"></span></div>
          <p class="err" id="tToErr" role="alert" hidden></p>
        </div>
        </div>
        <p class="tsum" id="tSum" aria-live="polite" hidden></p>
        <div class="t-acts"><button type="button" class="linkbtn mut" id="tClear" hidden>Clear</button><button type="button" class="btn primary" id="tGo">Finish planning</button></div>
      </section>
    </div>
    <div class="map-fallback" role="note"><b>The planner isn’t available</b>It needs JavaScript and the interactive map. You can still <a href="#places">browse all ${DESTS.length} places</a> below. To plan a private tour or request an airport or private transfer, message us on <a href="${waLink(ctx, `Hello ${site.name}, I’d like to plan a private tour or request a transfer in Sri Lanka.`)}" target="_blank" rel="noopener">WhatsApp</a> or email <a href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a>.</div>
    <div class="pinbanner" id="pinBanner" hidden><span id="pinTxt">Click the map to set your starting point</span><button id="pinCancel">Cancel</button></div>
    <div class="choosebar" id="chooseBar" role="group" aria-labelledby="chTitle" hidden>
      <p class="ch-t" id="chTitle" tabindex="-1">Where does your tour start?</p>
      <p class="ch-e" id="chErr" hidden>Please choose where we pick you up, then press “Finish planning” again.</p>
      <p class="ch-k"><span class="k-pl" aria-hidden="true"></span>Places <span class="k-hub" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"></path></svg></span>Airports and cities</p>
      <div class="ch-a"><button type="button" class="btn ghost" id="chSame" hidden>Same as start</button><button type="button" class="btn ghost" id="chPin">Drop a pin</button><button type="button" class="btn ghost" id="chCancel">Cancel</button></div>
    </div>

    <aside class="trip" id="trip" aria-labelledby="tripH" hidden>
      <h2 class="trip-h" id="tripH"><button type="button" class="trip-tg" id="tripTg" aria-expanded="true" aria-controls="tripBody"><span class="t">Your tour</span><span class="c" id="tripCount"></span>${CHEVRON}</button></h2>
      <div class="trip-q">
        <ul class="trip-strip" id="tripStrip" aria-label="Your places, in order"></ul>
        <div class="trip-ends"><button type="button" class="trip-start" data-end="start">Start</button><button type="button" class="trip-start" data-end="end">End</button></div>
      </div>
      <div class="trip-b" id="tripBody">
        <section class="trip-sec" aria-labelledby="tsStart">
          <h3 class="tagl" id="tsStart">Start and end</h3>
          <div class="ends">
            <button type="button" class="end-row" data-end="start" aria-describedby="pkNote">Start</button>
            <button type="button" class="end-row" data-end="end" aria-describedby="pkNote">End</button>
          </div>
          <p class="hint" id="pkNote">Choose where your tour starts and ends on the map.</p>
        </section>
        <section class="trip-sec" aria-labelledby="tsPlaces">
          <div class="trip-sec-h"><h3 class="tagl" id="tsPlaces">Places to visit</h3><button type="button" class="linkbtn" id="optBtn" hidden>Shortest route</button></div>
          <ol class="tl" id="stops"></ol>
        </section>
        <p class="trip-clear"><button type="button" class="linkbtn mut" id="tripClear">Clear tour</button></p>
      </div>
      <div class="trip-f">
        <button type="button" class="btn ghost" id="addMore" aria-label="Add another place"><span aria-hidden="true">+ Add another<span class="lg"> place</span></span></button>
        <button type="button" class="btn primary" id="finishBtn">Finish planning</button>
      </div>
    </aside>

    <section class="sheet" id="sheet" aria-label="Places to choose" hidden>
      <div class="sh-head"><p class="sh-hint">Tap a place, or swipe the cards.</p><button type="button" class="sh-trip" id="shTrip" hidden>Your tour <b id="shTripN">0</b></button></div>
      <ul class="cards" id="cards" aria-label="Places"></ul>
    </section>
  </section>
</div>

<section class="places" id="places" aria-labelledby="placesH">
  <div class="places-in">
    <div class="places-h">
      <h2 id="placesH">Places you can add to a private tour of Sri Lanka</h2>
      <p>Every place on the map, from the ancient cities of the Cultural Triangle to the tea country, the national parks and the coast. Add any of them to your route and we’ll plan the driving between them.</p>
    </div>
    <ul class="pl-grid">
    ${placeCards(ctx)}
    </ul>
  </div>
</section>
</main>

<div class="dback" id="dback" hidden><article class="dcard" id="dcard" role="dialog" aria-modal="true" aria-labelledby="dcTitle" hidden></article></div>
<div class="mbg" id="mbg" hidden></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}
