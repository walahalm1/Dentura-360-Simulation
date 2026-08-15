import { NextResponse } from "next/server";
import { UserRepository } from "@/lib/repositories";
import { hash } from "bcryptjs";

// GET /api/users/[id] - Get a specific user
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;
    const requestUserId = request.headers.get('x-user-id');
    const role = request.headers.get('x-user-role');
    
    // Users can access their own data, admins and instructors can access any user data
    // (Instructors need to view student data for their assessments)
    if (userId !== requestUserId && role !== 'admin' && role !== 'instructor') {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    const user = await UserRepository.findById(userId);
    
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }
    
    // Remove sensitive information
    const { passwordHash, ...userWithoutPassword } = user;
    
    return NextResponse.json(userWithoutPassword);
    
  } catch (error) {
    console.error('Error getting user:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving the user" },
      { status: 500 }
    );
  }
}

// PUT /api/users/[id] - Update a user
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;
    const requestUserId = request.headers.get('x-user-id');
    const role = request.headers.get('x-user-role');
    
    // Check permissions - users can only update their own data
    // Admins can update any user, including changing roles
    const isAdminAction = role === 'admin';
    const isSelfUpdate = userId === requestUserId;
    
    if (!isAdminAction && !isSelfUpdate) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Get existing user
    const existingUser = await UserRepository.findById(userId);
    
    if (!existingUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    
    // Initialize update object
    const updateData: any = {};
    
    // Fields that can be updated by any user (self)
    if (body.firstName !== undefined) updateData.firstName = body.firstName;
    if (body.lastName !== undefined) updateData.lastName = body.lastName;
    if (body.profileImageUrl !== undefined) updateData.profileImageUrl = body.profileImageUrl;
    
    // Password updates require the current password for security
    if (body.newPassword && body.currentPassword) {
      const bcrypt = require('bcryptjs');
      
      // Verify current password
      const isPasswordValid = await bcrypt.compare(
        body.currentPassword, 
        existingUser.passwordHash
      );
      
      if (!isPasswordValid) {
        return NextResponse.json(
          { error: "Current password is incorrect" },
          { status: 400 }
        );
      }
      
      // Hash new password
      updateData.passwordHash = await hash(body.newPassword, 12);
    }
    
    // Fields that only admin can update
    if (isAdminAction) {
      if (body.email !== undefined) updateData.email = body.email;
      if (body.roleId !== undefined) updateData.roleId = body.roleId;
      if (body.isActive !== undefined) updateData.isActive = body.isActive;
      
      // Admin can set password without current password
      if (body.password && !updateData.passwordHash) {
        updateData.passwordHash = await hash(body.password, 12);
      }
    }
    
    // Update user if there are changes
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { message: "No changes to update" }
      );
    }
    
    const updatedUser = await UserRepository.update(userId, updateData);
    
    // Remove sensitive information
    const { passwordHash, ...userWithoutPassword } = updatedUser!;
    
    return NextResponse.json(userWithoutPassword);
    
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { error: "An error occurred while updating the user" },
      { status: 500 }
    );
  }
}

// DELETE /api/users/[id] - Delete a user (admin only)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const role = request.headers.get('x-user-role');
    
    // Only admins can delete users
    if (role !== 'admin') {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    const { id: userId } = await params;
    
    // Check if user exists
    const user = await UserRepository.findById(userId);
    
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }
    
    // Delete user
    await UserRepository.delete(userId);
    
    return NextResponse.json(
      { message: "User deleted successfully" }
    );
    
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { error: "An error occurred while deleting the user" },
      { status: 500 }
    );
  }
}
