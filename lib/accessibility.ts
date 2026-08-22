import { AccessNeed } from './types';
import { accessibilityScore, accessibilityScoresBySlug } from './accessibilityScores';

export { accessibilityScore, accessibilityScoresBySlug } from './accessibilityScores';

export type AccessSupport = 'yes' | 'limited' | 'unknown';

export type AccessiblePlace = {
  name: string;
  support: Record<AccessNeed, AccessSupport>;
  evidence: string;
  limitations?: string;
  sourceUrl: string;
  sourceLabel: string;
};

export type DestinationAccessibility = {
  summary: string;
  planningNote: string;
  places: AccessiblePlace[];
  checkedAt: string;
};

export const accessNeedOptions: Array<{
  id: AccessNeed;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'mobility',
    label: 'Wheelchair & mobility',
    shortLabel: 'Mobility',
    description: 'Step-free routes, lifts, accessible toilets and wheelchair services.',
  },
  {
    id: 'vision',
    label: 'Blind & low vision',
    shortLabel: 'Vision',
    description: 'Braille, tactile guidance, audio description and screen-reader information.',
  },
  {
    id: 'hearing',
    label: 'Deaf & hard of hearing',
    shortLabel: 'Hearing',
    description: 'Captions, hearing loops, visual alerts and sign-language services.',
  },
  {
    id: 'communication',
    label: 'Speech & communication',
    shortLabel: 'Communication',
    description: 'Text, pictogram, relay or writing-based ways to request help.',
  },
];

const support = (
  mobility: AccessSupport,
  vision: AccessSupport,
  hearing: AccessSupport,
  communication: AccessSupport,
): Record<AccessNeed, AccessSupport> => ({ mobility, vision, hearing, communication });

