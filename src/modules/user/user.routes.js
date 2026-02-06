import { Router } from 'express';
import { UserController } from './user.controller.js';
const router = Router();
const userController = new UserController();
router.post('/', userController.create);
router.get('/', userController.getAll);
router.get('/roles', userController.getRoles);
router.get('/:id', userController.getOne);
export default router;
