// Coordenadas geográficas (lat/lng) de cada atração dos parques suportados,
// usadas para posicionar os círculos no mapa animado de filas.
// Nomes batem exatamente com o campo `name` devolvido pela API (heatmap/hourly).

export interface LatLng {
  lat: number;
  lng: number;
}

export interface ParkViewConfig {
  center: LatLng;
  zoom: number;
}

const EPCOT_PARK_ID = 5;
const MAGIC_KINGDOM_PARK_ID = 6;
const HOLLYWOOD_STUDIOS_PARK_ID = 7;
const ANIMAL_KINGDOM_PARK_ID = 8;
const BCW_PARK_ID = 319;
const DISNEYLAND_PARK_ID = 16;
const CALIFORNIA_ADVENTURE_PARK_ID = 17;

// Centros aproximados dos parques — usados para centralizar o mapa inicialmente.
// export const PARK_CENTERS: Record<number, LatLng> = {
//   [BCW_PARK_ID]:               { lat: -26.8014, lng: -48.6155 },
//   [MAGIC_KINGDOM_PARK_ID]:     { lat: 28.4194,  lng: -81.5812 },
//   [EPCOT_PARK_ID]:             { lat: 28.3747,  lng: -81.5494 },
//   [HOLLYWOOD_STUDIOS_PARK_ID]: { lat: 28.3575,  lng: -81.5582 },
//   [ANIMAL_KINGDOM_PARK_ID]:    { lat: 28.3587,  lng: -81.5907 },
// };

// Configurações personalizadas de visualização (Centro + Zoom ideal para o container)
export const PARK_VIEW_CONFIGS: Record<number, ParkViewConfig> = {
  [BCW_PARK_ID]:           { center: { lat: -26.8014, lng: -48.6155 }, zoom: 17 }, // Beto Carrero (compacto/retangular)
  [MAGIC_KINGDOM_PARK_ID]: { center: { lat: 28.4194,  lng: -81.5812 }, zoom: 16 }, // Magic Kingdom (médio/regular)
  [EPCOT_PARK_ID]:         { center: { lat: 28.3720,  lng: -81.5494 }, zoom: 16 }, // EPCOT (enorme por causa da lagoa)
  [HOLLYWOOD_STUDIOS_PARK_ID]: { center: { lat: 28.3575, lng: -81.5582 }, zoom: 16 }, // Hollywood Studios
  [ANIMAL_KINGDOM_PARK_ID]:    { center: { lat: 28.3587, lng: -81.5907 }, zoom: 16 }, // Animal Kingdom (espalhado)
  [DISNEYLAND_PARK_ID]:        { center: { lat: 33.8125, lng: -117.9195 }, zoom: 16 }, // Disneyland Park (castelo no centro, Toontown ao norte)
  [CALIFORNIA_ADVENTURE_PARK_ID]: { center: { lat: 33.8055, lng: -117.9200 }, zoom: 16 }, // Disney California Adventure (alongado leste-oeste)
};

const DEFAULT_VIEW: ParkViewConfig = PARK_VIEW_CONFIGS[BCW_PARK_ID];

export function getParkViewConfig(parkId: number): ParkViewConfig {
  return PARK_VIEW_CONFIGS[parkId] ?? DEFAULT_VIEW;
}

// Fallback caso um parque sem centro cadastrado seja selecionado
// const DEFAULT_CENTER: LatLng = PARK_CENTERS[BCW_PARK_ID];

