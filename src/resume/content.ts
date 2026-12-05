export interface IntroductionContent {
  name: string
  headline: string
  summary: string
  links: readonly ProfileLink[]
}

export interface ProfileLink {
  kind: 'linkedin' | 'github' | 'resume' | 'email'
  label: string
  href: string
}

export interface ResumeEntryContent {
  id: string
  title: string
  subtitle?: string
  dates: string
  technologies?: string
  summary: string
  highlights: readonly string[]
  details?: readonly string[]
  sourceUrl?: string
}

export const contact = {
  email: 'alex4nexus@gmail.com',
  successMessage: 'Thanks for reaching out. Your message was sent.',
  failureMessage: 'Your message couldn’t be sent. Try again or email me directly.',
}

export const introduction: IntroductionContent = {
  name: 'Alexander Lebedev',
  headline: 'Software engineer working across applications, systems, and AI.',
  summary:
    'Computer science student at Mizzou. Experience building Garmin applications, a multi-tenant CRM, and computer vision research pipelines.',
  links: [
    {
      kind: 'linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/alexander-lebedev-aa7a4b28a/',
    },
    { kind: 'github', label: 'GitHub', href: 'https://github.com/alebedev8425' },
    {
      kind: 'resume',
      label: 'Résumé',
      href: import.meta.env.BASE_URL + 'alexander-lebedev-resume.pdf',
    },
    { kind: 'email', label: 'Email', href: `mailto:${contact.email}` },
  ],
}

export const experience: readonly ResumeEntryContent[] = [
  {
    id: 'garmin',
    title: 'Garmin',
    subtitle: 'Software Engineer Intern, Connect IQ',
    dates: 'May–August 2026',
    summary: 'Developed production software for Garmin wearables using Monkey C and C++.',
    highlights: [
      'Led development of on-device watch face settings in Monkey C and identified a Connect IQ API limitation.',
      'Built menu and API workflows in C++ for watch face editing across 40+ device families, accounting for memory, storage, performance, and navigation constraints.',
    ],
    details: [
      'Ported 10+ production apps and watch faces to 8+ new devices.',
      'Debugged compatibility issues and validated behavior on simulators and physical devices. Projects included Spotify, Dexcom, Deezer, and licensed watch faces.',
      'Got multiple C++ fixes merged through Gerrit within two weeks of joining the backend team.',
      'Validated C++ changes with GTest unit and integration tests, custom simulator builds, and physical devices.',
      'Automated translation, XML and resource generation, and repetitive porting tasks with Python and GitHub Copilot agents.',
    ],
  },
  {
    id: 'lead-vector',
    title: 'Lead Vector CRM',
    subtitle: 'Full-Stack Software Engineering',
    dates: 'September 2025–Present',
    summary:
      'Build a multi-tenant CRM for home improvement sales teams with TypeScript, React, and Node.js on a four-person team.',
    highlights: [
      'Own AWS deployment. Built GitHub Actions workflows that run 3,000+ automated tests and checks and deploy Docker builds to EC2.',
      'Built TypeScript APIs with Node.js and Express and isolated tenant data with JWT authentication and row-level access controls in PostgreSQL/Citus.',
    ],
    details: [
      'Built automated health checks for Docker containers, Docker networks, and the Citus cluster, with email alerts that identify the failing component.',
      'Used AWS monitoring to trace a failed EC2 deployment to old Docker images filling the disk. Updated the deployment script to remove them on each deploy.',
      'Manage AWS infrastructure across VPC, EC2, EBS, Lambda, and CloudFront. Added automated deployment notifications in GitHub Actions.',
      'Added real-time updates with WebSockets and caching with Redis. The CRM also integrates with Salesforce.',
      'Design and build the React Native and Expo app, including mobile UI, backend routing, and iOS testing and distribution.',
      'Write Bash scripts to seed data and maintain 50+ steering documents for Kiro coding agents. Review AI-generated code, tests, and documentation.',
    ],
  },
  {
    id: 'mizzou-research',
    title: 'University of Missouri',
    subtitle: 'Undergraduate ML Researcher',
    dates: 'January 2026–Present',
    summary:
      'Build computer vision pipelines and evaluate object detection models in Mizzou’s AI Object Detection Lab.',
    highlights: [
      'Built a PyTorch pipeline covering image preprocessing, YOLO inference, post-processing, scoring, and evaluation.',
      'Embedded and clustered 50,000+ images with CLIP on a Linux cluster using Slurm, cutting preprocessing time roughly in half.',
    ],
    details: [
      'Used cosine similarity and K-means clustering on CLIP embeddings to automate image data quality checks.',
      'Improved ROC performance by about 15% in YOLOv8 experiments through model selection, pipeline optimization, and preprocessing.',
      'Evaluated YOLOv8 and YOLOv26 variants and preprocessing configurations in controlled experiments.',
      'Tested Difference of Gaussians, median absolute deviation, and image metadata features such as target size and slant range for their effect on detection and scoring.',
    ],
  },
]

