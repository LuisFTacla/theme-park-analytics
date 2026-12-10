// Coordenadas geográficas (lat/lng) de cada atração dos parques suportados,
// usadas para posicionar os círculos no mapa animado de filas.
// Nomes batem exatamente com o campo `name` devolvido pela API (heatmap/hourly).

// import { ADDITIONAL_PARK_VIEW_CONFIGS } from "./rideCoordinates-additional";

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
const ISLANDS_OF_ADVENTURE_PARK_ID = 64;
const UNIVERSAL_STUDIOS_ORLANDO_PARK_ID = 65;
const EPIC_UNIVERSE_PARK_ID = 334;
const BUSCH_GARDENS_TAMPA_PARK_ID = 24;
const SEAWORLD_ORLANDO_PARK_ID = 21;
const SIX_FLAGS_MAGIC_MOUNTAIN_PARK_ID = 32;
const KNOTTS_BERRY_FARM_PARK_ID = 61;
const UNIVERSAL_STUDIOS_HOLLYWOOD_PARK_ID = 66;
const DISNEYLAND_PARIS_PARK_ID = 4;
const DISNEY_ADVENTURE_WORLD_PARK_ID = 28;
const HERSHEYPARK_ID = 15;
const PARC_ASTERIX_ID = 9;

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
  [BCW_PARK_ID]: { center: { lat: -26.8014, lng: -48.6155 }, zoom: 17 }, // Beto Carrero (compacto/retangular)
  [MAGIC_KINGDOM_PARK_ID]: { center: { lat: 28.4194, lng: -81.5812 }, zoom: 16 }, // Magic Kingdom (médio/regular)
  [EPCOT_PARK_ID]: { center: { lat: 28.3720, lng: -81.5494 }, zoom: 16 }, // EPCOT (enorme por causa da lagoa)
  [HOLLYWOOD_STUDIOS_PARK_ID]: { center: { lat: 28.3575, lng: -81.5582 }, zoom: 16 }, // Hollywood Studios
  [ANIMAL_KINGDOM_PARK_ID]: { center: { lat: 28.3587, lng: -81.5907 }, zoom: 16 }, // Animal Kingdom (espalhado)
  [DISNEYLAND_PARK_ID]: { center: { lat: 33.8125, lng: -117.9195 }, zoom: 16 }, // Disneyland Park (castelo no centro, Toontown ao norte)
  [CALIFORNIA_ADVENTURE_PARK_ID]: { center: { lat: 33.8055, lng: -117.9200 }, zoom: 16 }, // Disney California Adventure (alongado leste-oeste)
  [ISLANDS_OF_ADVENTURE_PARK_ID]: { center: { lat: 28.4697, lng: -81.4728 }, zoom: 16 },
  [UNIVERSAL_STUDIOS_ORLANDO_PARK_ID]: { center: { lat: 28.4793, lng: -81.4682 }, zoom: 16 },
  [EPIC_UNIVERSE_PARK_ID]: { center: { lat: 28.4440, lng: -81.4440 }, zoom: 16 },
  [BUSCH_GARDENS_TAMPA_PARK_ID]: { center: { lat: 28.0370, lng: -82.4220 }, zoom: 15 },
  [SEAWORLD_ORLANDO_PARK_ID]: { center: { lat: 28.4110, lng: -81.4610 }, zoom: 16 },
  [SIX_FLAGS_MAGIC_MOUNTAIN_PARK_ID]: { center: { lat: 34.4230, lng: -118.5970 }, zoom: 15 },
  [KNOTTS_BERRY_FARM_PARK_ID]: { center: { lat: 33.8440, lng: -118.0005 }, zoom: 16 },
  [UNIVERSAL_STUDIOS_HOLLYWOOD_PARK_ID]: { center: { lat: 34.1380, lng: -118.3530 }, zoom: 16 },
  [DISNEYLAND_PARIS_PARK_ID]: { center: { lat: 48.8722, lng: 2.7758 }, zoom: 16 },
  [DISNEY_ADVENTURE_WORLD_PARK_ID]: { center: { lat: 48.8675, lng: 2.7795 }, zoom: 16 },
  [HERSHEYPARK_ID]: { center: { lat: 40.2880, lng: -76.6550 }, zoom: 15 },
  [PARC_ASTERIX_ID]: { center: { lat: 49.1350, lng: 2.5710 }, zoom: 15 },
};

const DEFAULT_VIEW: ParkViewConfig = PARK_VIEW_CONFIGS[BCW_PARK_ID];

export function getParkViewConfig(parkId: number): ParkViewConfig {
  return PARK_VIEW_CONFIGS[parkId] ?? DEFAULT_VIEW;
}

// Fallback caso um parque sem centro cadastrado seja selecionado
// const DEFAULT_CENTER: LatLng = PARK_CENTERS[BCW_PARK_ID];