// Atrações com um único local ao longo de todo o histórico de dados.
const BCW_COORDINATES: Record<string, LatLng> = {
  'FireWhip':                          { lat: -26.8001282, lng: -48.6183059 },
  'Tchibum':                           { lat: -26.8004237, lng: -48.6184628 },
  'Turbo Drive':                       { lat: -26.8009638, lng: -48.6194699 },
  'Big Drop':                          { lat: -26.8015184, lng: -48.6192097 },
  'Ferrovia DinoMagic':                { lat: -26.8020064, lng: -48.6189642 },
  'Trenzinho Vila Esperança':          { lat: -26.8032161, lng: -48.6181550 }, // desativado, mas com dados históricos
  'Madagascar Crazy River Adventure!': { lat: -26.8012939, lng: -48.6180660 },
  'Rebuliço':                          { lat: -26.8018265, lng: -48.6154002 },
  'Betinho Carrero 2D':                { lat: -26.8023009, lng: -48.6148566 },
  'Raskapuska':                        { lat: -26.8023002, lng: -48.6142141 },
  'Tigor Mountain':                    { lat: -26.8023733, lng: -48.6123823 },
  'Autopista (bate-bate)':             { lat: -26.8019893, lng: -48.6127593 },
  'Xícaras Malucas':                   { lat: -26.8015363, lng: -48.6131803 },
  'Baby Elefante':                     { lat: -26.8013696, lng: -48.6135669 },
  'Roda-Gigante':                      { lat: -26.8012469, lng: -48.6130655 },
  'Barco Pirata':                      { lat: -26.8007670, lng: -48.6112414 },
  'Spin Blast':                        { lat: -26.8006477, lng: -48.6151746 },
  'Super Soaker Splash':               { lat: -26.8003358, lng: -48.6154914 },
  'Star Mountain':                     { lat: -26.7996451, lng: -48.6169187 }, // desativado, mas com dados históricos
  'Pedalinho':                         { lat: -26.8015476, lng: -48.6126113 }, // desativado, mas com dados históricos
  'Galinheiro das Divas':              { lat: -26.8011153, lng: -48.6144706 }, // nova atração, aberta em 2026-09
};

const MAGIC_KINGDOM_COORDINATES: Record<string, LatLng> = {
  '"it\'s a small world"':                          { lat: 28.42075, lng: -81.58195 },
  'Astro Orbiter':                                  { lat: 28.41845, lng: -81.57925 },
  'Big Thunder Mountain Railroad':                  { lat: 28.42041, lng: -81.58477 },
  'Buzz Lightyear\'s Space Ranger Spin':            { lat: 28.41812, lng: -81.57998 },
  'Dumbo the Flying Elephant':                      { lat: 28.42052, lng: -81.57891 },
  'Haunted Mansion':                                { lat: 28.42046, lng: -81.58313 },
  'Jungle Cruise':                                  { lat: 28.41797, lng: -81.58350 },
  'Jingle Cruise':                                  { lat: 28.41797, lng: -81.58350 }, // overlay natalino de Jungle Cruise
  'Mad Tea Party':                                  { lat: 28.41998, lng: -81.57976 },
  'Main Street Vehicles':                           { lat: 28.41685, lng: -81.58121 },
  'Peter Pan\'s Flight':                            { lat: 28.42022, lng: -81.58206 },
  'Pirates of the Caribbean':                       { lat: 28.41805, lng: -81.58447 },
  'Prince Charming Regal Carrousel':                { lat: 28.42032, lng: -81.58137 },
  'Seven Dwarfs Mine Train':                        { lat: 28.42051, lng: -81.58017 },
  'Space Mountain':                                 { lat: 28.41911, lng: -81.57723 },
  'The Barnstormer':                                { lat: 28.42086, lng: -81.57845 },
  'The Magic Carpets of Aladdin':                   { lat: 28.41843, lng: -81.58348 },
  'The Many Adventures of Winnie the Pooh':         { lat: 28.41996, lng: -81.58038 },
  'Tiana\'s Bayou Adventure':                       { lat: 28.41919, lng: -81.58498 },
  'Tomorrowland Speedway':                          { lat: 28.41946, lng: -81.57946 },
  'Tomorrowland Transit Authority PeopleMover':     { lat: 28.41845, lng: -81.57925 },
  'TRON Lightcycle / Run':                          { lat: 28.42050, lng: -81.57670 },
  'Under the Sea - Journey of The Little Mermaid':  { lat: 28.42118, lng: -81.58011 },
  'Walt Disney World Railroad - Fantasyland':       { lat: 28.42115, lng: -81.57900 },
  'Walt Disney World Railroad - Frontierland':      { lat: 28.41955, lng: -81.58485 },
  'Walt Disney World Railroad - Main Street, U.S.A.': { lat: 28.41612, lng: -81.58120 },
};

