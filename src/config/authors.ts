export interface Author {
  npub: string;
  name: string;
  role: string;
  bio?: string;
}

export const AUTHORS: Author[] = [
  {
    npub: 'npub1fl2yc33wjllyg7m50g5mkyz0ajzp9fvmvrxaquht9dzm8l523wsqwaspf5',
    name: 'Mojo',
    role: 'Hauptautor & Vanlife Explorer',
    bio: 'Perpetual Traveler mit einer Leidenschaft für das Meer, Sonnenuntergänge und die Freiheit des Lebens auf vier Rädern.'
  },
  {
    npub: 'npub1f4vym2mu3q9fsz08muz8d469hl568l5358qx90qlaspyuz67ru0sfxvupf',
    name: 'Leon (Lionhunter)',
    role: 'Co-Autor & Road Trip Companion',
    bio: 'Abenteurer, Technik-Enthusiast und immer auf der Suche nach dem nächsten perfekten Campingplatz am Ozean.'
  }
];

export const DEFAULT_AUTHOR_NPUBS = AUTHORS.map(author => author.npub);