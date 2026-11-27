import { parseSelectionRounds, parseRequiredSkills } from './placementDataset.js';

/**
 * Flatten resume skillsByCategory into a normalized array of skill names
 */
function extractStudentSkills(resumeDoc) {
  if (!resumeDoc || !resumeDoc.skillsByCategory) return [];
  const skills = [];
  for (const category of Object.values(resumeDoc.skillsByCategory)) {
    if (Array.isArray(category)) {
      for (const item of category) {
        if (item?.name) skills.push(item.name.trim());
      }
    }
  }
  return [...new Set(skills)];
}

/**
 * Classify the company role domain from actual JD, role title, and required skills
 */
function detectRoleDomain(record) {
  const text = `${record.company_name || ''} ${record.role_name || ''} ${record.required_skills || ''} ${record.job_description || ''} ${record.selection_process || ''}`.toLowerCase();

  if (/\bsre\b|reliability|devops|cloud|linux|networking|kubernetes|docker|infrastructure|platform engineer/i.test(text)) {
    return 'sre_cloud';
  }
  if (/data analyst|business analyst|analytics|tableau|power bi|machine learning|data science|data engineer|patent analyst|finance/i.test(text)) {
    return 'data_analytics';
  }
  if (/electrical|mechanical|civil|embedded|vlsi|verilog|instrumentation|manufacturing|plc|autocad|hardware|core engineer/i.test(text) && !/full stack|frontend|react|node\.js/i.test(text)) {
    return 'core_engineering';
  }
  if (/aptitude|automata|genc|verbal|logical reasoning|business development|sales|operations|account executive|management trainee/i.test(text)) {
    return 'enterprise_aptitude';
  }
  return 'software_engineering';
}

const DOMAIN_CONFIG = {
  sre_cloud: {
    label: 'SRE, Cloud & Systems Reliability',
    dsaTracks: [
      'Arrays, HashMaps & Log-Parsing String Manipulation',
      'Trees, Graphs & Network Topology Traversal (BFS/DFS)',
      'Concurrency, Rate Limiting & Priority Queues (Heaps)',
      'System Troubleshooting, Shell Scripting & Automation',
      'Distributed Systems Failure Analysis & Caching',
    ],
    coreSubjects: [
      'Linux Internals (Processes, Signals, File Descriptors, grep/awk/sed)',
      'Computer Networking (TCP/IP, DNS, HTTP/TLS, Load Balancers, Subnetting)',
      'OS Concurrency, Virtual Memory, Deadlocks & Containerization',
      'Cloud Architecture, Monitoring, SLAs/SLIs/SLOs & Incident Response',
    ],
  },
  data_analytics: {
    label: 'Data Engineering & Analytics',
    dsaTracks: [
      'SQL Joins, Window Functions & Query Optimization',
      'Python Data Wrangling (Arrays, Dictionaries, Pandas Patterns)',
      'Probability, Statistics & Hypothesis Testing Problems',
      'Case Study Structuring & Business Metric Decomposition',
      'Data Modeling, ETL Pipelines & Schema Design',
    ],
    coreSubjects: [
      'Relational Database Design, Normalization & Indexing',
      'Exploratory Data Analysis, KPIs & Visualization Storytelling',
      'Statistical Inference, Regression & A/B Testing Fundamentals',
      'Business Acumen, Guesstimates & Domain Case Studies',
    ],
  },
  core_engineering: {
    label: 'Core Engineering & Domain Systems',
    dsaTracks: [
      'Quantitative Aptitude, Engineering Mathematics & Numerical Accuracy',
      'Core Discipline Problem Solving & Circuit/System Analysis',
      'Basic Programming Logic (C/Python) & Control Flow Tracing',
      'Design Calculations, Standards & Safety/Quality Case Studies',
      'Technical Drawing / Instrumentation / Embedded Firmware Logic',
    ],
    coreSubjects: [
      'Core Branch Fundamentals (Machines/Power/Thermodynamics/Circuits per JD)',
      'Applied Engineering Measurements, Testing & Quality Control',
      'Industrial Processes, Control Systems & Practical Troubleshooting',
      'Project Defense, Engineering Design Trade-offs & Technical Viva',
    ],
  },
  enterprise_aptitude: {
    label: 'Enterprise Technology & Structured Assessments',
    dsaTracks: [
      'Quantitative Aptitude (Percentages, Probability, Time-Speed, Permutations)',
      'Logical Reasoning, Puzzles & Verbal Comprehension Drills',
      'Code Debugging (Automata Fix) & Edge-Case Tracing',
      'Foundational DSA: Arrays, Strings, Sorting & Two-Pointers',
      'Timed Multi-Section Coding (Stage 1 Basic + Stage 2 Intermediate)',
    ],
    coreSubjects: [
      'Object-Oriented Programming (Inheritance, Polymorphism, Abstraction)',
      'DBMS Fundamentals (SQL Queries, ACID Properties, Joins)',
      'SDLC, Agile Methodologies & Software Testing Basics',
      'Communication Clarity, Behavioral Alignment & Right-Attitude Drills',
    ],
  },
  software_engineering: {
    label: 'Software & Full-Stack Engineering',
    dsaTracks: [
      'Arrays, Sliding Window, Prefix Sums & HashMaps',
      'Linked Lists, Stacks, Queues & Monotonic Patterns',
      'Binary Search, Recursion, Trees & BST Algorithms',
      'Graphs (BFS/DFS/Shortest Path) & Dynamic Programming Foundations',
      'Greedy Algorithms, Heaps & Timed OA Mixed Problem Sets',
    ],
    coreSubjects: [
      'Object-Oriented Design (SOLID, Design Patterns & LLD)',
      'Database Management Systems (Indexing, Transactions, SQL Tuning)',
      'Operating Systems (Threads, Locks, Memory Management) & Networking',
      'Web/API Architecture, REST Principles & Scalable System Design',
    ],
  },
};

