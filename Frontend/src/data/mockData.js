// Centralized Mock Data for Phase 1 of AI Placement & Career Intelligence Platform

export const currentUser = {
  id: "usr_2025_01",
  name: "Aarav Sharma",
  email: "aarav.sharma@example.edu",
  phone: "+91 98765 43210",
  avatarUrl: null,
  role: "Aspiring SDE-1 / Backend Engineer",
  college: "Indian Institute of Information Technology",
  degree: "B.Tech in Computer Science & Engineering",
  batch: "2021 - 2025",
  cgpa: "8.82 / 10.0",
  targetCompany: "Juspay",
  targetRole: "Software Development Engineer - 1",
  secondaryTargets: ["DE Shaw", "Schneider Electric", "Capgemini", "TCS Digital", "Infosys"],
  github: "https://github.com/aarav-sharma-dev",
  linkedin: "https://linkedin.com/in/aarav-sharma-tech",
  leetcode: "https://leetcode.com/aarav_codes",
  bio: "Final-year CSE student specializing in distributed backend systems, high-throughput microservices, and competitive programming. Preparing for upcoming campus placement drives."
};

export const dashboardStats = {
  readinessScore: 74,
  resumeScore: 85,
  verifiedSkillsCount: 18,
  activeStreakDays: 12,
  targetCompany: "Juspay",
  targetRole: "SDE-1 (Backend)",
  prepProgress: {
    currentDay: 6,
    totalDays: 15,
    percentage: 40,
    planId: "plan-juspay-15"
  },
  readinessBreakdown: [
    { category: "DSA & Algorithms", score: 78, weight: "40%", status: "On Track" },
    { category: "Core CS (OS, DBMS, CN)", score: 82, weight: "25%", status: "Strong" },
    { category: "System Design (LLD/HLD)", score: 65, weight: "20%", status: "Needs Focus" },
    { category: "Behavioral & Communication", score: 72, weight: "15%", status: "Good" }
  ],
  recentActivities: [
    {
      id: "act-1",
      title: "Completed Mock Interview: Technical DSA (Trees & Graphs)",
      type: "interview",
      timestamp: "Today, 11:30 AM",
      score: 82,
      company: "Juspay"
    },
    {
      id: "act-2",
      title: "Analyzed Job Description: SDE-1 Backend",
      type: "jd_analysis",
      timestamp: "Yesterday, 4:15 PM",
      company: "Juspay",
      matchedSkillsCount: 14
    },
    {
      id: "act-3",
      title: "Completed Day 5 Prep: Graph DFS/BFS & Cycle Detection",
      type: "prep",
      timestamp: "Yesterday, 2:00 PM",
      company: "Juspay"
    },
    {
      id: "act-4",
      title: "Updated Resume: Added Distributed Task Queue project",
      type: "resume",
      timestamp: "2 days ago",
      score: 85
    }
  ],
  recommendedActions: [
    {
      id: "rec-1",
      title: "Solve Tree Locking Algorithm (Tree of Space)",
      category: "OA Preparation",
      priority: "High",
      company: "Juspay",
      reason: "Asked in 85% of Juspay OA and hackathon rounds.",
      actionLabel: "View Company Insights",
      actionUrl: "/app/companies/juspay"
    },
    {
      id: "rec-2",
      title: "Review Low-Level Concurrency & Java Thread Pools",
      category: "Skill Gap",
      priority: "High",
      company: "Juspay",
      reason: "Identified as a weak skill in your latest SDE-1 gap analysis.",
      actionLabel: "Open Skill Gap",
      actionUrl: "/app/skill-gap"
    },
    {
      id: "rec-3",
      title: "Attempt 30-min Timed Mock Interview",
      category: "Simulation",
      priority: "Medium",
      company: "Juspay",
      reason: "Practice answering edge cases under strict 30-minute clock.",
      actionLabel: "Start Mock Interview",
      actionUrl: "/app/interview"
    }
  ]
};

