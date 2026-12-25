export const site = {
  url: "https://trajesh.com.np",
  name: "Rajesh Thapa",
  nameDevanagari: "राजेश थापा",
  handle: "rtjsh",
  role: "Full-stack developer",
  title: "Rajesh Thapa | Full-Stack Developer in Nepal",
  description:
    "Rajesh Thapa is a full-stack developer from Okhaldhunga, Nepal, building web apps with React, Next.js and Node.js. See projects, experience and contact details.",
  email: "rajesh025thapa@gmail.com",
  phone: "+977 9843275701",
  place: "Okhaldhunga, Nepal",
  cv: "/cv.pdf",
  updated: "2026-12-25",
};

export const socials = [
  { label: "GitHub", href: "https://github.com/rtjsh-dev" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/rtjsh" },
  { label: "Instagram", href: "https://instagram.com/_rt1s__/" },
  { label: "Discord", href: "https://discord.com/users/razesh_06878" },
];

export const nav = [
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/certifications", label: "Certificates" },
  { href: "/contact", label: "Contact" },
];

export const intro =
  "I study computer engineering at IOE Purwanchal Campus in Dharan, and I worked as a frontend developer at Sayapatri Group before. My own projects range from React front ends to a full-stack app with a Node.js API.";

export type TimelineItem = {
  title: string;
  org: string;
  period: string;
  description: string;
  /** Year and month, for drawing it on the timeline. Leave `to` out while it's ongoing. */
  from: string;
  to?: string;
};

/** Roles held now, newest first. */
export const experience: TimelineItem[] = [
  {
    title: "Data Fellow",
    org: "EXCESS",
    period: "Dec 2025 – Present",
    from: "2025-12",
    description:
      "A fellowship with full access to DataCamp. I'm working through data analysis, visualisation and the basics of machine learning.",
  },
  {
    title: "Technical Coordinator",
    org: "ACES, Purwanchal Campus",
    period: "Feb 2025 – Present",
    from: "2025-02",
    description:
      "I plan workshops, hackathons and technical sessions for the college tech society, and coordinate the team that runs them. I was its Technical Manager the year before.",
  },
];

export const pastExperience: Omit<TimelineItem, "from" | "to">[] = [
  {
    title: "Frontend Developer",
    org: "Sayapatri Group",
    period: "2025",
    description:
      "I built responsive interfaces in React with the rest of the web team, starting on their three-month frontend internship.",
  },
];

export const education: TimelineItem[] = [
  {
    title: "B.E. Computer Engineering",
    org: "IOE Purwanchal Campus, Tribhuvan University",
    period: "2023 – Present",
    from: "2023-01",
    to: "2027-04",
    description: "Dharan, Nepal. Expected to finish in April 2027.",
  },
  {
    title: "+2 Science",
    org: "Kathmandu Model College",
    period: "2020 – 2022",
    from: "2020-01",
    to: "2022-12",
    description: "",
  },
  {
    title: "Secondary Education",
    org: "Lali Guransh English Secondary School",
    period: "2010 – 2020",
    from: "2010-01",
    to: "2020-12",
    description: "",
  },
];

/** Where each tool has been used. The home page sets a tool's name wider the more places it lists. */
export const work = [
  { id: "interview-master", label: "Interview Master", href: "/projects/interview-master" },
  { id: "job-tracker", label: "Job Tracker", href: "/projects/job-tracker" },
  { id: "movie-recommender", label: "Movie Recommender", href: "/projects/movie-recommender" },
  { id: "sayapatri", label: "Sayapatri Group" },
  { id: "site", label: "This website" },
] as const;

export const tools: { name: string; usedIn: (typeof work)[number]["id"][] }[] = [
  { name: "React", usedIn: ["interview-master", "job-tracker", "movie-recommender", "sayapatri", "site"] },
  { name: "Tailwind CSS", usedIn: ["job-tracker", "movie-recommender", "site"] },
  { name: "Next.js", usedIn: ["site"] },
  { name: "TypeScript", usedIn: ["site"] },
  { name: "Node.js, Express", usedIn: ["interview-master"] },
  { name: "MongoDB", usedIn: ["interview-master"] },
  { name: "Gemini API", usedIn: ["interview-master"] },
];

export const skills = [
  "React",
  "Next.js",
  "TypeScript",
  "JavaScript",
  "Tailwind CSS",
  "Node.js",
  "Express",
  "MongoDB",
  "Git",
];
