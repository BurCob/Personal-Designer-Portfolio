export type Slide = {
  src: string;
  alt: string;
  fit?: "cover" | "contain";
  with?: { src: string; alt: string }[];
};

export const works: Slide[] = [
  {
    src: "/portfolio/africa.webp",
    alt: "Africa travel landing page for Kenya and Tanzania",
  },
  {
    src: "/portfolio/work-2.webp",
    alt: "Match Triple 3D game landing page",
  },
  {
    src: "/portfolio/work-3.webp",
    alt: "Tabletochki illustrated 404 page",
  },
  {
    src: "/portfolio/work-4.webp",
    alt: "Tabletochki monthly donation form",
  },
  {
    src: "/portfolio/work-5.webp",
    alt: "Tabletochki donation history page",
  },
  {
    src: "/portfolio/app-1.webp",
    alt: "Finance app startup overview",
    with: [
      {
        src: "/portfolio/app-2.webp",
        alt: "Finance app account balance and transactions",
      },
    ],
  },
  {
    src: "/portfolio/app-3.webp",
    alt: "Finance app weekly statistics",
    with: [
      {
        src: "/portfolio/app-4.webp",
        alt: "Finance app saved transaction confirmation",
      },
    ],
  },
  {
    src: "/portfolio/app-5.webp",
    alt: "Audiobook player screen",
    with: [
      {
        src: "/portfolio/app-6.webp",
        alt: "Reading app swipe tutorial",
      },
      {
        src: "/portfolio/app-7.webp",
        alt: "Reading app page with an illustrated heron",
      },
    ],
  },
];

export const caseStudy = {
  before: [
    {
      src: "/portfolio/before-1.webp",
      alt: "Before redesign — sports bar menu page",
    },
    {
      src: "/portfolio/before-2.webp",
      alt: "Before redesign — sports bar events page",
    },
  ] as Slide[],
  after: [
    {
      src: "/portfolio/after-1.webp",
      alt: "After redesign — YOURS Sports Bar home page",
    },
    {
      src: "/portfolio/after-2.webp",
      alt: "After redesign — Eat Hard. Cheer Harder. menu",
    },
    {
      src: "/portfolio/after-3.webp",
      alt: "After redesign — events calendar",
    },
    {
      src: "/portfolio/after-4.webp",
      alt: "After redesign — Max Power Specials",
    },
    {
      src: "/portfolio/after-5.webp",
      alt: "After redesign — premium drinks",
    },
    {
      src: "/portfolio/after-6.webp",
      alt: "After redesign — location and opening hours",
    },
  ] as Slide[],
};
