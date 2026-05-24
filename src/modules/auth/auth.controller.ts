import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { authService } from './auth.service';
import { SignupBody, LoginBody } from './auth.types';

export const authController = {
  signup: catchAsync(async (req: Request, res: Response) => {
    const user = await authService.signup(req.body as SignupBody);

    sendResponse(res, {
      statusCode: StatusCodes.CREATED,
      success: true,
      message: 'User registered successfully',
      data: user,
    });
  }),

  login: catchAsync(async (req: Request, res: Response) => {
    const result = await authService.login(req.body as LoginBody);

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: 'Login successful',
      data: result,
    });
  }),
};
