import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/** Guards admin-only routes. Requires a valid Bearer JWT. */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