function levelMultiplier(level) {
  if (level === 'Beginner') return { hoursOffset: 0.5, difficulty: 'Easy-Medium', problemCount: 3 };
  if (level === 'Advanced') return { hoursOffset: -0.25, difficulty: 'Medium-Hard', problemCount: 5 };
  return { hoursOffset: 0, difficulty: 'Medium', problemCount: 4 };
}

/**
 * Generate a personalized 7-day or 15-day company-specific preparation sprint
 */
export function generatePersonalizedSprint({
  record,
  user,
  resume,
  skillGap,
  durationDays = 15,
  level = 'Intermediate',
}) {
  const daysCount = Number(durationDays) === 7 ? 7 : 15;
  const companyName = record.company_name;
  const roleName = record.role_name;
  const rounds = parseSelectionRounds(record.selection_process);
  const companyRequiredSkills = parseRequiredSkills(record.required_skills, record.job_description);
  const studentSkills = extractStudentSkills(resume);
  const domainKey = detectRoleDomain(record);
  const domain = DOMAIN_CONFIG[domainKey];
  const lvl = levelMultiplier(level);

  // Merge missing skills from latest SkillGap analysis (if relevant) + company JD comparison
  const studentLower = new Set(studentSkills.map((s) => s.toLowerCase()));
  const matchedSkills = [];
  const missingSkills = [];

  for (const reqSkill of companyRequiredSkills) {
    if (studentLower.has(reqSkill.toLowerCase())) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  }

  // Augment missing skills from user's latest SkillGap document if present
  if (skillGap && Array.isArray(skillGap.missingCriticalSkills)) {
    for (const ms of skillGap.missingCriticalSkills) {
      if (ms?.name && !missingSkills.some((x) => x.toLowerCase() === ms.name.toLowerCase()) && !studentLower.has(ms.name.toLowerCase())) {
        missingSkills.push(ms.name);
      }
    }
  }

  // Ensure we always have concrete focus topics even for abbreviated JDs
  const gapFocusPool = missingSkills.length > 0
    ? missingSkills
    : (companyRequiredSkills.length > 0 ? companyRequiredSkills : [domain.coreSubjects[0].split('(')[0].trim()]);

  const studentStrongPool = matchedSkills.length > 0
    ? matchedSkills
    : (studentSkills.length > 0 ? studentSkills.slice(0, 5) : ['Core Programming']);

  const round1 = rounds[0] || `Round 1: ${companyName} Online Assessment / Screening Test`;
  const round2 = rounds[1] || `Round 2: ${companyName} Technical Evaluation (${roleName})`;
  const round3 = rounds[2] || `Round 3: ${companyName} Managerial & HR Interview`;

  const dailyRoadmap = [];

  for (let d = 1; d <= daysCount; d++) {
    const progressRatio = d / daysCount;
    const dsaTrack = domain.dsaTracks[(d - 1) % domain.dsaTracks.length];
    const coreSubj = domain.coreSubjects[(d - 1) % domain.coreSubjects.length];
    const focusGap = gapFocusPool[(d - 1) % gapFocusPool.length];
    const strongSkill = studentStrongPool[(d - 1) % studentStrongPool.length];

    let phase = '';
    let title = '';
    let learningObjectives = '';
    let companySpecificPrep = '';
    let dsaPractice = '';
    let exercises = [];
    let completionCriteria = '';
    let topics = [];
    let tasks = [];
    let baseHours = daysCount === 7 ? 4.5 : 3.25;

    if (d === 1) {
      // Day 1: Diagnostic + Eligibility & Round 1 Blueprint
      phase = 'Phase 1: Company Alignment & Diagnostic';
      title = `${companyName} ${roleName} Blueprint & Gap Audit`;
      learningObjectives = `Map ${companyName}'s exact hiring stages (${rounds.length || 3} rounds), close immediate eligibility/resume gaps, and benchmark baseline readiness in ${focusGap}.`;
      dsaPractice = `Solve ${lvl.problemCount} ${lvl.difficulty} warm-up problems on ${dsaTrack}.`;
      companySpecificPrep = `Dissect ${companyName} official requirements (PDF pp. ${record.page_start || '?'}-${record.page_end || '?'}): ${round1}. Align resume bullets highlighting ${strongSkill}.`;
      topics = [companyName, focusGap, strongSkill, 'OA Pattern'];
      exercises = [
        `Audit resume against ${companyName} JD skills (${companyRequiredSkills.slice(0, 4).join(', ') || domain.label})`,
        `45-min timed baseline test on ${dsaTrack}`,
        `Document target checklist for ${round1}`,
      ];
      completionCriteria = `Resume tailored for ${roleName}, baseline diagnostic scored, and ${focusGap} study notes initialized.`;
      tasks = [
        {
          id: `d${d}-t1`,
          title: `Review ${companyName} JD, eligibility (${record.academic_requirements ? record.academic_requirements.slice(0, 65).replace(/\n/g, ' ') : 'standard criteria'}) & align resume keywords`,
          type: 'theory',
          estimatedMinutes: 45,
          link: `PDF pp. ${record.page_start || 1}-${record.page_end || 1}`,
          completed: false,
        },
        {
          id: `d${d}-t2`,
          title: `Diagnostic drill: ${lvl.problemCount} ${lvl.difficulty} problems in ${dsaTrack}`,
          type: 'problem',
          estimatedMinutes: 75,
          link: `${domain.label}`,
          completed: false,
        },
        {
          id: `d${d}-t3`,
          title: `Skill-Gap Kickoff: Fundamentals & architecture of ${focusGap} (missing/priority skill)`,
          type: 'theory',
          estimatedMinutes: 60,
          link: `Gap Priority #1`,
          completed: false,
        },
      ];
    } else if (progressRatio <= 0.45) {
      // Early Phase: Missing Skill Remediation + Core DSA / Domain Mastery
      phase = 'Phase 2: Skill-Gap Remediation & Core Mastery';
      title = `Closing "${focusGap}" Gap + ${dsaTrack.split('&')[0].trim()}`;
      learningObjectives = `Build hands-on proficiency in ${focusGap} required for ${roleName} while sharpening speed on ${dsaTrack}.`;
      dsaPractice = `Complete ${lvl.problemCount} timed ${lvl.difficulty} problems focusing on ${dsaTrack} with complexity proofs.`;
      companySpecificPrep = `Practice ${companyName}-style screening questions tied to ${round1} and apply ${focusGap} to a realistic ${roleName} scenario.`;
      topics = [focusGap, dsaTrack.split(',')[0].trim(), coreSubj.split('(')[0].trim()];
      exercises = [
        `Hands-on mini-lab / implementation exercise using ${focusGap}`,
        `Solve ${lvl.problemCount} problems on ${dsaTrack} without hints`,
        `Summarize 10 rapid-fire Q&As on ${coreSubj.split('(')[0].trim()}`,
      ];
      completionCriteria = `Pass >=80% test cases on ${dsaTrack} set and complete working ${focusGap} exercise.`;
      tasks = [
        {
          id: `d${d}-t1`,
          title: `Deep-Dive Gap Remediation: Study & implement core concepts of ${focusGap}`,
          type: 'theory',
          estimatedMinutes: 60,
          link: `${companyName} Requirement`,
          completed: false,
        },
        {
          id: `d${d}-t2`,
          title: `Practice ${lvl.problemCount} ${lvl.difficulty} problems: ${dsaTrack}`,
          type: 'problem',
          estimatedMinutes: 90,
          link: `${level} Track`,
          completed: false,
        },
        {
          id: `d${d}-t3`,
          title: `Core Concept Check: ${coreSubj}`,
          type: 'revision',
          estimatedMinutes: 45,
          link: `${domain.label}`,
          completed: false,
        },
      ];
    } else if (progressRatio <= 0.78) {
      // Mid-Late Phase: Round 2 Technical Depth + Project Defense + Applied Challenges
      phase = 'Phase 3: Technical Rounds & Company-Specific Depth';
      title = `${companyName} Round 2 Prep: ${coreSubj.split('(')[0].trim()} & ${focusGap}`;
      learningObjectives = `Prepare for ${companyName}'s technical evaluation (${round2.slice(0, 75)}) by combining ${strongSkill} project mastery with ${focusGap}.`;
      dsaPractice = `Timed 60-minute mixed set (${lvl.difficulty}): ${dsaTrack} under OA time constraints.`;
      companySpecificPrep = `Simulate ${round2}. Prepare deep-dive architecture walkthrough of your ${resume?.projects?.[0]?.title || strongSkill + ' project'} relevant to ${roleName}.`;
      topics = [coreSubj.split('(')[0].trim(), focusGap, strongSkill, 'Technical Round'];
      exercises = [
        `60-min timed simulation matching ${companyName} Round 1/2 format`,
        `Whiteboard walkthrough of ${coreSubj.split('(')[0].trim()} trade-offs`,
        `Defend ${strongSkill} design decisions against 5 follow-up probes`,
      ];
      completionCriteria = `Complete 60-min simulation within time limit and articulate clear trade-offs for ${coreSubj.split('(')[0].trim()}.`;
      tasks = [
        {
          id: `d${d}-t1`,
          title: `${companyName} Round Focus: Drill questions aligned to "${round2.slice(0, 70)}"`,
          type: 'assessment',
          estimatedMinutes: 60,
          link: `Round 2 Focus`,
          completed: false,
        },
        {
          id: `d${d}-t2`,
          title: `Timed ${lvl.difficulty} Problem Solving: ${dsaTrack}`,
          type: 'problem',
          estimatedMinutes: 75,
          link: `Timed OA`,
          completed: false,
        },
        {
          id: `d${d}-t3`,
          title: `Project & Core Defense: Connect ${strongSkill} + ${focusGap} to ${roleName} responsibilities`,
          type: 'interview',
          estimatedMinutes: 50,
          link: `${roleName}`,
          completed: false,
        },
      ];
    } else if (d < daysCount) {
      // Pre-Final Days: Full Timed Mock Assessment & Error Log Consolidation
      phase = 'Phase 4: Full Mock Simulation & Weakness Patching';
      title = `${companyName} Full-Length Mock OA & Error Review`;
      learningObjectives = `Replicate real ${companyName} assessment pressure end-to-end and eliminate recurring mistakes in ${missingSkills.slice(0, 2).join(' & ') || focusGap}.`;
      dsaPractice = `Full 90-minute proctored mock test covering ${domain.dsaTracks.slice(0, 2).join(' + ')}.`;
      companySpecificPrep = `Rehearse ${companyName} company profile, products/domain (${(record.overview || companyName).slice(0, 80).replace(/\n/g, ' ')}...) and ${round3.slice(0, 70)}.`;
      topics = ['Full Mock OA', 'Error Log', companyName, focusGap];
      exercises = [
        `90-min full mock test replicating ${companyName} difficulty`,
        `Post-mortem every missed question & rewrite optimal solution`,
        `Rapid revision of ${gapFocusPool.slice(0, 3).join(', ')}`,
      ];
      completionCriteria = `Score >=75% on full timed mock and resolve all logged blind spots.`;
      tasks = [
        {
          id: `d${d}-t1`,
          title: `Full 90-Min Timed ${companyName} Mock Assessment (${domain.label})`,
          type: 'assessment',
          estimatedMinutes: 90,
          link: `Mock OA`,
          completed: false,
        },
        {
          id: `d${d}-t2`,
          title: `Post-Mortem & Re-solve weak items in ${gapFocusPool.slice(0, 2).join(' & ')}`,
          type: 'revision',
          estimatedMinutes: 60,
          link: `Gap Closure`,
          completed: false,
        },
        {
          id: `d${d}-t3`,
          title: `Prepare 4 STAR behavioral stories tailored to ${companyName} (${roleName})`,
          type: 'interview',
          estimatedMinutes: 40,
          link: `HR & Managerial`,
          completed: false,
        },
      ];
    } else {
      // Final Day: Final Interview Readiness, Company Research & Calm Revision
      phase = 'Phase 5: Final Interview Dress Rehearsal';
      title = `${companyName} Final Technical + HR Dress Rehearsal`;
      learningObjectives = `Lock in confidence for ${companyName} (${roleName}) across all rounds: ${rounds.slice(0, 3).map((r) => r.slice(0, 35)).join(' → ') || 'OA → Technical → HR'}.`;
      dsaPractice = `Light 30-min pattern recall (review cheat-sheet & complexity table; no heavy cramming).`;
      companySpecificPrep = `Complete 45-min mock technical + behavioral interview for ${companyName} (${roleName}), covering ${round3} and your pitch on why ${companyName}.`;
      topics = ['Mock Interview', 'Resume Pitch', companyName, 'Final Checklist'];
      exercises = [
        `45-min mock interview covering ${studentStrongPool.slice(0, 2).join(', ')} & ${focusGap}`,
        `Verify documents, CGPA (${user?.cgpa || 'profile'}), and ${companyName} CTC/location notes`,
        `Review final mistake log & rest well`,
      ];
      completionCriteria = `Completed full mock interview, crisp 90-sec self-intro ready, and all ${daysCount}-day checkpoints closed.`;
      tasks = [
        {
          id: `d${d}-t1`,
          title: `45-Min End-to-End Mock Interview for ${companyName} — ${roleName}`,
          type: 'interview',
          estimatedMinutes: 45,
          link: `Final Dress Rehearsal`,
          completed: false,
        },
        {
          id: `d${d}-t2`,
          title: `Review Final Cheat Sheet: ${gapFocusPool.slice(0, 3).join(', ')} & Key Patterns`,
          type: 'revision',
          estimatedMinutes: 45,
          link: `Quick Recall`,
          completed: false,
        },
        {
          id: `d${d}-t3`,
          title: `Finalize "${companyName} Why-Us" Pitch, Resume Walkthrough & Logistics Checklist`,
          type: 'theory',
          estimatedMinutes: 30,
          link: `PDF pp. ${record.page_start || 1}-${record.page_end || 1}`,
          completed: false,
        },
      ];
    }

    const estimatedHours = Math.max(2, Math.round((baseHours + lvl.hoursOffset) * 2) / 2);

    dailyRoadmap.push({
      day: d,
      title,
      phase,
      learningObjectives,
      topics: [...new Set(topics.filter(Boolean))].slice(0, 4),
      dsaPractice,
      companySpecificPrep,
      estimatedHours,
      exercises,
      completionCriteria,
      completed: false,
      isCurrent: d === 1,
      tasks,
    });
  }

  const totalTasks = dailyRoadmap.reduce((sum, day) => sum + day.tasks.length, 0);
  const targetDateObj = new Date(Date.now() + daysCount * 86400000);

  return {
    company: companyName,
    role: roleName,
    companyId: record.record_id || record.company_id || companyName.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    durationDays: daysCount,
    level,
    title: `${companyName} — ${roleName} (${daysCount}-Day ${daysCount === 7 ? 'Intensive' : 'Comprehensive'} Sprint)`,
    status: 'Active',
    startDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    targetDate: targetDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    totalTasks,
    completedTasks: 0,
    progressPercentage: 0,
    currentDay: 1,
    companyContext: {
      overview: record.overview || '',
      ctc: record.ctc || 'Not specified',
      stipend: record.stipend || '',
      locations: record.locations || 'Not specified',
      eligibility: record.eligibility || '',
      academicRequirements: record.academic_requirements || '',
      selectionProcess: record.selection_process || '',
      requiredSkills: record.required_skills || '',
      pageStart: record.page_start || 0,
      pageEnd: record.page_end || 0,
    },
    studentContext: {
      resumeAtsScore: resume?.analysisSummary?.atsScore || resume?.fileInfo?.atsScore || 0,
      matchedSkills: studentStrongPool.slice(0, 8),
      missingSkills: gapFocusPool.slice(0, 8),
      cgpa: user?.cgpa || '',
      branch: user?.degree || '',
    },
    dailyRoadmap,
  };
}
