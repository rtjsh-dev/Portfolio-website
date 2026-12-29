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
  updated: "2026-12-29",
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
  "I study computer engineering at IOE Purwanchal Campus in Dharan, and I worked as a frontend developer at Sayapatri Group before. My own projects are full-stack web apps, with React in front and a Node.js API behind.";

export type TimelineItem = {
  title: string;
  org: string;
  period: string;
  description: string;
  /** First and last month, for drawing it on the timeline. Leave `to` out while it's ongoing. */
  from: string;
  to?: string;
};

/** In the order they are shown. */
export const experience: TimelineItem[] = [
  {
    title: "Frontend Developer",
    org: "Sayapatri Group",
    period: "Jun 2025 – Dec 2025",
    from: "2025-06",
    to: "2025-12",
    description:
      "I built responsive interfaces in React with the rest of the web team, starting on their three-month frontend internship.",
  },
  {
    title: "Technical Manager",
    org: "AWS Student Builder Group, IOE Purwanchal Campus",
    period: "Mar 2026 – Feb 2027",
    from: "2026-03",
    to: "2027-02",
    description:
      "I've conducted workshops on AWS, cloud computing and Linux for the student community on campus. My term runs until February 2027.",
  },
  {
    title: "Data Fellow",
    org: "EXCESS",
    period: "Dec 2025 – Mar 2026",
    from: "2025-12",
    to: "2026-03",
    description:
      "A fellowship with full access to DataCamp. I worked through data analysis, visualisation and the basics of machine learning.",
  },
  {
    title: "Technical Coordinator",
    org: "ACES, Purwanchal Campus",
    period: "Feb 2025 – Feb 2026",
    from: "2025-02",
    to: "2026-02",
    description:
      "I planned workshops, hackathons and technical sessions for the college tech society, and coordinated the team that ran them.",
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

export const skills = [
  "React",
  "Next.js",
  "TypeScript",
  "JavaScript",
  "Tailwind CSS",
  "Node.js",
  "Express",
  "MongoDB",
  "Docker",
  "Git",
];
