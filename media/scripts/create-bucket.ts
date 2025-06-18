const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const bucketName = process.env.MEDIA_SYNC_BUCKET || 'media'

const supabase = createClient(supabaseUrl, supabaseKey)

async function createBucket() {
  // Create the bucket
  const { data: bucket, error: createError } = await supabase.storage.createBucket(bucketName, {
    public: true,
    allowedMimeTypes: ['image/*', 'video/*', 'application/pdf'],
    fileSizeLimit: 50 * 1024 * 1024 // 50MB limit
  })

  if (createError) {
    console.error('Error creating bucket:', createError.message)
    return
  }

  console.log('Bucket created successfully:', bucket)

  // Update bucket policies
  const { error: policyError } = await supabase.storage.updateBucket(bucketName, {
    public: true,
    fileSizeLimit: 50 * 1024 * 1024,
    allowedMimeTypes: ['image/*', 'video/*', 'application/pdf']
  })

  if (policyError) {
    console.error('Error updating bucket policy:', policyError.message)
    return
  }

  console.log('Bucket policies updated successfully')
}

// Run if called directly
if (require.main === module) {
  createBucket().catch(console.error)
} 