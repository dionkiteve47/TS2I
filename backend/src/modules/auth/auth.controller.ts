import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser } from './current-user.decorator';
import type { AuthenticatedUser } from '../../common/types';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /**
   * Brute-force protection: 10 attempts per 15 minutes per IP, keyed on IP
   * rather than on the submitted email so guessing the address does not buy a
   * fresh budget.
   *
   * Why 10 and not 5: successful logins are counted too (the throttler runs as
   * a guard, before the handler knows the outcome), and the TS2I team may
   * share one NAT'd office IP. 10 leaves room for a few fat-fingered passwords
   * without ever locking out a real admin, while still cutting an online
   * brute-force attempt from thousands of guesses per minute to 40 per hour —
   * which against even a modest password is not a viable attack.
   */
  @Throttle({ default: { ttl: 900_000, limit: 10 } })
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: AuthenticatedUser) {
    return user;
  }

  // Also credential-checking (it verifies the current password), so limit it too.
  @Throttle({ default: { ttl: 900_000, limit: 10 } })
  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.auth.changePassword(
      user.id,
      dto.currentPassword,
      dto.newPassword,
    );
  }
}
