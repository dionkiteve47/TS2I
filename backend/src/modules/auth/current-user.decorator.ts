import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthenticatedUser } from '../../common/types';

/** Injects the authenticated admin (set by JwtStrategy) into a controller handler. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser => {
    // Typing getRequest() is what makes this safe: JwtStrategy.validate() returns an
    // AuthenticatedUser and Passport assigns it to request.user, so the shape is
    // guaranteed by the time a handler using @CurrentUser() runs. Reading it off an
    // untyped request instead would be an `any` access (no-unsafe-member-access).
    const request = ctx
      .switchToHttp()
      .getRequest<{ user: AuthenticatedUser }>();
    return request.user;
  },
);
