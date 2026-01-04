import { Hono } from 'hono';
import { authMiddleware } from '../middleware/auth';
import { emailController } from '../controllers/email.controller';

const emailRoutes = new Hono();

// Email template management
emailRoutes.post('/templates', emailController.createTemplate);
emailRoutes.get('/templates', emailController.getTemplates);
emailRoutes.get('/templates/:name', emailController.getTemplateByName);
emailRoutes.put('/templates/:name', emailController.updateTemplate);
emailRoutes.delete('/templates/:name', emailController.deleteTemplate);

// User email management
emailRoutes.post('/users', emailController.createUserEmail);
emailRoutes.get('/users/:userId', emailController.getUserEmail);

export default emailRoutes;