// Atrações com um único local ao longo de todo o histórico de dados.
const BCW_COORDINATES: Record<string, LatLng> = {
  'FireWhip': { lat: -26.8001282, lng: -48.6183059 },
  'Tchibum': { lat: -26.8004237, lng: -48.6184628 },
  'Turbo Drive': { lat: -26.8009638, lng: -48.6194699 },
  'Big Drop': { lat: -26.8015184, lng: -48.6192097 },
  'Ferrovia DinoMagic': { lat: -26.8020064, lng: -48.6189642 },
  'Trenzinho Vila Esperança': { lat: -26.8032161, lng: -48.6181550 }, // desativado, mas com dados históricos
  'Madagascar Crazy River Adventure!': { lat: -26.8012939, lng: -48.6180660 },
  'Rebuliço': { lat: -26.8018265, lng: -48.6154002 },
  'Betinho Carrero 2D': { lat: -26.8023009, lng: -48.6148566 },
  'Raskapuska': { lat: -26.8023002, lng: -48.6142141 },
  'Tigor Mountain': { lat: -26.8023733, lng: -48.6123823 },
  'Autopista (bate-bate)': { lat: -26.8019893, lng: -48.6127593 },
  'Xícaras Malucas': { lat: -26.8015363, lng: -48.6131803 },
  'Baby Elefante': { lat: -26.8013696, lng: -48.6135669 },
  'Roda-Gigante': { lat: -26.8012469, lng: -48.6130655 },
  'Barco Pirata': { lat: -26.8007670, lng: -48.6112414 },
  'Spin Blast': { lat: -26.8006477, lng: -48.6151746 },
  'Super Soaker Splash': { lat: -26.8003358, lng: -48.6154914 },
  'Star Mountain': { lat: -26.7996451, lng: -48.6169187 }, // desativado, mas com dados históricos
  'Pedalinho': { lat: -26.8015476, lng: -48.6126113 }, // desativado, mas com dados históricos
  'Galinheiro das Divas': { lat: -26.8011153, lng: -48.6144706 }, // nova atração, aberta em 2026-09
};

const MAGIC_KINGDOM_COORDINATES: Record<string, LatLng> = {
  '"it\'s a small world"': { lat: 28.42075, lng: -81.58195 },
  'Astro Orbiter': { lat: 28.41845, lng: -81.57925 },
  'Big Thunder Mountain Railroad': { lat: 28.42041, lng: -81.58477 },
  'Buzz Lightyear\'s Space Ranger Spin': { lat: 28.41812, lng: -81.57998 },
  'Dumbo the Flying Elephant': { lat: 28.42052, lng: -81.57891 },
  'Haunted Mansion': { lat: 28.42046, lng: -81.58313 },
  'Jungle Cruise': { lat: 28.41797, lng: -81.58350 },
  'Jingle Cruise': { lat: 28.41797, lng: -81.58350 }, // overlay natalino de Jungle Cruise
  'Mad Tea Party': { lat: 28.41998, lng: -81.57976 },
  'Main Street Vehicles': { lat: 28.41685, lng: -81.58121 },
  'Peter Pan\'s Flight': { lat: 28.42022, lng: -81.58206 },
  'Pirates of the Caribbean': { lat: 28.41805, lng: -81.58447 },
  'Prince Charming Regal Carrousel': { lat: 28.42032, lng: -81.58137 },
  'Seven Dwarfs Mine Train': { lat: 28.42051, lng: -81.58017 },
  'Space Mountain': { lat: 28.41911, lng: -81.57723 },
  'The Barnstormer': { lat: 28.42086, lng: -81.57845 },
  'The Magic Carpets of Aladdin': { lat: 28.41843, lng: -81.58348 },
  'The Many Adventures of Winnie the Pooh': { lat: 28.41996, lng: -81.58038 },
  'Tiana\'s Bayou Adventure': { lat: 28.41919, lng: -81.58498 },
  'Tomorrowland Speedway': { lat: 28.41946, lng: -81.57946 },
  'Tomorrowland Transit Authority PeopleMover': { lat: 28.41845, lng: -81.57925 },
  'TRON Lightcycle / Run': { lat: 28.42050, lng: -81.57670 },
  'Under the Sea - Journey of The Little Mermaid': { lat: 28.42118, lng: -81.58011 },
  'Walt Disney World Railroad - Fantasyland': { lat: 28.42115, lng: -81.57900 },
  'Walt Disney World Railroad - Frontierland': { lat: 28.41955, lng: -81.58485 },
  'Walt Disney World Railroad - Main Street, U.S.A.': { lat: 28.41612, lng: -81.58120 },
};

const EPCOT_COORDINATES: Record<string, LatLng> = {
  'Frozen Ever After': { lat: 28.37042, lng: -81.54672 },
  'Gran Fiesta Tour Starring The Three Caballeros': { lat: 28.37188, lng: -81.54715 },
  'Guardians of the Galaxy: Cosmic Rewind': { lat: 28.37525, lng: -81.54745 },
  'Journey Into Imagination With Figment': { lat: 28.37282, lng: -81.55132 },
  'Living with the Land': { lat: 28.37412, lng: -81.55210 },
  'Mission: SPACE': { lat: 28.37388, lng: -81.54712 },
  'Remy\'s Ratatouille Adventure': { lat: 28.36885, lng: -81.55392 },
  'Soarin\' Around the World': { lat: 28.37425, lng: -81.55245 },
  'Soarin\' Over California': { lat: 28.37425, lng: -81.55245 },
  'Spaceship Earth': { lat: 28.37538, lng: -81.54941 },
  'Test Track': { lat: 28.37315, lng: -81.54738 },
  'The Seas with Nemo & Friends': { lat: 28.37565, lng: -81.55125 },
};

const HOLLYWOOD_STUDIOS_COORDINATES: Record<string, LatLng> = {
  'Alien Swirling Saucers': { lat: 28.35638, lng: -81.56185 },
  'Mickey & Minnie\'s Runaway Railway': { lat: 28.35785, lng: -81.56032 },
  'Millennium Falcon: Smugglers Run': { lat: 28.35472, lng: -81.56182 },
  'Rock \'n\' Roller Coaster Starring Aerosmith': { lat: 28.35962, lng: -81.56045 },
  'Rock \'n\' Roller Coaster Starring The Muppets': { lat: 28.35962, lng: -81.56045 },
  'Slinky Dog Dash': { lat: 28.35615, lng: -81.56285 },
  'Star Tours – The Adventures Continue': { lat: 28.35552, lng: -81.55882 },
  'Star Wars: Rise of the Resistance': { lat: 28.35365, lng: -81.56025 },
  'The Twilight Zone Tower of Terror': { lat: 28.35982, lng: -81.55972 },
  'Toy Story Mania!': { lat: 28.35652, lng: -81.56135 },
};

