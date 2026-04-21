import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from 'src/user/user.service';
import bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RegisterDto } from './dto/register.dto';
import { TAuthUser, TJwtPayload } from './types';
import { Response } from 'express';

@Injectable()
export class AuthService {
  constructor(
    private configService: ConfigService,
    private userService: UserService,
    private jwtService: JwtService,
  ) { }

  private async signTokens(user: TAuthUser) {
    const payload: TJwtPayload = {
      sub: user.id,
      email: user.email,
    };

    const refrehpayload = {
      sub: user.id,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    const refreshToken = await this.jwtService.signAsync(refrehpayload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRE'),
    });

    return { accessToken, refreshToken };
  }

  async register(dto: RegisterDto) {
    const existingUser = await this.userService.findByEmail(dto.email);

    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await this.getHashValue(dto.password);
    dto.password = hashedPassword;
    return this.userService.create(dto);
  }

  async validateUser(email: string, pwd: string) {
    const user = await this.userService.findByEmail(email);
    if (!user) return null;
    const isMatch = await bcrypt.compare(pwd, user.password);
    if (!isMatch) return null;
    const { password, ...rest } = user;
    return rest;
  }

  async login(user: TAuthUser) {
    const tokens = await this.signTokens(user);

    const hashedRefreshToken = await this.getHashValue(
      tokens.refreshToken,
    );

    await this.userService.update(user.id, {
      refreshToken: hashedRefreshToken,
    });

    return tokens;
  }

  async getHashValue(value: string, saltRound = 10) {
    const hash = await bcrypt.hash(value, saltRound);
    return hash;
  }

  async refreshTokens(id: string, refreshToken: string) {

    const user = await this.userService.findOne(+id);

    if (!user || !user.refreshToken) throw new UnauthorizedException();


    const valid = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!valid) throw new UnauthorizedException();

    const tokens = await this.signTokens(user);

    const hashedRefresh = await this.getHashValue(tokens.refreshToken);

    await this.userService.update(user.id, { refreshToken: hashedRefresh });

    return tokens;
  }

  async logout(userId: string) {
    return await this.userService.updateRefreshToken(+userId, null);
  }
}
