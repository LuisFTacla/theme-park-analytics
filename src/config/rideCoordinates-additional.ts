/**
 * Coordenadas provisórias para os novos parques do Parkometrics.
 *
 * Todas as posições são geradas deterministicamente em torno do centro
 * aproximado de cada parque. São pontos de partida para calibração manual,
 * NÃO coordenadas reais das atrações.
 *
 * Para integrar:
 * 1. Copie os IDs e PARK_VIEW_CONFIGS para o arquivo rideCoordinates.ts.
 * 2. Copie o helper createApproximateCoordinates e os mapas abaixo.
 * 3. Acrescente os mapas a RIDE_COORDINATES_BY_PARK.
 *
 * Depois de reposicionar os círculos no mapa, substitua os valores gerados
 * por coordenadas literais, mantendo os nomes exatamente como estão.
 */

export interface LatLng {
  lat: number;
  lng: number;
}

export interface ParkViewConfig {
  center: LatLng;
  zoom: number;
}

export const ISLANDS_OF_ADVENTURE_PARK_ID = 64;
export const UNIVERSAL_STUDIOS_ORLANDO_PARK_ID = 65;
export const EPIC_UNIVERSE_PARK_ID = 334;
export const BUSCH_GARDENS_TAMPA_PARK_ID = 24;
export const SEAWORLD_ORLANDO_PARK_ID = 21;
export const SIX_FLAGS_MAGIC_MOUNTAIN_PARK_ID = 32;
export const KNOTTS_BERRY_FARM_PARK_ID = 61;
export const UNIVERSAL_STUDIOS_HOLLYWOOD_PARK_ID = 66;
export const DISNEYLAND_PARIS_PARK_ID = 4;
export const DISNEY_ADVENTURE_WORLD_PARK_ID = 28;
export const HERSHEYPARK_ID = 15;
export const PARC_ASTERIX_ID = 9;

