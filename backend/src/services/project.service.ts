import { prisma } from '../config/db.js';
import { CreateProjectInput, UpdateProjectInput, ReorderProjectsInput } from '../schemas/project.schema.js';
import { AppError } from '../utils/appError.js';

export const getAllProjectsService = async (isFeatured?: boolean) => {
  return prisma.project.findMany({
    where: isFeatured !== undefined ? { isFeatured } : undefined,
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }], // secondary sort breaks ties deterministically
    include: {
      technologies: {
        include: {
          technology: true,
        },
      },
    },
  });
};

export const getProjectBySlugService = async (slug: string) => {
  const project = await prisma.project.findUnique({
    where: { slug },
    include: { technologies: { include: { technology: true } } },
  });

  if (!project) throw new AppError('Proje bulunamadı.', 404);
  return project;
};

export const createProjectService = async (input: CreateProjectInput) => {
  const { technologyIds, ...projectData } = input;

  const existing = await prisma.project.findUnique({ where: { slug: projectData.slug } });
  if (existing) throw new AppError('Bu slug zaten kullanılıyor.', 409);

  // order is never trusted from the client: always append to the end.
  // (every previous "create" call sent order=1, which made every project
  // collide on the same order value — manual reordering was broken at the root.)
  const maxOrderResult = await prisma.project.aggregate({ _max: { order: true } });
  const nextOrder = (maxOrderResult._max.order ?? -1) + 1;

  return prisma.project.create({
    data: {
      ...projectData,
      order: nextOrder,
      technologies: {
        create: technologyIds?.map((id) => ({ technologyId: id })) || [],
      },
    },
    include: { technologies: true },
  });
};

export const updateProjectService = async (id: string, input: UpdateProjectInput) => {
  const { technologyIds, ...projectData } = input;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) throw new AppError('Proje bulunamadı.', 404);

  if (projectData.slug && projectData.slug !== project.slug) {
    const slugTaken = await prisma.project.findUnique({ where: { slug: projectData.slug } });
    if (slugTaken) throw new AppError('Bu slug zaten kullanılıyor.', 409);
  }

  return prisma.project.update({
    where: { id },
    data: {
      ...projectData,
      ...(technologyIds !== undefined && {
        technologies: {
          deleteMany: {},
          create: technologyIds.map((techId) => ({ technologyId: techId })),
        },
      }),
    },
  });
};

export const reorderProjectsService = async ({ items }: ReorderProjectsInput) => {
  await prisma.$transaction(
    items.map((item) =>
      prisma.project.update({ where: { id: item.id }, data: { order: item.order } })
    )
  );
};

export const deleteProjectService = async (id: string) => {
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) throw new AppError('Proje bulunamadı.', 404);

  await prisma.project.delete({ where: { id } });
};