import { NextResponse } from "next/server";
import { UserRepository } from "@/lib/repositories";
import { hash } from "bcryptjs";
import { query } from "@/lib/db";

export async function POST(request: Request) {
  try {
    // Parse request body
    const body = await request.json();
    const { email, password, firstName, lastName, role = 'student' } = body;

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json(
        { error: "Email, password, first name, and last name are required" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Validate password strength
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await UserRepository.findByEmail(email);
    
    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 409 }
      );
    }

    // Get role ID
    const roleResult = await query(
      'SELECT id FROM roles WHERE name = $1',
      [role]
    );
    
    if (!roleResult.rowCount) {
      return NextResponse.json(
        { error: "Invalid role specified" },
        { status: 400 }
      );
    }

    const roleId = roleResult.rows[0].id;

    // Hash password
    const passwordHash = await hash(password, 12);

    // Create user
    const user = await UserRepository.create({
      email,
      passwordHash,
      firstName,
      lastName,
      roleId,
      profileImageUrl: undefined,
      isActive: true
    });

    // Return success response (don't auto-login, require explicit login)
    return NextResponse.json({
      message: "User created successfully. Please log in.",
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role,
        profileImageUrl: user.profileImageUrl
      }
    }, { status: 201 });
    
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: "An error occurred during registration" },
      { status: 500 }
    );
  }
}