const ANIMAL_KINGDOM_COORDINATES: Record<string, LatLng> = {
  'Avatar Flight of Passage': { lat: 28.35582, lng: -81.59235 },
  'DINOSAUR': { lat: 28.35535, lng: -81.58825 },
  'Expedition Everest - Legend of the Forbidden Mountain': { lat: 28.35875, lng: -81.58682 },
  'Kali River Rapids': { lat: 28.36025, lng: -81.58785 },
  'Kilimanjaro Safaris': { lat: 28.36145, lng: -81.59195 },
  'Na\'vi River Journey': { lat: 28.35635, lng: -81.59185 },
  'TriceraTop Spin': { lat: 28.35632, lng: -81.58805 },
  'Wildlife Express Train': { lat: 28.36125, lng: -81.59135 },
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

const UNIVERSAL_STUDIOS_ORLANDO_COORDINATES: Record<string, LatLng> = {
  'Despicable Me Minion Mayhem\u2122': { lat: 28.4767767, lng: -81.4679736 },
  'E.T. Adventure': { lat: 28.4777866, lng: -81.4668739 },
  'Harry Potter and the Escape from Gringotts\u2122': { lat: 28.4798156, lng: -81.4700496 },
  'Hogwarts Express\u2122 - King\'s Cross Station': { lat: 28.4793348, lng: -81.4703178 },
  'Hogwarts\u2122 Express - First Train': { lat: 28.4791226, lng: -81.4704144 },
  'Hogwarts\u2122 Express - Last Train': { lat: 28.4795654, lng: -81.4701998 },
  'Illumination\'s Villain-Con Minion Blast': { lat: 28.4756403, lng: -81.4680541 },
  'Kang & Kodos\' Twirl \'n\' Hurl': { lat: 28.4792536, lng: -81.4680541 },
  'MEN IN BLACK\u2122 Alien Attack!': { lat: 28.4804856, lng: -81.4678824 },
  'Ollivanders\u2122 Experience in Diagon Alley\u2122': { lat: 28.4796220, lng: -81.4693683 },
  'Race Through New York Starring Jimmy Fallon': { lat: 28.4759292, lng: -81.4695078 },
  'Revenge of the Mummy': { lat: 28.4767431, lng: -81.4697385 },
  'The Simpsons Ride\u2122': { lat: 28.4795135, lng: -81.4676356 },
  'TRANSFORMERS\u2122: The Ride-3D': { lat: 28.4766314, lng: -81.4686012 },
  'Trolls Trollercoaster': { lat: 28.4783526, lng: -81.4661390 },
};

const ISLAND_OF_ADVENTURE_COORDINATES: Record<string, LatLng> = {
  'Caro-Seuss-el\u2122': { lat: 28.4728792, lng: -81.4695561 },
  'Doctor Doom\'s Fearfall\u00ae': { lat: 28.4705447, lng: -81.4692557 },
  'Dudley Do-Right\'s Ripsaw Falls\u00ae': { lat: 28.4692997, lng: -81.4719057 },
  'Flight of the Hippogriff\u2122': { lat: 28.4725037, lng: -81.4738262 },
  'Hagrid\'s Magical Creatures Motorbike Adventure\u2122': { lat: 28.4731833, lng: -81.4740515 },
  'Harry Potter and the Forbidden Journey\u2122': { lat: 28.4719452, lng: -81.4735311 },
  'Hogwarts Express\u2122 - Hogsmeade\u2122 Station': { lat: 28.4739855, lng: -81.4726567 },
  'Jurassic Park River Adventure': { lat: 28.4707754, lng: -81.4737189 },
  'Jurassic World VelociCoaster': { lat: 28.4713930, lng: -81.4723027 },
  'Ollivanders\u2122 Experience in Hogsmeade\u2122': { lat: 28.4728528, lng: -81.4730537 },
  'One Fish, Two Fish, Red Fish, Blue Fish\u2122': { lat: 28.4731897, lng: -81.4693254 },
  'Popeye & Bluto\'s Bilge-Rat Barges\u00ae': { lat: 28.4705975, lng: -81.4715570 },
  'Pteranodon Flyers': { lat: 28.4703269, lng: -81.4726138 },
  'Skull Island: Reign of Kong': { lat: 28.4694317, lng: -81.4730000 },
  'Storm Force Accelatron\u00ae': { lat: 28.4709826, lng: -81.4687783 },
  'The Amazing Adventures of Spider-Man\u00ae': { lat: 28.4705025, lng: -81.4699531 },
  'The Cat in The Hat\u2122': { lat: 28.4729124, lng: -81.4690733 },
  'The High in the Sky Seuss Trolley Train Ride!\u2122': { lat: 28.4731004, lng: -81.4703554 },
  'The Incredible Hulk Coaster\u00ae': { lat: 28.4714653, lng: -81.4687836 },
};

const EPIC_UNIVERSE_COORDINATES: Record<string, LatLng> = {
  'Bowser Jr. Challenge': { lat: 28.4390212, lng: -81.4477926 },
  'Constellation Carousel': { lat: 28.4403716, lng: -81.4477873 },
  'Curse of the Werewolf': { lat: 28.4400524, lng: -81.4500082 },
  'Dragon Racer\'s Rally': { lat: 28.4414779, lng: -81.4453411 },
  'Fyre Drill': { lat: 28.4403810, lng: -81.4452767 },
  'Harry Potter and the Battle at the Ministry\u2122': { lat: 28.4431097, lng: -81.4481199 },
  'Hiccup\'s Wing Gliders': { lat: 28.4410048, lng: -81.4444077 },
  'Mario Kart\u2122: Bowser\'s Challenge': { lat: 28.4386571, lng: -81.4478892 },
  'Meet Toothless and Friends': { lat: 28.4398342, lng: -81.4447939 },
  'Mine-Cart Madness\u2122': { lat: 28.4378353, lng: -81.4487958 },
  'Monsters Unchained: The Frankenstein Experiment': { lat: 28.4406736, lng: -81.4506197 },
  'Stardust Racers': { lat: 28.4414666, lng: -81.4466071 },
  'Yoshi\'s Adventure\u2122': { lat: 28.4388601, lng: -81.4482969 },
};

const SF_MAGIC_MOUNTAIN_COORDINATES: Record<string, LatLng> = {
  'Apocalypse': { lat: 34.4211637, lng: -118.6003733 },
  'BATMAN\u2122 The Ride': { lat: 34.4257895, lng: -118.6007756 },
  'Buccaneer': { lat: 34.4257492, lng: -118.5971814 },
  'Camp Bus': { lat: 34.4247135, lng: -118.5965055 },
  'Camp Duck Amuck Fun Fort': { lat: 34.4247626, lng: -118.5961676 },
  'Canyon Cruiser': { lat: 34.4248907, lng: -118.5959101 },
  'Circuit Breaker Grand Prix': { lat: 34.4227085, lng: -118.6001050 },
  'CraZanity': { lat: 34.4251173, lng: -118.5984743 },
  'Daffy\u2019s Forest Four-Wheelers': { lat: 34.4245420, lng: -118.5962319 },
  'Full Throttle': { lat: 34.4242179, lng: -118.5967791 },
  'Funny Flyers': { lat: 34.4249921, lng: -118.5962373 },
  'Gold Rusher': { lat: 34.4235092, lng: -118.5988015 },
  'Goliath': { lat: 34.4268230, lng: -118.5980076 },
  'Grand American Carousel': { lat: 34.4224254, lng: -118.5960817 },
  'Jammin\' Bumpers': { lat: 34.4244070, lng: -118.5988283 },
  'Jet Stream': { lat: 34.4228632, lng: -118.5993755 },
  'JUSTICE LEAGUE\u2122: Battle for Metropolis': { lat: 34.4238642, lng: -118.5996383 },
  'LEX LUTHOR\u2122: Drop of Doom': { lat: 34.4264788, lng: -118.5979432 },
  'Looney Ballooneys': { lat: 34.4253636, lng: -118.5962319 },
  'Magic Mover': { lat: 34.4221726, lng: -118.5978842 },
  'Merrie Melodies Merrie Go Round': { lat: 34.4251600, lng: -118.5963500 },
  'Ninja': { lat: 34.4221105, lng: -118.5983831 },
  'Road Runner Express': { lat: 34.4256515, lng: -118.5957384 },
  'Roaring Rapids': { lat: 34.4211466, lng: -118.5970688 },
  'SCREAM': { lat: 34.4285242, lng: -118.5985976 },
  'Swashbuckler': { lat: 34.4258520, lng: -118.5974872 },
  'Sylvester\u2019s Pounce and Bounce': { lat: 34.4252144, lng: -118.5959369 },
  'Tatsu': { lat: 34.4220617, lng: -118.5975355 },
  'Taz\u2019s Tazmanian Train Tours': { lat: 34.4258821, lng: -118.5962212 },
  'TEEN TITANS\u2122 Turbo Spin': { lat: 34.4262405, lng: -118.5992038 },
  'The Great American Revolution': { lat: 34.4216764, lng: -118.5964251 },
  'THE RIDDLER\u2122\u2019s Revenge': { lat: 34.4242624, lng: -118.6006951 },
  'Twisted Colossus': { lat: 34.4276469, lng: -118.5974926 },
  'Viper': { lat: 34.4209291, lng: -118.5955238 },
  'West Coast Racers': { lat: 34.4222475, lng: -118.5996813 },
  'WONDER WOMAN\u2122 Flight of Courage': { lat: 34.4254836, lng: -118.5999817 },
};

const DISNEYLAND_PARIS_COORDINATES: Record<string, LatLng> = {
  '"it\'s a small world"': { lat: 48.8746129, lng: 2.7760434 },
  'Adventure Isle': { lat: 48.8725948, lng: 2.7732915 },
  'Alice\'s Curious Labyrinth': { lat: 48.8745245, lng: 2.7744341 },
  'Autopia, presented by Avis': { lat: 48.8728694, lng: 2.7793908 },
  'Big Thunder Mountain': { lat: 48.8713554, lng: 2.7748257 },
  'Blanche-Neige et les Sept Nains\u00ae': { lat: 48.8733604, lng: 2.7755284 },
  'Buzz Lightyear Laser Blast': { lat: 48.8735231, lng: 2.7779102 },
  'Casey Jr. \u2013 le Petit Train du Cirque': { lat: 48.8753853, lng: 2.7742785 },
  'Disneyland Railroad Discoveryland Station': { lat: 48.8747092, lng: 2.7795947 },
  'Disneyland Railroad Fantasyland Station': { lat: 48.8746166, lng: 2.7736402 },
  'Disneyland Railroad Frontierland Depot': { lat: 48.8704372, lng: 2.7720308 },
  'Disneyland Railroad Main Street Station': { lat: 48.8708609, lng: 2.7790797 },
  'Dumbo the Flying Elephant': { lat: 48.8739886, lng: 2.7745897 },
  'Indiana Jones\u2122 and the Temple of Peril': { lat: 48.8721992, lng: 2.7718592 },
  'La Cabane des Robinson': { lat: 48.8724038, lng: 2.7738333 },
  'La Tani\u00e8re du Dragon': { lat: 48.8728947, lng: 2.7759629 },
  'Le Carrousel de Lancelot': { lat: 48.8737660, lng: 2.7753782 },
  'Le Passage Enchant\u00e9 d\'Aladdin': { lat: 48.8725634, lng: 2.7755070 },
  'Le Pays des Contes de F\u00e9es, presented by Vittel': { lat: 48.8752831, lng: 2.7746701 },
  'Les Myst\u00e8res du Nautilus': { lat: 48.8734667, lng: 2.7796161 },
  'Les Voyages de Pinocchio': { lat: 48.8735367, lng: 2.7750027 },
  'Mad Hatter\'s Tea Cups': { lat: 48.8744122, lng: 2.7751958 },
  'Main Street Vehicles': { lat: 48.8710407, lng: 2.7788222 },
  'Orbitron\u00ae': { lat: 48.8735686, lng: 2.7783608 },
  'Peter Pan\'s Flight': { lat: 48.8738683, lng: 2.7740049 },
  'Phantom Manor': { lat: 48.8705435, lng: 2.7769339 },
  'Pirates of the Caribbean': { lat: 48.8736041, lng: 2.7729750 },
  'River Rogue Keelboats': { lat: 48.8709066, lng: 2.7765262 },
  'Rustler Roundup Shootin\' Gallery': { lat: 48.8715138, lng: 2.7755767 },
  'Star Tours: The Adventures Continue*': { lat: 48.8748922, lng: 2.7791440 },
  'Star Wars Hyperspace Mountain': { lat: 48.8736566, lng: 2.7798522 },
  'Thunder Mesa Riverboat Landing': { lat: 48.8711014, lng: 2.7764136 },
};

const DISNEY_ADVENTURE_COORDINATES: Record<string, LatLng> = {
  'Art of Disney Animation': { lat: 48.8674142, lng: 2.7784199 },
  'Avengers Assemble: Flight Force': { lat: 48.8652354, lng: 2.7797019 },
  'Cars Quatre Roues Rallye': { lat: 48.8677037, lng: 2.7779102 },
  'Cars ROAD TRIP': { lat: 48.8664366, lng: 2.7744234 },
  'Crush\'s Coaster': { lat: 48.8681806, lng: 2.7779531 },
  'Frozen Ever After': { lat: 48.8640400, lng: 2.7733558 },
  'Les Tapis Volants - Flying Carpets Over Agrabah\u00ae': { lat: 48.8683113, lng: 2.7783608 },
  'Raiponce Tangled Spin': { lat: 48.8662316, lng: 2.7764511 },
  'Ratatouille : L\u2019Aventure Totalement Toqu\u00e9e de R\u00e9my': { lat: 48.8675237, lng: 2.7760971 },
  'RC Racer': { lat: 48.8668245, lng: 2.7764404 },
  'Slinky\u00ae Dog Zigzag Spin': { lat: 48.8670787, lng: 2.7767193 },
  'Spider-Man W.E.B. Adventure': { lat: 48.8658780, lng: 2.7792513 },
  'The Twilight Zone Tower of Terror': { lat: 48.8664360, lng: 2.7786720 },
  'Toy Soldiers Parachute Drop': { lat: 48.8671140, lng: 2.7774489 },
};

const KNOTTS_BERRY_FARM_COORDINATES: Record<string, LatLng> = {
  'Balloon Race': { lat: 33.8452911, lng: -117.9988396 },
  'Beagle Express Railroad': { lat: 33.8439993, lng: -117.9994833 },
  'Butterfield Stagecoach': { lat: 33.8443919, lng: -117.9999393 },
  'Calico Mine Ride': { lat: 33.8443470, lng: -118.0008674 },
  'Calico Railroad': { lat: 33.8443914, lng: -118.0004221 },
  'Calico River Rapids': { lat: 33.8424430, lng: -118.0007386 },
  'Camp Snoopy\'s Off-Road Rally': { lat: 33.8448820, lng: -117.9984319 },
  'Carrusel de California': { lat: 33.8454869, lng: -117.9997194 },
  'Charlie Brown\'s Kite Flyer': { lat: 33.8464197, lng: -117.9987162 },
  'Coast Rider': { lat: 33.8450112, lng: -118.0021226 },
  'Dragon Swing': { lat: 33.8463913, lng: -118.0001593 },
  'Flying Ace': { lat: 33.8451271, lng: -117.9983085 },
  'GhostRider': { lat: 33.8427288, lng: -117.9989523 },
  'HangTime': { lat: 33.8445289, lng: -118.0014896 },
  'Hat Dance': { lat: 33.8463966, lng: -117.9998535 },
  'Jaguar!': { lat: 33.8458478, lng: -117.9992580 },
  'Knott\'s Bear-y Tales: Return to the Fair': { lat: 33.8440613, lng: -118.0017257 },
  'La Revolucion': { lat: 33.8463076, lng: -117.9994565 },
  'Linus Launcher': { lat: 33.8463561, lng: -117.9985017 },
  'Los Voladores': { lat: 33.8461285, lng: -118.0000788 },
  'MonteZOOMa: The Forbidden Fortress': { lat: 33.8459414, lng: -117.9990166 },
  'Origins: The Curse of Calico': { lat: 33.8435399, lng: -118.0006260 },
  'Pacific Scrambler': { lat: 33.8443465, lng: -118.0019832 },
  'Pig-Pen\'s Mud Buggies': { lat: 33.8460540, lng: -117.9983193 },
  'Pony Express': { lat: 33.8428849, lng: -118.0013931 },
  'Rapid River Run': { lat: 33.8457953, lng: -118.0032384 },
  'Sierra Sidewinder': { lat: 33.8447833, lng: -117.9987645 },
  'Silver Bullet': { lat: 33.8446451, lng: -118.0000412 },
  'Sky Cabin': { lat: 33.8455546, lng: -118.0015808 },
  'Snoopy\u2019s Tenderpaw Twister Coaster': { lat: 33.8461476, lng: -117.9985338 },
  'Sol Spin': { lat: 33.8455457, lng: -117.9993761 },
  'Supreme Scream': { lat: 33.8460094, lng: -118.0005401 },
  'Surfside Gliders': { lat: 33.8446717, lng: -118.0019778 },
  'Timber Mountain Log Ride': { lat: 33.8450774, lng: -118.0005884 },
  'Wheeler Dealer Bumper Cars': { lat: 33.8433161, lng: -118.0019778 },
  'Wipeout': { lat: 33.8453894, lng: -118.0016184 },
  'Xcelerator The Ride\u00ae': { lat: 33.8460003, lng: -118.0015165 },
};

const UNIVERSAL_STUDIOS_HOLLYWOOD_COORDINATES: Record<string, LatLng> = {
  'Bowser Jr. Challenge': { lat: 34.1407221, lng: -118.3578748 },
  'Despicable Me Minion Mayhem': { lat: 34.1382671, lng: -118.3561635 },
  'Fast & Furious: Hollywood Drift': { lat: 34.1392670, lng: -118.3551604 },
  'Flight of the Hippogriff\u2122': { lat: 34.1376274, lng: -118.3537281 },
  'Harry Potter and the Forbidden Journey\u2122': { lat: 34.1380096, lng: -118.3534008 },
  'Jurassic World - The Ride': { lat: 34.1403492, lng: -118.3574939 },
  'Kung Fu Panda Adventure': { lat: 34.1384095, lng: -118.3546185 },
  'Mario Kart\u2122: Bowser\u2019s Challenge': { lat: 34.1410117, lng: -118.3581859 },
  'Ollivanders\u2122': { lat: 34.1384316, lng: -118.3542109 },
  'Revenge of the Mummy \u2013 The Ride': { lat: 34.1406658, lng: -118.3567321 },
  'Silly Swirly': { lat: 34.1388448, lng: -118.3564800 },
  'Studio Tour': { lat: 34.1388848, lng: -118.3526391 },
  'The Secret Life of Pets: Off the Leash': { lat: 34.1381916, lng: -118.3557719 },
  'The Simpsons Ride\u2122': { lat: 34.1395504, lng: -118.3538085 },
  'TRANSFORMERS\u2122: The Ride-3D': { lat: 34.1413005, lng: -118.3568555 },
};

const BUSCH_GARDENS_TAMPA_COORDINATES: Record<string, LatLng> = {
  'Air Grover': { lat: 28.0346973, lng: -82.4253023 },
  'Big Bird\'s Whirly Birdie': { lat: 28.0344746, lng: -82.4255812 },
  'Cheetah Hunt': { lat: 28.0343419, lng: -82.4200237 },
  'Cobra\'s Curse': { lat: 28.0346847, lng: -82.4184197 },
  'Congo River Rapids': { lat: 28.0401966, lng: -82.4238056 },
  'Elmo\'s Safari Go-Round': { lat: 28.0351063, lng: -82.4257207 },
  'Falcon\'s Fury': { lat: 28.0376304, lng: -82.4227542 },
  'Grand Caravan Carousel': { lat: 28.0381136, lng: -82.4227810 },
  'Gwazi Gliders': { lat: 28.0337606, lng: -82.4237144 },
  'Iron Gwazi': { lat: 28.0339924, lng: -82.4229687 },
  'Montu': { lat: 28.0341910, lng: -82.4179691 },
  'Phoenix Rising': { lat: 28.0383268, lng: -82.4224269 },
  'Serengeti Express (Nairobi Station)': { lat: 28.0354933, lng: -82.4213433 },
  'Serengeti Flyer': { lat: 28.0376302, lng: -82.4209356 },
  'SheiKra': { lat: 28.0367727, lng: -82.4243796 },
  'Skyride (Egypt Station)': { lat: 28.0343477, lng: -82.4204153 },
  'Skyride (Jungala Station)': { lat: 28.0382506, lng: -82.4240738 },
  'Snuffy\'s Elephant Romp': { lat: 28.0345131, lng: -82.4258333 },
  'The Count\'s Zambezi Rally': { lat: 28.0352610, lng: -82.4257743 },
  'Tigris': { lat: 28.0376775, lng: -82.4250984 },
  'Ubanga-Banga Bumper Cars': { lat: 28.0390083, lng: -82.4234784 },
  'Zoe-Patra\'s Hippos of the Nile': { lat: 28.0355180, lng: -82.4255598 },
};

const SEAWORLD_ORLANDO_COORDINATES: Record<string, LatLng> = {
  'Abby\'s Flower Tower': { lat: 28.4075284, lng: -81.4631188 },
  'ALL NEW! Expedition Odyssey Fire & Ice': { lat: 28.4080092, lng: -81.4635319 },
  'Cookie Drop': { lat: 28.4067349, lng: -81.4625823 },
  'Elmo\'s Choo Choo Train': { lat: 28.4069613, lng: -81.4623302 },
  'Flamingo Paddle Boats': { lat: 28.4090898, lng: -81.4603990 },
  'Ice Breaker': { lat: 28.4088254, lng: -81.4629740 },
  'Infinity Falls\u00ae': { lat: 28.4079342, lng: -81.4598197 },
  'Journey to Atlantis': { lat: 28.4129046, lng: -81.4590579 },
  'Kraken\u00ae': { lat: 28.4116867, lng: -81.4587951 },
  'Mako\u00ae': { lat: 28.4095867, lng: -81.4591545 },
  'Manta': { lat: 28.4119037, lng: -81.4613485 },
  'Penguin Trek': { lat: 28.4119039, lng: -81.4598036 },
  'Pipeline: The Surf Coaster': { lat: 28.4111484, lng: -81.4640468 },
  'Sky Tower': { lat: 28.4103646, lng: -81.4614773 },
  'Slimey\'s Slider': { lat: 28.4072921, lng: -81.4631778 },
  'Sunny Day Carousel': { lat: 28.4073201, lng: -81.4618206 },
  'Super Grover\'s Box Car Derby': { lat: 28.4070329, lng: -81.4627057 },
};

const HERSHEYPARK_COORDINATES: Record<string, LatLng> = {
  'Balloon Flite': { lat: 40.2872149, lng: -76.6565681 },
  'Candymonium': { lat: 40.2864409, lng: -76.6586816 },
  'Carrousel': { lat: 40.2873418, lng: -76.6583169 },
  'Cocoa Cruiser': { lat: 40.2884311, lng: -76.6548836 },
  'Comet - Dark Coaster': { lat: 40.2871658, lng: -76.6550928 },
  'Convoy': { lat: 40.2882626, lng: -76.6532046 },
  'Dizzy Drums': { lat: 40.2882749, lng: -76.6551143 },
  'Dry Gulch Railroad - Featuring Christmas Candylane Overlay': { lat: 40.2892287, lng: -76.6554630 },
  'Fahrenheit': { lat: 40.2902313, lng: -76.6552377 },
  'Fender Bender': { lat: 40.2880625, lng: -76.6547978 },
  'Ferris Wheel': { lat: 40.2932188, lng: -76.6541487 },
  'Frog Hopper': { lat: 40.2881398, lng: -76.6530651 },
  'Granny Bugs': { lat: 40.2934719, lng: -76.6543311 },
  'Great Bear': { lat: 40.2870469, lng: -76.6530329 },
  'Helicopters presented by Penn State Health': { lat: 40.2867269, lng: -76.6558063 },
  'Hershey Triple Tower - Hershey\'s Tower': { lat: 40.2881975, lng: -76.6535211 },
  'Holly Jolly Laff Trakk - Featuring Christmas Candylane Overlay': { lat: 40.2880337, lng: -76.6564339 },
  'Jolly Rancher Remix - Featuring Christmas Candylane Overlay': { lat: 40.2899659, lng: -76.6538751 },
  'Kissing Tower': { lat: 40.2872843, lng: -76.6521639 },
  'Liberty Flyers': { lat: 40.2893883, lng: -76.6553235 },
  'Lightning Racer- Dark Coaster': { lat: 40.2935583, lng: -76.6535908 },
  'Livery Stables': { lat: 40.2896631, lng: -76.6552055 },
  'Mini Himalaya': { lat: 40.2867927, lng: -76.6565573 },
  'Mini Pirate': { lat: 40.2882174, lng: -76.6552538 },
  'Mini Scrambler': { lat: 40.2895642, lng: -76.6553128 },
  'Minty Bees': { lat: 40.2877428, lng: -76.6550446 },
  'Misfit Bug': { lat: 40.2877756, lng: -76.6552269 },
  'Mix\'d Flavored By Jolly Rancher': { lat: 40.2898267, lng: -76.6541648 },
  'Monorail': { lat: 40.2875992, lng: -76.6526306 },
  'Music Express': { lat: 40.2939062, lng: -76.6540790 },
  'Pirate': { lat: 40.2889794, lng: -76.6553664 },
  'Pony Parade': { lat: 40.2934966, lng: -76.6541487 },
  'Red Baron': { lat: 40.2909518, lng: -76.6550821 },
  'Reese\'s Cupfusion': { lat: 40.2878246, lng: -76.6556400 },
  'Scrambler': { lat: 40.2869695, lng: -76.6556990 },
  'Skyrush': { lat: 40.2866082, lng: -76.6553289 },
  'Space Age': { lat: 40.2868498, lng: -76.6557473 },
  'Starship America': { lat: 40.2873951, lng: -76.6563481 },
  'Storm Runner': { lat: 40.2897942, lng: -76.6534835 },
  'Sweet Swing': { lat: 40.2875829, lng: -76.6547227 },
  'Swing Thing': { lat: 40.2880251, lng: -76.6554844 },
  'Tea Cups': { lat: 40.2876852, lng: -76.6545671 },
  'The Claw': { lat: 40.2893067, lng: -76.6560316 },
  'The Howler': { lat: 40.2899537, lng: -76.6549909 },
  'Tilt-A-Whirl': { lat: 40.2865876, lng: -76.6561282 },
  'Tiny Tracks': { lat: 40.2937269, lng: -76.6538322 },
  'Traffic Jam': { lat: 40.2865794, lng: -76.6558385 },
  'Trailblazer - Closes at 5PM': { lat: 40.2889300, lng: -76.6528130 },
  'Twin Turnpike - Classic Cars presented by Sunoco - Featuring Christmas Candylane Overlay': { lat: 40.2870872, lng: -76.6519439 },
  'Twin Turnpike - Speedway presented by Sunoco - Featuring Christmas Candylane Overlay': { lat: 40.2870544, lng: -76.6523087 },
  'Twizzlers Twisted Gravity': { lat: 40.2871772, lng: -76.6540468 },
  'Wave Swinger': { lat: 40.2868906, lng: -76.6548729 },
  'Wild Mouse': { lat: 40.2925415, lng: -76.6547763 },
  'Wildcat\'s Revenge': { lat: 40.2925160, lng: -76.6556239 },
};

// const PARC_ASTERIX_COORDINATES: Record<string, LatLng> = {

// };

// /**
//  * Distribui os pontos em uma grade compacta ao redor do centro.
//  * O espaçamento é pequeno (aprox. 15–25 m entre pontos), apenas para evitar
//  * que todas as atrações fiquem exatamente sobrepostas no mapa.
//  *
//  * Os valores são reproduzíveis: a mesma lista sempre gera as mesmas posições.
//  */
// function createApproximateCoordinates(
//   center: LatLng,
//   rideNames: string[],
// ): Record<string, LatLng> {
//   const columns = 7;
//   const latStep = 0.00016;
//   const lngStep = 0.00019;

//   return Object.fromEntries(
//     rideNames.map((name, index) => {
//       const row = Math.floor(index / columns);
//       const column = index % columns;

//       // Grade em zigue-zague, centralizada em torno do centro do parque.
//       const centeredColumn = column - (columns - 1) / 2;
//       const centeredRow = row - (Math.ceil(rideNames.length / columns) - 1) / 2;
//       const stagger = row % 2 === 0 ? 0 : 0.000035;

//       return [
//         name,
//         {
//           lat: Number((center.lat + centeredRow * latStep).toFixed(7)),
//           lng: Number((center.lng + centeredColumn * lngStep + stagger).toFixed(7)),
//         },
//       ];
//     }),
//   );
// }

// const PARC_ASTERIX_RIDES = `
// Ace Flying Squadron
// Aerodynamix
// Beware Menhirs!
// By Toutatis!
// Caesar's Carousel
// Caesar's Spies
// Discobelix
// Enigmatix
// Fulliautomatix
// Getafix Play Area
// Gyrotechnix
// Icarus's Flight
// Inthamix
// Justforkix
// Laundromatix
// Little Oaks Play Area
// Mini Bumper Chariots
// Mini Dragon Ships
// Obelix's Slide
// Osiris Convolvulis
// SOS Hieroglyphix
// The "Hurrah" Trail
// The Asterix Adventure
// The Cauldrons
// The Descent of the Nile
// The Enchanting Gardens of Father Christmas
// The Flight of Ibis
// The Galley
// The Golden Boar Playground
// The Hydra of Lerna
// The Mini Flying Chairs
// The Mini Storm
// The Mini Train
// The Pegasus Express
// The Tower of Edifis
// The Trojan Horse
// Thunder 2 Zeus
// Viking Ice Rink
// `.trim().split("\n");

/** Mapas individuais no mesmo formato de RIDE_COORDINATES_BY_PARK. */

export const RIDE_COORDINATES_BY_PARK: Record<number, Record<string, LatLng>> = {
  [BCW_PARK_ID]: BCW_COORDINATES,
  [DISNEYLAND_PARK_ID]: DISNEYLAND_COORDINATES,
  [CALIFORNIA_ADVENTURE_PARK_ID]: CALIFORNIA_ADVENTURE_COORDINATES,
  [MAGIC_KINGDOM_PARK_ID]: MAGIC_KINGDOM_COORDINATES,
  [EPCOT_PARK_ID]: EPCOT_COORDINATES,
  [HOLLYWOOD_STUDIOS_PARK_ID]: HOLLYWOOD_STUDIOS_COORDINATES,
  [ANIMAL_KINGDOM_PARK_ID]: ANIMAL_KINGDOM_COORDINATES,
  [ISLANDS_OF_ADVENTURE_PARK_ID]: ISLAND_OF_ADVENTURE_COORDINATES,
  [UNIVERSAL_STUDIOS_ORLANDO_PARK_ID]: UNIVERSAL_STUDIOS_ORLANDO_COORDINATES,
  [EPIC_UNIVERSE_PARK_ID]: EPIC_UNIVERSE_COORDINATES,
  [BUSCH_GARDENS_TAMPA_PARK_ID]: BUSCH_GARDENS_TAMPA_COORDINATES,
  [SEAWORLD_ORLANDO_PARK_ID]: SEAWORLD_ORLANDO_COORDINATES,
  [SIX_FLAGS_MAGIC_MOUNTAIN_PARK_ID]: SF_MAGIC_MOUNTAIN_COORDINATES,
  [KNOTTS_BERRY_FARM_PARK_ID]: KNOTTS_BERRY_FARM_COORDINATES,
  [UNIVERSAL_STUDIOS_HOLLYWOOD_PARK_ID]: UNIVERSAL_STUDIOS_HOLLYWOOD_COORDINATES,
  [DISNEYLAND_PARIS_PARK_ID]: DISNEYLAND_PARIS_COORDINATES,
  [DISNEY_ADVENTURE_WORLD_PARK_ID]: DISNEY_ADVENTURE_COORDINATES,
  [HERSHEYPARK_ID]: HERSHEYPARK_COORDINATES,
  // [PARC_ASTERIX_ID]: createApproximateCoordinates(
  //   ADDITIONAL_PARK_VIEW_CONFIGS[PARC_ASTERIX_ID].center,
  //   PARC_ASTERIX_RIDES,
  // ),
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