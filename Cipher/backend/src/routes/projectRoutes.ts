import express from 'express';
import * as projectController from '../controllers/projectController';

const router = express.Router();

// Project routes
router.post('/', projectController.createProject);
router.get('/:id', projectController.getProject);
router.put('/:id', projectController.updateProject);

// File operations
router.get('/:projectId/files/*', projectController.getFileContent);
router.put('/:projectId/files/*', projectController.updateFileContent);
router.delete('/:projectId/files/*', projectController.deleteFile);

export default router;