const EPCOT_COORDINATES: Record<string, LatLng> = {
  'Frozen Ever After':                               { lat: 28.37042, lng: -81.54672 },
  'Gran Fiesta Tour Starring The Three Caballeros': { lat: 28.37188, lng: -81.54715 },
  'Guardians of the Galaxy: Cosmic Rewind':         { lat: 28.37525, lng: -81.54745 },
  'Journey Into Imagination With Figment':          { lat: 28.37282, lng: -81.55132 },
  'Living with the Land':                           { lat: 28.37412, lng: -81.55210 },
  'Mission: SPACE':                                 { lat: 28.37388, lng: -81.54712 },
  'Remy\'s Ratatouille Adventure':                  { lat: 28.36885, lng: -81.55392 },
  'Soarin\' Around the World':                      { lat: 28.37425, lng: -81.55245 },
  'Soarin\' Over California':                       { lat: 28.37425, lng: -81.55245 },
  'Spaceship Earth':                                { lat: 28.37538, lng: -81.54941 },
  'Test Track':                                     { lat: 28.37315, lng: -81.54738 },
  'The Seas with Nemo & Friends':                   { lat: 28.37565, lng: -81.55125 },
};

const HOLLYWOOD_STUDIOS_COORDINATES: Record<string, LatLng> = {
  'Alien Swirling Saucers':                         { lat: 28.35638, lng: -81.56185 },
  'Mickey & Minnie\'s Runaway Railway':             { lat: 28.35785, lng: -81.56032 },
  'Millennium Falcon: Smugglers Run':               { lat: 28.35472, lng: -81.56182 },
  'Rock \'n\' Roller Coaster Starring Aerosmith':   { lat: 28.35962, lng: -81.56045 },
  'Rock \'n\' Roller Coaster Starring The Muppets': { lat: 28.35962, lng: -81.56045 },
  'Slinky Dog Dash':                                { lat: 28.35615, lng: -81.56285 },
  'Star Tours – The Adventures Continue':           { lat: 28.35552, lng: -81.55882 },
  'Star Wars: Rise of the Resistance':              { lat: 28.35365, lng: -81.56025 },
  'The Twilight Zone Tower of Terror':              { lat: 28.35982, lng: -81.55972 },
  'Toy Story Mania!':                               { lat: 28.35652, lng: -81.56135 },
};

const ANIMAL_KINGDOM_COORDINATES: Record<string, LatLng> = {
  'Avatar Flight of Passage':                            { lat: 28.35582, lng: -81.59235 },
  'DINOSAUR':                                            { lat: 28.35535, lng: -81.58825 },
  'Expedition Everest - Legend of the Forbidden Mountain': { lat: 28.35875, lng: -81.58682 },
  'Kali River Rapids':                                   { lat: 28.36025, lng: -81.58785 },
  'Kilimanjaro Safaris':                                 { lat: 28.36145, lng: -81.59195 },
  'Na\'vi River Journey':                                { lat: 28.35635, lng: -81.59185 },
  'TriceraTop Spin':                                     { lat: 28.35632, lng: -81.58805 },
  'Wildlife Express Train':                              { lat: 28.36125, lng: -81.59135 },
};

