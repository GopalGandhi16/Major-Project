import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFile } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to data file
const DATA_PATH = path.resolve(__dirname, '../../../data/extracted_all_companies.json');
const PYTHON_SCRIPT_PATH = path.resolve(__dirname, '../../../scripts/query_rag.py');

let cachedRecords = null;

function loadPlacementData() {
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

function deriveCategory(rec) {
  const cname = (rec.company_name || '').toLowerCase();
  const rname = (rec.role_name || '').toLowerCase();
  const ctc = (rec.ctc || '').toLowerCase();

  // High CTC
  const ctcMatch = ctc.match(/(\d+(?:\.\d+)?)\s*(?:lpa|lac|lakh)/i);
  if (ctcMatch && parseFloat(ctcMatch[1]) >= 10) {
    return 'High CTC';
  }

  // Core Engineering
  if (/varroc|schneider|tata advanced|avaada|solar|emami|ceat|grindwell|blue star|afcons|horiba|stryker/i.test(cname) ||
      /mechanical|electrical|civil|instrumentation|embedded|manufacturing/i.test(rname)) {
    return 'Core Engineering';
  }

  // FinTech & Analytics
  if (/zs|aspect|turing|icici|jsw|tiaa|chegg|muthoot/i.test(cname) ||
      /analyst|finance|analytics|data analyst/i.test(rname)) {
    return 'FinTech & Analytics';
  }

  // Product / Tech
  if (/nutanix|amadeus|nvidia|kickdrum|quantiphi|darwinbox|globallogic|bristlecone|demand farm|deltax/i.test(cname)) {
    return 'Product';
  }

  return 'Enterprise';
}

function parseSkillsList(skillsStr) {
  if (!skillsStr) return [];
  // Split on commas, bullets, or newlines
  const rawItems = skillsStr.split(/[,\n●•○❖;]+/);
  const clean = [];
  for (const item of rawItems) {
    const s = item.trim().replace(/^[-*:\s]+/, '');
    if (s.length > 1 && s.length < 35 && !/^(skills|requirements|knowledge of|proficient in)/i.test(s)) {
      clean.push(s);
    }
  }
  return clean.slice(0, 8);
}

function parseSelectionRounds(processStr) {
  if (!processStr) return [];
  const lines = processStr.split('\n').map(l => l.trim()).filter(Boolean);
  const rounds = [];
  for (const line of lines) {
    const clean = line.replace(/^[●•○❖\*\s\u200b\-–—]+/, '').trim();
    if (/^(?:round\s*\d+|stage\s*\d+|\d+[\.\)])\s*[:\-–]?/i.test(clean)) {
      rounds.push(clean);
    } else if (clean.length > 5 && rounds.length > 0 && rounds.length < 6) {
      // Could be description of previous round or standalone
      if (clean.length < 80) rounds.push(clean);
    }
  }
  return rounds.length > 0 ? rounds : lines.slice(0, 5);
}

// ==========================================
// Controllers
// ==========================================

