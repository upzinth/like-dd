import { defineEventHandler, getHeader, createError } from 'h3'
import jwt from 'jsonwebtoken'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const authHeader = getHeader(event, 'Authorization')
  
  if (!authHeader?.startsWith('Bearer ')) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }
  
  const token = authHeader.substring(7)
  
  try {
    jwt.verify(token, config.jwtSecret)
  } catch {
    throw createError({ statusCode: 401, message: 'Invalid token' })
  }

  const id = event.context.params?.id

  if (!id) {
    throw createError({ statusCode: 400, message: 'File ID required' })
  }

  // In production, delete from database and filesystem
  // For now, just return success
  console.log(`Deleting file with ID: ${id}`)

  return {
    success: true,
    message: `File ${id} deleted successfully`
  }
})
