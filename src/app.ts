import express from 'express';
import { StatusCodes } from 'http-status-codes';
import authRoutes from './modules/auth/auth.routes';
import issuesRoutes from './modules/issues/issues.routes';
import { errorHandler } from './middlewares/errorHandler';

const app = express();

app.use(express.json());

app.get('/', (_req, res) => {
  res.status(StatusCodes.OK).json({ success: true, message: 'DevPulse API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/issues', issuesRoutes);

app.use((_req, res) => {
  res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

export default app;
