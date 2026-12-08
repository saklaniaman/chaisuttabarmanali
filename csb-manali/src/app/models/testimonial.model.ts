export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  /** e.g. "Traveller, February". Optional. */
  context?: string;
  /** 1 to 5. Leave undefined unless it is a real, sourced rating: no stars are shown without it. */
  rating?: number;
  /** Atmospheric background plate (not a photo of the reviewer). */
  image: string;
  /** While true the UI shows a visible "placeholder" tag. Set false only for real, permitted reviews. */
  isPlaceholder: boolean;
}
