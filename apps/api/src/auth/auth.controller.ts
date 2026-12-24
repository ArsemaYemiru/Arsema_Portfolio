import { BadRequestException, Body, Controller, Get, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { CurrentUser, Public, SignInService } from '@nestjs/authentication';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import { CredentialsService } from './credentials.service.js';
import type { AdminPrincipal } from './auth.types.js';

const credentialsSchema = z.object({
  email: z.email().max(200),
  password: z.string().min(1).max(512),
});
type Credentials = z.infer<typeof credentialsSchema>;

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(512),
    newPassword: z.string().min(12, 'Use at least 12 characters').max(256),
  })
  .refine((v) => v.newPassword !== v.currentPassword, { message: 'The new password must be different', path: ['newPassword'] });
type ChangePassword = z.infer<typeof changePasswordSchema>;

@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentials: CredentialsService,
    private readonly signInService: SignInService,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(@Body({ schema: credentialsSchema }) body: Credentials) {
    const user = await this.credentials.verify(body.email, body.password);
    if (!user) throw new UnauthorizedException('Invalid email or password');
    await this.signInService.signIn(user.id, { method: 'password' });
    return user;
  }

  @Post('logout')
  @HttpCode(204)
  async logout() {
    if (!(await this.signInService.signOut())) throw new UnauthorizedException();
  }

  /** Changes the password, signs out every other session, and keeps this browser signed in. */
  @Post('password')
  @HttpCode(204)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async changePassword(@CurrentUser('id') userId: string, @Body({ schema: changePasswordSchema }) body: ChangePassword) {
    const changed = await this.credentials.changePassword(userId, body.currentPassword, body.newPassword);
    // 400, not 401: a 401 would make the dashboard treat this as a signed-out session.
    if (!changed) throw new BadRequestException('Your current password is incorrect');
    await this.signInService.signOutEverywhere(userId);
    await this.signInService.signIn(userId, { method: 'password' });
  }

  @Get('me')
  me(@CurrentUser() user: AdminPrincipal) {
    return user;
  }
}
