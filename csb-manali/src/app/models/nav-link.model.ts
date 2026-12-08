export interface NavLink {
  label: string;
  fragment: string;
  /** Only built sections are shown in the navigation. Flip to true as each phase lands. */
  built: boolean;
}
