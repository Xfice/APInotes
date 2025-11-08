import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { User } from '../users/schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService, private readonly jwtService: JwtService) {}

  async validateOrCreateGoogleUser(profile: {
    id: string;
    emails?: { value: string }[];
    displayName?: string;
    photos?: { value: string }[];
  }): Promise<User> {
    const email = profile.emails?.[0]?.value || `${profile.id}@google.local`;
    const picture = profile.photos?.[0]?.value;
    return this.usersService.findOrCreate({
      googleId: profile.id,
      email,
      name: profile.displayName,
      picture,
    });
  }

  signJwt(user: User) {
    const payload = { sub: (user as any)._id.toString(), email: user.email, role: (user as any).role };
    return this.jwtService.sign(payload);
  }
}




