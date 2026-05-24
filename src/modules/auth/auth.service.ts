import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../../config/db';
import { AppError } from '../../utils/AppError';
import { StatusCodes } from 'http-status-codes';
import { SignupBody, LoginBody, PublicUser, JwtPayload, User } from './auth.types';

export const authService = {
  async signup(body: SignupBody): Promise<PublicUser> {
    const { name, email, password, role = 'contributor' } = body;

    if (!name || !email || !password) {
      throw new AppError(StatusCodes.BAD_REQUEST, 'Name, email, and password are required');
    }

    if (!['contributor', 'maintainer'].includes(role)) {
      throw new AppError(StatusCodes.BAD_REQUEST, 'Role must be contributor or maintainer');
    }

    const hashed = await bcrypt.hash(password, 10);

    const result = await pool.query<PublicUser>(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name.trim(), email.toLowerCase().trim(), hashed, role],
    );

    return result.rows[0];
  },

  async login(body: LoginBody): Promise<{ token: string; user: PublicUser }> {
    const { email, password } = body;

    if (!email || !password) {
      throw new AppError(StatusCodes.BAD_REQUEST, 'Email and password are required');
    }

    const result = await pool.query<User>(
      'SELECT * FROM users WHERE email = $1',
      [email.toLowerCase().trim()],
    );

    const user = result.rows[0];

    if (!user) {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Invalid credentials');
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      throw new AppError(StatusCodes.UNAUTHORIZED, 'Invalid credentials');
    }

    const payload: JwtPayload = { id: user.id, name: user.name, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET as string, { expiresIn: '7d' });

    const publicUser: PublicUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };

    return { token, user: publicUser };
  },
};
