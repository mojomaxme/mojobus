export interface Author {
  npub: string;
  name: string;
  role: string;
  bio?: string;
}

export const AUTHORS: Author[] = [
  {
    npub: 
'npub1f4vym2mu3q9fsz08muz8d469hl568l5358qx90qlaspyuz67ru0sfxvupf',
    name: 'Mojo',
    role: 'Perpetual Traveler',
    bio: 'Perpetual Traveler mit einer Leidenschaft für das Meer, Sonnenuntergänge und die Freiheit des Lebens auf vier Rädern.'
  },
  {
    npub:    'npub1jn4arsy5pzqausut0u79x2mnur2dd34szcxnlc9c5407f828002qdls5wz',
    name: 'Susanne',
    role: 'Autor & Road Trip Companion',
    bio: 'Sonnenuntergänge, Natur und das Meer.'
  }
];

export const DEFAULT_AUTHOR_NPUBS = AUTHORS.map(author => author.npub);

