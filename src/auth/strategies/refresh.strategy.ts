import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { TAuthUser, TJwtPayload } from '../types';
import type { Request } from 'express';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
    constructor(configService: ConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromExtractors([req => req?.cookies?.refresh_token]),
            secretOrKey: configService.get<string>('JWT_REFRESH_SECRET')!,
            passReqToCallback: true,
        });
    }

    async validate(req: Request, payload: TJwtPayload): Promise<TAuthUser> {
        const refreshToken = req.cookies.refresh_token;

        return {
            id: payload.sub,
            email: payload.email,
            refreshToken,
        };
    }
}