export const resumeData = {
  fileInfo: {
    fileName: "Aarav_Sharma_SDE_Resume_2025.pdf",
    fileSize: "248 KB",
    uploadDate: "Oct 4, 2025",
    parsingStatus: "Parsed Successfully",
    atsScore: 85
  },
  skillsByCategory: {
    "Languages": [
      { name: "Java", level: "Advanced", verified: true },
      { name: "C++", level: "Intermediate", verified: true },
      { name: "JavaScript (ES6+)", level: "Advanced", verified: true },
      { name: "Python", level: "Intermediate", verified: false },
      { name: "SQL", level: "Advanced", verified: true }
    ],
    "Frameworks & Libraries": [
      { name: "Node.js / Express", level: "Advanced", verified: true },
      { name: "React.js", level: "Intermediate", verified: true },
      { name: "Spring Boot", level: "Intermediate", verified: true },
      { name: "Tailwind CSS", level: "Advanced", verified: true }
    ],
    "Databases & Tools": [
      { name: "PostgreSQL", level: "Advanced", verified: true },
      { name: "MongoDB", level: "Advanced", verified: true },
      { name: "Redis", level: "Intermediate", verified: true },
      { name: "Docker", level: "Intermediate", verified: true },
      { name: "Git & GitHub", level: "Advanced", verified: true }
    ],
    "Core CS Fundamentals": [
      { name: "Data Structures & Algorithms", level: "Advanced", verified: true },
      { name: "Database Management Systems (DBMS)", level: "Advanced", verified: true },
      { name: "Operating Systems (OS)", level: "Advanced", verified: true },
      { name: "Computer Networks (CN)", level: "Intermediate", verified: true },
      { name: "Object-Oriented Design (OOD)", level: "Advanced", verified: true }
    ]
  },
  projects: [
    {
      id: "p1",
      title: "Distributed Task Queue & Rate Limiter",
      techStack: ["Node.js", "Redis", "Docker", "BullMQ"],
      bullets: [
        "Architected an in-memory priority queue processing 2,500+ asynchronous jobs/second with sliding window rate limiting.",
        "Integrated Redis pub/sub for real-time worker node health heartbeats, achieving 99.9% uptime during benchmark stress tests.",
        "Containerized workers with Docker Compose to support auto-scaling across multi-core server nodes."
      ]
    },
    {
      id: "p2",
      title: "Campus Placement Management System",
      techStack: ["React", "Express.js", "MongoDB", "JWT"],
      bullets: [
        "Built a full-stack portal used by 1,200+ students and 45 corporate recruiters with role-based access control.",
        "Engineered automated resume screening filters saving placement coordinators an estimated 35 hours per drive."
      ]
    },
    {
      id: "p3",
      title: "High-Performance In-Memory Key-Value Store",
      techStack: ["Java 17", "Concurrency", "JUnit 5"],
      bullets: [
        "Designed thread-safe concurrent hash map storage with TTL expiration and LRU cache eviction policy.",
        "Benchmarked lock-free read operations reaching sub-millisecond retrieval latency for 100,000 keys."
      ]
    }
  ],
  experience: [
    {
      id: "exp-1",
      role: "Software Development Engineer Intern",
      company: "CloudScale Labs",
      duration: "June 2024 - August 2024",
      location: "Bengaluru, India (Hybrid)",
      bullets: [
        "Refactored legacy REST microservices into modular event-driven endpoints using PostgreSQL and Redis.",
        "Wrote unit and integration test suites boosting code coverage from 58% to 84% on critical payment logging flows."
      ]
    }
  ],
  education: [
    {
      degree: "B.Tech in Computer Science and Engineering",
      institution: "Indian Institute of Information Technology",
      year: "2021 - 2025",
      score: "CGPA: 8.82 / 10.0"
    },
    {
      degree: "Higher Secondary Certificate (CBSE Class XII)",
      institution: "Delhi Public School",
      year: "2019 - 2021",
      score: "Aggregate: 94.2%"
    }
  ],
  analysisSummary: {
    atsScore: 85,
    verdict: "Strong Candidate for Tier-1 Product & FinTech Roles",
    strengths: [
      "Explicit quantifiable metrics in project bullets (e.g. 2,500 jobs/sec, sub-millisecond latency).",
      "Demonstrated depth in systems-level engineering and concurrency rather than standard boilerplate CRUD apps.",
      "Clear, standard single-page resume formatting compliant with modern ATS parsers."
    ],
    improvements: [
      "Include explicit test coverage and CI/CD pipeline automation tools (e.g. GitHub Actions, Jest) in technical skills.",
      "Detail your distributed locking approach (e.g. Redlock algorithm) in the Redis task queue project description.",
      "Add links to competitive programming profiles (LeetCode/Codeforces) in the header contact section."
    ]
  }
};

