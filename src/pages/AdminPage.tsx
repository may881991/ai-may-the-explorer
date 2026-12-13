import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Archive,
  CheckCircle2,
  Download,
  Edit3,
  ExternalLink,
  FolderPlus,
  Lock,
  LogOut,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase.ts';
import { useLocale } from '../lib/i18n.tsx';
import { formatFileSize, updatePageMeta } from '../lib/format.ts';
import type {
  AdminAnalyticsDTO,
  CategoryDTO,
  ResourceDTO,
  ResourceStatus,
} from '../types/resource.ts';
import {
  AdminResourceEditor,
  type ResourceFormPayload,
} from '../components/AdminResourceEditor.tsx';

interface AccountProfile {
  uid: string;
  email: string;
  displayName: string | null;
  role: string;
}

const ACCEPTED_FILE_EXTENSIONS =
  '.pdf,.docx,.doc,.xlsx,.pptx,.txt,.md,.csv,.zip';

export function AdminPage() {
  const { locale, t } = useLocale();

  const [fbUser, setFbUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [resources, setResources] = useState<ResourceDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalyticsDTO | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'resources' | 'categories'>(
    'resources',
  );
  const [statusFilter, setStatusFilter] = useState<'all' | ResourceStatus>(
    'all',
  );

  // Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<ResourceDTO | null>(
    null,
  );
  const [savingResource, setSavingResource] = useState(false);
  const [editorError, setEditorError] = useState<string | null>(null);

  // Upload state
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const uploadInputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  // Category creation state
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatMy, setNewCatMy] = useState('');
  const [newCatDescEn, setNewCatDescEn] = useState('');
  const [newCatDescMy, setNewCatDescMy] = useState('');
  const [savingCat, setSavingCat] = useState(false);

  useEffect(() => {
    updatePageMeta({
      title: `${t.admin.title} | May The Explorer`,
      description: t.admin.subtitle,
      path: '/admin',
    });
  }, [t.admin.title, t.admin.subtitle]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      setAuthReady(true);
      if (!user) {
        setProfile(null);
      }
    });
    return unsubscribe;
  }, []);

  const loadAdminDashboard = useCallback(async () => {
    if (!fbUser) return;
    setLoadingData(true);
    setBannerError(null);
    try {
      const meRes = await authFetch('/api/me');
      if (!meRes.ok) {
        const body = await meRes.json().catch(() => ({}));
        throw new Error(body.error || 'Could not verify founder account.');
      }
      const meData = (await meRes.json()) as { user: AccountProfile };
      setProfile(meData.user);

      if (meData.user.role !== 'admin') {
        return;
      }

      const dataRes = await authFetch('/api/admin/resources');
      if (!dataRes.ok) {
        const body = await dataRes.json().catch(() => ({}));
        throw new Error(body.error || 'Could not load admin dashboard.');
      }
      const data = (await dataRes.json()) as {
        resources: ResourceDTO[];
        categories: CategoryDTO[];
        analytics: AdminAnalyticsDTO;
      };
      setResources(data.resources ?? []);
      setCategories(data.categories ?? []);
      setAnalytics(data.analytics ?? null);
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Failed to load admin data.',
      );
    } finally {
      setLoadingData(false);
    }
  }, [fbUser]);

  useEffect(() => {
    if (authReady && fbUser) {
      loadAdminDashboard();
    }
  }, [authReady, fbUser, loadAdminDashboard]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in was cancelled.',
      );
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setProfile(null);
    setResources([]);
    setAnalytics(null);
  };

  const handleSaveResource = async (payload: ResourceFormPayload) => {
    setSavingResource(true);
    setEditorError(null);
    setBannerMessage(null);
    try {
      const url = editingResource
        ? `/api/admin/resources/${editingResource.id}`
        : '/api/admin/resources';
      const method = editingResource ? 'PUT' : 'POST';

      const res = await authFetch(url, {
        method,
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save resource.');
      }

      setEditorOpen(false);
      setEditingResource(null);
      setBannerMessage(
        editingResource
          ? 'Resource updated successfully.'
          : 'New resource created successfully.',
      );
      await loadAdminDashboard();
    } catch (err) {
      setEditorError(
        err instanceof Error ? err.message : 'Could not save resource.',
      );
    } finally {
      setSavingResource(false);
    }
  };

  const handleStatusChange = async (id: number, nextStatus: ResourceStatus) => {
    setBannerError(null);
    setBannerMessage(null);
    try {
      const res = await authFetch(`/api/admin/resources/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not update status.');
      }
      setBannerMessage(`Status updated to ${nextStatus}.`);
      await loadAdminDashboard();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Could not update status.',
      );
    }
  };

  const handleFileUpload = async (
    resourceId: number,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadingId(resourceId);
    setBannerError(null);
    setBannerMessage(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await authFetch(`/api/admin/resources/${resourceId}/file`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'File upload failed.');
      }
      setBannerMessage(`Attached "${file.name}" securely.`);
      await loadAdminDashboard();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'File upload failed.',
      );
    } finally {
      setUploadingId(null);
    }
  };

  const handleRemoveFile = async (resourceId: number) => {
    setBannerError(null);
    setBannerMessage(null);
    try {
      const res = await authFetch(`/api/admin/resources/${resourceId}/file`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not remove file.');
      }
      setBannerMessage('Attached file removed.');
      await loadAdminDashboard();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Could not remove file.',
      );
    }
  };

  const handlePreviewDownload = async (resource: ResourceDTO) => {
    if (!resource.file) return;
    setBannerError(null);
    try {
      const res = await authFetch(
        `/api/admin/resources/${resource.id}/file/preview`,
      );
      if (!res.ok) {
        throw new Error('Could not download preview file.');
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = resource.file.originalName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Preview download failed.',
      );
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatEn.trim() || !newCatMy.trim()) return;
    setSavingCat(true);
    setBannerError(null);
    setBannerMessage(null);
    try {
      const res = await authFetch('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({
          nameEn: newCatEn.trim(),
          nameMy: newCatMy.trim(),
          descriptionEn: newCatDescEn.trim(),
          descriptionMy: newCatDescMy.trim(),
          sortOrder: categories.length + 1,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not create category.');
      }
      setNewCatEn('');
      setNewCatMy('');
      setNewCatDescEn('');
      setNewCatDescMy('');
      setBannerMessage('Category created.');
      await loadAdminDashboard();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Could not create category.',
      );
    } finally {
      setSavingCat(false);
    }
  };

  if (!authReady) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center">
        <p className="text-sm text-[#18264A]/65">{t.library.loadingMessage}</p>
      </main>
    );
  }

  // Signed-out Gate
  if (!fbUser) {
    return (
      <main className="max-w-xl mx-auto px-4 sm:px-6 py-20">
        <section className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/15 p-8 sm:p-10 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#263D75]/10 text-[#263D75] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-[#263D75]">
              {t.admin.signInTitle}
            </h1>
            <p className="text-sm text-[#18264A]/75 leading-relaxed">
              {t.admin.signInBody}
            </p>
          </div>
          {authError && (
            <p role="alert" className="text-xs text-[#9E4E16]">
              {authError}
            </p>
          )}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleSignIn}
              className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-xl bg-[#263D75] text-[#FAF7F2] text-sm font-semibold hover:bg-[#1E3160] transition-colors cursor-pointer"
            >
              {t.admin.signInButton}
            </button>
          </div>
        </section>
      </main>
    );
  }

  // Non-admin Gate
  if (profile && profile.role !== 'admin') {
    return (
      <main className="max-w-xl mx-auto px-4 sm:px-6 py-20">
        <section className="rounded-2xl bg-[#FAF7F2] border border-[#9E4E16]/30 p-8 sm:p-10 text-center space-y-5">
          <h1 className="font-display text-2xl font-bold text-[#263D75]">
            {t.admin.accessDeniedTitle}
          </h1>
          <p className="text-sm text-[#18264A]/75 leading-relaxed">
            {t.admin.accessDeniedBody} ({profile.email})
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl border border-[#263D75]/20 text-sm font-medium text-[#263D75] hover:bg-[#263D75]/6 cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{t.admin.signOut}</span>
          </button>
        </section>
      </main>
    );
  }

  const filteredResources =
    statusFilter === 'all'
      ? resources
      : resources.filter((r) => r.status === statusFilter);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#263D75]/12">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#263D75]">
            {t.admin.title}
          </h1>
          <p className="text-sm text-[#18264A]/75">{t.admin.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {profile && (
            <span className="text-xs text-[#18264A]/65">{profile.email}</span>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#263D75]/20 bg-[#FAF7F2] text-xs font-medium text-[#263D75] hover:bg-[#263D75]/6 whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.admin.signOut}</span>
          </button>
        </div>
      </header>

      {/* Analytics Summary Strip */}
      {analytics && (
        <section
          aria-label="Resource statistics"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/12 p-5">
            <p className="text-xs font-medium text-[#18264A]/65">
              {t.admin.statsPublished}
            </p>
            <p className="font-display text-3xl font-bold text-[#263D75] mt-1 tabular-nums">
              {analytics.totalPublished}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/12 p-5">
            <p className="text-xs font-medium text-[#18264A]/65">
              {t.admin.statsDrafts}
            </p>
            <p className="font-display text-3xl font-bold text-[#263D75] mt-1 tabular-nums">
              {analytics.totalDrafts}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/12 p-5">
            <p className="text-xs font-medium text-[#18264A]/65">
              {t.admin.statsArchived}
            </p>
            <p className="font-display text-3xl font-bold text-[#263D75] mt-1 tabular-nums">
              {analytics.totalArchived}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/12 p-5">
            <p className="text-xs font-medium text-[#18264A]/65">
              {t.admin.statsDownloads}
            </p>
            <p className="font-display text-3xl font-bold text-[#263D75] mt-1 tabular-nums">
              {analytics.totalDownloads}
            </p>
            <p className="text-xs text-[#18264A]/60 mt-1 tabular-nums">
              EN: {analytics.downloadsByLocale.en} · MY:{' '}
              {analytics.downloadsByLocale.my}
            </p>
          </div>
        </section>
      )}

      {/* Feedback banners */}
      {bannerMessage && (
        <div
          role="status"
          className="rounded-xl bg-[#B9C7B4]/30 border border-[#263D75]/15 px-4 py-3 text-sm text-[#18264A] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#263D75] shrink-0" aria-hidden="true" />
          <span>{bannerMessage}</span>
        </div>
      )}
      {bannerError && (
        <div
          role="alert"
          className="rounded-xl bg-[#E58A49]/15 border border-[#9E4E16]/30 px-4 py-3 text-sm text-[#7A380C]"
        >
          {bannerError}
        </div>
      )}

      {/* Editor Modal / Panel */}
      {editorOpen && (
        <AdminResourceEditor
          initial={editingResource}
          categories={categories}
          saving={savingResource}
          error={editorError}
          onCancel={() => {
            setEditorOpen(false);
            setEditingResource(null);
            setEditorError(null);
          }}
          onSubmit={handleSaveResource}
        />
      )}

      {/* Workspace Tabs */}
      {!editorOpen && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#FAF7F2] border border-[#263D75]/15">
              <button
                type="button"
                onClick={() => setActiveTab('resources')}
                className={`px-4 py-2 min-h-[38px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'resources'
                    ? 'bg-[#263D75] text-[#FAF7F2]'
                    : 'text-[#263D75] hover:bg-[#263D75]/6'
                }`}
              >
                {t.admin.resourcesTab} ({resources.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('categories')}
                className={`px-4 py-2 min-h-[38px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'categories'
                    ? 'bg-[#263D75] text-[#FAF7F2]'
                    : 'text-[#263D75] hover:bg-[#263D75]/6'
                }`}
              >
                {t.admin.categoriesTab} ({categories.length})
              </button>
            </div>

            {activeTab === 'resources' && (
              <button
                type="button"
                onClick={() => {
                  setEditingResource(null);
                  setEditorError(null);
                  setEditorOpen(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl bg-[#E58A49] text-[#18264A] text-sm font-semibold hover:bg-[#DC7C38] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.admin.newResource}</span>
              </button>
            )}
          </div>

          {activeTab === 'resources' && (
            <div className="space-y-5">
              {/* Status Filters */}
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'published', 'draft', 'archived'] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3.5 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        statusFilter === st
                          ? 'bg-[#263D75] text-[#FAF7F2]'
                          : 'bg-[#FAF7F2] text-[#263D75] border border-[#263D75]/15 hover:bg-[#263D75]/6'
                      }`}
                    >
                      {st === 'all' ? 'All' : t.statuses[st]}
                    </button>
                  ),
                )}
              </div>

              <p className="text-xs text-[#18264A]/65">
                {t.admin.allowedFormatsHint}
              </p>

              {loadingData ? (
                <p className="text-sm text-[#18264A]/65 py-8">
                  {t.library.loadingMessage}
                </p>
              ) : filteredResources.length === 0 ? (
                <div className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/12 p-8 text-center text-sm text-[#18264A]/70">
                  No resources in this status view yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredResources.map((res) => (
                    <article
                      key={res.id}
                      className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/12 p-6 space-y-4"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#263D75]/75 tabular-nums">
                            <span className="font-semibold text-[#263D75]">
                              {t.statuses[res.status]}
                            </span>
                            {res.isFeatured && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-[#9E4E16]">
                                  Featured
                                </span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span>
                              {locale === 'my'
                                ? res.category.nameMy
                                : res.category.nameEn}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{t.resourceTypes[res.resourceType]}</span>
                            <span aria-hidden="true">·</span>
                            <span>{res.downloadCount} downloads</span>
                          </div>

                          <h3 className="font-display text-lg sm:text-xl font-bold text-[#263D75]">
                            {res.titleEn}
                          </h3>
                          <p className="text-sm text-[#18264A]/75">
                            {res.titleMy}
                          </p>
                        </div>

                        {/* Resource Action Buttons */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {res.status === 'published' && (
                            <Link
                              to={`/resources/${res.slug}`}
                              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#263D75]/20 text-xs font-medium text-[#263D75] hover:bg-[#263D75]/6 whitespace-nowrap"
                            >
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>View Live</span>
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setEditingResource(res);
                              setEditorError(null);
                              setEditorOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#263D75]/20 text-xs font-medium text-[#263D75] hover:bg-[#263D75]/6 whitespace-nowrap cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          {res.status !== 'published' && (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(res.id, 'published')
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg bg-[#263D75] text-[#FAF7F2] text-xs font-medium hover:bg-[#1E3160] whitespace-nowrap cursor-pointer"
                            >
                              <span>{t.admin.publish}</span>
                            </button>
                          )}

                          {res.status === 'published' && (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(res.id, 'draft')
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#263D75]/20 text-xs font-medium text-[#263D75] hover:bg-[#263D75]/6 whitespace-nowrap cursor-pointer"
                            >
                              <span>{t.admin.moveToDraft}</span>
                            </button>
                          )}

                          {res.status !== 'archived' ? (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(res.id, 'archived')
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#9E4E16]/30 text-xs font-medium text-[#9E4E16] hover:bg-[#E58A49]/15 whitespace-nowrap cursor-pointer"
                            >
                              <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.admin.archive}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(res.id, 'draft')
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#263D75]/20 text-xs font-medium text-[#263D75] hover:bg-[#263D75]/6 whitespace-nowrap cursor-pointer"
                            >
                              <span>{t.admin.restore}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* File Attachment Row */}
                      <div className="pt-4 border-t border-[#263D75]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="text-xs text-[#18264A]/75 tabular-nums">
                          {res.file ? (
                            <span>
                              Attached file:{' '}
                              <strong className="text-[#263D75]">
                                {res.file.originalName}
                              </strong>{' '}
                              ({res.file.fileExtension} ·{' '}
                              {formatFileSize(res.file.sizeBytes)})
                            </span>
                          ) : (
                            <span>{t.admin.noFileAttached}</span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <input
                            ref={(el) => {
                              uploadInputRefs.current[res.id] = el;
                            }}
                            type="file"
                            accept={ACCEPTED_FILE_EXTENSIONS}
                            onChange={(e) => handleFileUpload(res.id, e)}
                            className="hidden"
                          />
                          <button
                            type="button"
                            disabled={uploadingId === res.id}
                            onClick={() =>
                              uploadInputRefs.current[res.id]?.click()
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-[#E58A49] text-[#18264A] text-xs font-semibold hover:bg-[#DC7C38] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {uploadingId === res.id
                                ? 'Uploading...'
                                : res.file
                                  ? t.admin.replaceFile
                                  : t.admin.uploadFile}
                            </span>
                          </button>

                          {res.file && (
                            <>
                              <button
                                type="button"
                                onClick={() => handlePreviewDownload(res)}
                                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#263D75]/20 text-xs font-medium text-[#263D75] hover:bg-[#263D75]/6 whitespace-nowrap cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t.admin.previewFile}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveFile(res.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#9E4E16]/30 text-xs font-medium text-[#9E4E16] hover:bg-[#E58A49]/15 whitespace-nowrap cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t.admin.removeFile}</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-3">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/12 p-5 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <h3 className="font-display text-base font-bold text-[#263D75]">
                        {cat.nameEn}
                      </h3>
                      <p className="text-sm text-[#18264A]/80">{cat.nameMy}</p>
                      <p className="text-xs text-[#18264A]/60 font-mono">
                        /{cat.slug}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#263D75]/75 tabular-nums whitespace-nowrap">
                      {cat.publishedCount ?? 0} published
                    </span>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleCreateCategory}
                className="lg:col-span-5 rounded-2xl bg-[#FAF7F2] border border-[#263D75]/15 p-6 space-y-4 self-start"
              >
                <div className="flex items-center gap-2 text-[#263D75]">
                  <FolderPlus className="w-4 h-4" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold">
                    {t.admin.addCategory}
                  </h3>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#263D75]">
                    Name (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCatEn}
                    onChange={(e) => setNewCatEn(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#263D75]">
                    Name (Burmese) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCatMy}
                    onChange={(e) => setNewCatMy(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#263D75]">
                    Description (English)
                  </label>
                  <textarea
                    rows={2}
                    value={newCatDescEn}
                    onChange={(e) => setNewCatDescEn(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#263D75]">
                    Description (Burmese)
                  </label>
                  <textarea
                    rows={2}
                    value={newCatDescMy}
                    onChange={(e) => setNewCatDescMy(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingCat}
                  className="w-full py-2.5 min-h-[42px] rounded-xl bg-[#263D75] text-[#FAF7F2] text-sm font-semibold hover:bg-[#1E3160] disabled:opacity-60 cursor-pointer"
                >
                  {savingCat ? t.admin.saving : t.admin.addCategory}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
