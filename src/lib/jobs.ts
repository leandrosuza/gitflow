import type { Level } from "@/lib/levels";

export interface Job {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  location: string;
  workType: "Remote" | "Hybrid" | "On-site";
  employmentType: "Full-time" | "Part-time" | "Contract" | "Internship";
  salaryRange: string;
  seniority: "Junior" | "Mid" | "Senior" | "Staff";
  // Publication rule: when set, only these classifications may apply
  allowedLevels?: Level[];
  tags: string[];
  postedAt: string;
  applicants: number;
  views: number;
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  applyUrl?: string;
}

export const JOBS: Job[] = [
  {
    id: "job-1",
    title: "Senior Frontend Engineer",
    company: "PixelForge",
    location: "São Paulo, BR",
    workType: "Remote",
    employmentType: "Full-time",
    salaryRange: "R$ 14k – R$ 20k / mês",
    seniority: "Senior",
    allowedLevels: ["Senior"],
    tags: ["React", "Next.js", "TypeScript", "Tailwind"],
    postedAt: "2 days ago",
    applicants: 47,
    views: 1280,
    description:
      "PixelForge is building the next generation of collaborative design tools for distributed teams. We are looking for a Senior Frontend Engineer to own our core React 19 application and help shape the architecture of our design canvas.",
    responsibilities: [
      "Lead the development of our React 19 + Next.js application",
      "Design and implement complex UI systems with TypeScript",
      "Mentor junior engineers and review technical proposals",
      "Drive performance optimization across the product",
      "Collaborate with design and backend teams on API contracts",
    ],
    requirements: [
      "5+ years of frontend development experience",
      "Deep expertise with React, TypeScript, and modern CSS",
      "Experience with server components and server actions",
      "Strong understanding of accessibility (WCAG)",
      "Fluency in Portuguese and English",
    ],
    benefits: [
      "Fully remote with flexible hours",
      "Health and dental insurance",
      "Annual learning budget",
      "Stock options plan",
      "Home office stipend",
    ],
  },
  {
    id: "job-2",
    title: "Backend Engineer — Distributed Systems",
    company: "DataGrid",
    location: "Remote (Americas)",
    workType: "Remote",
    employmentType: "Full-time",
    salaryRange: "US$ 8k – US$ 12k / month",
    seniority: "Senior",
    allowedLevels: ["Senior", "Pleno"],
    tags: ["Go", "Kubernetes", "PostgreSQL", "gRPC"],
    postedAt: "4 days ago",
    applicants: 31,
    views: 940,
    description:
      "DataGrid powers real-time analytics for logistics companies across Latin America. We process billions of events daily and are looking for a Backend Engineer to scale our event-driven architecture.",
    responsibilities: [
      "Design and evolve our Go-based microservices",
      "Improve throughput and reliability of streaming pipelines",
      "Own on-call rotations and incident response",
      "Write technical specs and RFCs for new systems",
    ],
    requirements: [
      "4+ years building backend systems in Go or similar",
      "Experience with Kubernetes and container orchestration",
      "Strong grasp of distributed systems trade-offs",
      "Experience with PostgreSQL and message queues",
    ],
    benefits: [
      "Remote-first culture",
      "Quarterly offsites",
      "Equity package",
      "Conference budget",
    ],
  },
  {
    id: "job-3",
    title: "Product Designer",
    company: "Nova Labs",
    location: "Rio de Janeiro, BR",
    workType: "Hybrid",
    employmentType: "Full-time",
    salaryRange: "R$ 10k – R$ 15k / mês",
    seniority: "Mid",
    allowedLevels: ["Pleno", "Junior"],
    tags: ["Figma", "Design Systems", "UX Research", "Prototyping"],
    postedAt: "1 week ago",
    applicants: 58,
    views: 1520,
    description:
      "Nova Labs is a fintech focused on simplifying B2B payments in Brazil. We are hiring a Product Designer to lead the design of our merchant dashboard and onboarding flows.",
    responsibilities: [
      "Own end-to-end product design for key flows",
      "Maintain and evolve our design system in Figma",
      "Run user research sessions and usability tests",
      "Partner with engineers through implementation",
    ],
    requirements: [
      "3+ years of product design experience",
      "Portfolio demonstrating strong UX and visual craft",
      "Experience building or maintaining design systems",
      "Comfortable with data-informed design decisions",
    ],
    benefits: [
      "Hybrid schedule (3 days in office)",
      "Health insurance",
      "Wellness stipend",
      "Annual bonus",
    ],
  },
  {
    id: "job-4",
    title: "DevOps Engineer",
    company: "CloudPeak",
    location: "Curitiba, BR",
    workType: "On-site",
    employmentType: "Full-time",
    salaryRange: "R$ 12k – R$ 16k / mês",
    seniority: "Mid",
    allowedLevels: ["Pleno"],
    tags: ["AWS", "Terraform", "CI/CD", "Observability"],
    postedAt: "1 week ago",
    applicants: 22,
    views: 610,
    description:
      "CloudPeak provides managed infrastructure for SaaS companies. We are looking for a DevOps Engineer to own our AWS footprint, Terraform modules, and deployment pipelines.",
    responsibilities: [
      "Manage multi-account AWS environments",
      "Author and maintain Terraform modules",
      "Improve CI/CD reliability and deployment speed",
      "Build observability dashboards and alerting",
    ],
    requirements: [
      "3+ years in DevOps or SRE roles",
      "Strong Terraform and AWS experience",
      "Experience with GitHub Actions or similar CI",
      "Familiarity with observability tooling (Prometheus, Grafana)",
    ],
    benefits: [
      "Competitive salary",
      "Health and dental plans",
      "Gym reimbursement",
      "Stock options",
    ],
  },
  {
    id: "job-5",
    title: "React Native Developer",
    company: "FitTrack",
    location: "Remote",
    workType: "Remote",
    employmentType: "Contract",
    salaryRange: "US$ 60 – US$ 80 / hour",
    seniority: "Mid",
    tags: ["React Native", "TypeScript", "Mobile", "Expo"],
    postedAt: "2 weeks ago",
    applicants: 19,
    views: 480,
    description:
      "FitTrack is a workout tracking app with 2M+ users. We need a React Native developer for a 6-month contract to ship our new social features and offline-first architecture.",
    responsibilities: [
      "Build and ship mobile features in React Native",
      "Implement offline sync and local storage",
      "Optimize app performance and bundle size",
      "Collaborate with the web team on shared code",
    ],
    requirements: [
      "3+ years of React Native experience",
      "TypeScript proficiency",
      "Experience with Expo or bare workflow",
      "Published apps on App Store / Play Store",
    ],
    benefits: [
      "Flexible contract",
      "Remote work",
      "Paid time off",
      "Potential for full-time conversion",
    ],
  },
  {
    id: "job-6",
    title: "Data Engineer",
    company: "Insightly",
    location: "Belo Horizonte, BR",
    workType: "Hybrid",
    employmentType: "Full-time",
    salaryRange: "R$ 11k – R$ 15k / mês",
    seniority: "Senior",
    allowedLevels: ["Senior", "Pleno"],
    tags: ["Python", "Spark", "Airflow", "dbt"],
    postedAt: "3 weeks ago",
    applicants: 14,
    views: 390,
    description:
      "Insightly helps marketing teams turn product data into actionable insights. We are hiring a Data Engineer to scale our ELT pipelines and modernize our data warehouse.",
    responsibilities: [
      "Design and maintain ELT pipelines",
      "Build dbt models for analytics teams",
      "Optimize Spark jobs for cost and speed",
      "Ensure data quality and governance",
    ],
    requirements: [
      "4+ years in data engineering",
      "Expertise in Python and SQL",
      "Experience with Spark and Airflow",
      "Strong dbt modeling skills",
    ],
    benefits: [
      "Hybrid work model",
      "Health insurance",
      "Learning budget",
      "Profit sharing",
    ],
  },
  {
    id: "job-7",
    title: "Technology Trainee",
    company: "Nova Labs",
    location: "Remote",
    workType: "Remote",
    employmentType: "Internship",
    salaryRange: "R$ 2k / month stipend",
    seniority: "Junior",
    allowedLevels: ["Aprendiz"],
    tags: ["Trainee", "Onboarding", "Mentorship", "Career"],
    postedAt: "1 day ago",
    applicants: 132,
    views: 3410,
    description:
      "Nova Labs' Trainee program is the entry point for those starting a career in technology. Exclusive to Aprendiz classifications, the program offers mentorship, rotation across teams, and a clear growth path.",
    responsibilities: [
      "Join learning tracks mentored by senior engineers",
      "Contribute to real projects with code review",
      "Present progress in biweekly demos",
      "Rotate between product and engineering teams",
    ],
    requirements: [
      "Aprendiz classification on the platform",
      "Basic knowledge of logic and one programming language",
      "Availability for the 12-month program",
      "English for reading documentation",
    ],
    benefits: [
      "Monthly stipend + transport voucher",
      "Individual mentorship",
      "Paid certifications",
      "Conversion to full-time opportunity",
    ],
  },
];

export function getJob(id: string): Job | undefined {
  return JOBS.find((job) => job.id === id);
}
