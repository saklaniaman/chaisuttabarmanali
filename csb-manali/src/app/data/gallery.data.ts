import { GalleryItem } from '../models/gallery-item.model';

/**
 * Ten "pages" for the journal. The images are illustrated placeholders (the same plates used elsewhere
 * on the site, cropped differently). To use real photographs, drop them in /public/gallery and change
 * `src`, `width`, `height` and `focus`; nothing else needs to change. Captions are conceptual.
 */
export const GALLERY_ITEMS: GalleryItem[] = [
  { id: 'road', slot: 'road', src: 'manali/road-back.svg', alt: 'A mountain road winding toward snow peaks at dawn', label: 'Travel', caption: 'The road up.', width: 1600, height: 900, cap: 'over', reveal: 'left', par: 4 },
  { id: 'cup', slot: 'cup', src: 'story/plate-cup.svg', alt: 'A clay kulhad of chai, close up', label: 'Chai', caption: 'First sip, 8:40 a.m.', width: 1200, height: 1200, cap: 'over', reveal: 'bottom', par: -8, tape: true },
  { id: 'cafe', slot: 'cafe', src: 'manali/cafe-back.svg', alt: 'A wooden café with glowing windows and snow on the roof', label: 'Café', caption: 'A light in the window.', width: 1600, height: 900, focus: '50% 60%', cap: 'over', reveal: 'top', par: 7 },
  { id: 'friends', slot: 'friends', src: 'manali/talk-back.svg', alt: 'Friends around a bonfire holding cups of chai', label: 'Friends', caption: 'Five more minutes.', width: 1600, height: 900, cap: 'below', reveal: 'right', par: -5 },
  { id: 'snow', slot: 'snow', src: 'manali/snow-back.svg', alt: 'Snow-covered peaks under a pale blue sky', label: 'Winter', caption: 'Everything goes quiet.', width: 1600, height: 900, focus: '22% 40%', cap: 'over', reveal: 'bottom', par: 9, tape: true },
  { id: 'chai', slot: 'chai', src: 'menu/chai.svg', alt: 'A steaming kulhad of chai', label: 'Warmth', caption: 'Both hands. Clay and steam.', width: 800, height: 1000, cap: 'over', reveal: 'left', par: -6 },
  { id: 'mist', slot: 'mist', src: 'manali/mist-back.svg', alt: 'Layers of misty mountain ridges', label: 'Mountains', caption: 'Where the road disappears.', width: 1600, height: 900, focus: '50% 55%', cap: 'over', reveal: 'right', par: 3 },
  { id: 'forest', slot: 'forest', src: 'manali/forest-back.svg', alt: 'A dark pine forest with shafts of warm light', label: 'Manali', caption: 'Pine, deodar & silence.', width: 1600, height: 900, focus: '62% 50%', cap: 'below', reveal: 'bottom', par: -4 },
  { id: 'warm', slot: 'warm', src: 'manali/chai-back.svg', alt: 'Warm golden lights, softly out of focus', label: 'Warmth', caption: 'Warm light, out of focus.', width: 1600, height: 900, focus: '50% 50%', cap: 'over', reveal: 'top', par: 8, tape: true },
  { id: 'bun', slot: 'bun', src: 'menu/bites.svg', alt: 'Buttered buns on a wooden board', label: 'Café', caption: 'Maska bun, still warm.', width: 1000, height: 750, cap: 'below', reveal: 'left', par: -3 },
];