// Disneyland Park (park_id 16). Nomes seguem o queue-times.com (mesma fonte do
// histórico), incluindo variações sazonais/arquivadas, que dividem o local da
// atração original (mesmo padrão de 'Jingle Cruise' no Magic Kingdom).
// ATENÇÃO: coordenadas estimadas (não medidas no satélite) -- calibrar passando
// o mouse sobre cada círculo no mapa e ajustando aqui.
const DISNEYLAND_COORDINATES: Record<string, LatLng> = {
  'Disneyland Railroad Main Street, U.S.A. Station': { lat: 33.8099702, lng: -117.9189795 },
  'Disneyland Railroad': { lat: 33.8099568, lng: -117.9187435 },
  'Disneyland Railroad - New Orleans Square': { lat: 33.8112360, lng: -117.9219568 },
  'Disneyland Railroad - Mickey\'s Toontown': { lat: 33.8148551, lng: -117.9185826 },
  'Disneyland Railroad - Tomorrowland': { lat: 33.8122522, lng: -117.9159272 },
  'Jungle Cruise': { lat: 33.8108349, lng: -117.9200685 },
  'Walt Disney\'s Enchanted Tiki Room': { lat: 33.8116505, lng: -117.9196125 },
  'Indiana Jones\u2122 Adventure': { lat: 33.8104159, lng: -117.9207283 },
  'Adventureland Treehouse inspired by Walt Disney\u2019s Swiss Family Robinson': { lat: 33.8112271, lng: -117.9205084 },
  'Adventureland Treehouse inspired by Walt Disney\'s Swiss Family Robinson': { lat: 33.8112271, lng: -117.9205084 },
  'Pirates of the Caribbean': { lat: 33.8112538, lng: -117.9208732 },
  'Haunted Mansion': { lat: 33.8117307, lng: -117.9221982 },
  'Haunted Mansion Holiday': { lat: 33.8117307, lng: -117.9221982 },
  '[Archived] Haunted Mansion': { lat: 33.8117307, lng: -117.9221982 },
  'Tiana\'s Bayou Adventure': { lat: 33.8121363, lng: -117.9228795 },
  'The Many Adventures of Winnie the Pooh': { lat: 33.8126043, lng: -117.9232228 },
  'Big Thunder Mountain Railroad': { lat: 33.8127113, lng: -117.9204118 },
  'Mark Twain Riverboat': { lat: 33.8120962, lng: -117.9207015 },
  'Sailing Ship Columbia': { lat: 33.8124350, lng: -117.9206800 },
  'Davy Crockett\'s Explorer Canoes': { lat: 33.8125152, lng: -117.9221016 },
  'Pirate\'s Lair on Tom Sawyer Island': { lat: 33.8120784, lng: -117.9212487 },
  'Star Wars: Rise of the Resistance': { lat: 33.8139281, lng: -117.9232764 },
  'Millennium Falcon: Smugglers Run': { lat: 33.8150379, lng: -117.9212648 },
  'King Arthur Carrousel': { lat: 33.8133843, lng: -117.9190010 },
  'Peter Pan\'s Flight': { lat: 33.8130946, lng: -117.9188454 },
  'Snow White\'s Enchanted Wish': { lat: 33.8130902, lng: -117.9191780 },
  'Mr. Toad\'s Wild Ride': { lat: 33.8132907, lng: -117.9187381 },
  'Pinocchio\'s Daring Journey': { lat: 33.8132952, lng: -117.9193121 },
  'Alice in Wonderland': { lat: 33.8132239, lng: -117.9184002 },
  'Mad Tea Party': { lat: 33.8134913, lng: -117.9182929 },
  'Dumbo the Flying Elephant': { lat: 33.8136830, lng: -117.9189366 },
  'Casey Jr. Circus Train': { lat: 33.8137543, lng: -117.9193014 },
  'Storybook Land Canal Boats': { lat: 33.8138211, lng: -117.9181480 },
  '"it\'s a small world"': { lat: 33.8145744, lng: -117.9178423 },
  '"it\'s a small world" Holiday': { lat: 33.8145744, lng: -117.9178423 },
  '[Archived] "it\'s a small world"': { lat: 33.8145744, lng: -117.9178423 },
  'Matterhorn Bobsleds': { lat: 33.8130367, lng: -117.9178101 },
  'Mickey & Minnie\'s Runaway Railway': { lat: 33.8155148, lng: -117.9183841 },
  'Roger Rabbit\'s Car Toon Spin': { lat: 33.8152251, lng: -117.9180676 },
  'Chip \'n\' Dale\'s GADGETcoaster': { lat: 33.8152741, lng: -117.9194838 },
  'Space Mountain': { lat: 33.8109998, lng: -117.9175365 },
  'Star Tours - The Adventures Continue': { lat: 33.8119402, lng: -117.9180461 },
  'Star Tours \u2013 The Adventures Continue': { lat: 33.8119402, lng: -117.9180461 },
  'Buzz Lightyear Astro Blasters': { lat: 33.8123013, lng: -117.9179925 },
  'Astro Orbitor': { lat: 33.8121141, lng: -117.9183197 },
  'Astro Orbiter': { lat: 33.8121141, lng: -117.9183197 },
  'Disneyland Monorail': { lat: 33.8128361, lng: -117.9167479 },
  'Autopia': { lat: 33.8124706, lng: -117.9164743 },
  'Finding Nemo Submarine Voyage': { lat: 33.8127648, lng: -117.9170376 },
};

