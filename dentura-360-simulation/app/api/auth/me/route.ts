import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { UserRepository } from "@/lib/repositories";

const JWT_SECRET = process.env.JWT_SECRET || 'default_jwt_secret_change_this';

export async function GET(request: Request) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: "Authorization token required" },
        { status: 401 }
      );
    }

    const token = authHeader.split(' ')[1];

    // Verify the token using jose
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);

    // Get fresh user data from database
    const user = await UserRepository.findById(payload.userId as string);
    
    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "User not found or inactive" },
        { status: 401 }
      );
    }

    // Get user role
    const { query } = await import("@/lib/db");
    const roleResult = await query(
      'SELECT name FROM roles WHERE id = $1',
      [user.roleId]
    );
    
    const role = roleResult.rowCount ? roleResult.rows[0].name : 'student';

    // Return user data
    return NextResponse.json({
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
    console.error('Auth me error:', error);
    return NextResponse.json(
      { error: "Invalid or expired token" },
      { status: 401 }
    );
  }
}
