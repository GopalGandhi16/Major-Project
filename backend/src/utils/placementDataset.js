import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.resolve(__dirname, '../../../data/extracted_all_companies.json');

let cachedRecords = null;

export function loadPlacementRecords() {
  if (cachedRecords) return cachedRecords;
  try {
    if (fs.existsSync(DATA_PATH)) {
      const raw = fs.readFileSync(DATA_PATH, 'utf-8');
      cachedRecords = JSON.parse(raw);
    } else {
      cachedRecords = [];
    }
  } catch (err) {
    console.error('Error loading placement dataset:', err);
    cachedRecords = [];
  }
  return cachedRecords;
}

export function getCatalogStats() {
  const records = loadPlacementRecords();
  const uniqueCompanies = new Set(records.map((r) => (r.company_name || '').trim().toLowerCase()).filter(Boolean));
  return {
    totalCompanies: uniqueCompanies.size || 103,
    totalRoles: records.length || 128,
  };
}

export function findCompanyRoleRecord(companyOrId, roleName = '') {
  const records = loadPlacementRecords();
  const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const target = norm(companyOrId);
  const roleTarget = norm(roleName);

  // 1. Exact record_id match
  let match = records.find((r) => norm(r.record_id) === target);
  if (match) return match;

  // 2. Match company + role if role provided
  if (roleTarget) {
    match = records.find(
      (r) =>
        (norm(r.company_id) === target || norm(r.company_name) === target || norm(r.company_name).includes(target)) &&
        (norm(r.role_name) === roleTarget || norm(r.role_name).includes(roleTarget))
    );
    if (match) return match;
  }

  // 3. Match company name / company_id
  match = records.find(
    (r) =>
      norm(r.company_id) === target ||
      norm(r.company_name) === target ||
      norm(r.company_name).includes(target) ||
      target.includes(norm(r.company_name))
  );

  return match || null;
}

export function parseSelectionRounds(processStr) {
  if (!processStr) return [];
  const lines = processStr.split('\n').map((l) => l.trim()).filter(Boolean);
  const rounds = [];
  for (const line of lines) {
    const clean = line.replace(/^[●•○❖\*\s\u200b\-–—]+/, '').trim();
    if (/^(?:round\s*\d+|stage\s*\d+|\d+[\.\)])\s*[:\-–]?/i.test(clean)) {
      rounds.push(clean);
    } else if (clean.length > 8 && rounds.length > 0 && rounds.length < 7 && clean.length < 110) {
      rounds.push(clean);
    }
  }
  return rounds.length > 0 ? rounds : lines.slice(0, 5);
}

export function parseRequiredSkills(skillsStr, jdStr = '') {
  const combined = `${skillsStr || ''}\n${jdStr || ''}`;
  const knownTech = [
    'C++', 'Java', 'Python', 'JavaScript', 'TypeScript', 'C#', 'Go', 'SQL', 'MySQL', 'PostgreSQL', 'MongoDB',
    'React', 'Node.js', 'Express', 'Spring Boot', 'Angular', 'Docker', 'Kubernetes', 'Linux', 'AWS', 'Azure', 'GCP',
    'Networking', 'Cloud', 'OS', 'Operating Systems', 'DBMS', 'Computer Networks', 'OOP', 'OOPS', 'DSA',
    'Data Structures', 'Algorithms', 'System Design', 'REST API', 'Git', 'CI/CD', 'Machine Learning', 'Data Analytics',
    'Excel', 'Tableau', 'Power BI', 'Embedded C', 'VLSI', 'Verilog', 'MATLAB', 'PLC', 'CAD', 'AutoCAD',
    'Testing', 'Selenium', 'Automation', 'HTML', 'CSS', 'Spark', 'Hadoop', 'Kafka', 'Redis', 'Microservices'
  ];

  const found = [];
  const lowerCombined = combined.toLowerCase();
  for (const tech of knownTech) {
    const escaped = tech.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?:^|[^a-z0-9])${escaped.toLowerCase()}(?:$|[^a-z0-9])`, 'i');
    if (regex.test(lowerCombined)) {
      found.push(tech);
    }
  }

  // Also grab raw short comma/bullet items from skillsStr
  if (skillsStr) {
    const rawItems = skillsStr.split(/[,\n●•○❖;]+/);
    for (const item of rawItems) {
      const s = item.trim().replace(/^[-*:\s]+/, '');
      if (s.length > 2 && s.length < 32 && !/^(skills|requirements|knowledge of|proficient in|good|strong|excellent)/i.test(s)) {
        if (!found.some((f) => f.toLowerCase() === s.toLowerCase())) {
          found.push(s);
        }
      }
    }
  }

  return found.slice(0, 12);
}

export function isStudentEligibleForRecord(record, studentProfile) {
  if (!record) return false;
  const cgpaVal = parseFloat(studentProfile?.cgpa);
  const hasCgpa = !Number.isNaN(cgpaVal) && cgpaVal > 0;
  const branch = (studentProfile?.branch || studentProfile?.degree || '').toLowerCase();

  const academicText = `${record.academic_requirements || ''} ${record.eligibility || ''}`.toLowerCase();

  // If no explicit academic restrictions in PDF, consider eligible
  if (!academicText.trim()) return true;

  // Check CGPA cutoff if user provided CGPA
  if (hasCgpa) {
    const cgpaMatch = academicText.match(/(?:minimum\s*)?(?:cgpa|gpa)\s*[:\-–\s]*(\d+(?:\.\d+)?)/i);
    if (cgpaMatch) {
      const reqCgpa = parseFloat(cgpaMatch[1]);
      if (reqCgpa <= 10 && cgpaVal < reqCgpa) return false;
    } else {
      const pctMatch = academicText.match(/(?:ug|graduation|degree|throughout|b\.?tech)[^\n\d]{0,20}(\d{2})%/i);
      if (pctMatch) {
        const reqPct = parseFloat(pctMatch[1]);
        const userPct = cgpaVal > 10 ? cgpaVal : cgpaVal * 10;
        if (userPct < reqPct) return false;
      }
    }
  }

  // Check branch if user provided degree/branch
  if (branch) {
    if (/\b(?:mechanical|civil|electrical|chemical)\s+only\b/i.test(academicText)) {
      const isCs = /computer|cs|it|software/i.test(branch);
      if (isCs) return false;
    }
    if (/\b(?:cs\/it only|computer science only|it branch only)\b/i.test(academicText)) {
      if (!/cs|it|computer|software/i.test(branch)) return false;
    }
  }

  return true;
}
