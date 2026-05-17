type UserLike = {
  passwordHash?: string;
  [key: string]: unknown;
};

export function sanitizeUser<T extends UserLike | null | undefined>(user: T) {
  if (!user) {
    return user;
  }

  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

export function sanitizeUsers<T extends UserLike>(users: T[]) {
  return users.map((user) => sanitizeUser(user));
}