export const sampleJDs = [
  {
    id: "jd-juspay",
    company: "Juspay",
    role: "Software Development Engineer 1 (Backend)",
    location: "Bengaluru, India",
    experienceLevel: "Fresher / 0-1 Years",
    rawContent: `Role: Software Development Engineer 1 (SDE-1)
Company: Juspay Technologies
Location: Bengaluru (Onsite)

About the Role:
We are looking for passionate problem solvers who thrive on tackling deep engineering challenges in real-time payments. You will build and scale distributed payment infrastructure processing billions of transactions.

Key Responsibilities:
- Design, develop, and maintain high-performance, fault-tolerant backend services.
- Implement complex data structures, graph algorithms, and locking mechanisms (e.g., Tree of Space).
- Work with high concurrency, asynchronous event loops, and multi-threaded systems.
- Optimize database queries, indexing, and distributed caching with Redis.

Required Skills & Qualifications:
- Solid foundation in Data Structures & Algorithms (Trees, Graphs, Dynamic Programming, Disjoint Sets).
- Proficiency in at least one modern language: Java, C++, or functional languages (Haskell / PureScript).
- Strong understanding of OS concepts: Concurrency, Threading, Deadlocks, Mutexes, Memory models.
- Experience with Relational Databases (PostgreSQL/MySQL) and Caching systems (Redis).
- High bias for clean code, unit testing, and architectural modularity.
- B.Tech/B.E. in Computer Science or related branch with strong academic record.`,
    extractedRequirements: {
      roleTitle: "SDE-1 Backend",
      companyName: "Juspay",
      experience: "0 - 1 Years (Campus / Fresh Graduate)",
      cgpaCutoff: "7.5+ CGPA",
      mustHaveSkills: [
        "Data Structures & Algorithms (Trees, Graphs, DP)",
        "Core Java or C++",
        "Operating Systems & Multi-threading",
        "Object-Oriented Design & Concurrency",
        "DBMS & SQL Optimization",
        "Redis Caching"
      ],
      goodToHaveSkills: [
        "Functional Programming (Haskell/Rust)",
        "Distributed Systems & Event Queues",
        "Low Level Design (LLD)",
        "Docker & Microservices"
      ],
      primaryDomain: "High-Throughput FinTech & Payments Infrastructure",
      oaFormat: "3 DSA Coding Questions (90 mins) focusing on Tree DP, Graph Shortest Paths, and Custom Data Structures"
    }
  },
  {
    id: "jd-tcs",
    company: "TCS",
    role: "Digital Software Engineer",
    location: "Pan India",
    experienceLevel: "Fresher (2025 Batch)",
    rawContent: `Role: TCS Digital Cadre
Company: Tata Consultancy Services
Location: Pan India

Job Description:
Tata Consultancy Services invites 2025 graduates for the prestigious TCS Digital hiring track. Candidates will work on cutting-edge next-generation projects across Cloud, AI/ML, Full Stack Development, and Cyber Security.

Eligibility & Criteria:
- BE / B.Tech / ME / M.Tech in CS/IT/Circuit branches with minimum 70% or 7.0 CGPA.
- No active backlogs.

Key Skills Required:
- Strong problem solving in Python, Java, or C++.
- Basic Data Structures (Arrays, Strings, Linked Lists, Binary Trees).
- Understanding of Web Development fundamentals (HTML, CSS, JavaScript, React/Node.js).
- Knowledge of Relational DBMS, SQL queries, Normalization, ACID properties.
- Aptitude, logical reasoning, and communication abilities.`,
    extractedRequirements: {
      roleTitle: "Digital Software Engineer",
      companyName: "TCS",
      experience: "Fresher (2025 Batch)",
      cgpaCutoff: "7.0+ CGPA / 70%",
      mustHaveSkills: [
        "Problem Solving (Arrays, Strings, Trees)",
        "Java or Python",
        "SQL & Relational Databases",
        "Web Development Basics",
        "Logical & Quantitative Aptitude"
      ],
      goodToHaveSkills: [
        "React.js",
        "Cloud Fundamentals (AWS/Azure)",
        "Machine Learning Basics"
      ],
      primaryDomain: "Enterprise Digital Transformation & Cloud Engineering",
      oaFormat: "TCS National Qualifier Test (NQT) - Cognitive Aptitude + 2 Coding Questions (Medium level)"
    }
  },
  {
    id: "jd-deshaw",
    company: "DE Shaw",
    role: "Member Technical (Software Development)",
    location: "Hyderabad, India",
    experienceLevel: "Fresher / 0-1 Years",
    rawContent: `Role: Member Technical
Company: D. E. Shaw India
Location: Hyderabad

About the Role:
The D. E. Shaw group is a global investment and technology development firm. As a Member Technical, you will design sophisticated software systems, mathematical modeling pipelines, and trading systems that execute billions in daily transactions.

Requirements:
- Exceptional algorithmic thinking and mathematical problem-solving skills.
- Deep expertise in C++, Java, or Python.
- Advanced knowledge of Computer Systems: CPU caching, memory barriers, POSIX threads, distributed storage.
- Exposure to distributed algorithms, high-frequency low-latency processing, and network sockets.
- Track record of competitive programming excellence or academic research.`,
    extractedRequirements: {
      roleTitle: "Member Technical",
      companyName: "DE Shaw",
      experience: "Campus Graduate (2025)",
      cgpaCutoff: "8.0+ CGPA",
      mustHaveSkills: [
        "Advanced Data Structures & Algorithms",
        "C++ / Modern Java",
        "Computer Architecture & Systems Internals",
        "Multi-threading & Memory Optimization",
        "Mathematics & Combinatorics"
      ],
      goodToHaveSkills: [
        "Distributed Systems",
        "Low-Latency Networking (Sockets, TCP/UDP)",
        "Competitive Programming Ranking"
      ],
      primaryDomain: "Quantitative Finance & Low-Latency Trading Technology",
      oaFormat: "HackerRank OA: 3 Advanced Algorithmic Problems + Core CS MCQs (OS, DBMS, CN)"
    }
  }
];

export const skillGapData = {
  targetCompany: "Juspay",
  targetRole: "SDE-1 Backend",
  overallReadinessScore: 74,
  matchedSkills: [
    { name: "Java (Core & OOP)", studentLevel: "Advanced", requiredLevel: "Advanced", status: "Matched" },
    { name: "Data Structures (Trees & Graphs)", studentLevel: "Advanced", requiredLevel: "Advanced", status: "Matched" },
    { name: "SQL & Query Optimization", studentLevel: "Advanced", requiredLevel: "Intermediate", status: "Exceeds" },
    { name: "RESTful API Architecture", studentLevel: "Advanced", requiredLevel: "Intermediate", status: "Exceeds" },
    { name: "Git Version Control", studentLevel: "Advanced", requiredLevel: "Intermediate", status: "Matched" },
    { name: "DBMS Internals & Indexing", studentLevel: "Advanced", requiredLevel: "Advanced", status: "Matched" }
  ],
  weakSkills: [
    { name: "Graph Dynamic Programming", studentLevel: "Intermediate", requiredLevel: "Advanced", gap: "Moderate", priority: "High" },
    { name: "Java Concurrency & Thread Pools", studentLevel: "Intermediate", requiredLevel: "Advanced", gap: "Moderate", priority: "High" },
    { name: "Low-Level Design (LLD)", studentLevel: "Intermediate", requiredLevel: "Advanced", gap: "Moderate", priority: "High" },
    { name: "Redis Distributed Caching Patterns", studentLevel: "Beginner", requiredLevel: "Intermediate", gap: "Moderate", priority: "Medium" }
  ],
  missingSkills: [
    { name: "Tree Locking Algorithm (Tree of Space)", studentLevel: "Not Found", requiredLevel: "Advanced", gap: "Critical", priority: "High" },
    { name: "Functional Programming (Haskell/PureScript)", studentLevel: "Not Found", requiredLevel: "Intermediate", gap: "Minor", priority: "Low" },
    { name: "Kafka Distributed Event Streams", studentLevel: "Not Found", requiredLevel: "Intermediate", gap: "Moderate", priority: "Medium" }
  ],
  priorityActionPlan: [
    {
      id: "p1",
      topic: "Tree of Space Locking System",
      category: "Juspay Signature Question",
      urgency: "Immediate",
      estimatedHours: 4,
      description: "Implement multi-threaded n-ary tree node locking with lock, unlock, and upgrade operations."
    },
    {
      id: "p2",
      topic: "Graph Shortest Path & Dijkstra Variations",
      category: "OA Core",
      urgency: "High",
      estimatedHours: 6,
      description: "Focus on state-based Dijkstra, 0-1 BFS, and topological sorting under strict time limits."
    },
    {
      id: "p3",
      topic: "Java Concurrency & Synchronization",
      category: "Technical Interview Round 1",
      urgency: "High",
      estimatedHours: 5,
      description: "Master ReentrantLock, ReadWriteLock, volatile keyword, synchronized blocks, and Deadlock prevention."
    },
    {
      id: "p4",
      topic: "Low-Level Design: Parking Lot & Rate Limiter",
      category: "Technical Interview Round 2",
      urgency: "Medium",
      estimatedHours: 6,
      description: "Practice object-oriented design patterns (Strategy, Factory, Singleton, Observer) with clean class diagrams."
    }
  ]
};

