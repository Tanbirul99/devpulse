export type Role = 'contributor' | 'maintainer';

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
}

export type PublicUser = Omit<User, 'password'>;

export interface SignupBody {
  name: string;
  email: string;
  password: string;
  role?: Role;
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface JwtPayload {
  id: number;
  name: string;
  role: Role;
}
