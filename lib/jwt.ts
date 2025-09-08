import jwt from 'jsonwebtoken';
import {cookies, headers} from 'next/headers';
import {connectToDB} from './db';
import User from './models/User';

// JWT configuration
const JWT_SECRET = (process.env.JWT_SECRET || 'your-secret-key-change-this-in-production') as jwt.Secret;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Types
export interface TokenPayload {
  userId: string;
  email: string;
  [key: string]: any; // Allow for additional payload properties
}

interface JwtToken {
  token: string;
  expiresAt: Date;
}

/**
 * Generate a JWT token for a user
 * @param payload - The data to encode in the token
 * @returns Object containing the token and expiration date
 */
export function generateToken(payload: TokenPayload): JwtToken {

  // Generate token
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);

  // Calculate expiration date
  const decoded = jwt.decode(token, { complete: true });
  const expiresAt = new Date((decoded?.payload as any).exp * 1000);

  return { token, expiresAt };
}

/**
 * Verify and decode a JWT token
 * @param token - The JWT token to verify
 * @returns The decoded token payload or null if invalid
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    console.log(error);
    return null;
  }
}

/**
 * Extract JWT token from request
 * @returns The token string or null if not found
 */
export async function extractTokenFromRequest(): Promise<string | null> {
  const headersList = await headers();
  const authorization = headersList.get('Authorization') || null;

  if (authorization && authorization.startsWith('Bearer ')) {
    return authorization.substring(7);
  }

  return null;
}

/**
 * Authenticate a request using JWT
 * @returns The decoded user payload or null if authentication fails
 */
export async function authenticateRequest(): Promise<TokenPayload | null> {
  const token = await extractTokenFromRequest();

  if (!token) {
    return null;
  }

  return verifyToken(token);
}

export async function verifyAdminAccess() {
  try {
    const cookieStore = await cookies();
    const tokenValue = cookieStore.get("token_DO_NOT_SHARE")?.value;

    if (!tokenValue) {
      throw new Error("Unauthorized");
    }

    const token = verifyToken(tokenValue);

    if (token == null) {
      throw new Error("Invalid token");
    }

    await connectToDB();

    const user = await User.findById({ _id: token.userId }).select("-password -__v");

    if (!user || !user.isAdmin) {
      throw new Error("Unauthorized");
    }

    return user;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error: any) {
    // Return a standardized error response
    return {
      error: true,
      status: 404,
      message: "Route not found!",
      response: Response.json({ error: "Route not found!" }, { status: 404 })
    };
  }
}