export const mockCompanies = [
  {
    id: "juspay",
    name: "Juspay",
    category: "FinTech / Product",
    tier: "Tier-1 Unicorn",
    location: "Bengaluru",
    role: "Software Development Engineer - 1",
    ctcRange: "₹21 - ₹27 LPA",
    preparationStatus: "In Progress",
    insightsCount: 42,
    difficulty: "Hard",
    logoText: "JP",
    themeColor: "from-blue-600 to-indigo-700",
    description: "Pioneering high-scale mobile payment infrastructure processing over 100 million transactions every day for Swiggy, Amazon, and Uber.",
    hiringProcess: [
      { step: "Round 1", name: "Online Assessment (OA)", format: "3 DSA Coding Questions (90 Mins)", focus: "Tree DP, Graphs, Trie, Custom Data Structures" },
      { step: "Round 2", name: "24-Hour Hackathon", format: "Take-Home Coding Challenge", focus: "Tree of Space Locking Algorithm (Concurrency & Scalability)" },
      { step: "Round 3", name: "Technical Interview 1", format: "Live Coding & DSA (60 Mins)", focus: "Time/Space Complexity, Java internals, Code modularity" },
      { step: "Round 4", name: "Technical Interview 2 & LLD", format: "System Design (60 Mins)", focus: "Low Level Design, Concurrency, Database indexing" },
      { step: "Round 5", name: "Founder / Cultural Fit", format: "Discussion (30 Mins)", focus: "Passion for craft, curiosity, ownership mindset" }
    ],
    oaInsights: {
      platform: "HackerEarth / Custom CodeJudge",
      duration: "90 Minutes",
      totalProblems: 3,
      typicalDistribution: [
        "1 Medium Tree or Disjoint Set Union (DSU) problem",
        "1 Hard Graph Shortest Path or Multi-source BFS",
        "1 Hard Dynamic Programming / Tree DP variation"
      ],
      cutOffEstimate: "2.5 to 3 questions with optimal time complexity",
      tips: [
        "Write clean, modular code with descriptive variable names — code readability is evaluated alongside test cases.",
        "Watch out for 10^5 constraints requiring O(N log N) or O(N) solutions.",
        "Master the 'Tree of Space' problem beforehand as it frequently appears in either Round 1 or Round 2."
      ]
    },
    interviewInsights: {
      keyAttributes: ["Algorithmic depth", "Curiosity about programming paradigms", "Deep knowledge of language internals"],
      frequentTopics: [
        { name: "Tree Locking & Concurrency", percentage: 92 },
        { name: "Graph Algorithms & Shortest Path", percentage: 88 },
        { name: "Dynamic Programming on Trees", percentage: 84 },
        { name: "Java Memory Model & Thread Safety", percentage: 76 },
        { name: "Low-Level Design Patterns", percentage: 70 }
      ],
      pastStudentTips: "They value fundamental clarity over memorized syntax. Be prepared to explain why you chose a specific data structure and write production-grade code on a shared whiteboard or editor."
    }
  },
  {
    id: "deshaw",
    name: "DE Shaw",
    category: "Quantitative / FinTech",
    tier: "Super Dream",
    location: "Hyderabad / Bengaluru",
    role: "Member Technical",
    ctcRange: "₹35 - ₹52 LPA",
    preparationStatus: "Not Started",
    insightsCount: 38,
    difficulty: "Very Hard",
    logoText: "DES",
    themeColor: "from-slate-800 to-indigo-950",
    description: "Global investment firm recognized for pioneering quantitative trading, cutting-edge distributed computing, and mathematical algorithmic modeling.",
    hiringProcess: [
      { step: "Round 1", name: "Online Coding Assessment", format: "3 Algorithmic Problems + 14 CS MCQs", focus: "Advanced Algorithms, OS, DBMS, Networks" },
      { step: "Round 2", name: "Technical Interview 1", format: "DSA Deep Dive (60 Mins)", focus: "Segment Trees, Hard Dynamic Programming, Graphs" },
      { step: "Round 3", name: "Technical Interview 2", format: "Systems & Architecture (60 Mins)", focus: "OS Internals, Memory Management, CPU Caches" },
      { step: "Round 4", name: "Director / HR Round", format: "Cultural & Strategic Fit", focus: "Problem solving attitude, ethics, collaboration" }
    ],
    oaInsights: {
      platform: "HackerRank",
      duration: "105 Minutes",
      totalProblems: "3 Coding + 14 Core MCQs",
      cutOffEstimate: "All MCQs + at least 2.5 coding problems solved fully"
    }
  },
  {
    id: "schneider",
    name: "Schneider Electric",
    category: "Energy Tech / Global Enterprise",
    tier: "Dream Tier",
    location: "Bengaluru",
    role: "Graduate Software Engineer (R&D)",
    ctcRange: "₹12 - ₹16 LPA",
    preparationStatus: "Not Started",
    insightsCount: 26,
    difficulty: "Medium",
    logoText: "SE",
    themeColor: "from-emerald-600 to-teal-800",
    description: "Global specialist in energy management and digital automation, building IoT platforms, smart grid software, and industrial cloud platforms.",
    hiringProcess: [
      { step: "Round 1", name: "Aptitude + Technical OA", format: "Aptitude, Domain MCQs + 2 Coding Qs", focus: "DSA basics, OOP, C++/Java, Logical reasoning" },
      { step: "Round 2", name: "Technical Interview", format: "Live Discussion (45 Mins)", focus: "Projects, OOP concepts, DBMS, Basic DSA" },
      { step: "Round 3", name: "Managerial & HR Round", format: "Behavioral (30 Mins)", focus: "Culture, teamwork, adaptability" }
    ],
    oaInsights: {
      platform: "CoCubes / Wheebox",
      duration: "90 Minutes",
      totalProblems: "60 MCQs + 2 Medium Coding"
    }
  },
  {
    id: "capgemini",
    name: "Capgemini",
    category: "IT Services / Consulting",
    tier: "Core / Regular",
    location: "Pan India",
    role: "Senior Analyst / Exceller Track",
    ctcRange: "₹7.5 - ₹10 LPA",
    preparationStatus: "Not Started",
    insightsCount: 31,
    difficulty: "Medium",
    logoText: "CAP",
    themeColor: "from-sky-600 to-blue-800",
    description: "Multinational consulting, technology services, and digital transformation powerhouse operating in over 50 countries.",
    hiringProcess: [
      { step: "Round 1", name: "Exceller Assessment", format: "Technical MCQs + 2 Coding", focus: "Data structures, Pseudo-code, Aptitude" },
      { step: "Round 2", name: "Technical Interview", format: "Core CS & Projects (30 Mins)", focus: "SQL, Java/Python basics, Final year project" },
      { step: "Round 3", name: "HR Interview", format: "Behavioral (15 Mins)", focus: "Willingness to relocate, communication" }
    ],
    oaInsights: {
      platform: "Aon / CoCubes",
      duration: "100 Minutes",
      totalProblems: "Pseudocode, Verbal, 2 Coding"
    }
  },
  {
    id: "tcs",
    name: "TCS",
    category: "IT Services / Enterprise",
    tier: "Digital Track",
    location: "Pan India",
    role: "Digital Software Engineer",
    ctcRange: "₹7 - ₹9 LPA",
    preparationStatus: "Ready",
    insightsCount: 45,
    difficulty: "Medium",
    logoText: "TCS",
    themeColor: "from-purple-700 to-indigo-900",
    description: "One of the largest global IT consultancies with the Digital cadence offering high-impact roles in AI, cloud modernization, and software engineering.",
    hiringProcess: [
      { step: "Round 1", name: "TCS NQT Digital", format: "Cognitive + Advanced Coding (120 Mins)", focus: "Advanced Quant, 2 Coding Problems (Medium)" },
      { step: "Round 2", name: "Combined Tech + MR + HR", format: "Panel Interview (45 Mins)", focus: "Core CS, DBMS, Coding, Scenario questions" }
    ],
    oaInsights: {
      platform: "TCS iON",
      duration: "120 Minutes",
      totalProblems: "Advanced Quantitative + 2 Coding Problems"
    }
  },
  {
    id: "infosys",
    name: "Infosys",
    category: "IT Services / Consulting",
    tier: "Specialist Programmer (SP)",
    location: "Pan India",
    role: "Specialist Programmer / DSE",
    ctcRange: "₹9.5 - ₹11 LPA",
    preparationStatus: "Not Started",
    insightsCount: 29,
    difficulty: "Medium-Hard",
    logoText: "INF",
    themeColor: "from-blue-500 to-indigo-600",
    description: "Global leader in next-generation digital services, offering the elite Specialist Programmer track focusing on high-level competitive programming.",
    hiringProcess: [
      { step: "Round 1", name: "HackWithInfy / SP OA", format: "3 Hard Coding Problems (180 Mins)", focus: "Dynamic Programming, Trees, Greedy, Graph algorithms" },
      { step: "Round 2", name: "Technical Interview", format: "Deep DSA & Architecture (45 Mins)", focus: "Optimization, Live problem solving, OOP" },
      { step: "Round 3", name: "HR Discussion", format: "Fitment (15 Mins)", focus: "Role orientation and career goals" }
    ],
    oaInsights: {
      platform: "HackerEarth",
      duration: "180 Minutes",
      totalProblems: "3 Coding Problems (1 Easy, 1 Medium, 1 Hard)"
    }
  }
];

