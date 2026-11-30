'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Upload, Loader2, Save, Check } from 'lucide-react';
import { uploadImage } from '@/services/upload.service';
import { getProjects, updateProject } from '@/services/project.service';
import { Button } from '@/components/ui/button';
import type { Project } from '@/types';

function EditProjectForm() {
  const { id: projectId } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState('');
  const [initialized, setInitialized] = useState(false);

  const { data: projects = [], isLoading: isLoadingProjects } = useQuery({
    queryKey: ['admin-projects'],
    queryFn: () => getProjects(),
  });

  const project = projects.find((p: Project) => p.id === projectId);

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    imageUrl: '',
    githubUrl: '',
    liveUrl: '',
    isFeatured: false,
  });

  useEffect(() => {
    if (project && !initialized) {
      setFormData({
        title: project.title,
        slug: project.slug,
        description: project.description,
        imageUrl: project.imageUrl || '',
        githubUrl: project.githubUrl || '',
        liveUrl: project.liveUrl || '',
        isFeatured: project.isFeatured,
      });
      setInitialized(true);
    }
  }, [project, initialized]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError('');

    try {
      const url = await uploadImage(file);
      setFormData((prev) => ({ ...prev, imageUrl: url }));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Görsel yüklenirken bir hata oluştu.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;

    setLoading(true);
    setError('');

    try {
      await updateProject(projectId, formData);
      await queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
      await queryClient.invalidateQueries({ queryKey: ['featured-projects'] });
      router.push('/admin/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Proje güncellenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  if (isLoadingProjects && !initialized) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isLoadingProjects && !project) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-12 space-y-4">
        <p className="text-sm text-muted-foreground">Proje bulunamadı.</p>
        <Link href="/admin/dashboard" className="text-sm text-primary hover:underline">
          Yönetim paneline dön
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 space-y-8">
      <div className="flex items-center justify-between border-b border-border pb-6">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/dashboard"
            className="p-2 rounded-[8px] bg-card border border-border text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <span className="text-xs font-mono text-primary uppercase tracking-widest">Yönetim Paneli</span>
            <h1 className="text-2xl font-bold text-foreground">Projeyi Düzenle</h1>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-[12px] bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-mono">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-mono text-muted-foreground">Proje Başlığı *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2.5 rounded-[12px] bg-card/60 border border-border text-foreground text-sm focus:outline-none focus:border-ring"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-mono text-muted-foreground">Slug (URL) *</label>
            <input
              type="text"
              required
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              className="w-full px-4 py-2.5 rounded-[12px] bg-card/60 border border-border text-foreground text-sm font-mono focus:outline-none focus:border-ring"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-mono text-muted-foreground">Kısa Açıklama *</label>
          <textarea
            required
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2.5 rounded-[12px] bg-card/60 border border-border text-foreground text-sm focus:outline-none focus:border-ring resize-none"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-mono text-muted-foreground">Proje Görseli (Cloudinary)</label>
          <div className="flex items-center gap-4">
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-[12px] bg-card border border-border text-muted-foreground text-sm hover:bg-muted transition-colors">
              {uploadingImage ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  Yükleniyor...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 text-muted-foreground" />
                  Görsel Seç
                </>
              )}
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>

            {formData.imageUrl && (
              <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                <Check className="w-4 h-4" /> Yüklendi
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-mono text-muted-foreground">GitHub URL</label>
            <input
              type="url"
              value={formData.githubUrl}
              onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
              className="w-full px-4 py-2.5 rounded-[12px] bg-card/60 border border-border text-foreground text-sm focus:outline-none focus:border-ring"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-mono text-muted-foreground">Live Demo URL</label>
            <input
              type="url"
              value={formData.liveUrl}
              onChange={(e) => setFormData({ ...formData, liveUrl: e.target.value })}
              className="w-full px-4 py-2.5 rounded-[12px] bg-card/60 border border-border text-foreground text-sm focus:outline-none focus:border-ring"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <input
            type="checkbox"
            id="isFeatured"
            checked={formData.isFeatured}
            onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
            className="w-4 h-4 rounded bg-card border-border text-primary focus:ring-0"
          />
          <label htmlFor="isFeatured" className="text-sm text-muted-foreground cursor-pointer">
            Ana sayfada öne çıkarılan proje olarak göster
          </label>
        </div>

        <div className="pt-4 border-t border-border flex justify-end">
          <Button type="submit" variant="default" disabled={loading || uploadingImage}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Değişiklikleri Kaydet
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function EditProjectPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <EditProjectForm />
    </Suspense>
  );
}