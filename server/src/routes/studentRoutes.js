import { Router } from 'express';
import { auth, allow } from '../middleware/auth.js';
import { getStudents, createStudent, updateStudent, deleteStudent } from '../controllers/studentController.js';

const router = Router();
router.use(auth, allow('admin'));

router.get('/', getStudents);
router.post('/', createStudent);
router.put('/:id', updateStudent);
router.delete('/:id', deleteStudent);

export default router;