// Disney California Adventure Park (park_id 17). Mesma observação de calibração
// do Disneyland. Cars Land (sudeste), Pixar Pier/Paradise Gardens (oeste),
// Hollywood Land e Avengers Campus (leste), Grizzly Peak (noroeste).
// Âncoras confirmadas na Wikipédia: Radiator Springs Racers, Incredicoaster,
// Toy Story Midway Mania! e Soarin' (Grizzly Peak Airfield).
const CALIFORNIA_ADVENTURE_COORDINATES: Record<string, LatLng> = {
  'Radiator Springs Racers': { lat: 33.8052052, lng: -117.9186362 },
  'Luigi\'s Joy to the Whirl': { lat: 33.8057223, lng: -117.9181319 },
  'Luigi\'s Rollickin\' Roadsters': { lat: 33.8057223, lng: -117.9181319 },
  '[Archived] Luigi\'s Rollickin\' Roadsters': { lat: 33.8057223, lng: -117.9181319 },
  '[Archived] Luigi\'s Honkin\' Haul-O-Ween': { lat: 33.8057223, lng: -117.9181319 },
  'Mater\'s Jingle Jamboree': { lat: 33.8064533, lng: -117.9191512 },
  'Mater\'s Junkyard Jamboree': { lat: 33.8064533, lng: -117.9191512 },
  '[Archived] Mater\'s Junkyard Jamboree': { lat: 33.8064533, lng: -117.9191512 },
  '[Archived] Mater\'s Graveyard JamBOOree': { lat: 33.8064533, lng: -117.9191512 },
  'Monsters, Inc. Mike & Sulley to the Rescue!': { lat: 33.8081828, lng: -117.9174185 },
  'Mickey\'s PhilharMagic': { lat: 33.8080179, lng: -117.9181480 },
  'Guardians of the Galaxy - Mission: BREAKOUT!': { lat: 33.8066539, lng: -117.9170215 },
  'Guardians of the Galaxy \u2013 Mission: BREAKOUT!': { lat: 33.8066539, lng: -117.9170215 },
  '[Archived] Guardians of the Galaxy - Monsters After Dark': { lat: 33.8066539, lng: -117.9170215 },
  'WEB SLINGERS: A Spider-Man Adventure': { lat: 33.8069882, lng: -117.9187059 },
  'Grizzly River Run': { lat: 33.8074562, lng: -117.9208785 },
  'Redwood Creek Challenge Trail': { lat: 33.8069526, lng: -117.9215920 },
  'Soarin\u2019 Across America': { lat: 33.8084101, lng: -117.9200363 },
  'Soarin\' Across America': { lat: 33.8084101, lng: -117.9200363 },
  'Soarin\' Over California': { lat: 33.8084101, lng: -117.9200363 },
  '[Archived] Soarin\' Over California': { lat: 33.8084101, lng: -117.9200363 },
  'Goofy\'s Sky School': { lat: 33.8063998, lng: -117.9231530 },
  'Jumpin\' Jellyfish': { lat: 33.8060076, lng: -117.9227561 },
  'Silly Symphony Swings': { lat: 33.8056733, lng: -117.9226971 },
  'Golden Zephyr': { lat: 33.8059764, lng: -117.9223108 },
  'The Little Mermaid - Ariel\'s Undersea Adventure': { lat: 33.8063686, lng: -117.9214579 },
  'Incredicoaster': { lat: 33.8046079, lng: -117.9204923 },
  'Toy Story Midway Mania!': { lat: 33.8045723, lng: -117.9217046 },
  'Pixar Pal-A-Round - Swinging': { lat: 33.8051785, lng: -117.9222304 },
  'Pixar Pal-A-Round \u2013 Non-Swinging': { lat: 33.8051785, lng: -117.9222304 },
  'Pixar Pal-A-Round - Non-Swinging': { lat: 33.8051785, lng: -117.9222304 },
  'Inside Out Emotional Whirlwind': { lat: 33.8052320, lng: -117.9229116 },
  'Jessie\'s Critter Carousel': { lat: 33.8045411, lng: -117.9212111 },
  'Games of Pixar Pier': { lat: 33.8047550, lng: -117.9226220 },
};

