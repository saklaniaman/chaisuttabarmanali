export type RevealFrom = 'top' | 'right' | 'bottom' | 'left';

export interface GalleryItem {
  id: string;
  /** Layout slot: maps to a named grid placement in gallery.component.scss. */
  slot: string;
  src: string;
  alt: string;
  /** Small editorial label, e.g. "Chai". */
  label: string;
  caption: string;
  /** Intrinsic size, used for the lightbox and to avoid layout shift. */
  width: number;
  height: number;
  /** CSS object-position for the cropped thumbnail (the lightbox always shows the whole image). */
  focus?: string;
  /** over = caption sits on the photo and appears on hover; below = always visible under it (desktop). */
  cap: 'over' | 'below';
  reveal: RevealFrom;
  /** Parallax strength (% of the figure's height), positive and negative drift in opposite directions. */
  par: number;
  tape?: boolean;
}
