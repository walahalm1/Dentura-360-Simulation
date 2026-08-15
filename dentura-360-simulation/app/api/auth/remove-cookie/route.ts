import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // Remove the authentication cookie
    const response = NextResponse.json({ success: true });
    
    response.cookies.set('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0, // Expire immediately
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Remove cookie error:', error);
    return NextResponse.json(
      { error: "Failed to remove authentication cookie" },
      { status: 500 }
    );
  }
}