export const RIDE_COORDINATES_BY_PARK: Record<number, Record<string, LatLng>> = {
  [BCW_PARK_ID]:               BCW_COORDINATES,
  [DISNEYLAND_PARK_ID]:        DISNEYLAND_COORDINATES,
  [CALIFORNIA_ADVENTURE_PARK_ID]: CALIFORNIA_ADVENTURE_COORDINATES,
  [MAGIC_KINGDOM_PARK_ID]:     MAGIC_KINGDOM_COORDINATES,
  [EPCOT_PARK_ID]:             EPCOT_COORDINATES,
  [HOLLYWOOD_STUDIOS_PARK_ID]: HOLLYWOOD_STUDIOS_COORDINATES,
  [ANIMAL_KINGDOM_PARK_ID]:    ANIMAL_KINGDOM_COORDINATES,
};

interface RideRelocation {
  coord: LatLng;
  /** Data (YYYY-MM-DD) a partir da qual esse local passou a valer. `null` = desde sempre (local antigo). */
  from: string | null;
}

export const RIDE_RELOCATIONS_BY_PARK: Record<number, Record<string, RideRelocation[]>> = {
  [BCW_PARK_ID]: {
    'Montanha-russa Dum Dum': [
      { coord: { lat: -26.8025852, lng: -48.6152909 }, from: null },         // local antigo, antes da reforma de 2026
      { coord: { lat: -26.8017968, lng: -48.6134684 }, from: '2026-06-04' }, // local novo, reabriu em 04/06/2026
    ],
    'Carrossel Veneziano': [
      { coord: { lat: -26.8016999, lng: -48.6142159 }, from: null },         // local antigo, antes da reforma de 2024
      { coord: { lat: -26.8022950, lng: -48.6128571 }, from: '2024-04-12' }, // local novo, reabriu em 12/04/2024
    ],
  },
};

/**
 * Retorna a coordenada central do parque para centralizar o mapa.
 */
// export function getParkCenter(parkId: number): LatLng {
//   return PARK_CENTERS[parkId] ?? DEFAULT_CENTER;
// }

/**
 * Indica se o parque possui coordenadas mapeadas para exibir o mapa animado.
 */
export function hasParkCoordinates(parkId: number): boolean {
  return Boolean(RIDE_COORDINATES_BY_PARK[parkId]);
}

/**
 * Retorna a coordenada correta de uma atração para um parque e data específicos
 * (YYYY-MM-DD), considerando mudanças de local ao longo do tempo.
 * Retorna `null` se a atração não tiver coordenada cadastrada.
 */
export function getRideCoordinate(parkId: number, rideName: string, date: string): LatLng | null {
  const parkRelocations = RIDE_RELOCATIONS_BY_PARK[parkId];
  const relocations = parkRelocations?.[rideName];
  if (relocations) {
    // Ordena do local mais recente pro mais antigo e pega o primeiro que já valia na data.
    const sorted = [...relocations].sort((a, b) => (b.from ?? '').localeCompare(a.from ?? ''));
    const match = sorted.find(r => r.from === null || r.from <= date);
    return match?.coord ?? null;
  }

  return RIDE_COORDINATES_BY_PARK[parkId]?.[rideName] ?? null;
}