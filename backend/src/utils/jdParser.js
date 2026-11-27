import { SKILL_TAXONOMY } from './resumeParser.js';

/**
 * Parses raw job description text into structured requirements
 */
export const parseJobDescriptionText = (rawText, metadata = {}) => {
  if (!rawText || typeof rawText !== 'string' || rawText.trim().length < 25) {
    throw new Error('Job description text is too short. Please provide a detailed job posting.');
  }

  const text = rawText.trim();
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  // 1. Identify sections
  const sections = {
    overview: [],
    requirements: [],
    preferred: [],
    responsibilities: [],
    eligibility: [],
    oa: [],
  };

  let currentSection = 'overview';

  const sectionHeaders = [
    { type: 'preferred', regex: /^(?:preferred|nice\s+to\s+have|good\s+to\s+have|bonus|desired|additional\s+qualifications)/i },
    { type: 'requirements', regex: /^(?:requirements|qualifications|what\s+you(?:'ll|\s+will)?\s+need|must\s+have|minimum\s+qualifications|technical\s+requirements|skills\s+required)/i },
    { type: 'responsibilities', regex: /^(?:responsibilities|what\s+you(?:'ll|\s+will)?\s+do|key\s+responsibilities|day\s+to\s+day|role\s+overview|job\s+description)/i },
    { type: 'eligibility', regex: /^(?:eligibility|academic\s+criteria|criteria|batch|who\s+can\s+apply)/i },
    { type: 'oa', regex: /^(?:hiring\s+process|interview\s+process|selection\s+process|assessment|online\s+assessment|rounds)/i },
  ];

  for (const line of lines) {
    if (line.length < 50) {
      let matchedHeader = false;
      for (const h of sectionHeaders) {
        if (h.regex.test(line)) {
          currentSection = h.type;
          matchedHeader = true;
          break;
        }
      }
      if (matchedHeader) continue;
    }
    sections[currentSection].push(line);
  }

  // 2. Extract Skills (Must Have vs Good To Have)
  const allText = text;
  const reqText = [...sections.requirements, ...sections.overview].join(' ');
  const prefText = sections.preferred.join(' ');

  const detectedMustHave = new Set();
  const detectedGoodToHave = new Set();

  for (const [category, skills] of Object.entries(SKILL_TAXONOMY)) {
    for (const skill of skills) {
      let matchedInReq = false;
      let matchedInPref = false;

      // Check preferred text first if available
      if (prefText.length > 0) {
        for (const pattern of skill.patterns) {
          if (pattern.test(prefText)) {
            matchedInPref = true;
            break;
          }
        }
      }

      // Check requirements text or overall text
      for (const pattern of skill.patterns) {
        if (pattern.test(reqText.length > 50 ? reqText : allText)) {
          matchedInReq = true;
          break;
        }
      }

      if (matchedInReq && !matchedInPref) {
        detectedMustHave.add(skill.name);
      } else if (matchedInPref && !detectedMustHave.has(skill.name)) {
        detectedGoodToHave.add(skill.name);
      } else if (matchedInReq && matchedInPref) {
        detectedMustHave.add(skill.name);
      }
    }
  }

  // If no skills found in separated sections, search full text
  if (detectedMustHave.size === 0 && detectedGoodToHave.size === 0) {
    for (const [category, skills] of Object.entries(SKILL_TAXONOMY)) {
      for (const skill of skills) {
        for (const pattern of skill.patterns) {
          if (pattern.test(allText)) {
            // Put Core CS and primary languages into mustHave
            if (category === 'Core CS Fundamentals' || category === 'Languages') {
              detectedMustHave.add(skill.name);
            } else {
              detectedGoodToHave.add(skill.name);
            }
            break;
          }
        }
      }
    }
  }

  const mustHaveSkills = Array.from(detectedMustHave);
  const goodToHaveSkills = Array.from(detectedGoodToHave).filter((s) => !detectedMustHave.has(s));

  // 3. Extract CGPA Cutoff (Strict: null if absent)
  let cgpaCutoff = null;
  const prefixCgpaRegex = /(?:CGPA|GPA|Aggregate|Percentage|Marks)[\s:]*(?:of\s*)?([6789](?:\.[0-9]+)?|\d{2}%)(?:\s*(?:\/|\s*out of\s*)\s*10(?:\.0)?)?(?:\s*(?:and above|\+|or higher))?/i;
  const suffixCgpaRegex = /\b([6789](?:\.[0-9]+)?|\d{2}%)\s*(?:\+)?\s*(?:CGPA|GPA|Aggregate|Percentage|Marks)\b/i;

  const prefixMatch = allText.match(prefixCgpaRegex);
  const suffixMatch = allText.match(suffixCgpaRegex);

  if (prefixMatch) {
    const val = prefixMatch[1];
    cgpaCutoff = val.includes('%') ? `${val} and above` : `${val}+ CGPA`;
  } else if (suffixMatch) {
    const val = suffixMatch[1];
    cgpaCutoff = val.includes('%') ? `${val} and above` : `${val}+ CGPA`;
  }

  // 4. Extract Experience Requirement (Strict: null if absent)
  let experience = null;
  const expRegex = /\b(Fresher[s]?|0\s*[-–to]\s*[123]\s*(?:years?|yrs?)|(?:minimum\s*)?[12345]\+?\s*(?:years?|yrs?)(?:\s+of\s+experience)?)\b/i;
  const expMatch = allText.match(expRegex);
  if (expMatch) {
    experience = expMatch[0].trim();
  } else if (/\b(entry[- ]level|campus\s+hiring|internship\s+to\s+fte|graduates?)\b/i.test(allText)) {
    experience = 'Fresher / Entry Level';
  }

  // 5. Extract Eligible Degrees
  const eligibleDegrees = [];
  const degreePatterns = [
    { regex: /\bB\.?Tech\b|\bBachelor\s+of\s+Technology\b/i, name: 'B.Tech in Computer Science / IT / Circuit Branches' },
    { regex: /\bB\.?E\.?\b/i, name: 'B.E. in Engineering' },
    { regex: /\bM\.?Tech\b|\bMaster\s+of\s+Technology\b/i, name: 'M.Tech / M.E.' },
    { regex: /\bM\.?C\.?A\.?\b/i, name: 'Master of Computer Applications (MCA)' },
    { regex: /\bB\.?C\.?A\.?\b/i, name: 'Bachelor of Computer Applications (BCA)' },
  ];
  for (const dp of degreePatterns) {
    if (dp.regex.test(allText)) {
      eligibleDegrees.push(dp.name);
    }
  }

  // 6. Extract Eligible Batches (e.g. 2024, 2025, 2026)
  const eligibleBatches = [];
  const batchMatches = allText.match(/\b(202[3-7])\s*(?:batch|graduating|passouts?)?\b/gi);
  if (batchMatches) {
    const uniqueBatches = Array.from(new Set(batchMatches.map((b) => b.trim())));
    eligibleBatches.push(...uniqueBatches.slice(0, 3));
  }

  // 7. Extract Responsibilities
  const responsibilities = [];
  if (sections.responsibilities.length > 0) {
    for (const line of sections.responsibilities) {
      const cleanLine = line.replace(/^[•\-\*▪–]\s*/, '').trim();
      if (cleanLine.length > 15 && cleanLine.length < 250) {
        responsibilities.push(cleanLine);
      }
    }
  }

  // 8. Extract OA Format / Selection Process (Strict: null if absent)
  let oaFormat = null;
  const oaSearchText = [...sections.oa, ...lines].join(' ');
  const hasCodingRound = /\b(?:coding\s+assessment|coding\s+round|online\s+assessment|hackerearth|hackerrank|codeforces|leetcode)\b/i.test(oaSearchText);
  const hasAptitude = /\b(?:aptitude|mcqs|core\s+cs\s+mcqs|cognitive)\b/i.test(oaSearchText);

  if (hasCodingRound && hasAptitude) {
    oaFormat = 'Online Assessment: 2-3 DSA Coding Problems + Core CS MCQs';
  } else if (hasCodingRound) {
    oaFormat = 'Online Assessment: 2-3 Algorithmic Coding Problems (60-90 Mins)';
  } else if (hasAptitude) {
    oaFormat = 'Online Assessment: Technical & Aptitude MCQs';
  }

  // 9. Primary Domain Classification
  let primaryDomain = 'Core Software Engineering';
  const hasBackend = mustHaveSkills.some((s) => ['Node.js', 'Express.js', 'Spring Boot', 'Django', 'FastAPI', 'PostgreSQL', 'MongoDB'].includes(s));
  const hasFrontend = mustHaveSkills.some((s) => ['React.js', 'Next.js', 'Vue.js', 'Angular', 'Tailwind CSS'].includes(s));

  if (hasBackend && hasFrontend) {
    primaryDomain = 'Full-Stack Software Development';
  } else if (hasBackend) {
    primaryDomain = 'Backend Systems Engineering';
  } else if (hasFrontend) {
    primaryDomain = 'Frontend Engineering';
  }

  return {
    roleTitle: metadata.role || 'Software Development Engineer',
    companyName: metadata.company || 'Target Company',
    experience, // null if missing
    cgpaCutoff, // null if missing
    eligibleDegrees,
    eligibleBatches,
    mustHaveSkills,
    goodToHaveSkills,
    responsibilities: responsibilities.slice(0, 6),
    primaryDomain,
    oaFormat, // null if missing
  };
};

export default parseJobDescriptionText;
