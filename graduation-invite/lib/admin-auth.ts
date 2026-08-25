export type AdminCredentials = {
  username: string;
  password: string;
};

const MINIMUM_PASSWORD_LENGTH = 16;

export function getAdminCredentials(): AdminCredentials | null {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password || password.length < MINIMUM_PASSWORD_LENGTH) {
    return null;
  }

  return { username, password };
}

function constantTimeEqual(left: string, right: string) {
  const length = Math.max(left.length, right.length);
  let difference = left.length ^ right.length;

  for (let index = 0; index < length; index += 1) {
    difference |= (left.charCodeAt(index) || 0) ^ (right.charCodeAt(index) || 0);
  }

  return difference === 0;
}

function decodeBasicCredentials(authorization: string) {
  const [scheme, encoded, extra] = authorization.trim().split(/\s+/);

  if (scheme?.toLowerCase() !== "basic" || !encoded || extra) {
    return null;
  }

  try {
    const decoded = Buffer.from(encoded, "base64").toString("utf8");
    const separatorIndex = decoded.indexOf(":");

    if (separatorIndex < 0) {
      return null;
    }

    return {
      username: decoded.slice(0, separatorIndex),
      password: decoded.slice(separatorIndex + 1),
    };
  } catch {
    return null;
  }
}

export function isAdminAuthorizationValid(
  authorization: string | null,
  credentials = getAdminCredentials(),
) {
  if (!authorization || !credentials) {
    return false;
  }

  const submitted = decodeBasicCredentials(authorization);

  if (!submitted) {
    return false;
  }

  return (
    constantTimeEqual(submitted.username, credentials.username) &&
    constantTimeEqual(submitted.password, credentials.password)
  );
}
