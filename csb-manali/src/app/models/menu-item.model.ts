export type MenuCategoryId = 'chai' | 'coffee' | 'coolers' | 'snacks' | 'food';
export type CardShape = 'tall' | 'square' | 'wide';

export interface MenuCategory { id: MenuCategoryId; label: string; }

/** Medium / Large pricing, as printed on the board. */
export interface PriceSize { label: 'M' | 'L'; price: number; }

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategoryId;
  /** Id of the MenuGroup (board section) this item belongs to. */
  group: string;
  /** Single price in rupees. Use `sizes` instead when the board shows M / L columns. */
  price?: number;
  sizes?: PriceSize[];
  /** Optional; the board has none, so none are invented. */
  description?: string;
  /** Optional item-level photo; falls back to the group image. */
  image?: string;
  badge?: string;
  featured?: boolean;
  /** Extras such as "Extra butter" are shown as add-ons, not as dishes. */
  addOn?: boolean;
}

/** One board section (e.g. "Hot Coffee"): the unit shown as a visual card. */
export interface MenuGroup {
  id: string;
  title: string;
  category: MenuCategoryId;
  image: string;
  alt: string;
  shape: CardShape;
  featured?: boolean;
  /** Vertical focus (%) when a tall plate is cropped on a featured card. */
  focusY?: number;
  note?: string;
}
