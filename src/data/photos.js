// Photos réelles (chargées depuis Internet). Si la connexion échoue,
// l'application revient automatiquement aux images locales de /assets/images.
import imgZineddine from '../assets/images/depanneur-zineddine.jpg';
import imgFares from '../assets/images/depanneur-fares.jpg';
import imgRamzy from '../assets/images/depanneur-ramzy.jpg';
import imgAbdennour from '../assets/images/depanneur-abdennour.jpg';
import imgRafik from '../assets/images/mechanic-rafik.jpg';
import imgTurbo from '../assets/images/mechanic-turbo.jpg';
import imgYoucef from '../assets/images/driver-youcef.jpg';
import imgAhmed from '../assets/images/driver-ahmed.jpg';
import imgAdmin from '../assets/images/admin-avatar.jpg';

const portrait = (n) => `https://randomuser.me/api/portraits/men/${n}.jpg`;

// Image locale -> portrait réel
export const PORTRAITS = new Map([
  [imgZineddine, portrait(32)],
  [imgFares, portrait(46)],
  [imgRamzy, portrait(22)],
  [imgAbdennour, portrait(75)],
  [imgRafik, portrait(85)],
  [imgTurbo, portrait(36)],
  [imgYoucef, portrait(11)],
  [imgAhmed, portrait(64)],
  [imgAdmin, portrait(52)]
]);

// Photos Unsplash (licence Unsplash, usage libre)
const unsplash = (id, w = 1400) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&q=70&w=${w}`;

export const SCENES = {
  // dépanneuse jaune + dépanneur en tenue (onboarding, connexion, espace pro)
  towOperator: unsplash('photo-1738101996177-13110d20a973'),
  // voiture chargée sur un plateau (cartes « Dépanneur », profil)
  towTruck: unsplash('photo-1686966933735-305bd8fe0a77'),
  mechanic: unsplash('photo-1771340012319-0b4fca008b54'),
  workshop: unsplash('photo-1727893119356-1702fe921cf9')
};
