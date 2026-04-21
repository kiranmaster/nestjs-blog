export type TJwtPayload = {
  sub: number;
  email: string;
};

export type TAuthUser = {
  id: number;
  email: string;
  refreshToken?: string | null;
};
