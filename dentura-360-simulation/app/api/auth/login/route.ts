import { NextResponse } from "next/server";
import { UserRepository } from "@/lib/repositories";
import { compare } from "bcryptjs";
import { SignJWT } from "jose";

// Environment variable for JWT secret should be set in .env.local
const JWT_SECRET = process.env.JWT_SECRET || 'default_jwt_secret_change_this';

export async function POST(request: Request) {
  try {
    // Parse request body
    const body = await request.json();
    const { email, password } = body;

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find user by email
    const user = await UserRepository.findByEmail(email);
    
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Check if user is active
    if (!user.isActive) {
      return NextResponse.json(
        { error: "Account is disabled" },
        { status: 403 }
      );
    }

    // Verify password
    const passwordValid = await compare(password, user.passwordHash);
    
    if (!passwordValid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Get user role
    const roleResult = await query(
      'SELECT name FROM roles WHERE id = $1',
      [user.roleId]
    );
    
    const role = roleResult.rowCount ? roleResult.rows[0].name : 'student';

    // Create JWT token using jose
    const secret = new TextEncoder().encode(JWT_SECRET);
    const token = await new SignJWT({
      userId: user.id,
      email: user.email,
      role,
      firstName: user.firstName,
      lastName: user.lastName
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('24h')
      .setIssuedAt()
      .sign(secret);

    // Return successful response with token
    return NextResponse.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role,
        profileImageUrl: user.profileImageUrl
      }
    });
    
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: "An error occurred during authentication" },
      { status: 500 }
    );
  }
}

// Import needed for the query function used above
import { query } from "@/lib/db";
