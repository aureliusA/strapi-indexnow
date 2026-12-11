import type { SVGProps } from "react";

// IndexNow: an eight-tooth gear with a round hole, on Strapi's 32×32 icon grid.
// Fill-only path, because the menu recolours `svg path { fill }` on hover and active.
// Strapi's menu passes `fill` as a theme token ("neutral500"), which an SVG attribute cannot read
// (it falls back to black). Drop it and keep currentColor, which inherits the menu link's gray.
const PluginIcon = ({ fill: _fill, ...props }: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1rem"
    height="1rem"
    viewBox="0 0 32 32"
    fill="currentColor"
    aria-hidden="true"
    {...props}
  >
    <path
      fillRule="evenodd"
      d="M13.39 5.32 13.83 1.66h4.34l.44 3.66A11 11 0 0 1 21.71 6.6l2.9-2.27 3.06 3.06-2.27 2.9a11 11 0 0 1 1.28 3.1l3.66.44v4.34l-3.66.44a11 11 0 0 1-1.28 3.1l2.27 2.9-3.06 3.06-2.9-2.27a11 11 0 0 1-3.1 1.28l-.44 3.66h-4.34l-.44-3.66a11 11 0 0 1-3.1-1.28l-2.9 2.27-3.06-3.06 2.27-2.9a11 11 0 0 1-1.28-3.1l-3.66-.44v-4.34l3.66-.44a11 11 0 0 1 1.28-3.1l-2.27-2.9 3.06-3.06 2.9 2.27a11 11 0 0 1 3.1-1.28ZM16 11a5 5 0 1 0 0 10a5 5 0 1 0 0-10Z"
    />
  </svg>
);

export { PluginIcon };
