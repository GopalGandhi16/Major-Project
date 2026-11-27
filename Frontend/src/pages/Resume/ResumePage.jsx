import React, { useState, useEffect, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RefreshCw,
  FolderGit2,
  GraduationCap,
  Loader2,
  X
} from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { apiService } from '../../services/api';

export const ResumePage = () => {
  const [resume, setResume] = useState(null);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const fileInputRef = useRef(null);

  // Fetch the latest parsed resume from backend on mount
  useEffect(() => {
    let isMounted = true;
    const fetchLatestResume = async () => {
      try {
        const response = await apiService.getResume();
        if (isMounted && response?.data) {
          setResume(response.data);
        }
      } catch (err) {
        console.warn('No previously parsed resume found or backend unreachable:', err.message);
      } finally {
        if (isMounted) {
          setIsLoadingInitial(false);
        }
      }
    };

    fetchLatestResume();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleFileUpload = async (file) => {
    if (!file) return;

    // Validate extension & type
    const isPdf = file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf';
    if (!isPdf) {
      setUploadError('Invalid file type: Please upload a valid PDF (.pdf) resume.');
      return;
    }

    // Validate size (5 MB strict limit)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size exceeds 5 MB limit. Please upload a smaller PDF resume.');
      return;
    }

    setIsUploading(true);
    setUploadSuccess(false);
    setUploadError(null);

    try {
      const response = await apiService.uploadResume(file);
      if (response?.data) {
        setResume(response.data);
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 5000);
      } else {
        throw new Error(response?.message || 'Resume upload failed');
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.message || err.message || 'Failed to upload and parse resume document.';
      setUploadError(errorMsg);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Intro */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Resume Intelligence & Quality Audit
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Upload your technical resume to benchmark placement readiness and extract skills.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          leftIcon={RefreshCw}
          onClick={() => fileInputRef.current?.click()}
          isLoading={isUploading}
        >
          {resume ? 'Re-Upload Resume' : 'Upload Resume'}
        </Button>
      </div>

      {/* PDF Upload / Dropzone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className="cursor-pointer border-2 border-dashed border-slate-300 hover:border-brand-500 hover:bg-brand-50/20 bg-white rounded-xl p-8 text-center transition-all group"
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => handleFileUpload(e.target.files?.[0])}
          accept="application/pdf"
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            {isUploading ? (
              <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
            ) : (
              <UploadCloud className="w-6 h-6" />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">
              {isUploading ? 'Extracting & Parsing PDF contents...' : 'Click to upload or drag & drop your resume'}
            </p>
            <p className="text-xs text-slate-400 mt-1">Accepted format: PDF only (Strict 5MB limit)</p>
          </div>
        </div>
      </div>

      {/* Error Alert Banner */}
      {uploadError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 flex items-start justify-between gap-3 shadow-subtle">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-rose-900">Resume Processing Notice</p>
              <p className="mt-0.5 leading-relaxed text-rose-700">{uploadError}</p>
            </div>
          </div>
          <button
            onClick={() => setUploadError(null)}
            className="text-rose-400 hover:text-rose-600 p-1 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Success Alert Banner */}
      {uploadSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 flex items-center gap-2.5 shadow-subtle">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-medium">
            Resume uploaded and parsed successfully! Skills, projects, and quality score have been updated.
          </span>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoadingInitial && (
        <Card className="bg-white border-slate-200 p-8 text-center">
          <div className="flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
            <p className="text-sm font-medium text-slate-600">Loading parsed resume intelligence...</p>
          </div>
        </Card>
      )}

      {/* Empty State: Prompting Upload */}
      {!isLoadingInitial && !resume && (
        <Card className="bg-white border-dashed border-slate-200 text-center py-12">
          <CardContent className="flex flex-col items-center justify-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
              <FileText className="w-7 h-7" />
            </div>
            <div className="max-w-md space-y-1">
              <h3 className="text-sm font-bold text-slate-800">No Resume Uploaded Yet</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Upload your technical PDF resume above to extract categorized skills, review project implementation depth, and compute your placement quality score.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Resume Content (shown only if a resume is present) */}
      {!isLoadingInitial && resume && (
        <>
          {/* Uploaded File Overview Card */}
          <Card className="bg-white border-slate-200">
            <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{resume.fileInfo?.fileName || 'Resume.pdf'}</h3>
                    <Badge variant="success" size="sm" dot>
                      {resume.fileInfo?.parsingStatus || 'Parsed Successfully'}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {resume.fileInfo?.fileSize || 'N/A'} • Uploaded {resume.fileInfo?.uploadDate || 'Recently'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs text-slate-400 block font-medium">Resume Quality Score</span>
                  <span className="text-xl font-bold text-brand-600">
                    {resume.analysisSummary?.atsScore ?? resume.fileInfo?.atsScore ?? 70}/100
                  </span>
                  <span className="text-[10px] text-slate-400 block font-mono">Heuristic Assessment</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Resume Analysis Summary: Strengths & Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-emerald-200/80 bg-white">
              <CardHeader className="pb-3 flex flex-row items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <CardTitle>Identified Resume Strengths</CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                <ul className="space-y-2.5 text-xs text-slate-700">
                  {resume.analysisSummary?.strengths && resume.analysisSummary.strengths.length > 0 ? (
                    resume.analysisSummary.strengths.map((str, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="text-emerald-600 font-bold shrink-0 mt-0.5">✓</span>
                        <span>{str}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-slate-400 italic">No specific strengths documented.</li>
                  )}
                </ul>
              </CardContent>
            </Card>

            <Card className="border-amber-200/80 bg-white">
              <CardHeader className="pb-3 flex flex-row items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <CardTitle>Recommended Improvements</CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                <ul className="space-y-2.5 text-xs text-slate-700">
                  {resume.analysisSummary?.improvements && resume.analysisSummary.improvements.length > 0 ? (
                    resume.analysisSummary.improvements.map((imp, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="text-amber-600 font-bold shrink-0 mt-0.5">!</span>
                        <span>{imp}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-slate-400 italic">No critical recommendations identified.</li>
                  )}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Extracted Skills Section */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Extracted Technical Skills</CardTitle>
              <p className="text-xs text-slate-500">Structured technical skills identified from your resume</p>
            </CardHeader>
            <CardContent className="pt-2 space-y-5">
              {resume.skillsByCategory &&
              Object.values(resume.skillsByCategory).some((skills) => skills?.length > 0) ? (
                Object.entries(resume.skillsByCategory).map(([category, skills]) => {
                  if (!skills || skills.length === 0) return null;
                  return (
                    <div key={category} className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">{category}</h4>
                      <div className="flex flex-wrap gap-2">
                        {skills.map((skill) => (
                          <span
                            key={skill.name}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800"
                          >
                            {skill.name}
                            <span className="text-[10px] text-slate-400 font-mono">({skill.level})</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-slate-400 italic">No structured skills detected in the parsed text.</p>
              )}
            </CardContent>
          </Card>

          {/* Projects Section */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Extracted Technical Projects</CardTitle>
              <p className="text-xs text-slate-500">Key engineering projects parsed from your resume</p>
            </CardHeader>
            <CardContent className="pt-2 space-y-4">
              {resume.projects && resume.projects.length > 0 ? (
                resume.projects.map((proj, idx) => (
                  <div
                    key={proj.id || idx}
                    className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/40 space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{proj.title}</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {proj.techStack &&
                          proj.techStack.map((tech) => (
                            <Badge key={tech} variant="neutral" size="sm">
                              {tech}
                            </Badge>
                          ))}
                      </div>
                    </div>
                    {proj.bullets && proj.bullets.length > 0 && (
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        {proj.bullets.map((bullet, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-2 leading-relaxed">
                            <span className="text-slate-400">•</span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">No distinct technical projects detected.</p>
              )}
            </CardContent>
          </Card>

          {/* Education Section */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Extracted Education</CardTitle>
            </CardHeader>
            <CardContent className="pt-2 space-y-3">
              {resume.education && resume.education.length > 0 ? (
                resume.education.map((edu, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50/50 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{edu.degree}</p>
                      <p className="text-slate-500">
                        {edu.institution} {edu.year ? `(${edu.year})` : ''}
                      </p>
                    </div>
                    {edu.score && <span className="font-bold text-brand-600">{edu.score}</span>}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">No educational background parsed.</p>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default ResumePage;