/** Centros aproximados dos parques. Ajuste o centro/zoom se necessário. */
export const ADDITIONAL_PARK_VIEW_CONFIGS: Record<number, ParkViewConfig> = {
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

/**
 * Distribui os pontos em uma grade compacta ao redor do centro.
 * O espaçamento é pequeno (aprox. 15–25 m entre pontos), apenas para evitar
 * que todas as atrações fiquem exatamente sobrepostas no mapa.
 *
 * Os valores são reproduzíveis: a mesma lista sempre gera as mesmas posições.
 */
function createApproximateCoordinates(
  center: LatLng,
  rideNames: string[],
): Record<string, LatLng> {
  const columns = 7;
  const latStep = 0.00016;
  const lngStep = 0.00019;

  return Object.fromEntries(
    rideNames.map((name, index) => {
      const row = Math.floor(index / columns);
      const column = index % columns;

      // Grade em zigue-zague, centralizada em torno do centro do parque.
      const centeredColumn = column - (columns - 1) / 2;
      const centeredRow = row - (Math.ceil(rideNames.length / columns) - 1) / 2;
      const stagger = row % 2 === 0 ? 0 : 0.000035;

      return [
        name,
        {
          lat: Number((center.lat + centeredRow * latStep).toFixed(7)),
          lng: Number((center.lng + centeredColumn * lngStep + stagger).toFixed(7)),
        },
      ];
    }),
  );
}

const ISLANDS_OF_ADVENTURE_RIDES = `
Caro-Seuss-el™
Doctor Doom's Fearfall®
Dudley Do-Right's Ripsaw Falls®
Flight of the Hippogriff™
Hagrid's Magical Creatures Motorbike Adventure™
Harry Potter and the Forbidden Journey™
Hogwarts Express™ - Hogsmeade™ Station
Jurassic Park River Adventure
Jurassic World VelociCoaster
Ollivanders™ Experience in Hogsmeade™
One Fish, Two Fish, Red Fish, Blue Fish™
Popeye & Bluto's Bilge-Rat Barges®
Pteranodon Flyers
Skull Island: Reign of Kong
Storm Force Accelatron®
The Amazing Adventures of Spider-Man®
The Cat in The Hat™
The High in the Sky Seuss Trolley Train Ride!™
The Incredible Hulk Coaster®
`.trim().split("\n");

const UNIVERSAL_STUDIOS_ORLANDO_RIDES = `
Despicable Me Minion Mayhem™
E.T. Adventure
Harry Potter and the Escape from Gringotts™
Hogwarts Express™ - King's Cross Station
Hogwarts™ Express - First Train
Hogwarts™ Express - Last Train
Illumination's Villain-Con Minion Blast
Kang & Kodos' Twirl 'n' Hurl
MEN IN BLACK™ Alien Attack!
Ollivanders™ Experience in Diagon Alley™
Race Through New York Starring Jimmy Fallon
Revenge of the Mummy
The Simpsons Ride™
TRANSFORMERS™: The Ride-3D
Trolls Trollercoaster
`.trim().split("\n");

const EPIC_UNIVERSE_RIDES = `
Bowser Jr. Challenge
Constellation Carousel
Curse of the Werewolf
Dragon Racer's Rally
Fyre Drill
Harry Potter and the Battle at the Ministry™
Hiccup's Wing Gliders
Mario Kart™: Bowser's Challenge
Meet Toothless and Friends
Mine-Cart Madness™
Monsters Unchained: The Frankenstein Experiment
Stardust Racers
Yoshi's Adventure™
`.trim().split("\n");

const BUSCH_GARDENS_TAMPA_RIDES = `
Air Grover
Big Bird's Whirly Birdie
Cheetah Hunt
Cobra's Curse
Congo River Rapids
Elmo's Safari Go-Round
Falcon's Fury
Grand Caravan Carousel
Gwazi Gliders
Holly Jolly™ Express
Iron Gwazi
Montu
Phoenix Rising
Serengeti Express (Nairobi Station)
Serengeti Flyer
SheiKra
Skyride (Egypt Station)
Skyride (Jungala Station)
Snuffy's Elephant Romp
The Count's Zambezi Rally
Tigris
Ubanga-Banga Bumper Cars
Zoe-Patra's Hippos of the Nile
`.trim().split("\n");

const SEAWORLD_ORLANDO_RIDES = `
Abby's Flower Tower
ALL NEW! Expedition Odyssey Fire & Ice
Cookie Drop
Elmo's Choo Choo Train
Flamingo Paddle Boats
Ice Breaker
Infinity Falls®
Journey to Atlantis
Kraken®
Mako®
Manta
Penguin Trek
Pipeline: The Surf Coaster
Sky Tower
Slimey's Slider
Sunny Day Carousel
Super Grover's Box Car Derby
`.trim().split("\n");

const SIX_FLAGS_MAGIC_MOUNTAIN_RIDES = `
Apocalypse
BATMAN™ The Ride
Buccaneer
Camp Bus
Camp Duck Amuck Fun Fort
Canyon Cruiser
Carnage presented by M&M'S®
Circuit Breaker Grand Prix
City Under Siege
CraZanity
Daffy’s Forest Four-Wheelers
Devil's Triangle
Dive Devil
Exile Hill
Final Destination: Death's Playground
Full Throttle
Funny Flyers
Gold Rusher
Goliath
Grand American Carousel
Jammin' Bumpers
Jet Stream
JUSTICE LEAGUE™: Battle for Metropolis
LEX LUTHOR™: Drop of Doom
Looney Ballooneys
Magic Mover
Merrie Melodies Merrie Go Round
Nightmares: Reign of Blood
Ninja
Phantom Foam Pit
Plaza de la Muerte
Road Runner Express
Roaring Rapids
SCREAM
Swashbuckler
Sylvester’s Pounce and Bounce
Tatsu
Taz’s Tazmanian Train Tours
TEEN TITANS™ Turbo Spin
The Conjuring Universe
The Great American Revolution
THE RIDDLER™’s Revenge
The Spellbound Harvest Trail
Thunderbolt Alley
Trick 'r Treat
Trick or Treat Trail
Twisted Colossus
Underworlds of Oz
Vault: 666 Unlocked
Viper
West Coast Racers
Willoughby's: Resurrected
Wolves' Blood
WONDER WOMAN™ Flight of Courage
`.trim().split("\n");

const KNOTTS_BERRY_FARM_RIDES = `
Balloon Race
Banzai Falls
Beach House Slides
Beagle Express Railroad
Butterfield Stagecoach
Calico Mine Ride
Calico Railroad
Calico River Rapids
Camp Snoopy's Off-Road Rally
CarnEVIL
Carrusel de California
Charlie Brown's Kite Flyer
Chilling Chambers
Cinema Slasher
Coast Rider
Dragon Swing
Eight Fingers Nine: The Boogeyman
Flying Ace
Forsaken Lake
Ghost Town Streets
GhostRider
Gremmie Lagoon
HangTime
Hat Dance
Inked
Jaguar!
Knott's Bear-y Tales: Return to the Fair
La Revolucion
Laguna Storm Watch Tower
Linus Launcher
Los Voladores
Malibu Run
Mary - The Haunting of Worth Home
MonteZOOMa: The Forbidden Fortress
Old Man Falls
Origins: The Curse of Calico
Pacific Scrambler
Pig-Pen's Mud Buggies
Pony Express
Rapid River Run
Room 13
Shore Break
Sierra Sidewinder
Silver Bullet
Sky Cabin
Snoopy’s Tenderpaw Twister Coaster
Sol Spin
Sunset River
Supreme Scream
Surfside Gliders
The Gauntlet
The Gore-ing ’20s
The Wedge
The Zoo
Tidal Wave Bay
Timber Mountain Log Ride
Unearthed
Wheeler Dealer Bumper Cars
Widows
Wipeout
Xcelerator The Ride®
`.trim().split("\n");

const UNIVERSAL_STUDIOS_HOLLYWOOD_RIDES = `
Bowser Jr. Challenge
Despicable Me Minion Mayhem
Fast & Furious: Hollywood Drift
Flight of the Hippogriff™
Harry Potter and the Forbidden Journey™
Jurassic World - The Ride
Kung Fu Panda Adventure
Mario Kart™: Bowser’s Challenge
Ollivanders™
Revenge of the Mummy – The Ride
Silly Swirly
Studio Tour
The Secret Life of Pets: Off the Leash
The Simpsons Ride™
TRANSFORMERS™: The Ride-3D
`.trim().split("\n");

const DISNEYLAND_PARIS_RIDES = `
"it's a small world"
Adventure Isle
Alice's Curious Labyrinth
Autopia, presented by Avis
Big Thunder Mountain
Blanche-Neige et les Sept Nains®
Buzz Lightyear Laser Blast
Casey Jr. – le Petit Train du Cirque
Disneyland Railroad Discoveryland Station
Disneyland Railroad Fantasyland Station
Disneyland Railroad Frontierland Depot
Disneyland Railroad Main Street Station
Dumbo the Flying Elephant
Indiana Jones™ and the Temple of Peril
La Cabane des Robinson
La Tanière du Dragon
Le Carrousel de Lancelot
Le Passage Enchanté d'Aladdin
Le Pays des Contes de Fées, presented by Vittel
Les Mystères du Nautilus
Les Voyages de Pinocchio
Mad Hatter's Tea Cups
Main Street Vehicles
Orbitron®
Peter Pan's Flight
Phantom Manor
Pirates of the Caribbean
River Rogue Keelboats
Rustler Roundup Shootin' Gallery
Star Tours: The Adventures Continue*
Star Wars Hyperspace Mountain
Thunder Mesa Riverboat Landing
`.trim().split("\n");

const DISNEY_ADVENTURE_WORLD_RIDES = `
Art of Disney Animation
Avengers Assemble: Flight Force
Cars Quatre Roues Rallye
Cars ROAD TRIP
Crush's Coaster
Frozen Ever After
Les Tapis Volants - Flying Carpets Over Agrabah®
Raiponce Tangled Spin
Ratatouille : L’Aventure Totalement Toquée de Rémy
RC Racer
Slinky® Dog Zigzag Spin
Spider-Man W.E.B. Adventure
The Twilight Zone Tower of Terror
Toy Soldiers Parachute Drop
`.trim().split("\n");

const HERSHEYPARK_RIDES = `
Balloon Flite
Candymonium
Carrousel
Cocoa Cruiser
Comet - Dark Coaster
Convoy
Dizzy Drums
Dry Gulch Railroad - Featuring Christmas Candylane Overlay
Fahrenheit
Fender Bender
Ferris Wheel
Frog Hopper
Granny Bugs
Great Bear
Helicopters presented by Penn State Health
Hershey Triple Tower - Hershey's Tower
Holly Jolly Laff Trakk - Featuring Christmas Candylane Overlay
Jolly Rancher Remix - Featuring Christmas Candylane Overlay
Kissing Tower
Liberty Flyers
Lightning Racer- Dark Coaster
Livery Stables
Mini Himalaya
Mini Pirate
Mini Scrambler
Minty Bees
Misfit Bug
Mix'd Flavored By Jolly Rancher
Monorail
Music Express
Pirate
Pony Parade
Red Baron
Reese's Cupfusion
Scrambler
Skyrush
Space Age
Starship America
Storm Runner
Sweet Swing
Swing Thing
Tea Cups
The Claw
The Howler
Tilt-A-Whirl
Tiny Tracks
Traffic Jam
Trailblazer - Closes at 5PM
Twin Turnpike - Classic Cars presented by Sunoco - Featuring Christmas Candylane Overlay
Twin Turnpike - Speedway presented by Sunoco - Featuring Christmas Candylane Overlay
Twizzlers Twisted Gravity
Wave Swinger
Wild Mouse
Wildcat's Revenge
`.trim().split("\n");

const PARC_ASTERIX_RIDES = `
Ace Flying Squadron
Aerodynamix
Beware Menhirs!
By Toutatis!
Caesar's Carousel
Caesar's Spies
Discobelix
Enigmatix
Fulliautomatix
Getafix Play Area
Gyrotechnix
Icarus's Flight
Inthamix
Justforkix
Laundromatix
Little Oaks Play Area
Mini Bumper Chariots
Mini Dragon Ships
Obelix's Slide
Osiris Convolvulis
SOS Hieroglyphix
The "Hurrah" Trail
The Asterix Adventure
The Cauldrons
The Descent of the Nile
The Enchanting Gardens of Father Christmas
The Flight of Ibis
The Galley
The Golden Boar Playground
The Hydra of Lerna
The Mini Flying Chairs
The Mini Storm
The Mini Train
The Pegasus Express
The Tower of Edifis
The Trojan Horse
Thunder 2 Zeus
Viking Ice Rink
`.trim().split("\n");

/** Mapas individuais no mesmo formato de RIDE_COORDINATES_BY_PARK. */
export const ADDITIONAL_RIDE_COORDINATES_BY_PARK: Record<number, Record<string, LatLng>> = {
  [ISLANDS_OF_ADVENTURE_PARK_ID]: createApproximateCoordinates(
    ADDITIONAL_PARK_VIEW_CONFIGS[ISLANDS_OF_ADVENTURE_PARK_ID].center,
    ISLANDS_OF_ADVENTURE_RIDES,
  ),
  [UNIVERSAL_STUDIOS_ORLANDO_PARK_ID]: createApproximateCoordinates(
    ADDITIONAL_PARK_VIEW_CONFIGS[UNIVERSAL_STUDIOS_ORLANDO_PARK_ID].center,
    UNIVERSAL_STUDIOS_ORLANDO_RIDES,
  ),
  [EPIC_UNIVERSE_PARK_ID]: createApproximateCoordinates(
    ADDITIONAL_PARK_VIEW_CONFIGS[EPIC_UNIVERSE_PARK_ID].center,
    EPIC_UNIVERSE_RIDES,
  ),
  [BUSCH_GARDENS_TAMPA_PARK_ID]: createApproximateCoordinates(
    ADDITIONAL_PARK_VIEW_CONFIGS[BUSCH_GARDENS_TAMPA_PARK_ID].center,
    BUSCH_GARDENS_TAMPA_RIDES,
  ),
  [SEAWORLD_ORLANDO_PARK_ID]: createApproximateCoordinates(
    ADDITIONAL_PARK_VIEW_CONFIGS[SEAWORLD_ORLANDO_PARK_ID].center,
    SEAWORLD_ORLANDO_RIDES,
  ),
  [SIX_FLAGS_MAGIC_MOUNTAIN_PARK_ID]: createApproximateCoordinates(
    ADDITIONAL_PARK_VIEW_CONFIGS[SIX_FLAGS_MAGIC_MOUNTAIN_PARK_ID].center,
    SIX_FLAGS_MAGIC_MOUNTAIN_RIDES,
  ),
  [KNOTTS_BERRY_FARM_PARK_ID]: createApproximateCoordinates(
    ADDITIONAL_PARK_VIEW_CONFIGS[KNOTTS_BERRY_FARM_PARK_ID].center,
    KNOTTS_BERRY_FARM_RIDES,
  ),
  [UNIVERSAL_STUDIOS_HOLLYWOOD_PARK_ID]: createApproximateCoordinates(
    ADDITIONAL_PARK_VIEW_CONFIGS[UNIVERSAL_STUDIOS_HOLLYWOOD_PARK_ID].center,
    UNIVERSAL_STUDIOS_HOLLYWOOD_RIDES,
  ),
  [DISNEYLAND_PARIS_PARK_ID]: createApproximateCoordinates(
    ADDITIONAL_PARK_VIEW_CONFIGS[DISNEYLAND_PARIS_PARK_ID].center,
    DISNEYLAND_PARIS_RIDES,
  ),
  [DISNEY_ADVENTURE_WORLD_PARK_ID]: createApproximateCoordinates(
    ADDITIONAL_PARK_VIEW_CONFIGS[DISNEY_ADVENTURE_WORLD_PARK_ID].center,
    DISNEY_ADVENTURE_WORLD_RIDES,
  ),
  [HERSHEYPARK_ID]: createApproximateCoordinates(
    ADDITIONAL_PARK_VIEW_CONFIGS[HERSHEYPARK_ID].center,
    HERSHEYPARK_RIDES,
  ),
  [PARC_ASTERIX_ID]: createApproximateCoordinates(
    ADDITIONAL_PARK_VIEW_CONFIGS[PARC_ASTERIX_ID].center,
    PARC_ASTERIX_RIDES,
  ),
};
