import { Router } from 'express';
import * as projectController from '../controllers/project.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createProjectSchema, updateProjectSchema, reorderProjectsSchema } from '../schemas/project.schema.js';
import { protect, restrictTo } from '../middlewares/auth.middleware.js';

const router = Router();

// PUBLIC ROUTES
router.get('/', projectController.getAllProjects);
router.get('/:slug', projectController.getProjectBySlug);

// PROTECTED ROUTES
router.use(protect, restrictTo('ADMIN'));

router.post('/', validate(createProjectSchema), projectController.createProject);
// '/reorder' MUST be registered before '/:id' (same method, PATCH) or Express
// will match it as an :id param instead.
router.patch('/reorder', validate(reorderProjectsSchema), projectController.reorderProjects);
router.patch('/:id', validate(updateProjectSchema), projectController.updateProject);
router.delete('/:id', projectController.deleteProject);

export default router;