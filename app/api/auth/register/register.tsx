import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json();

    // Quick guard: if DATABASE_URL appears to be a placeholder, return a helpful error
    if (process.env.DATABASE_URL && process.env.DATABASE_URL.includes('USER:PASSWORD')) {
      return new Response(JSON.stringify({ error: 'DATABASE_URL is not configured. Please set up your .env with a valid MySQL DATABASE_URL.' }), { status: 500, headers: { 'Content-Type': 'application/json' } })
    }

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    let existingUser;
    try {
      existingUser = await prisma.user.findUnique({ where: { email } });
    } catch (err) {
      console.error('Prisma query failed during register:', err)
      return new Response(JSON.stringify({ error: 'Database query failed during registration. Check DATABASE_URL and database availability.' }), { status: 500, headers: { 'Content-Type': 'application/json' } })
    }
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
      await prisma.user.create({
        data: { fullName: name || '', email, password: hashedPassword },
      });
    } catch (err) {
      console.error('Prisma create failed during register:', err)
      return new Response(JSON.stringify({ error: 'Failed to create user in database. Check database connection and schema.' }), { status: 500, headers: { 'Content-Type': 'application/json' } })
    }

    return NextResponse.json({ message: "User registered successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

