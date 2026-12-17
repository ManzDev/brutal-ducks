// Catálogo de armas y munición por equipo.
import { WEAPON } from '../config.js';

export const WEAPONS = [
  {
    id: 'bazooka',
    name: 'Lanzamigas',
    type: 'projectile',
    ammo: Infinity,
    radius: WEAPON.radius,
    maxDamage: 35,
    recoilMin: 12,
    recoilMax: 72,
  },
  {
    id: 'grenade',
    name: 'Granada',
    type: 'grenade',
    variant: 'green',
    ammo: 3,
    radius: 70,
    maxDamage: 40,
    speedMin: 180,
    speedMax: 780,
    fuse: 2.8,
  },
  {
    id: 'frag',
    name: 'Granada frag.',
    type: 'grenade',
    variant: 'red',
    ammo: 1,
    radius: 70,
    maxDamage: 30,
    speedMin: 180,
    speedMax: 780,
    fuse: 2.8,
    fragments: {
      count: 6,
      fuse: 0.55,
      minSpeed: 240,
      maxSpeed: 420,
      radius: 34,
      maxDamage: 10,
    },
  },
  {
    id: 'bat',
    name: 'Bate de béisbol',
    type: 'melee',
    ammo: Infinity,
    fixedPower: 60,
    speed: 650,
    damage: 10,
    fallDamage: {
      threshold: 150,
      step: 28,
      maxDamage: 20,
    },
  },
  {
    id: 'chicken',
    name: 'Gallina',
    type: 'chicken',
    ammo: Infinity,
    radius: WEAPON.radius,
    maxDamage: 30,
    speed: 125,
    hop: 250,
    timeout: 8,
    doublePressMs: 300,
    cluckMin: 1.2,
    cluckMax: 2.6,
  },
  {
    id: 'napalm',
    name: 'Napalm',
    type: 'napalm',
    ammo: 1,
    zones: 8,
    bombCount: 5,
    planeSpeed: 520,
    planeY: 72,
    bombFallSpeed: 60,
    bombRadius: 26,
    bombDamage: 14,
    fireRadius: 46,
    fireDuration: 4,
    fireTick: 0.5,
    fireDamage: 5,
  },
];

export function initTeamWeapons(team) {
  team.ammo = Object.fromEntries(WEAPONS.map((weapon) => [weapon.id, weapon.ammo]));
  team.weaponId = WEAPONS[0].id;
}

export function getWeapon(id) {
  return WEAPONS.find((weapon) => weapon.id === id) ?? WEAPONS[0];
}

export function availableWeapons(team) {
  return WEAPONS.filter((weapon) => team.ammo[weapon.id] > 0);
}

// Armas con munición limitada, candidatas a aparecer en las cajas de madera.
export function limitedWeapons() {
  return WEAPONS.filter((weapon) => Number.isFinite(weapon.ammo));
}

// Suma a un equipo la munición por defecto del arma obtenida.
export function addWeaponAmmo(team, weapon) {
  if (!weapon || !Number.isFinite(weapon.ammo)) return 0;
  team.ammo[weapon.id] = (team.ammo[weapon.id] ?? 0) + weapon.ammo;
  return weapon.ammo;
}

// Rota a la siguiente arma con munición; si solo queda una, no cambia.
export function cycleWeapon(team) {
  const available = availableWeapons(team);
  if (available.length <= 1) return getWeapon(team.weaponId);
  const current = available.findIndex((weapon) => weapon.id === team.weaponId);
  const next = available[(current + 1) % available.length];
  team.weaponId = next.id;
  return next;
}

// Gasta un uso al disparar; las armas con Infinity no se agotan.
export function consumeWeapon(team) {
  const weapon = getWeapon(team.weaponId);
  if (Number.isFinite(weapon.ammo)) {
    team.ammo[weapon.id] = Math.max(0, team.ammo[weapon.id] - 1);
  }
  if (team.ammo[weapon.id] <= 0) {
    const available = availableWeapons(team);
    if (available.length) team.weaponId = available[0].id;
  }
  return weapon;
}
