import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  GraduationCap,
  Building,
  Target,
  Edit3,
  ExternalLink,
  Code2,
  CheckCircle2,
  BookOpen,
  Briefcase,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { apiService } from '../../services/api';

export const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load real resume data for skills and education
  const [resume, setResume] = useState(null);
  const [isLoadingResume, setIsLoadingResume] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchResume = async () => {
      try {
        const response = await apiService.getResume();
        if (isMounted && response?.data) {
          setResume(response.data);
        }
      } catch (err) {
        console.warn('Could not fetch resume for profile:', err.message);
      } finally {
        if (isMounted) {
          setIsLoadingResume(false);
        }
      }
    };

    fetchResume();
    return () => {
      isMounted = false;
    };
  }, []);

  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    role: user?.role || '',
    college: user?.college || '',
    degree: user?.degree || '',
    batch: user?.batch || '',
    cgpa: user?.cgpa || '',
    targetCompany: user?.targetCompany || '',
    targetRole: user?.targetRole || '',
    phone: user?.phone || '',
    github: user?.github || '',
    linkedin: user?.linkedin || '',
    leetcode: user?.leetcode || '',
    bio: user?.bio || '',
  });

  const handleOpenEdit = () => {
    setEditForm({
      name: user?.name || '',
      role: user?.role || '',
      college: user?.college || '',
      degree: user?.degree || '',
      batch: user?.batch || '',
      cgpa: user?.cgpa || '',
      targetCompany: user?.targetCompany || '',
      targetRole: user?.targetRole || '',
      phone: user?.phone || '',
      github: user?.github || '',
      linkedin: user?.linkedin || '',
      leetcode: user?.leetcode || '',
      bio: user?.bio || '',
    });
    setSaveError(null);
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsSaving(true);
    setSaveError(null);

    try {
      const response = await apiService.updateProfile(editForm);
      if (response?.user) {
        updateUser(response.user);
      } else {
        updateUser(editForm);
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
      setIsEditModalOpen(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
      const msg = err.response?.data?.message || err.message || 'Failed to update profile. Please try again.';
      setSaveError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const totalSkillsCount = resume?.skillsByCategory
    ? Object.values(resume.skillsByCategory).reduce((acc, cat) => acc + (cat?.length || 0), 0)
    : 0;

  return (
    <div className="space-y-6">
      {/* Save Success Notice */}
      {saveSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 flex items-center gap-2.5 shadow-subtle">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-medium">Profile details updated successfully!</span>
        </div>
      )}

      {/* Header Profile Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-subtle flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-brand-600 text-white font-bold text-xl flex items-center justify-center shadow-sm">
            {user?.name
              ? user.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()
              : 'AP'}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{user?.name}</h1>
              <Badge variant="primary" size="sm">{user?.batch || '2025 Batch'}</Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">{user?.role || 'Aspiring Software Engineer'}</p>
            <p className="text-xs text-slate-400">{user?.college || 'Engineering Institute'}</p>
          </div>
        </div>

        <Button variant="outline" size="sm" leftIcon={Edit3} onClick={handleOpenEdit}>
          Edit Profile
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Personal Info & Target Role */}
        <div className="space-y-6">
          {/* Personal Information */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="pt-2 space-y-3.5 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">Email</span>
                <span className="font-medium text-slate-800 flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {user?.email}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Phone</span>
                <span className="font-medium text-slate-800 flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {user?.phone || 'Not provided'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Degree & Branch</span>
                <span className="font-medium text-slate-800 flex items-center gap-2">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                  {user?.degree || 'B.Tech in Computer Science'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Current CGPA</span>
                <span className="font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded inline-block">
                  {user?.cgpa ? `${user.cgpa} CGPA` : 'Not specified'}
                </span>
              </div>

              {(user?.github || user?.linkedin || user?.leetcode) && (
                <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                  <span className="text-slate-400 block">External Profiles</span>
                  <div className="flex flex-wrap gap-2">
                    {user?.github && (
                      <a
                        href={user.github.startsWith('http') ? user.github : `https://${user.github}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium text-xs flex items-center gap-1.5 transition-colors"
                      >
                        GitHub
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </a>
                    )}
                    {user?.linkedin && (
                      <a
                        href={user.linkedin.startsWith('http') ? user.linkedin : `https://${user.linkedin}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium text-xs flex items-center gap-1.5 transition-colors"
                      >
                        LinkedIn
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </a>
                    )}
                    {user?.leetcode && (
                      <a
                        href={user.leetcode.startsWith('http') ? user.leetcode : `https://${user.leetcode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium text-xs flex items-center gap-1.5 transition-colors"
                      >
                        LeetCode
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Target Role & Target Companies */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle>Placement Targets</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenEdit}
                leftIcon={Edit3}
                className="text-xs h-7 px-2.5"
              >
                Change Target
              </Button>
            </CardHeader>
            <CardContent className="pt-2 space-y-4">
              <div>
                <span className="text-xs text-slate-400 block mb-1">Primary Target Company</span>
                <div className="p-3 bg-brand-50/60 border border-brand-200/80 rounded-lg flex items-center justify-between">
                  <span className="text-sm font-bold text-brand-900">{user?.targetCompany || 'Not Specified'}</span>
                  <Badge variant="primary" size="sm">{user?.targetCompany ? 'Priority 1' : 'Set in Profile'}</Badge>
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-1">Target Designation</span>
                <p className="text-xs font-semibold text-slate-800">{user?.targetRole || 'Software Engineer'}</p>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-1.5">Secondary Focus Companies</span>
                <div className="flex flex-wrap gap-1.5">
                  {(user?.secondaryTargets && user.secondaryTargets.length > 0 ? user.secondaryTargets : ['Nutanix', 'Accenture', 'Cognizant', 'Capgemini']).map((comp) => (
                    <span
                      key={comp}
                      className="text-xs font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200"
                    >
                      {comp}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right 2 Columns: Skills & Education */}
        <div className="lg:col-span-2 space-y-6">
          {/* Verified Skills Matrix */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle>Extracted Technical Skills</CardTitle>
                <p className="text-xs text-slate-500">Categorized competencies verified from uploaded resume</p>
              </div>
              {totalSkillsCount > 0 && (
                <Badge variant="success" size="sm" dot>
                  {totalSkillsCount} Verified
                </Badge>
              )}
            </CardHeader>
            <CardContent className="pt-2 space-y-5">
              {isLoadingResume ? (
                <div className="py-6 flex justify-center text-slate-400 text-xs">
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Loading verified skills...
                </div>
              ) : resume?.skillsByCategory && totalSkillsCount > 0 ? (
                Object.entries(resume.skillsByCategory).map(([category, skills]) => {
                  if (!skills || skills.length === 0) return null;
                  return (
                    <div key={category} className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">{category}</h4>
                      <div className="flex flex-wrap gap-2">
                        {skills.map((skill) => (
                          <span
                            key={skill.name}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 hover:border-brand-300 transition-colors"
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
                <div className="py-6 text-center text-xs text-slate-400">
                  <p>No verified skills found.</p>
                  <p className="mt-1 text-slate-500">Upload your PDF resume in the Resume section to populate structured skills.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Education Timeline */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Education Background</CardTitle>
            </CardHeader>
            <CardContent className="pt-2 space-y-4">
              {isLoadingResume ? (
                <div className="py-6 flex justify-center text-slate-400 text-xs">
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Loading education...
                </div>
              ) : resume?.education && resume.education.length > 0 ? (
                resume.education.map((edu, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-100 bg-slate-50/50">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs sm:text-sm font-semibold text-slate-900">{edu.degree}</h4>
                        {edu.year && <span className="text-xs font-medium text-slate-400">{edu.year}</span>}
                      </div>
                      {edu.institution && <p className="text-xs text-slate-500 mt-0.5">{edu.institution}</p>}
                      {edu.score && (
                        <span className="text-xs font-semibold text-brand-600 mt-1 inline-block">
                          {edu.score}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-100 bg-slate-50/50">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs sm:text-sm font-semibold text-slate-900">
                      {user?.degree || 'Undergraduate Engineering Program'}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">{user?.college || 'University Department'}</p>
                    {user?.cgpa && (
                      <span className="text-xs font-semibold text-brand-600 mt-1 inline-block">
                        CGPA: {user.cgpa}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => !isSaving && setIsEditModalOpen(false)}
        title="Edit Student Profile"
        description="Update your personal details, academic metrics, and placement preferences."
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={isSaving}
              onClick={() => setIsEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isSaving}
              onClick={handleSaveProfile}
            >
              Save Changes
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveProfile} className="space-y-3.5">
          {saveError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          <Input
            label="Full Name"
            value={editForm.name}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
            required
          />
          <Input
            label="Headline / Role"
            value={editForm.role}
            onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="College Name"
              value={editForm.college}
              onChange={(e) => setEditForm({ ...editForm, college: e.target.value })}
            />
            <Input
              label="Degree / Branch"
              value={editForm.degree}
              onChange={(e) => setEditForm({ ...editForm, degree: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Batch / Year"
              value={editForm.batch}
              onChange={(e) => setEditForm({ ...editForm, batch: e.target.value })}
              placeholder="e.g. 2021 - 2025"
            />
            <Input
              label="CGPA"
              value={editForm.cgpa}
              onChange={(e) => setEditForm({ ...editForm, cgpa: e.target.value })}
              placeholder="e.g. 8.6"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Primary Target Company"
              value={editForm.targetCompany}
              onChange={(e) => setEditForm({ ...editForm, targetCompany: e.target.value })}
            />
            <Input
              label="Target Role"
              value={editForm.targetRole}
              onChange={(e) => setEditForm({ ...editForm, targetRole: e.target.value })}
            />
          </div>
          <Input
            label="Contact Phone"
            value={editForm.phone}
            onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
            placeholder="+91 98765 43210"
          />
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="GitHub URL"
              value={editForm.github}
              onChange={(e) => setEditForm({ ...editForm, github: e.target.value })}
              placeholder="github.com/username"
            />
            <Input
              label="LinkedIn URL"
              value={editForm.linkedin}
              onChange={(e) => setEditForm({ ...editForm, linkedin: e.target.value })}
              placeholder="linkedin.com/in/username"
            />
            <Input
              label="LeetCode URL"
              value={editForm.leetcode}
              onChange={(e) => setEditForm({ ...editForm, leetcode: e.target.value })}
              placeholder="leetcode.com/username"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProfilePage;