export const getCompanies = async (req, res, next) => {
  try {
    const records = loadPlacementData();
    const { search, category, minCtc, hasInternship } = req.query;

    let filtered = records;

    // Search filter
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(r => 
        r.company_name?.toLowerCase().includes(q) ||
        r.role_name?.toLowerCase().includes(q) ||
        r.required_skills?.toLowerCase().includes(q) ||
        r.overview?.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (category && category !== 'All') {
      filtered = filtered.filter(r => deriveCategory(r) === category);
    }

    // Has Internship
    if (hasInternship === 'true') {
      filtered = filtered.filter(r => Boolean(r.stipend));
    }

    // Min CTC filter
    if (minCtc) {
      const minVal = parseFloat(minCtc);
      filtered = filtered.filter(r => {
        const m = (r.ctc || '').match(/(\d+(?:\.\d+)?)\s*(?:lpa|lac|lakh)/i);
        return m ? parseFloat(m[1]) >= minVal : false;
      });
    }

    // Format for UI consumption
    const formatted = filtered.map(r => {
      const initials = (r.company_name || 'CO')
        .split(/\s+/)
        .map(w => w[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase();

      return {
        id: r.record_id,
        companyId: r.company_id,
        name: r.company_name,
        role: r.role_name,
        category: deriveCategory(r),
        logoText: initials,
        ctc: r.ctc || 'Not specified',
        stipend: r.stipend || null,
        location: r.locations || 'Pan India / Multiple',
        academicCriteria: r.academic_requirements || 'As per norms',
        skills: parseSkillsList(r.required_skills),
        selectionRoundsCount: parseSelectionRounds(r.selection_process).length || 3,
        confidence: r.confidence || 0.8,
        pageStart: r.page_start,
        pageEnd: r.page_end,
      };
    });

    res.json({
      success: true,
      count: formatted.length,
      totalCatalogCompanies: 103,
      totalCatalogRoles: 128,
      data: formatted
    });
  } catch (error) {
    next(error);
  }
};

export const getCompanyById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const records = loadPlacementData();

    const norm = (s) => (s || '').toLowerCase().replace(/[-_\s]+/g, '_');
    const targetId = norm(id);

    const record = records.find(r => 
      norm(r.record_id) === targetId ||
      norm(r.company_id) === targetId ||
      norm(r.record_id).startsWith(targetId) ||
      targetId.startsWith(norm(r.record_id))
    );

    if (!record) {
      return res.status(404).json({
        success: false,
        message: `Company job role with ID '${id}' not found.`
      });
    }

    const initials = (record.company_name || 'CO')
      .split(/\s+/)
      .map(w => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase();

    const detail = {
      id: record.record_id,
      companyId: record.company_id,
      name: record.company_name,
      role: record.role_name,
      category: deriveCategory(record),
      logoText: initials,
      overview: record.overview || `${record.company_name} is actively hiring 2027 batch engineers for ${record.role_name}.`,
      jobDescription: record.job_description,
      requiredSkills: parseSkillsList(record.required_skills),
      skillsRaw: record.required_skills,
      eligibility: record.eligibility,
      academicRequirements: record.academic_requirements,
      ctc: record.ctc || 'Competitive CTC',
      stipend: record.stipend || null,
      location: record.locations || 'Pan India / Multiple',
      selectionProcess: parseSelectionRounds(record.selection_process),
      selectionProcessRaw: record.selection_process,
      pageStart: record.page_start,
      pageEnd: record.page_end,
      confidence: record.confidence,
      extractionStatus: record.extraction_status,
      duplicateOccurrences: record.duplicate_occurrences || []
    };

    res.json({
      success: true,
      data: detail
    });
  } catch (error) {
    next(error);
  }
};

export const searchPlacement = async (req, res, next) => {
  try {
    const { query, section_type, company_name, top_k = 5 } = req.body;

    if (!query || !query.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Search query string is required.'
      });
    }

    const args = [PYTHON_SCRIPT_PATH, query.trim(), '--top_k', String(top_k), '--json'];
    if (section_type) {
      args.push('--section', section_type);
    }
    if (company_name) {
      args.push('--company', company_name);
    }

    execFile('python', args, { maxBuffer: 1024 * 1024 * 5 }, (error, stdout, stderr) => {
      if (error) {
        console.error('Python query_rag execution error:', error, stderr);
        return res.status(500).json({
          success: false,
          message: 'Error executing semantic placement search.',
          error: error.message
        });
      }

      try {
        // Extract JSON portion from stdout
        const jsonStartIndex = stdout.indexOf('{');
        if (jsonStartIndex === -1) {
          throw new Error('No JSON output found in Python script execution.');
        }
        const jsonStr = stdout.substring(jsonStartIndex);
        const parsed = JSON.parse(jsonStr);

        res.json({
          success: true,
          query: query.trim(),
          count: parsed.results?.length || 0,
          results: parsed.results || []
        });
      } catch (parseErr) {
        console.error('Failed to parse Python query_rag JSON output:', parseErr, stdout);
        res.status(500).json({
          success: false,
          message: 'Failed to parse semantic search results.',
          error: parseErr.message
        });
      }
    });
  } catch (error) {
    next(error);
  }
};

