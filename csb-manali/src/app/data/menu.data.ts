import { MenuCategory, MenuCategoryId, MenuGroup, MenuItem } from '../models/menu-item.model';

/**
 * Transcribed from the outlet's printed menu board (prices in rupees).
 * Not on the board, so deliberately absent: descriptions, badges, photos of the real dishes.
 * Edit prices here; the UI derives everything (from-prices, counts, filters) from this file.
 *
 * Board notes: the headings above "Maggi" (Plain 60 ... CSB Special 120) and "Coolers"
 * (Virgin / Very Berry / Blue Lagoon) are faded and unreadable in the photo, and the "Kulhad" section shows
 * no readable items, so it is omitted. Confirm all three with the outlet.
 */
export const MENU_CATEGORIES: MenuCategory[] = [
  { id: 'chai', label: 'Chai' },
  { id: 'coffee', label: 'Coffee' },
  { id: 'coolers', label: 'Coolers' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'food', label: 'Food' },
];

const IMG = (n: string) => `menu/${n}.svg`;
export const MENU_GROUPS: MenuGroup[] = [
  { id: 'chai', title: 'Chai', category: 'chai', image: IMG('chai'), alt: 'Illustration of a steaming kulhad of chai', shape: 'tall', featured: true, focusY: 60 },
  { id: 'milk', title: 'Milk', category: 'chai', image: IMG('milk'), alt: 'Illustration of a kulhad of hot milk', shape: 'square' },
  { id: 'hot-coffee', title: 'Hot Coffee', category: 'coffee', image: IMG('hot-coffee'), alt: 'Illustration of a hot coffee in a paper cup', shape: 'tall' },
  { id: 'cold-coffee', title: 'Cold Coffee', category: 'coffee', image: IMG('cold-coffee'), alt: 'Illustration of an iced coffee with whipped cream', shape: 'tall', featured: true, focusY: 52 },
  { id: 'milk-shake', title: 'Milk Shake', category: 'coolers', image: IMG('milk-shake'), alt: 'Illustration of a pink milk shake with a cherry', shape: 'tall', featured: true, focusY: 52 },
  { id: 'ice-crusher', title: 'Ice Crusher', category: 'coolers', image: IMG('ice-crusher'), alt: 'Illustration of a purple and pink ice crusher', shape: 'square' },
  { id: 'ice-tea', title: 'Ice Tea', category: 'coolers', image: IMG('ice-tea'), alt: 'Illustration of an iced tea with a lemon slice', shape: 'tall' },
  { id: 'lemonade', title: 'Lemonade', category: 'coolers', image: IMG('lemonade'), alt: 'Illustration of a glass of lemonade', shape: 'tall' },
  { id: 'coolers', title: 'Coolers', category: 'coolers', image: IMG('coolers'), alt: 'Illustration of a blue lagoon cooler with mint', shape: 'square', note: 'Section heading is faded on the board.' },
  { id: 'bites', title: 'Bites', category: 'snacks', image: IMG('bites'), alt: 'Illustration of buttered buns on a wooden board', shape: 'wide', featured: true },
  { id: 'fries', title: 'Fries', category: 'snacks', image: IMG('fries'), alt: 'Illustration of a carton of fries', shape: 'square', note: 'Listed under Bites on the board.' },
  { id: 'sandwich', title: 'Sandwich', category: 'food', image: IMG('sandwich'), alt: 'Illustration of a grilled sandwich cut in half', shape: 'wide', featured: true },
  { id: 'pasta', title: 'Pasta', category: 'food', image: IMG('pasta'), alt: 'Illustration of a bowl of pasta in red sauce', shape: 'wide' },
  { id: 'wraps', title: 'Grilled Wraps', category: 'food', image: IMG('wraps'), alt: 'Illustration of two grilled wraps', shape: 'wide' },
  { id: 'maggi', title: 'Maggi', category: 'food', image: IMG('maggi'), alt: 'Illustration of a steaming bowl of noodles', shape: 'wide', note: 'Section heading is faded on the board.' },
];

type Price = number | [medium: number, large: number];
type Row = [name: string, price: Price, extra?: Partial<MenuItem>];