export const accessibilityBySlug: Record<string, DestinationAccessibility> = {
  bali: {
    summary: 'Verified step-free access at selected modern venues; access across Bali remains uneven.',
    planningNote: 'Confirm transport, paths and toilets with every venue before travelling.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'SAKA Museum',
        support: support('yes', 'unknown', 'unknown', 'unknown'),
        evidence: 'Galleries, café and restrooms use wide ramps or lifts; the museum trail is wheelchair accessible.',
        sourceUrl: 'https://www.sakamuseum.org/en/faq',
        sourceLabel: 'SAKA Museum accessibility FAQ',
      },
      {
        name: 'Waterbom Bali',
        support: support('limited', 'unknown', 'unknown', 'unknown'),
        evidence: 'Main areas include ramps, wide paths and accessible toilets.',
        limitations: 'Slide towers use stairs and some attractions are not accessible.',
        sourceUrl: 'https://www.waterbom-bali.com/accessibility?___from_store=english&___store=english',
        sourceLabel: 'Waterbom accessibility guide',
      },
    ],
  },
  goa: {
    summary: 'Mobility and tactile features are documented at selected public facilities, not across all of Goa.',
    planningNote: 'Beach surfaces and heritage buildings vary; confirm each planned stop.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'Miramar Boardwalk',
        support: support('yes', 'unknown', 'unknown', 'unknown'),
        evidence: 'Barrier-free paths, accessible seating and floating wheelchairs are documented.',
        sourceUrl: 'https://goa-tourism.com/news/goa-moves-towards-becoming-a-divyang-friendly-state-with-the-inauguration-of-the-miramar-boardwalk/',
        sourceLabel: 'Goa Tourism',
      },
      {
        name: 'Goa Dabolim Airport',
        support: support('yes', 'limited', 'unknown', 'unknown'),
        evidence: 'PRM assistance, ramps, lifts, accessible toilets and tactile flooring are listed.',
        sourceUrl: 'https://www.aai.aero/en/node/2665',
        sourceLabel: 'Airports Authority of India',
      },
    ],
  },
  jaipur: {
    summary: 'Official attraction-level accessibility detail is limited, so Roamly avoids broad claims.',
    planningNote: 'Contact forts, palaces and transport providers before adding them to an accessible route.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'Jaipur Airport',
        support: support('yes', 'unknown', 'unknown', 'unknown'),
        evidence: 'Wheelchair support is listed through the airport reception service.',
        sourceUrl: 'https://www.aai.aero/en/node/2496',
        sourceLabel: 'Airports Authority of India',
      },
    ],
  },
  dubai: {
    summary: 'Dubai has documented multi-sensory access on public transport and at selected attractions.',
    planningNote: 'Check the exact station and venue service; not every experience offers every format.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'Dubai Metro and RTA',
        support: support('yes', 'yes', 'yes', 'limited'),
        evidence: 'Tactile paths, wheelchair gates and spaces, lifts, audio notices and visual flashing alerts are documented.',
        limitations: 'Chat and email help are available, but a dedicated AAC service is not stated.',
        sourceUrl: 'https://rta.ae/wps/portal/rta/ae/home/people-of-determination?lang=en',
        sourceLabel: 'Dubai RTA',
      },
      {
        name: 'Museum of the Future',
        support: support('yes', 'limited', 'yes', 'unknown'),
        evidence: 'Facilities are wheelchair accessible and exhibition audio includes Arabic and English subtitles.',
        limitations: 'The venue says visual-impairment audio tours and sign interpreters are not currently provided.',
        sourceUrl: 'https://museumofthefuture.ae/en/get-help',
        sourceLabel: 'Museum of the Future',
      },
    ],
  },
  tokyo: {
    summary: 'Selected museums and much of the transport network document strong multi-sensory support.',
    planningNote: 'Busy platforms, steep ramps and older spaces still require route-by-route planning.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'Tokyo National Museum',
        support: support('yes', 'yes', 'yes', 'yes'),
        evidence: 'Ramps, lifts, accessible toilets, audio routes, Braille information, hearing loops, UD Talk and writing boards are listed.',
        limitations: 'Some ramps are steep and garden teahouses are not accessible.',
        sourceUrl: 'https://www.tnm.jp/modules/r_free_page/index.php?id=128&lang=en',
        sourceLabel: 'Tokyo National Museum',
      },
      {
        name: 'Tokyo transport planning',
        support: support('yes', 'limited', 'limited', 'limited'),
        evidence: 'Most metropolitan stations have elevators and official accessible-route guidance is available.',
        limitations: 'Narrow or busy platforms can still affect a route.',
        sourceUrl: 'https://www.gotokyo.org/en/plan/accessibility/index.html',
        sourceLabel: 'GO TOKYO',
      },
    ],
  },
  switzerland: {
    summary: 'Barrier-free mountain access and accessible rail-planning services are documented for selected routes.',
    planningNote: 'Use the specified Jungfraujoch route and arrange station help where required.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'Jungfraujoch via Eiger Express',
        support: support('yes', 'unknown', 'unknown', 'unknown'),
        evidence: 'A barrier-free route is documented via Grindelwald Terminal, Eiger Express and Eigergletscher.',
        limitations: 'The Kleine Scheidegg route requires advance registration and staff help.',
        sourceUrl: 'https://www.jungfrau.ch/en-gb/faq/',
        sourceLabel: 'Jungfrau official FAQ',
      },
      {
        name: 'SBB Inclusive and SBB Assist',
        support: support('yes', 'yes', 'yes', 'unknown'),
        evidence: 'Accessible connection details, spoken/visual updates, VoiceOver and station assistance are documented.',
        sourceUrl: 'https://www.sbb.ch/en/travel-information/apps/sbb-inclusive.html',
        sourceLabel: 'Swiss Federal Railways',
      },
    ],
  },
  singapore: {
    summary: 'Public transport and selected cultural venues document strong mobility and sensory access.',
    planningNote: 'Some guided formats require substantial advance booking, so confirm dates early.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'Singapore public transport',
        support: support('yes', 'yes', 'yes', 'yes'),
        evidence: 'Trains, public buses, stations and interchanges are wheelchair accessible, with tactile/Braille, visual alerts and pictogram-text communication tools.',
        sourceUrl: 'https://www.lta.gov.sg/content/ltagov/en/getting_around/public_transport/a_better_public_transport_experience/an_inclusive_public_transport_system.html',
        sourceLabel: 'Singapore Land Transport Authority',
      },
      {
        name: 'National Gallery Singapore',
        support: support('yes', 'yes', 'limited', 'limited'),
        evidence: 'Wheelchair access, tactile artworks, audio description and a screen-reader guide are documented.',
        limitations: 'Singapore Sign Language group visits require advance arrangement.',
        sourceUrl: 'https://www.nationalgallery.sg/sg/en/visit/guides/accessibility.html',
        sourceLabel: 'National Gallery Singapore',
      },
    ],
  },
  london: {
    summary: 'London has strong documented support at selected museums and across parts of its transport network.',
    planningNote: 'Only part of the Tube is step-free; check the exact route and live lift status.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'British Museum',
        support: support('yes', 'yes', 'yes', 'yes'),
        evidence: 'Step-free access, lifts, audio description, touch tours, Braille/tactile drawings, BSL videos, captions and induction loops are documented.',
        sourceUrl: 'https://www.britishmuseum.org/visit/accessibility-museum',
        sourceLabel: 'British Museum',
      },
      {
        name: 'Transport for London',
        support: support('limited', 'yes', 'yes', 'yes'),
        evidence: 'Low-floor buses, audio/visual information, accessible maps and a writable Travel Support Card are available.',
        limitations: 'Only around one-third of Tube stations are step-free.',
        sourceUrl: 'https://tfl.gov.uk/transport-accessibility/plan-an-accessible-journey?intcmp=5331',
        sourceLabel: 'Transport for London',
      },
    ],
  },
  paris: {
    summary: 'Selected museums and communication services are accessible, while Metro mobility access is limited.',
    planningNote: 'Do not assume the Paris Metro is wheelchair accessible; plan with buses, trams, RER or Line 14 where suitable.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'Louvre Museum',
        support: support('yes', 'yes', 'yes', 'limited'),
        evidence: 'Wheelchairs, lifts, priority access, Braille artwork booklets, descriptive visits and hearing loops are documented.',
        sourceUrl: 'https://www.louvre.fr/en/visit/accessibility',
        sourceLabel: 'Louvre Museum',
      },
      {
        name: 'RATP accessible communication',
        support: support('limited', 'limited', 'yes', 'yes'),
        evidence: 'Staff tablets provide speech-to-text, text-to-speech and text-to-text; remote sign language and live transcription are available.',
        limitations: 'Unassisted wheelchair travel on the Metro is essentially limited to Line 14.',
        sourceUrl: 'https://www.ratp.fr/en/accessibility/traveling-hearing-disability',
        sourceLabel: 'RATP',
      },
    ],
  },
  'new-york': {
    summary: 'Major venues document broad support, but accessible subway routing must be planned station by station.',
    planningNote: 'Use accessible-station routing and check live elevator status before leaving.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'Museum of Modern Art',
        support: support('yes', 'yes', 'yes', 'yes'),
        evidence: 'Wheelchair access, ASL, CART, audio description, verbal descriptions and transcripts are documented.',
        limitations: 'Some services require advance request.',
        sourceUrl: 'https://www.moma.org/visit/accessibility/',
        sourceLabel: 'MoMA',
      },
      {
        name: 'MTA subway accessibility',
        support: support('limited', 'yes', 'yes', 'limited'),
        evidence: 'Accessible stations, tactile/Braille signs and audio/visual information are documented.',
        limitations: 'The entire subway is not accessible; elevators can be out of service.',
        sourceUrl: 'https://www.mta.info/document/165061',
        sourceLabel: 'Metropolitan Transportation Authority',
      },
    ],
  },
  sydney: {
    summary: 'The Opera House and Metro document strong mobility and sensory access.',
    planningNote: 'Accessible performances and guided formats can be event-specific and may need advance booking.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'Sydney Opera House',
        support: support('yes', 'yes', 'yes', 'yes'),
        evidence: 'Step-free tours, audio-description and tactile tours, captions, Auslan, hearing loops and relay booking are documented.',
        sourceUrl: 'https://www.sydneyoperahouse.com/visit/accessibility',
        sourceLabel: 'Sydney Opera House',
      },
      {
        name: 'Sydney Metro',
        support: support('yes', 'yes', 'yes', 'limited'),
        evidence: 'Wheelchair spaces, tactile floors, Braille, audio announcements, hearing loops and interactive help points are documented.',
        sourceUrl: 'https://transportnsw.info/travel-info/using-public-transport/accessible-travel/accessible-metro-travel',
        sourceLabel: 'Transport for NSW',
      },
    ],
  },
  seoul: {
    summary: 'Selected museums provide strong sensory support; historic surfaces and older stations can still be difficult.',
    planningNote: 'Some Braille, sign-language and audio systems are primarily in Korean.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'National Museum of Korea',
        support: support('yes', 'yes', 'yes', 'limited'),
        evidence: 'Accessible galleries, Braille pads, audio and tactile exhibits, a Korean sign-language kiosk and visual information are documented.',
        sourceUrl: 'https://www.museum.go.kr/ENG/contents/E0102040000.do',
        sourceLabel: 'National Museum of Korea',
      },
      {
        name: 'Changdeokgung Palace',
        support: support('limited', 'yes', 'unknown', 'unknown'),
        evidence: 'A step-free main entrance, wheelchair rental, accessible toilets, Korean Braille and audio guides are listed.',
        limitations: 'Sand, stone and uphill areas make some sections difficult.',
        sourceUrl: 'https://www.seouldanurim.net/en/hotels/D/TOURINFOTYPE4/36195',
        sourceLabel: 'Seoul Danurim accessible tourism',
      },
    ],
  },
  bangkok: {
    summary: 'Selected venues and one MRT line document access, but citywide routes can be uneven.',
    planningNote: 'Pavements and gaps between accessible services require careful route planning.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'Bangkok Art and Culture Centre',
        support: support('yes', 'limited', 'unknown', 'unknown'),
        evidence: 'Wheelchair loans, accessible toilets, lifts, visual-impairment lift controls and guide-dog entry are documented.',
        sourceUrl: 'https://www.bacc.or.th/en/plan-your-visit',
        sourceLabel: 'Bangkok Art and Culture Centre',
      },
      {
        name: 'MRT Purple Line',
        support: support('yes', 'yes', 'limited', 'unknown'),
        evidence: 'Lifts, ramps, wheelchair spaces, accessible toilets, tactile/Braille maps and raised QR maps are documented.',
        sourceUrl: 'https://www.mrta.co.th/en/news-release/33744',
        sourceLabel: 'Mass Rapid Transit Authority of Thailand',
      },
    ],
  },
  barcelona: {
    summary: 'The local OpenStreetMap-derived dataset contains 183 Barcelona venues with wheelchair tags.',
    planningNote: 'Dataset tags can be incomplete or outdated; confirm entrances, toilets and routes directly.',
    checkedAt: 'Local dataset · Aug 2026',
    places: [
      {
        name: 'Museu de la Música',
        support: support('yes', 'unknown', 'unknown', 'unknown'),
        evidence: 'The local accessibility dataset marks this museum as wheelchair accessible.',
        sourceUrl: 'https://www.openstreetmap.org/node/673264230',
        sourceLabel: 'Local CSV / OpenStreetMap node',
      },
      {
        name: '7 Portes',
        support: support('limited', 'unknown', 'unknown', 'unknown'),
        evidence: 'The local accessibility dataset marks this restaurant as having limited wheelchair access.',
        sourceUrl: 'https://www.openstreetmap.org/node/1192702494',
        sourceLabel: 'Local CSV / OpenStreetMap node',
      },
    ],
  },
  lisbon: {
    summary: 'The local OpenStreetMap-derived dataset contains 179 Lisbon venues with wheelchair tags.',
    planningNote: 'Lisbon is hilly and venue tags do not guarantee an accessible route between places.',
    checkedAt: 'Local dataset · Aug 2026',
    places: [
      {
        name: 'Hard Rock Cafe Lisboa',
        support: support('yes', 'unknown', 'unknown', 'unknown'),
        evidence: 'The local accessibility dataset marks this restaurant as wheelchair accessible.',
        sourceUrl: 'https://www.openstreetmap.org/node/376811896',
        sourceLabel: 'Local CSV / OpenStreetMap node',
      },
      {
        name: 'SANA Malhoa Hotel',
        support: support('yes', 'unknown', 'unknown', 'unknown'),
        evidence: 'The local accessibility dataset marks this hotel as wheelchair accessible.',
        sourceUrl: 'https://www.openstreetmap.org/node/379573891',
        sourceLabel: 'Local CSV / OpenStreetMap node',
      },
    ],
  },
  'cape-town': {
    summary: 'Mobility or vision support is documented at selected nature attractions, not citywide.',
    planningNote: 'Terrain, weather and transfer accessibility should be confirmed for each day.',
    checkedAt: 'Aug 2026',
    places: [
      {
        name: 'Kirstenbosch Braille Trail',
        support: support('limited', 'yes', 'unknown', 'unknown'),
        evidence: 'A guide rope, large-print and Braille signs, sensory exploration and a step-free trail are documented.',
        limitations: 'The trail is steep, rough and uneven; wheelchair users may need assistance.',
        sourceUrl: 'https://www.sanbi.org/gardens/kirstenboch/wildlife-and-biodiversity/braille-trail/',
        sourceLabel: 'South African National Biodiversity Institute',
      },
      {
        name: 'Table Mountain Aerial Cableway',
        support: support('yes', 'unknown', 'unknown', 'unknown'),
        evidence: 'Wheelchairs, summit scooters, ramps, lifts, accessible eateries and mapped paved paths are documented.',
        sourceUrl: 'https://www.tablemountain.net/plan-your-visit/wheelchair-access-and-mobility-scooters',
        sourceLabel: 'Table Mountain Aerial Cableway',
      },
    ],
  },
};

const supportValue: Record<AccessSupport, number> = { yes: 2, limited: 1, unknown: 0 };

export function destinationSupport(slug: string, need: AccessNeed): AccessSupport {
  const profile = accessibilityBySlug[slug];
  if (!profile) return 'unknown';
  return profile.places.reduce<AccessSupport>((best, place) =>
    supportValue[place.support[need]] > supportValue[best] ? place.support[need] : best,
  'unknown');
}

export function accessibilityMatch(slug: string, needs: AccessNeed[]) {
  if (!needs.length) return 0;
  return Math.round(
    needs.reduce((sum, need) => sum + accessibilityScore(slug, need), 0) / needs.length,
  );
}

export function placesForNeeds(slug: string, needs: AccessNeed[]) {
  const profile = accessibilityBySlug[slug];
  if (!profile) return [];
  if (!needs.length) return profile.places;
  return [...profile.places]
    .filter((place) => needs.some((need) => place.support[need] !== 'unknown'))
    .sort((a, b) =>
      needs.reduce((sum, need) => sum + supportValue[b.support[need]], 0)
      - needs.reduce((sum, need) => sum + supportValue[a.support[need]], 0),
    );
}