export const checkEligibility = async (req, res, next) => {
  try {
    const { recordId, studentProfile } = req.body;
    const records = loadPlacementData();

    const norm = (s) => (s || '').toLowerCase().replace(/[-_\s]+/g, '_');
    const targetId = norm(recordId);

    const record = records.find(r => 
      norm(r.record_id) === targetId ||
      norm(r.company_id) === targetId ||
      norm(r.record_id).startsWith(targetId) ||
      targetId.startsWith(norm(r.record_id))
    );

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Target company role not found.'
      });
    }

    const {
      cgpa = 0,
      class10 = 0,
      class12 = 0,
      branch = '',
      activeBacklogs = 0,
      deadBacklogs = 0
    } = studentProfile || {};

    const academicText = `${record.academic_requirements || ''} ${record.eligibility || ''}`.toLowerCase();
    const criteriaChecks = [];

    // 1. CGPA / UG Percentage Check
    let requiredCgpa = null;
    let requiredPercentage = null;

    const cgpaMatch = academicText.match(/(?:minimum\s*)?(?:cgpa|gpa)\s*[:\-–\s]*(\d+(?:\.\d+)?)/i);
    if (cgpaMatch) {
      requiredCgpa = parseFloat(cgpaMatch[1]);
    }

    const pctMatch = academicText.match(/(?:(?:10th|12th|ug|graduation|degree|throughout)\s*)?(\d{2})%/i);
    if (pctMatch) {
      requiredPercentage = parseFloat(pctMatch[1]);
    }

    if (requiredCgpa) {
      const passed = parseFloat(cgpa) >= requiredCgpa;
      criteriaChecks.push({
        criterion: 'Degree CGPA',
        required: `Minimum ${requiredCgpa} CGPA`,
        userValue: `${cgpa} CGPA`,
        passed
      });
    } else if (requiredPercentage) {
      const studentPct = parseFloat(cgpa) > 10 ? parseFloat(cgpa) : parseFloat(cgpa) * 10;
      const passed = studentPct >= requiredPercentage;
      criteriaChecks.push({
        criterion: 'Degree Aggregate (%)',
        required: `Minimum ${requiredPercentage}% marks`,
        userValue: `${studentPct}%`,
        passed
      });
    }

    // 2. Class 10 / 12 Check
    const schoolPctMatch = academicText.match(/(?:10th|x|12th|xii)[^\n\d]*(\d{2})%/i);
    if (schoolPctMatch) {
      const reqSchool = parseFloat(schoolPctMatch[1]);
      const passed10 = parseFloat(class10) >= reqSchool;
      const passed12 = parseFloat(class12) >= reqSchool;
      criteriaChecks.push({
        criterion: 'Class 10th & 12th Academics',
        required: `Minimum ${reqSchool}% in 10th & 12th`,
        userValue: `10th: ${class10}%, 12th: ${class12}%`,
        passed: passed10 && passed12
      });
    }

    // 3. Backlogs Check
    if (/no\s*(?:live|active|standing|dead)?\s*(?:backlog|arrear)/i.test(academicText)) {
      const passed = parseInt(activeBacklogs, 10) === 0;
      criteriaChecks.push({
        criterion: 'Active Backlogs Policy',
        required: '0 Active Backlogs (No Standing Arrears)',
        userValue: `${activeBacklogs} Active Backlog(s)`,
        passed
      });
    }

    // 4. Branch Check
    if (branch) {
      const cleanBranch = branch.toLowerCase();
      let branchPassed = true;
      if (/cs\/it|computer|cs group|it branch only/i.test(academicText)) {
        branchPassed = /cs|it|computer|software/i.test(cleanBranch);
      } else if (/circuit branches|ece|en|ee|electrical/i.test(academicText)) {
        branchPassed = /cs|it|ece|ee|electronics|electrical/i.test(cleanBranch);
      }
      criteriaChecks.push({
        criterion: 'Eligible Engineering Disciplines',
        required: 'Permitted Branch Group',
        userValue: branch,
        passed: branchPassed
      });
    }

    const allPassed = criteriaChecks.length === 0 || criteriaChecks.every(c => c.passed);
    const hasFail = criteriaChecks.some(c => !c.passed);

    const verdict = allPassed ? 'Eligible' : (hasFail ? 'Not Eligible' : 'Conditional');
    const advice = allPassed
      ? `You meet all documented criteria for ${record.company_name} — ${record.role_name}. Focus on interview preparation!`
      : `You do not meet one or more criteria for ${record.company_name}. Review the failed requirements above.`;

    res.json({
      success: true,
      data: {
        companyName: record.company_name,
        roleName: record.role_name,
        verdict,
        isEligible: allPassed,
        criteriaChecks,
        advice
      }
    });
  } catch (error) {
    next(error);
  }
};