export const preparationPlans = [
  {
    id: "plan-juspay-15",
    title: "Juspay SDE-1 15-Day Sprint",
    company: "Juspay",
    role: "SDE-1 (Backend)",
    durationDays: 15,
    currentDay: 6,
    progressPercentage: 40,
    status: "Active",
    startDate: "Sep 30, 2025",
    targetDate: "Oct 15, 2025",
    totalTasks: 45,
    completedTasks: 18,
    dailyRoadmap: [
      {
        day: 1,
        title: "Tree Fundamentals & Tree Traversals",
        phase: "Phase 1: DSA Core",
        completed: true,
        topics: ["Binary Trees", "Binary Search Trees", "Morris Traversal"],
        tasks: [
          { id: "t1-1", title: "Review Lowest Common Ancestor (LCA) in BST & BT", completed: true, type: "concept" },
          { id: "t1-2", title: "Solve Binary Tree Maximum Path Sum", completed: true, type: "problem", link: "LeetCode 124" },
          { id: "t1-3", title: "Solve Diameter of Binary Tree", completed: true, type: "problem", link: "LeetCode 543" }
        ]
      },
      {
        day: 2,
        title: "Dynamic Programming on Trees",
        phase: "Phase 1: DSA Core",
        completed: true,
        topics: ["Tree DP", "Rerooting DP", "Independent Sets"],
        tasks: [
          { id: "t2-1", title: "Understand Tree DP state transitions with subtree sizes", completed: true, type: "concept" },
          { id: "t2-2", title: "Solve House Robber III (Robbery on Trees)", completed: true, type: "problem", link: "LeetCode 337" },
          { id: "t2-3", title: "Solve Sum of Distances in Tree (Rerooting technique)", completed: true, type: "problem", link: "LeetCode 834" }
        ]
      },
      {
        day: 3,
        title: "Disjoint Set Union & Graph Modeling",
        phase: "Phase 1: DSA Core",
        completed: true,
        topics: ["Union-Find with Rank & Path Compression", "Cycle Detection"],
        tasks: [
          { id: "t3-1", title: "Implement DisjointSet template with rank & size optimization", completed: true, type: "concept" },
          { id: "t3-2", title: "Solve Redundant Connection & Graph Valid Tree", completed: true, type: "problem", link: "LeetCode 684" },
          { id: "t3-3", title: "Solve Number of Operations to Make Network Connected", completed: true, type: "problem", link: "LeetCode 1319" }
        ]
      },
      {
        day: 4,
        title: "Shortest Paths: Dijkstra & 0-1 BFS",
        phase: "Phase 1: DSA Core",
        completed: true,
        topics: ["PriorityQueue Dijkstra", "State-based Dijkstra", "Bidirectional BFS"],
        tasks: [
          { id: "t4-1", title: "Study time complexity of Dijkstra with Adjacency List + Min-Heap", completed: true, type: "concept" },
          { id: "t4-2", title: "Solve Network Delay Time", completed: true, type: "problem", link: "LeetCode 743" },
          { id: "t4-3", title: "Solve Path with Maximum Probability", completed: true, type: "problem", link: "LeetCode 1514" }
        ]
      },
      {
        day: 5,
        title: "Topological Sort & Cycle Detection in Directed Graphs",
        phase: "Phase 1: DSA Core",
        completed: true,
        topics: ["Kahn's Algorithm", "DFS with 3-color state", "Course Schedule"],
        tasks: [
          { id: "t5-1", title: "Review in-degree tracking and queue-based topological ordering", completed: true, type: "concept" },
          { id: "t5-2", title: "Solve Course Schedule II", completed: true, type: "problem", link: "LeetCode 210" },
          { id: "t5-3", title: "Solve Alien Dictionary (Lexicographical ordering)", completed: true, type: "problem", link: "LeetCode 269" }
        ]
      },
      {
        day: 6,
        title: "Juspay Signature: Tree of Space (Node Locking)",
        phase: "Phase 2: Company Special",
        completed: false,
        isCurrent: true,
        topics: ["N-ary Tree Modeling", "Lock / Unlock / Upgrade Methods", "Ancestor/Descendant state"],
        tasks: [
          { id: "t6-1", title: "Understand Tree of Space problem statement and constraints", completed: true, type: "concept" },
          { id: "t6-2", title: "Implement lock(node, uid) and unlock(node, uid) in O(log N)", completed: true, type: "problem" },
          { id: "t6-3", title: "Implement upgradeLock(node, uid) with descendant validation", completed: false, type: "problem" }
        ]
      },
      {
        day: 7,
        title: "Tree of Space Multi-threaded Synchronization",
        phase: "Phase 2: Company Special",
        completed: false,
        topics: ["Thread Safety", "Fine-Grained Node Locks", "Deadlock Avoidance"],
        tasks: [
          { id: "t7-1", title: "Add ReentrantLock to tree nodes for concurrent operations", completed: false, type: "concept" },
          { id: "t7-2", title: "Handle concurrent upgradeLock without race conditions", completed: false, type: "problem" },
          { id: "t7-3", title: "Benchmark performance with 10 concurrent worker threads", completed: false, type: "problem" }
        ]
      },
      {
        day: 8,
        title: "Java Concurrency & Memory Model",
        phase: "Phase 3: Core CS Deep-Dive",
        completed: false,
        topics: ["Volatile", "Synchronized blocks", "Thread Pools & Executors", "ConcurrentHashMap"],
        tasks: [
          { id: "t8-1", title: "Study Java Memory Model (Happens-Before guarantee)", completed: false, type: "concept" },
          { id: "t8-2", title: "Implement Producer-Consumer using BlockingQueue and wait/notify", completed: false, type: "problem" },
          { id: "t8-3", title: "Review Deadlock detection and prevention strategies", completed: false, type: "concept" }
        ]
      },
      {
        day: 9,
        title: "Operating Systems: Processes, Threads & Deadlocks",
        phase: "Phase 3: Core CS Deep-Dive",
        completed: false,
        topics: ["Context Switching", "Semaphores vs Mutex", "Banker's Algorithm", "Virtual Memory"],
        tasks: [
          { id: "t9-1", title: "Revise critical section problem and Peterson's algorithm", completed: false, type: "concept" },
          { id: "t9-2", title: "Practice 15 OS placement MCQs on Paging & TLB cache hits", completed: false, type: "problem" },
          { id: "t9-3", title: "Explain Reader-Writer problem and starvation avoidance", completed: false, type: "concept" }
        ]
      },
      {
        day: 10,
        title: "Database Indexing & Transaction Isolation Levels",
        phase: "Phase 3: Core CS Deep-Dive",
        completed: false,
        topics: ["B+ Trees", "Clustered vs Non-Clustered Indexes", "ACID", "Dirty/Phantom Reads"],
        tasks: [
          { id: "t10-1", title: "Learn B+ Tree structure and why DBs use B+ Trees over B-Trees", completed: false, type: "concept" },
          { id: "t10-2", title: "Compare Read Committed vs Repeatable Read vs Serializable", completed: false, type: "concept" },
          { id: "t10-3", title: "Analyze EXPLAIN ANALYZE on complex multi-join SQL query", completed: false, type: "problem" }
        ]
      },
      {
        day: 11,
        title: "Low-Level Design: Parking Lot & Rate Limiter",
        phase: "Phase 4: Design & Architecture",
        completed: false,
        topics: ["Object-Oriented Design", "SOLID Principles", "Design Patterns"],
        tasks: [
          { id: "t11-1", title: "Design clean class diagram for Parking Lot with multiple vehicle types", completed: false, type: "problem" },
          { id: "t11-2", title: "Implement Token Bucket / Leaky Bucket rate limiter in Java", completed: false, type: "problem" },
          { id: "t11-3", title: "Practice Factory and Strategy design patterns with unit tests", completed: false, type: "concept" }
        ]
      },
      {
        day: 12,
        title: "Distributed Caching with Redis & High-Throughput APIs",
        phase: "Phase 4: Design & Architecture",
        completed: false,
        topics: ["Cache Invalidation", "Cache Aside", "Write-Through", "Cache Penetration/Stampede"],
        tasks: [
          { id: "t12-1", title: "Study Redis eviction policies: LRU, LFU, TTL expiration", completed: false, type: "concept" },
          { id: "t12-2", title: "Design idempotent payment webhook handling service", completed: false, type: "problem" },
          { id: "t12-3", title: "Review Redlock distributed locking mechanism", completed: false, type: "concept" }
        ]
      },
      {
        day: 13,
        title: "Juspay Full Mock OA Simulation (90 Mins)",
        phase: "Phase 5: Full Mock Drills",
        completed: false,
        topics: ["Timed Assessment", "HackerEarth Environment", "Edge Case Testing"],
        tasks: [
          { id: "t13-1", title: "Attempt 3-question timed mock test under strict 90 min timer", completed: false, type: "problem" },
          { id: "t13-2", title: "Analyze failed test cases and time limit exceeded (TLE) errors", completed: false, type: "concept" }
        ]
      },
      {
        day: 14,
        title: "Live Technical Mock Interview Simulation",
        phase: "Phase 5: Full Mock Drills",
        completed: false,
        topics: ["Verbalizing Thought Process", "Complexity Proofs", "Behavioral Leadership"],
        tasks: [
          { id: "t14-1", title: "Complete AI Mock Interview on Graph DP & Concurrency", completed: false, type: "problem" },
          { id: "t14-2", title: "Review feedback on communication clarity and code structure", completed: false, type: "concept" }
        ]
      },
      {
        day: 15,
        title: "Final Review & Behavioral / Culture Prep",
        phase: "Phase 5: Full Mock Drills",
        completed: false,
        topics: ["STAR Method", "Juspay Engineering Culture", "Confidence & Rest"],
        tasks: [
          { id: "t15-1", title: "Prepare 4 STAR stories for leadership and conflict resolution", completed: false, type: "concept" },
          { id: "t15-2", title: "Quick revision of all key formulas, time complexities, and templates", completed: false, type: "concept" },
          { id: "t15-3", title: "Final checklist: Code editor setups, resume printouts, mindset alignment", completed: false, type: "concept" }
        ]
      }
    ]
  }
];

