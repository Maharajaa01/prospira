import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

export async function POST(request: Request) {
  const formData = await request.formData()
  const username = formData.get('username') as string
  const password = formData.get('password') as string
  
  if (!username || !password) {
    return redirect('/login?error=Username and password are required')
  }

  const supabase = await createClient()

  // Query custom users table
  console.log(`Authenticating: ${username}`)
  
  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('username', username)
    .single()

  // Strict check: User must exist AND password must match exactly
  if (error || !user || user.password !== password) {
    console.log(`Authentication failed for: ${username}`)
    return redirect('/login?error=Invalid admin credentials')
  }

  console.log(`Authentication successful for: ${username}`)

  // Set a custom session cookie
  const cookieStore = await cookies()
  cookieStore.set('admin_session', 'authenticated', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 24 hours
    path: '/',
  })

  return redirect('/')
}
