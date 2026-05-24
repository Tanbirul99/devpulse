import { pool } from '../../config/db';
import { AppError } from '../../utils/AppError';
import { StatusCodes } from 'http-status-codes';
import {
  Issue,
  IssueWithReporter,
  CreateIssueBody,
  UpdateIssueBody,
  IssueFilters,
  ReporterInfo,
} from './issues.types';

async function attachReporter(issues: Issue[]): Promise<IssueWithReporter[]> {
  if (issues.length === 0) return [];

  const reporterIds = [...new Set(issues.map((i) => i.reporter_id))];

  const usersResult = await pool.query<ReporterInfo & { id: number }>(
    'SELECT id, name, role FROM users WHERE id = ANY($1)',
    [reporterIds],
  );

  const reporterMap = new Map<number, ReporterInfo>();
  for (const u of usersResult.rows) {
    reporterMap.set(u.id, { id: u.id, name: u.name, role: u.role });
  }

  return issues.map(({ reporter_id, ...rest }) => ({
    ...rest,
    reporter: reporterMap.get(reporter_id) ?? { id: reporter_id, name: 'Unknown', role: 'unknown' },
  }));
}

export const issuesService = {
  async create(body: CreateIssueBody, reporterId: number): Promise<Issue> {
    const { title, description, type } = body;

    if (!title || !description || !type) {
      throw new AppError(StatusCodes.BAD_REQUEST, 'Title, description, and type are required');
    }

    if (title.trim().length > 150) {
      throw new AppError(StatusCodes.BAD_REQUEST, 'Title must not exceed 150 characters');
    }

    if (description.trim().length < 20) {
      throw new AppError(StatusCodes.BAD_REQUEST, 'Description must be at least 20 characters');
    }

    if (!['bug', 'feature_request'].includes(type)) {
      throw new AppError(StatusCodes.BAD_REQUEST, 'Type must be bug or feature_request');
    }

    const result = await pool.query<Issue>(
      `INSERT INTO issues (title, description, type, reporter_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [title.trim(), description.trim(), type, reporterId],
    );

    return result.rows[0];
  },

  async findAll(filters: IssueFilters): Promise<IssueWithReporter[]> {
    const { sort = 'newest', type, status } = filters;

    const conditions: string[] = [];
    const values: (string | number)[] = [];
    let idx = 1;

    if (type) {
      conditions.push(`type = $${idx++}`);
      values.push(type);
    }

    if (status) {
      conditions.push(`status = $${idx++}`);
      values.push(status);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const order = sort === 'oldest' ? 'ASC' : 'DESC';

    const result = await pool.query<Issue>(
      `SELECT * FROM issues ${where} ORDER BY created_at ${order}`,
      values,
    );

    return attachReporter(result.rows);
  },

  async findById(id: number): Promise<IssueWithReporter> {
    const result = await pool.query<Issue>('SELECT * FROM issues WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      throw new AppError(StatusCodes.NOT_FOUND, 'Issue not found');
    }

    const [issue] = await attachReporter(result.rows);
    return issue;
  },

  async update(
    id: number,
    body: UpdateIssueBody,
    requesterId: number,
    requesterRole: string,
  ): Promise<Issue> {
    const existing = await pool.query<Issue>('SELECT * FROM issues WHERE id = $1', [id]);

    if (existing.rows.length === 0) {
      throw new AppError(StatusCodes.NOT_FOUND, 'Issue not found');
    }

    const issue = existing.rows[0];

    if (requesterRole === 'contributor') {
      if (issue.reporter_id !== requesterId) {
        throw new AppError(StatusCodes.FORBIDDEN, 'You can only update your own issues');
      }
      if (issue.status !== 'open') {
        throw new AppError(StatusCodes.CONFLICT, 'You can only update issues that are open');
      }
      if (body.status !== undefined) {
        throw new AppError(StatusCodes.FORBIDDEN, 'Contributors cannot change issue status');
      }
    }

    const { title, description, type, status } = body;

    const fields: string[] = [];
    const values: (string | number)[] = [];
    let idx = 1;

    if (title !== undefined) {
      if (title.trim().length > 150) {
        throw new AppError(StatusCodes.BAD_REQUEST, 'Title must not exceed 150 characters');
      }
      fields.push(`title = $${idx++}`);
      values.push(title.trim());
    }

    if (description !== undefined) {
      if (description.trim().length < 20) {
        throw new AppError(StatusCodes.BAD_REQUEST, 'Description must be at least 20 characters');
      }
      fields.push(`description = $${idx++}`);
      values.push(description.trim());
    }

    if (type !== undefined) {
      if (!['bug', 'feature_request'].includes(type)) {
        throw new AppError(StatusCodes.BAD_REQUEST, 'Type must be bug or feature_request');
      }
      fields.push(`type = $${idx++}`);
      values.push(type);
    }

    if (status !== undefined) {
      if (!['open', 'in_progress', 'resolved'].includes(status)) {
        throw new AppError(StatusCodes.BAD_REQUEST, 'Invalid status value');
      }
      fields.push(`status = $${idx++}`);
      values.push(status);
    }

    if (fields.length === 0) {
      throw new AppError(StatusCodes.BAD_REQUEST, 'No valid fields provided for update');
    }

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await pool.query<Issue>(
      `UPDATE issues SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values,
    );

    return result.rows[0];
  },

  async remove(id: number): Promise<void> {
    const result = await pool.query('DELETE FROM issues WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      throw new AppError(StatusCodes.NOT_FOUND, 'Issue not found');
    }
  },
};
