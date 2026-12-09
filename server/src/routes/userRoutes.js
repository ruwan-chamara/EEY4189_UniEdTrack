import { Router } from 'express';
import { auth, allow } from '../middleware/auth.js';
import { getUsers, createUser, updateUser, deleteUser } from '../controllers/userController.js';

const router = Router();
router.use(auth, allow('admin'));
router.get('/', getUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);
export default router;