export const mockInterviewQuestions = [
  {
    id: "q-1",
    category: "Technical DSA",
    company: "Juspay",
    role: "SDE-1",
    difficulty: "Medium-Hard",
    title: "Maximum Weight Node in a Directed Graph",
    prompt: `You are given a directed graph with N nodes numbered from 0 to N-1, where each node has at most one outgoing edge. The graph is represented by an array 'edges' where edges[i] is the target of node i (-1 if no outgoing edge).

The weight of a node is defined as the sum of all node indices that point directly to it.
Find the node with the maximum weight. If multiple nodes have the same maximum weight, return the one with the highest index. If no node has an incoming edge, return -1.

Example:
Input: N = 4, edges = [2, 0, -1, 2]
Output: 2
Explanation: Node 0 points to 2, Node 3 points to 2. Weight of Node 2 = 0 + 3 = 3.

Write an optimal solution with time and space complexity explanation.`,
    hints: [
      "Notice that you only need to calculate the in-degree sum for each node.",
      "An array of size N can accumulate the weights in a single pass O(N).",
      "Pay attention to the tie-breaking condition (highest node index)."
    ],
    sampleCodeTemplate: `class Solution {
    public int maxWeightCell(int N, int[] edges) {
        // Write your solution here
        
    }
}`,
    modelAnswer: `Time Complexity: O(N)
Space Complexity: O(N)

We create an array 'weight' of size N initialized to 0. We iterate through the edges array from index i = 0 to N-1. If edges[i] != -1, we add i to weight[edges[i]].
After populating, we iterate through the weight array to find the maximum weight, breaking ties with the larger index.`,
    evaluationCriteria: {
      technicalAccuracy: 88,
      communication: 82,
      completeness: 85,
      overallScore: 85,
      strengths: [
        "Correctly recognized the O(N) linear time approach without building unnecessary adjacency lists.",
        "Accurately handled the tie-breaking condition favoring the maximum index.",
        "Included edge case handling for -1 edges."
      ],
      areasForImprovement: [
        "Mention memory constraints when N reaches 10^6.",
        "Explicitly write unit tests for disconnected nodes."
      ]
    }
  },
  {
    id: "q-2",
    category: "System Design & Concurrency",
    company: "Juspay",
    role: "SDE-1",
    difficulty: "Hard",
    title: "Design a High-Throughput Thread-Safe Rate Limiter",
    prompt: `Design a rate limiting mechanism in Java for a payment processing gateway that allows a maximum of R requests per window of T milliseconds per API client (identified by clientId).

Requirements:
1. Low latency: Checking whether a request is allowed should take under 1ms.
2. Thread safety: Hundreds of concurrent worker threads may invoke the limiter simultaneously.
3. Memory efficiency: Expire idle clients who haven't made requests in the past hour.

Explain your choice between Token Bucket, Leaky Bucket, and Sliding Window Log algorithms, and write the concurrency locking approach.`,
    hints: [
      "Consider using the Token Bucket algorithm for its O(1) time and space complexity per client.",
      "Use AtomicLong or ReentrantLock to avoid global locks that choke concurrency.",
      "ConcurrentHashMap can store client buckets efficiently."
    ],
    sampleCodeTemplate: `public class TokenBucketRateLimiter {
    // Implement token bucket state and allowRequest(String clientId)
}`,
    modelAnswer: `Token Bucket is ideal because it allows burst handling while enforcing strict sustained rate with O(1) time and memory overhead.
Use ConcurrentHashMap<String, ClientBucket> with computeIfAbsent. Inside ClientBucket, use AtomicLong for tokens and timestamp or synchronized block with lazy refill calculations based on elapsedTime.`,
    evaluationCriteria: {
      technicalAccuracy: 84,
      communication: 80,
      completeness: 82,
      overallScore: 82,
      strengths: [
        "Clear justification of Token Bucket over Sliding Window Log due to minimal memory footprint.",
        "Utilized lock striping / per-client locks rather than a global bottleneck."
      ],
      areasForImprovement: [
        "Elaborate on how memory eviction would work for millions of dormant client keys."
      ]
    }
  },
  {
    id: "q-3",
    category: "Core CS & OS",
    company: "Juspay",
    role: "SDE-1",
    difficulty: "Medium",
    title: "Explain Deadlocks, Prevention Strategies, and the Banker's Algorithm",
    prompt: `1. What are the four necessary and sufficient Coffman conditions for a deadlock to occur?
2. Explain two real-world strategies for breaking one of these conditions in a multi-threaded banking application.
3. Differentiate between Deadlock Prevention, Deadlock Avoidance, and Deadlock Detection.`,
    hints: [
      "Coffman conditions: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.",
      "Lock ordering (hierarchical locking) eliminates Circular Wait.",
      "Try-lock with timeout breaks Hold and Wait or No Preemption."
    ],
    sampleCodeTemplate: `// Discuss Coffman conditions and demonstrate lock ordering code snippet`,
    modelAnswer: `The 4 Coffman conditions are:
1. Mutual Exclusion
2. Hold and Wait
3. No Preemption
4. Circular Wait

Breaking Circular Wait is the standard industrial approach: establish a global ordering on resource IDs (e.g. acquire locks in increasing account ID order: lock(min(acc1, acc2)) followed by lock(max(acc1, acc2))).
Alternatively, breaking Hold and Wait can be done using tryLock with timeouts.`,
    evaluationCriteria: {
      technicalAccuracy: 90,
      communication: 86,
      completeness: 88,
      overallScore: 88,
      strengths: [
        "Accurately enumerated all 4 Coffman conditions.",
        "Gave the canonical account-transfer lock ordering example."
      ],
      areasForImprovement: [
        "Provide a brief mention of the O(m * n^2) complexity of Banker's Algorithm."
      ]
    }
  }
];

export const userNotificationPreferences = {
  prepReminders: true,
  dailyStreakAlerts: true,
  companyUpdates: true,
  mockInterviewFeedback: true,
  weeklyDigest: false
};
