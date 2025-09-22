import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    console.log('📝 REGISTRATION REQUEST RECEIVED')

    let body: any
    try {
      body = await request.json()
    } catch (err) {
      console.error('❌ JSON parse error in registration request', err)
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    const { email, password, name } = body
    console.log(`📧 New user registration: ${email}`)

    // Validate input
    if (!email || !password) {
      console.log('❌ Missing email or password')
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      console.log('❌ Password too short')
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      )
    }

    // Quick guard for placeholder DB URL
    if (process.env.DATABASE_URL && process.env.DATABASE_URL.includes('USER:PASSWORD')) {
      console.error('❌ DATABASE_URL is not configured correctly')
      return NextResponse.json({ error: 'DATABASE_URL is not configured. Set a valid DATABASE_URL in .env or use the provided local SQLite fallback by creating .env.local.' }, { status: 500 })
    }

    // Check if user already exists in MySQL via Prisma
    let existingUser
    try {
      existingUser = await prisma.user.findUnique({ where: { email } })
    } catch (err) {
      console.error('Prisma query failed during register:', err)
      return NextResponse.json({ error: 'Database query failed during registration. Check DATABASE_URL and database availability.' }, { status: 500 })
    }
    console.log(`👤 User already exists: ${existingUser ? 'YES' : 'NO'}`)

    if (existingUser) {
      console.log('❌ User with this email already exists')
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)
    console.log('🔐 Password hashed successfully')

    // Create user in MySQL via Prisma
    let newUser
    try {
      newUser = await prisma.user.create({
        data: {
          fullName: name || '',
          email,
          password: hashedPassword
        }
      })
    } catch (err) {
      console.error('Prisma create failed during register:', err)
      return NextResponse.json({ error: 'Failed to create user in database. Check database connection and schema.' }, { status: 500 })
    }

  console.log(`✅ New user created: ${email}`)

    // Return user data (without password)
    const { password: _, ...userWithoutPassword } = newUser

    return NextResponse.json(
      { 
        message: 'User created successfully',
        user: userWithoutPassword
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('💥 Registration error:', error)
    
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
