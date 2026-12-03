export interface User {
  id: number | string;
  firstname: string;
  lastname: string;
  email: string;
  role: 'admin' | 'user';
}
