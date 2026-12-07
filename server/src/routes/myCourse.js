import { Router } from 'express';
import { auth, allow } from '../middleware/auth.js';
import {
  getCourses, getCoordinators, createCourse, updateCourse, deleteCourse,
  getCourseStudents, enrollStudents, unenrollStudent,
} from '../controllers/courseController.js';

const router = Router();
router.use(auth, allow('admin'));

router.get('/coordinators', getCoordinators);   // must stay ABOVE the '/:id' routes
router.get('/', getCourses);
router.post('/', createCourse);
router.put('/:id', updateCourse);
router.delete('/:id', deleteCourse);

router.get('/:id/students', getCourseStudents);
router.post('/:id/enroll', enrollStudents);
router.delete('/:id/enroll/:studentId', unenrollStudent);

export default router;