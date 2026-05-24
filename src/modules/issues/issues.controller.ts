import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { issuesService } from './issues.service';
import { CreateIssueBody, UpdateIssueBody, IssueFilters } from './issues.types';

export const issuesController = {
  create: catchAsync(async (req: Request, res: Response) => {
    const issue = await issuesService.create(
      req.body as CreateIssueBody,
      req.user!.id,
    );

    sendResponse(res, {
      statusCode: StatusCodes.CREATED,
      success: true,
      message: 'Issue created successfully',
      data: issue,
    });
  }),

  getAll: catchAsync(async (req: Request, res: Response) => {
    const filters: IssueFilters = {
      sort: req.query.sort as IssueFilters['sort'],
      type: req.query.type as IssueFilters['type'],
      status: req.query.status as IssueFilters['status'],
    };

    const issues = await issuesService.findAll(filters);

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: 'Issues retrived successfully',
      data: issues,
    });
  }),

  getOne: catchAsync(async (req: Request, res: Response) => {
    const issue = await issuesService.findById(Number(req.params.id));

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: 'Issue retrived successfully',
      data: issue,
    });
  }),

  update: catchAsync(async (req: Request, res: Response) => {
    const issue = await issuesService.update(
      Number(req.params.id),
      req.body as UpdateIssueBody,
      req.user!.id,
      req.user!.role,
    );

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: 'Issue updated successfully',
      data: issue,
    });
  }),

  remove: catchAsync(async (req: Request, res: Response) => {
    await issuesService.remove(Number(req.params.id));

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: 'Issue deleted successfully',
    });
  }),
};
