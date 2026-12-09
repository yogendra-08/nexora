/**
 * Everything about *you* lives here. Edit this file to change copy, links or the portfolio URL.
 */
export const SITE = {
  name: 'NEXORA',
  tagline: 'Ideas engineered into reality.',
  githubUsername: (import.meta.env.VITE_GITHUB_USERNAME as string | undefined) || 'yogendra-08',
  /** Show repositories that exist on GitHub but are not listed in projects.json (as "Other"). */
  includeUncuratedRepos: true,
  /** Show private repositories from projects.json (no GitHub link is rendered for them). */
  showPrivateProjects: true,
}

export const PROFILE = {
  name: 'Yogendra Bhange',
  hero: {
    greeting: "Hi, I'm",
    roles: ['Developer', 'Problem Solver', 'Technology Enthusiast'],
    intro:
      'I build software applications and explore innovative solutions using modern technologies, AI, and engineering.',
  },
  about: {
    lead:
      "I'm Yogendra Bhange, a developer and technology enthusiast currently pursuing my Bachelor's degree in Technology at Ramdeobaba College of Engineering and Management, Nagpur.",
    journey:
      'My journey in technology started with a Diploma in Information Technology from Government Polytechnic, Nagpur, where I developed a strong interest in software development, programming, and practical engineering.',
    passion:
      'I enjoy building applications that solve real-world problems and exploring how technology can be used to create meaningful solutions.',
    interests:
      'My interests span across Full-Stack Development, Artificial Intelligence, Machine Learning, Deep Learning, and Electronics.',
    range:
      'Throughout my learning journey, I have worked on projects ranging from AI-powered applications and deep learning systems to desktop software, web applications, and Arduino-based electronics projects.',
    internship:
      'I also completed a Data Science internship at Cluster Computing Pvt. Ltd., where I worked with Python and Google Colab.',
    belief:
      'I believe in continuous learning, experimenting with new technologies, and turning ideas into working projects.',
    beyond:
      'Beyond coding, I enjoy exploring new technologies, participating in technical challenges, and building things that push my skills further.',
  },
  interests: ['Full-Stack Development', 'Artificial Intelligence', 'Machine Learning', 'Deep Learning', 'Electronics'],
  timeline: [
    {
      title: 'Diploma in Information Technology',
      place: 'Government Polytechnic, Nagpur',
      text: 'Where a strong interest in software development, programming and practical engineering took hold.',
    },
    {
      title: 'Data Science Internship',
      place: 'Cluster Computing Pvt. Ltd.',
      text: 'Hands-on work with Python and Google Colab.',
    },
    {
      title: "Bachelor's in Technology",
      place: 'Ramdeobaba College of Engineering and Management, Nagpur',
      text: 'Currently pursuing, while building AI, web, desktop and electronics projects.',
      current: true,
    },
  ],
  links: {
    github: 'https://github.com/yogendra-08',
    linkedin: 'https://linkedin.com/in/yogendra-bhange',
    email: 'yogendradbhange@gmail.com',
    /** Optional. Set VITE_PORTFOLIO_URL (or type a URL here). Empty = link hidden. */
    portfolio: (import.meta.env.VITE_PORTFOLIO_URL as string | undefined) || '',
  },
}