function build(group: string, category: MenuCategoryId, rows: Row[]): MenuItem[] {
  return rows.map(([name, price, extra]) => ({
    id: `${group}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`,
    name, category, group,
    ...(Array.isArray(price) ? { sizes: [{ label: 'M' as const, price: price[0] }, { label: 'L' as const, price: price[1] }] } : { price }),
    ...extra,
  }));
}

export const MENU_ITEMS: MenuItem[] = [
  ...build('chai', 'chai', [
    ['Adrak', [40, 60]], ['Elaichi', [40, 60]], ['Paan', [40, 60]], ['Chocolate', [40, 60]], ['Rose', [40, 60]],
    ['Masala', [50, 70]], ['Kesar', [50, 70]], ['Lemon Tea', [30, 50]], ['Green Tea', [30, 50]],
    ['Extra Kulhad / Cup', [10, 15], { addOn: true }],
  ]),
  ...build('milk', 'chai', [['Hot Milk', 50], ['Hot Elaichi Milk', 70], ['Bournvita Milk', 90], ['Hot Chocolate', 150]]),
  ...build('hot-coffee', 'coffee', [
    ['Black', [30, 50]], ['Regular', [40, 60]], ['Strong', [40, 60]], ['Chocolate', [50, 70]],
    ['Strong Choco', [50, 70]], ['Redwine', [50, 70]], ['Irish Cream', [50, 70]], ['Hazelnut', [50, 70]],
  ]),
  ...build('cold-coffee', 'coffee', [
    ['Plain', 120], ['Cold Coffee w/ Ice Cream', 140], ['Redwine', 140], ['Irish Cream', 140], ['Hazelnut', 140], ['Brownie', 160],
  ]),
  ...build('milk-shake', 'coolers', [
    ['Bournvita', 130], ['Vanilla', 130], ['Butterscotch', 130], ['Strawberry', 130],
    ['Kit-Kat', 150], ['Dairy Milk', 150], ['Oreo', 150], ['Brownie', 160],
  ]),
  ...build('ice-crusher', 'coolers', [['Kala Khatta', 120], ['Strawberry', 120], ['Litchi', 120]]),
  ...build('ice-tea', 'coolers', [['Lemon', 100], ['Peach', 120], ['Watermelon', 120], ['Guava', 120]]),
  ...build('lemonade', 'coolers', [['Masala', 100], ['Kacchi Kairi', 110], ['Strawberry', 110], ['Litchi', 110]]),
  ...build('coolers', 'coolers', [['Virgin', 100], ['Very Berry', 120], ['Blue Lagoon', 130]]),
  ...build('bites', 'snacks', [
    ['Maska Bun', 60], ['Jam Maska Bun', 70], ['Garlic Bun', 70], ['Chocolate Bun', 80], ['Corn Chat', 80],
    ['Cheese Garlic Bun', 90], ['Cheese Corn Chat', 100], ['Moong Dal Pakodi', 120],
  ]),
  ...build('fries', 'snacks', [['Plain Fries', 130], ['Peri Peri Fries', 140], ['Loaded Fries', 160]]),
  ...build('sandwich', 'food', [
    ['Jam', 90], ['Mayo Delight', 110], ['Corn Mayo', 110], ['Corn Masala', 120], ['Chilli Chatpata', 120], ['Chocolate', 120],
    ['Veg Grilled', 130], ['Tandoori', 130], ['Paneer Taka Tak', 140], ['Paneer Special', 150], ['Cheese Grilled', 160], ['Cheese Chutney', 170],
  ]),
  ...build('pasta', 'food', [['Red Sauce', 180], ['White Sauce', 180], ['Makhani Sauce', 200], ['Tandoori Sauce', 200]]),
  ...build('wraps', 'food', [['Veggie', 160], ['Paneer', 180]]),
  ...build('maggi', 'food', [
    ['Plain', 60], ['Masala', 70], ['Tandoori', 80], ['Schezwan', 80], ['Vegetable', 90], ['Corn Cheese', 100],
    ['Cheese Butter', 110], ['CSB Special', 120],
    ['Extra Butter', 10, { addOn: true }], ['Extra Cheese Topping', 20, { addOn: true }],
  ]),
];
