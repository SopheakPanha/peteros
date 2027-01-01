/**
 * ─────────────────────────────────────────────────────────────
 *  PeterOS content — edit this file to update the portfolio.
 * ─────────────────────────────────────────────────────────────
 *  Anything left as `null` or an empty array is hidden from
 *  visitors in production. While running `npm run dev`, empty
 *  fields show a dashed "add this" hint so you can see what's
 *  missing.
 */

export const profile = {
  name: "Sopheakpanha (Peter) Um",
  firstName: "Peter",
  role: "Computer Science Student",
  aspiration: "Software Developer",
  headline: "I build web, mobile and desktop apps.",
  intro: "Computer Science junior at Texas State University, graduating in May 2028.",
  /** The badge on the first screen. Set to null when you're not looking. */
  lookingFor: "Looking for a Summer 2027 software engineering internship" as string | null,

  /** Used for <meta> tags and link previews. */
  seoDescription:
    "Sopheakpanha (Peter) Um — Computer Science junior at Texas State looking for a Summer 2027 software engineering internship. See Stackling, Fibi, Orbicap and Sparmate inside PeterOS, an interactive desktop portfolio.",

  /** Your deployed site URL, e.g. "https://peterum.dev". Used for sitemap & canonical links. */
  siteUrl: "https://peteros.vercel.app" as string | null,

  about: {
    paragraphs: [
      "I'm a Computer Science student who likes taking an idea all the way to working software — from the first sketch of the data model to the interface someone actually clicks on.",
      "I'm most interested in the parts of software that have to hold up under real use: code that stays secure, systems that scale past the first hundred users, and backends that are pleasant to build on. I enjoy the problem-solving that comes with that work as much as the shipping.",
    ],
    education: {
      degree: "B.S. Computer Science",
      /** e.g. "University of Texas at Austin" */
      school: "Texas State University" as string | null,
      /** e.g. "Expected May 2028" */
      graduation: "Junior · Expected May 2028" as string | null,
      /** Relevant coursework, e.g. ["Data Structures", "Operating Systems"] */
      coursework: ["Data Structures", "Discrete Mathematics I & II", "Introduction to Probability"] as string[],
    },
    interests: [
      { title: "Secure software", body: "Writing code that treats security as a design constraint, not an afterthought." },
      { title: "Scalable applications", body: "Structuring systems so they keep working as data and users grow." },
      { title: "Backend engineering", body: "APIs, data models and the services that sit behind a good interface." },
      { title: "Problem-solving", body: "Breaking fuzzy problems into pieces that can be reasoned about and built." },
    ],
    goals:
      "I'm looking for a Summer 2027 software engineering internship where I can build reliable, secure products on a team that cares about engineering quality — and keep learning from experienced engineers.",
    currentlyStudying: ["Software architecture", "Backend and database design", "Application security"],
  },

  /** Shown at the top of the Contact app. */
  contact: {
    heading: "Let's talk.",
    blurb: "I'm looking for a Summer 2027 software engineering internship, and I'm open to interesting projects too. The best ways to reach me are below.",
  },

  links: {
    /** e.g. "peter@example.com" — shown in Contact with a copy button */
    email: "sopheakpanhaum@gmail.com" as string | null,
    /** e.g. "https://github.com/your-handle" */
    github: "https://github.com/SopheakPanha" as string | null,
    /** e.g. "https://www.linkedin.com/in/your-handle" */
    linkedin: "https://www.linkedin.com/in/sopheak-panha-u-78b639204" as string | null,
    /**
     * Drop your resume at /public/resume.pdf and set this to "/resume.pdf".
     * Until then, the Resume app shows a placeholder instead of a broken link.
     */
    resume: "/resume.pdf" as string | null,
  },
};

export type Profile = typeof profile;
