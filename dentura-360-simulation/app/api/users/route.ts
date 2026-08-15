import { NextResponse } from "next/server";
import { UserRepository } from "@/lib/repositories";

// GET /api/users - Get all users (admin only)
export async function GET(request: Request) {
  try {
    // Check if user has admin rights from the headers set by middleware
    const role = request.headers.get('x-user-role');
    
    if (role !== 'admin') {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Extract query parameters
    const url = new URL(request.url);
    const role_filter = url.searchParams.get('role');
    const isActive = url.searchParams.get('isActive') === 'true' ? true : 
                     url.searchParams.get('isActive') === 'false' ? false : 
                     undefined;
    
    // Get users with optional filters
    const users = await UserRepository.findAll({
      role: role_filter || undefined,
      isActive
    });
    
    // Remove sensitive information like password hashes
    const sanitizedUsers = users.map(user => {
      const { passwordHash, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
    
    return NextResponse.json(sanitizedUsers);
    
  } catch (error) {
    console.error('Error getting users:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving users" },
      { status: 500 }
    );
  }
}

// POST /api/users - Create a new user (admin only)
export async function POST(request: Request) {
  try {
    // Check if user has admin rights
    const role = request.headers.get('x-user-role');
    
    if (role !== 'admin') {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    
    // Validate required fields
    const { email, password, firstName, lastName, roleId, profileImageUrl, isActive } = body;
    
    if (!email || !password || !firstName || !lastName || !roleId) {
      return NextResponse.json(
        { error: "Required fields missing" },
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
    
    // Hash password
    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash(password, 12);
    
    // Create user
    const user = await UserRepository.create({
      email,
      passwordHash,
      firstName,
      lastName,
      roleId,
      profileImageUrl,
      isActive: isActive !== undefined ? isActive : true
    });
    
    // Remove sensitive information
    const { passwordHash: _, ...userWithoutPassword } = user;
    
    return NextResponse.json(userWithoutPassword, { status: 201 });
    
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { error: "An error occurred while creating the user" },
      { status: 500 }
    );
  }
}
