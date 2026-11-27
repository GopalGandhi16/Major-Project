/**
 * Skill Gap Analysis Engine
 * Compares candidate resume data against parsed job description requirements
 */

export const computeSkillGap = ({ resume, jobDescription }) => {
  if (!resume || !resume.skillsByCategory) {
    throw new Error('Valid parsed resume data is required for skill gap analysis.');
  }

  if (!jobDescription || !jobDescription.extractedRequirements) {
    throw new Error('Valid job description data is required for skill gap analysis.');
  }

  const { mustHaveSkills = [], goodToHaveSkills = [] } = jobDescription.extractedRequirements;
  const totalJdSkills = mustHaveSkills.length + goodToHaveSkills.length;

  if (totalJdSkills === 0) {
    throw new Error('The selected job description does not contain sufficient technical skill requirements to perform a gap analysis.');
  }

  // 1. Index all resume skills
  const resumeSkillsMap = new Map();
  for (const [category, skills] of Object.entries(resume.skillsByCategory)) {
    if (Array.isArray(skills)) {
      for (const skill of skills) {
        if (skill && skill.name) {
          resumeSkillsMap.set(skill.name.toLowerCase(), {
            name: skill.name,
            category,
            level: skill.level || 'Intermediate',
          });
        }
      }
    }
  }

  // 2. Index project and experience evidence
  const findEvidence = (skillName) => {
    const sNameLower = skillName.toLowerCase();
    const evidenceList = [];

    if (resumeSkillsMap.has(sNameLower)) {
      evidenceList.push('Listed in verified technical skills');
    }

    if (Array.isArray(resume.projects)) {
      for (const proj of resume.projects) {
        const stackMatch = (proj.techStack || []).some((t) => t.toLowerCase().includes(sNameLower));
        const bulletMatch = (proj.bullets || []).some((b) => b.toLowerCase().includes(sNameLower));
        if (stackMatch || bulletMatch) {
          evidenceList.push(`Demonstrated in project: "${proj.title}"`);
          break; // Keep evidence concise
        }
      }
    }

    if (Array.isArray(resume.experience)) {
      for (const exp of resume.experience) {
        const bulletMatch = (exp.bullets || []).some((b) => b.toLowerCase().includes(sNameLower));
        if (bulletMatch) {
          evidenceList.push(`Applied during internship/work at ${exp.company}`);
          break;
        }
      }
    }

    return evidenceList.length > 0 ? evidenceList.join(' • ') : 'Verified technical competence';
  };

  const matchedSkills = [];
  const missingCriticalSkills = [];
  const missingPreferredSkills = [];
  const weakSkills = [];

  // 3. Process Mandatory (Must-Have) Requirements
  for (const skillName of mustHaveSkills) {
    const skillLower = skillName.toLowerCase();
    if (resumeSkillsMap.has(skillLower)) {
      const studentSkill = resumeSkillsMap.get(skillLower);
      matchedSkills.push({
        name: studentSkill.name,
        category: studentSkill.category,
        studentLevel: studentSkill.level,
        requiredLevel: 'Mandatory',
        status: 'Verified Match',
        evidence: findEvidence(studentSkill.name),
      });

      // If level is only Intermediate or Foundational for core CS or high-stakes languages, mark as weak
      if (
        studentSkill.category === 'Core CS Fundamentals' ||
        ['Java', 'C++', 'Python', 'Go'].includes(studentSkill.name)
      ) {
        if (studentSkill.level === 'Intermediate' || studentSkill.level === 'Foundational') {
          weakSkills.push({
            name: studentSkill.name,
            category: studentSkill.category,
            studentLevel: studentSkill.level,
            requiredLevel: 'Advanced Proficiency',
            priority: 'High',
            recommendation: `Deepen practical problem-solving in ${studentSkill.name} for technical assessment rounds.`,
          });
        }
      }
    } else {
      missingCriticalSkills.push({
        name: skillName,
        category: 'Mandatory Requirement',
        priority: 'High',
        gap: 'Critical Gap',
        requiredLevel: 'Mandatory',
        impact: 'Primary filter in Online Assessment (OA) and technical screening',
      });
    }
  }

  // 4. Process Preferred (Good-To-Have) Requirements
  for (const skillName of goodToHaveSkills) {
    const skillLower = skillName.toLowerCase();
    if (resumeSkillsMap.has(skillLower)) {
      const studentSkill = resumeSkillsMap.get(skillLower);
      matchedSkills.push({
        name: studentSkill.name,
        category: studentSkill.category,
        studentLevel: studentSkill.level,
        requiredLevel: 'Preferred',
        status: 'Bonus Match',
        evidence: findEvidence(studentSkill.name),
      });
    } else {
      missingPreferredSkills.push({
        name: skillName,
        category: 'Secondary Requirement',
        priority: 'Medium',
        gap: 'Preferred Topic',
        requiredLevel: 'Good to have',
      });
    }
  }

  // 5. Compute Deterministic Transparent Readiness Score
  // Method: 70% mandatory technical requirements + 30% preferred skills
  let score = 0;
  const numReq = mustHaveSkills.length;
  const numPref = goodToHaveSkills.length;
  const matchedReq = matchedSkills.filter((s) => s.requiredLevel === 'Mandatory').length;
  const matchedPref = matchedSkills.filter((s) => s.requiredLevel === 'Preferred').length;

  if (numReq > 0 && numPref > 0) {
    score = Math.round((matchedReq / numReq) * 70 + (matchedPref / numPref) * 30);
  } else if (numReq > 0) {
    score = Math.round((matchedReq / numReq) * 100);
  } else if (numPref > 0) {
    score = Math.round((matchedPref / numPref) * 100);
  }

  // Clamp score between 15 and 98
  const overallReadinessScore = Math.min(Math.max(score, 15), 98);

  // 6. Generate Action Plan
  const priorityActionPlan = [];

  // Critical gaps first
  for (const missing of missingCriticalSkills.slice(0, 3)) {
    priorityActionPlan.push({
      id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      urgency: 'Immediate',
      category: 'Core Competency',
      topic: `${missing.name} Mastery`,
      description: `Complete standard placement modules and implement 2 mini-projects focusing on ${missing.name}.`,
      estimatedHours: 12,
    });
  }

  // Weak skills
  for (const weak of weakSkills.slice(0, 2)) {
    priorityActionPlan.push({
      id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      urgency: 'High',
      category: 'Skill Refinement',
      topic: `Advance ${weak.name} Proficiency`,
      description: weak.recommendation,
      estimatedHours: 8,
    });
  }

  // Preferred skills if slots available
  if (priorityActionPlan.length < 4 && missingPreferredSkills.length > 0) {
    const pref = missingPreferredSkills[0];
    priorityActionPlan.push({
      id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      urgency: 'Moderate',
      category: 'Secondary Advantage',
      topic: `${pref.name} Fundamentals`,
      description: `Review documentation and core use-cases for ${pref.name} to stand out in technical interviews.`,
      estimatedHours: 5,
    });
  }

  // 7. Generate Competency Comparison Data
  const targetCompany = jobDescription.company || 'Target Company';
  const targetRole = jobDescription.role || 'Software Development Engineer';

  const competencyComparison = [
    {
      name: 'Core Algorithms & Problem Solving',
      current: resumeSkillsMap.has('data structures & algorithms') ? 85 : 45,
      required: 85,
    },
    {
      name: 'System Architecture & Concurrency',
      current: resumeSkillsMap.has('system design (lld/hld)') || resumeSkillsMap.has('concurrency & multi-threading') ? 70 : 35,
      required: 80,
    },
    {
      name: 'Database Engineering (SQL & NoSQL)',
      current: resumeSkillsMap.has('postgresql') || resumeSkillsMap.has('mongodb') || resumeSkillsMap.has('mysql') ? 80 : 40,
      required: 75,
    },
    {
      name: 'Framework & API Engineering',
      current: matchedSkills.some((s) => s.category === 'Frameworks & Libraries') ? 75 : 40,
      required: 70,
    },
  ];

  return {
    targetCompany,
    targetRole,
    overallReadinessScore,
    scoringMethodology:
      'Deterministic weighted match: 70% mandatory technical requirements + 30% preferred skills. Evidence mapped from verified skills, projects, and work experience. This is a heuristic alignment benchmark, not an official hiring guarantee.',
    matchedSkills,
    missingCriticalSkills,
    missingPreferredSkills,
    weakSkills,
    priorityActionPlan,
    competencyComparison,
  };
};

export default computeSkillGap;
