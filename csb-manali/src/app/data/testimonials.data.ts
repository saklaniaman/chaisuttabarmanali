import { Testimonial } from '../models/testimonial.model';

/**
 * PLACEHOLDER COPY. These are NOT real customer reviews: they are sample lines to show the layout, and each slide
 * carries a visible "Placeholder review" tag. Replace with real, permitted reviews (and a sourced `rating` if you
 * want stars), then set `isPlaceholder: false`.
 */
export const TESTIMONIALS: Testimonial[] = [
  { id: 't1', quote: 'We stopped for five minutes and stayed for two hours.', author: 'Guest name', context: 'Traveller', image: 'manali/talk-back.svg', isPlaceholder: true },
  { id: 't2', quote: 'Cold hands, warm kulhad. That is the whole review.', author: 'Guest name', context: 'Winter visit', image: 'manali/snow-back.svg', isPlaceholder: true },
  { id: 't3', quote: 'Mountain air, clay cups, and strangers who felt like old friends.', author: 'Guest name', context: 'Backpacker', image: 'manali/cafe-back.svg', isPlaceholder: true },
  { id: 't4', quote: 'The one stop on the road I would walk back to in the snow.', author: 'Guest name', context: 'Road trip', image: 'manali/mist-back.svg', isPlaceholder: true },
  { id: 't5', quote: 'It smelled like rain on earth, and somehow that tasted of chai.', author: 'Guest name', context: 'Evening visit', image: 'manali/forest-back.svg', isPlaceholder: true },
];
