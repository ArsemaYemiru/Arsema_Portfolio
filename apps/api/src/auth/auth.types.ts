export interface AdminPrincipal {
  id: string;
  email: string;
}

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AdminPrincipal;
  }
}
