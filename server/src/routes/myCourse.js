import { Router } from 'express';
import { auth, allow } from '../middleware/auth.js';
import { getCourses, createCourse, updateCourse, deleteCourse } from '../controllers/courseController.js';

const router = Router();
router.use(auth, allow('admin'));

router.get('/', getCourses);
router.post('/', createCourse);
router.put('/:id', updateCourse);
router.delete('/:id', deleteCourse);

export default router;

