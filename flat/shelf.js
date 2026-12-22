/* What stands on the can shelf, in order: every certificate, then two cans that really are just Monster. */
import { certifications } from '../components/portfolioData';

export const shelf = [
  ...certifications,
  { name: 'Certified Monster drinker', issuer: 'Issued by my fridge', monster: 'green' },
  { name: 'Certified Monster drinker, pink edition', issuer: 'Issued by my fridge', monster: 'pink' },
];
