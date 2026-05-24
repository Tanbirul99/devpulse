import { Router } from 'express';
import { issuesController } from './issues.controller';
import { authenticate, requireRole } from '../../middlewares/auth.middleware';

const router = Router();

router.get('/', issuesController.getAll);
router.get('/:id', issuesController.getOne);
router.post('/', authenticate, issuesController.create);
router.patch('/:id', authenticate, issuesController.update);
router.delete('/:id', authenticate, requireRole('maintainer'), issuesController.remove);

export default router;