export const projects: readonly ResumeEntryContent[] = [
  {
    id: 'parallel-computing',
    title: 'Parallel Computing / HPC',
    dates: 'January–May 2026',
    technologies: 'C++, POSIX threads, OpenMP, MPI',
    summary: 'Parallelized statistical analysis of hundreds of thousands of files on a Linux cluster.',
    highlights: ['Reduced computation time from multiple days to about two minutes.'],
  },
  {
    id: 'file-system',
    title: 'Block Storage / File System',
    dates: 'August–December 2025',
    technologies: 'C',
    summary: 'Built a block storage system in C to put operating systems concepts into practice.',
    highlights: ['Implemented a superblock, inode tables, and allocation bitmaps, and managed memory with malloc, calloc, and free.'],
  },
  {
    id: 'ai-trading',
    title: 'AI Trading and Portfolio Optimization',
    dates: 'January–December 2025',
    technologies: 'Python, PyTorch',
    summary: 'Built a trading research pipeline to compare models on historical market and sentiment data.',
    highlights: [
      'In backtests, the graph neural network with reinforcement learning outperformed the other architectures evaluated.',
    ],
    details: [
      'Implemented and benchmarked LSTM, Transformer, and graph neural network architectures. Built the backtesting and model comparison pipeline.',
    ],
    sourceUrl: 'https://github.com/alebedev8425/AI_Investor_System',
  },
  {
    id: 'ifinance',
    title: 'iFINANCE',
    dates: 'January–May 2025',
    technologies: 'C#, JavaScript, HTML, CSS',
    summary: 'Led a team building a personal finance web app using the MVC architecture.',
    highlights: ['Guided the team through planning, design, implementation, and completion.'],
    sourceUrl: 'https://github.com/alebedev8425/iFINANCEAPP',
  },
  {
    id: 'arc-agi',
    title: 'ARC-AGI Hackathon',
    dates: 'August–December 2025',
    technologies: 'Python, AWS SageMaker, Amazon Bedrock',
    summary: 'Built a reasoning pipeline for ARC-AGI tasks on a two-person team.',
    highlights: [
      'Used SageMaker and Bedrock to iteratively refine prompts and helped set up the project’s AWS and GitHub infrastructure.',
    ],
    sourceUrl: 'https://github.com/alebedev8425/arcagi-aws',
  },
]

export const skills = [
  {
    group: 'Languages and markup',
    items: 'TypeScript, JavaScript, Python, C++, C, C#, Java, SQL, Bash, HTML, CSS',
  },
  {
    group: 'Web, mobile, and embedded',
    items: 'React, Vite, React Native, Expo, Node.js, Express, Django REST, Garmin Connect IQ',
  },
  {
    group: 'Data and real-time systems',
    items: 'PostgreSQL, Citus, Redis, WebSockets',
  },
  {
    group: 'Machine learning',
    items: 'PyTorch, YOLO, CLIP, scikit-learn, OpenCV, Hugging Face, LangChain, LangGraph, NumPy, pandas',
  },
  {
    group: 'Cloud and developer tooling',
    items: 'AWS, Cloudflare, Docker, Git, Gerrit, GitHub Actions, GitHub Copilot, Kiro, Claude Code',
  },
  {
    group: 'Systems and parallel computing',
    items: 'Linux, Unix, Slurm, POSIX threads, CUDA, OpenMP, MPI, TCP/IP, DNS, HTTP',
  },
]

export const education: ResumeEntryContent = {
  id: 'mizzou-education',
  title: 'University of Missouri',
  subtitle: 'Honors School',
  dates: 'Expected May 2027',
  summary: 'B.S. in Computer Science · Minors in Mathematics and Business · GPA 3.98',
  highlights: [
    'College of Engineering Undergraduate Research Fellowship',
    'Upsilon Pi Epsilon, University of Missouri chapter',
    'Mizzou Computing Association, AI/ML and Competitive Programming groups',
  ],
  details: [
    'Relevant coursework includes advanced data structures and algorithms, operating systems, Unix, networking, software engineering, databases, parallel computing, big data analytics, artificial intelligence, machine learning, statistics, and computational intelligence.',
    'Solve competitive programming problems in C and C++ with the Mizzou Computing Association. Topics include graphs, trees, hashing, dynamic programming, shortest paths, and divide-and-conquer.',
    'Metro High School, May 2023. Valedictorian, International Baccalaureate Diploma, 4.51 GPA, and 35 ACT.',
  ],
}
