// Bolsa de 50 nombres de científicos con juegos de palabras de pato.
export const DUCK_NAME_POOL = [
  'Albert Cuacstein',
  'Marie Cuacrié',
  'Nikola Patesla',
  'Isaac CuacNewton',
  'Charles Cuacwin',
  'Stephen Cuacking',
  'Galileo Cuacilei',
  'Ada Cuaclage',
  'Alan Cuacturing',
  'Rosalind Cuanklin',
  'Niels Pato-Bohr',
  'Richard Pico-Feynman',
  'Katherine Cuackson',
  'Emmy Patoether',
  'Hipatia Cuacjandría',
  'Louis Pato-Pasteur',
  'Alexander Cuacming',
  'Gregor Menduck',
  'James Cuactson',
  'Francis Cuackrick',
  'Barbara CuacClintock',
  'Jane Cuacdall',
  'Carl Cuacnaeus',
  'Dmitri Cuacdeleev',
  'Antoine Pato-Lavoisier',
  'Michael Cuacfaraday',
  'James Cuacwell',
  'Max Cuacplanck',
  'Werner Cuacisenberg',
  'Erwin Cuacdinger',
  'Paul Cuacrac',
  'Enrico Pato-Fermi',
  'Robert Cuacpenheimer',
  'Lise Cuacitner',
  'Edwin Cuackble',
  'Carl Cuacgan',
  'Neil Cuacstrong',
  'Buzz Cuacldrin',
  'Yuri Cuacgarin',
  'Valentina CuacTereshkova',
  'Arquímedes Cuacmedes',
  'Thomas Cuacdison',
  'Alexander CuacBell',
  'Guglielmo Cuacconi',
  'Orville Cuacwright',
  'Leonardo CuacVinci',
  'Pitágoras Cuacgoras',
  'Aristóteles Cuactóteles',
  'Johannes Cuacpler',
  'Nicolaus Cuacpernicus',
];

// Elige nombres distintos al azar para una partida.
export function pickDuckNames(count = 6) {
  const pool = [...DUCK_NAME_POOL];
  const limit = Math.min(count, pool.length);
  for (let i = 0; i < limit; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, limit);
}
