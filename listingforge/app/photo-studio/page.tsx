import { createClient } from '@/lib/supabase/server'
import { redirect }    from 'next/navigation'
import Navbar          from '@/components/Navbar'
import PhotoStudio     from '@/components/PhotoStudio'

export const metadata = {
  title: 'Photo Studio — ListingForge',
  description: 'Remove background, customize and export professional product card images.',
}

export default async function PhotoStudioPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <>
      <Navbar />
      <main className="flex flex-col" style={{ height: 'calc(100vh - 4rem)' }}>
        <PhotoStudio />
      </main>
    </>
  )
}
