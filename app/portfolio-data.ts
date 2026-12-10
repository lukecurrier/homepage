// All editable content lives here. The page reads from this file.
//
// Logos: drop square images in /public/logos (e.g. /public/logos/apple.png) and set
// `logo: "/logos/apple.png"` on the entry. Without `logo`, a square in `color` is shown.

export type Entry = {
  title: string;
  role?: string; 
  line: string; // one-line description
  dates: string;
  href: string;
  color: string; // accent: placeholder square + hover tint
  logo?: string;
};

export const profile = {
  name: "Luke Currier",
  links: [
    { label: "Substack", href: "https://buttersword.substack.com/?utm_campaign=profile_chips" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/lukescurrier/" },
    { label: "GitHub", href: "https://github.com/lukecurrier" },
    { label: "Resume", href: "/resume.pdf" },
    { label: "Email", href: "mailto:lukescurrier@gmail.com" },
  ],
};

export const work: Entry[] = [
  {
    title: "Apple",
    role: "Software Engineer",
    line: "Owned an internal media application, scaled an experimentation platform by 4x, and researched internal AI development tooling.",
    dates: "May 2025 - October 2026",
    href: "https://apple.com",
    color: "#575778",
    logo: "/logos/applelogo.svg.png"
  },
  {
    title: "Wayfair",
    role: "Data Science Co-op",
    line: "Managed 1M+ of daily ad spend on Google PLA, created dashboards, and ran point for an NLP data integration partnership.",
    dates: "Jan 2024 - Jun 2024",
    href: "https://wayfair.com",
    color: "#7f187f",
    logo: "/logos/wayfairlogo.png"
  },
  {
    title: "Boom Capital Ventures",
    role: "Venture Capital Intern",
    line: "Worked closely with the GP on sourcing deals, creating LP reports, and traveling to visit portfolio companies working in biotech, space, and AI.",
    dates: "May 2022 - Sep 2023",
    href: "https://boomcap.co/",
    color: "#0f9d8a",
    logo: "/logos/boomlogo1.png"
  },
];

export const projects: Entry[] = [
  {
    title: "Can't Find Me",
    line: "An LLM redteaming paper building on defense methods against detecting the underlying model in a black box application.",
    dates: "2024",
    href: "https://github.com/lukecurrier/CantFindMe",
    color: "#e0a100",
  },
  {
    title: "Replicator Dynamics Modeling",
    line: "A game theory engine built to help non-technical philosophical researchers model evolutionary systems.",
    dates: "2024",
    href: "https://github.com/lukecurrier/GameTheory",
    color: "#2f6bff",
  },
  {
    title: "LearnPrompting",
    line: "One of the earliest public-knowledge LLM prompt hacking resources. Top 3 contributor, grew the community to over 15k people.",
    dates: "2023",
    href: "https://learnprompting.org/docs/introduction",
    color: "#e0457b",
  },
];

export const education = {
  school: "Northeastern University",
  detail: "Computer Science & Philosophy | Class of 2025",
};
