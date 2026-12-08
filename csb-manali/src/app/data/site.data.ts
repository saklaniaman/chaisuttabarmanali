import { NavLink } from '../models/nav-link.model';

export const NAV_LINKS: NavLink[] = [
  // `built: false` links scroll nowhere yet; they activate as each section lands in later phases.
  { label: 'Story', fragment: 'story', built: true },
  { label: 'Manali', fragment: 'manali', built: true },
  { label: 'Menu', fragment: 'menu', built: true },
  { label: 'The kulhad', fragment: 'kulhad', built: true },
  { label: 'Gallery', fragment: 'gallery', built: true },
  { label: 'Find us', fragment: 'location', built: true },
];

export const SITE = {
  name: 'Chai Sutta Bar',
  edition: 'Manali',
  tagline: 'Thand mein chai, pahadon mein adda.',
  area: 'Mall Road, near Rambagh Chowk, Manali',
  // TODO: confirm with the outlet before launch
  address: 'Mall Road, Manali, Himachal Pradesh',
  hours: 'Confirm opening hours with the outlet',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Chai+Sutta+Bar+Mall+Road+Manali',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Chai+Sutta+Bar+Mall+Road+Manali',
  /** Keyless Google Maps embed by search. For the exact pin, replace with the "Embed a map" link from the outlet's Google listing. */
  mapEmbedUrl: 'https://www.google.com/maps?q=Chai+Sutta+Bar+Mall+Road+Manali&output=embed',
  /** Not known yet: set to the outlet's real number (e.g. '+91 ...') and a Call button appears. */
  phone: undefined as string | undefined,
  /** Generic marketplace landing pages: replace with the outlet's own listings when available. */
  /**
   * Only links we can stand behind. The Instagram entry is the public #CSBManali hashtag page (the tag used across this site),
   * NOT an account. Replace with the outlet's real profile URLs (Instagram, Facebook, YouTube...) when you have them;
   * entries without a url are not rendered.
   */
  social: [
    { id: 'instagram' as const, label: 'Instagram #CSBManali', url: 'https://www.instagram.com/explore/tags/csbmanali/' },
    { id: 'maps' as const, label: 'Find us on Google Maps', url: 'https://www.google.com/maps/search/?api=1&query=Chai+Sutta+Bar+Mall+Road+Manali' },
  ] as Array<{ id: 'instagram' | 'facebook' | 'youtube' | 'maps'; label: string; url?: string }>,
  order: { zomato: 'https://www.zomato.com/manali', swiggy: 'https://www.swiggy.com' },
};
