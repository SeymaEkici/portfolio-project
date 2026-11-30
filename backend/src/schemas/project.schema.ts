import { z } from 'zod';

const projectCore = {
  title: z.string().min(1, 'Başlık zorunludur.'),
  slug: z.string().min(1, 'Slug zorunludur.'),
  description: z.string().min(1, 'Açıklama zorunludur.'),
  content: z.string().optional(),
  imageUrl: z.string().url('Geçerli bir URL giriniz.').optional().or(z.literal('')),
  githubUrl: z.string().url('Geçerli bir URL giriniz.').optional().or(z.literal('')),
  liveUrl: z.string().url('Geçerli bir URL giriniz.').optional().or(z.literal('')),
  isFeatured: z.boolean().default(false),
  order: z.number().int().default(0),
  technologyIds: z.array(z.string().uuid('Geçersiz teknoloji ID formatı.')).optional(),
};

export const createProjectSchema = z.object({
  body: z.object(projectCore),
});

export const updateProjectSchema = z.object({
  body: z.object(projectCore).partial(),
  params: z.object({
    id: z.string().uuid('Geçersiz proje ID.'),
  }),
});

export const reorderProjectsSchema = z.object({
  body: z.object({
    items: z
      .array(
        z.object({
          id: z.string().uuid('Geçersiz proje ID.'),
          order: z.number().int(),
        })
      )
      .min(1, 'En az bir proje gereklidir.'),
  }),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>['body'];
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>['body'];
export type ReorderProjectsInput = z.infer<typeof reorderProjectsSchema>['body'];