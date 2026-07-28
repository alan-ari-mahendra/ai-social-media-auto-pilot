'use server'

import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { users } from '@/lib/schema'
import { SignupSchema, LoginSchema, FormState } from '@/lib/definitions'
import { createSession, deleteSession } from '@/lib/session'

export async function signup(prevState: FormState, formData: FormData): Promise<FormState> {
  const validatedFields = SignupSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const { name, email, password } = validatedFields.data

  // Check if email already exists
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1)
  if (existing.length > 0) {
    return {
      message: 'An account with this email already exists.',
    }
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  const data = await db
    .insert(users)
    .values({ name, email, password: hashedPassword })
    .returning({ id: users.id, name: users.name, email: users.email })

  const user = data[0]

  if (!user) {
    return {
      message: 'An error occurred while creating your account.',
    }
  }

  await createSession({ userId: user.id, name: user.name, email: user.email })
  redirect('/dashboard')
}

export async function login(prevState: FormState, formData: FormData): Promise<FormState> {
  const validatedFields = LoginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const { email, password } = validatedFields.data

  const data = await db.select().from(users).where(eq(users.email, email)).limit(1)
  const user = data[0]

  if (!user) {
    return {
      message: 'Invalid email or password.',
    }
  }

  const passwordMatch = await bcrypt.compare(password, user.password)
  if (!passwordMatch) {
    return {
      message: 'Invalid email or password.',
    }
  }

  await createSession({ userId: user.id, name: user.name, email: user.email })
  redirect('/dashboard')
}

export async function logout() {
  await deleteSession()
  redirect('/login')
}
