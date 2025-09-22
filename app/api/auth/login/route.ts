import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    console.log('🔐 LOGIN REQUEST RECEIVED')
    
    const { email, password } = await request.json()
    console.log(`📧 Login attempt for: ${email}`)

    // Enhanced input validation
    if (!email || !password) {
      console.log('❌ Missing email or password')
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      console.log('❌ Invalid email format')
      return NextResponse.json(
        { error: 'Please enter a valid email address' },
        { status: 400 }
      )
    }

    // Validate password length
    if (password.length < 6) {
      console.log('❌ Password too short')
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      )
    }

    // Find user in MySQL via Prisma
    if (process.env.DATABASE_URL && process.env.DATABASE_URL.includes('USER:PASSWORD')) {
      return NextResponse.json({ error: 'DATABASE_URL is not configured. Set a valid DATABASE_URL in .env or use the local SQLite fallback by creating .env.local.' }, { status: 500 })
    }

    let user;
    try {
      user = await prisma.user.findUnique({ where: { email } })
    } catch (err) {
      console.error('Prisma query failed during login:', err)
      return NextResponse.json({ error: 'Database query failed during login. Check DATABASE_URL and database availability.' }, { status: 500 })
    }
    console.log(`👤 User found: ${user ? 'YES' : 'NO'}`)

    if (!user) {
      console.log('❌ Invalid credentials - user not found')
      return NextResponse.json(
        { error: 'Invalid email or password. Please check your credentials and try again.' },
        { status: 401 }
      )
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password)
    console.log(`🔑 Password valid: ${isPasswordValid ? 'YES' : 'NO'}`)

    if (!isPasswordValid) {
      console.log('❌ Invalid credentials - wrong password')
      console.log(`🔍 Attempted password: ${password}`)
      console.log(`🔍 Stored hash: ${user.password.substring(0, 20)}...`)
      return NextResponse.json(
        { error: 'Invalid email or password. Please check your credentials and try again.' },
        { status: 401 }
      )
    }

    // Return user data (without password)
    const { password: _, ...userWithoutPassword } = user
    console.log(`✅ Login successful for: ${userWithoutPassword.email}`)

    return NextResponse.json({
      message: 'Login successful',
      user: userWithoutPassword
    })
  } catch (error) {
    console.error('💥 Login error:', error)
    
    // Ensure we always return JSON, never HTML
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
