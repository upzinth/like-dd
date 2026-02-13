import crypto from 'crypto'
import { queryOne, insert, execute } from './database'

// Generate a secure random token
export const generateVerificationToken = (): string => {
  return crypto.randomBytes(32).toString('hex')
}

// Create verification token for user
export const createEmailVerificationToken = async (userId: number): Promise<string> => {
  const token = generateVerificationToken()
  const expiresAt = new Date()
  expiresAt.setHours(expiresAt.getHours() + 24) // Token valid for 24 hours

  // Delete any existing tokens for this user
  await execute(
    'DELETE FROM email_verification_tokens WHERE user_id = ?',
    [userId]
  )

  // Insert new token
  await insert(
    'INSERT INTO email_verification_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
    [userId, token, expiresAt]
  )

  return token
}

// Verify email token
export const verifyEmailToken = async (token: string): Promise<{ success: boolean; message: string; userId?: number }> => {
  try {
    // Find token
    const record = await queryOne<
      { user_id: number; expires_at: Date }
    >(
      'SELECT user_id, expires_at FROM email_verification_tokens WHERE token = ?',
      [token]
    )

    if (!record) {
      return {
        success: false,
        message: 'Token ไม่ถูกต้องหรือหมดอายุแล้ว'
      }
    }

    // Check if expired
    if (new Date(record.expires_at) < new Date()) {
      // Delete expired token
      await execute(
        'DELETE FROM email_verification_tokens WHERE token = ?',
        [token]
      )
      return {
        success: false,
        message: 'Token หมดอายุแล้ว กรุณาขอส่งอีเมลยืนยันใหม่'
      }
    }

    // Mark email as verified
    await execute(
      'UPDATE users SET email_verified = TRUE, email_verified_at = NOW() WHERE id = ?',
      [record.user_id]
    )

    // Delete used token
    await execute(
      'DELETE FROM email_verification_tokens WHERE token = ?',
      [token]
    )

    return {
      success: true,
      message: 'ยืนยันอีเมลสำเร็จ',
      userId: record.user_id
    }
  } catch (error) {
    console.error('Email verification error:', error)
    return {
      success: false,
      message: 'เกิดข้อผิดพลาดในการยืนยันอีเมล'
    }
  }
}

// Check if user email is verified
export const isEmailVerified = async (userId: number): Promise<boolean> => {
  const user = await queryOne<{ email_verified: boolean }>(
    'SELECT email_verified FROM users WHERE id = ?',
    [userId]
  )
  return user?.email_verified === true
}

// Resend verification email
export const resendVerificationEmail = async (userId: number): Promise<{ success: boolean; message: string; token?: string }> => {
  try {
    // Check if already verified
    const isVerified = await isEmailVerified(userId)
    if (isVerified) {
      return {
        success: false,
        message: 'อีเมลนี้ได้รับการยืนยันแล้ว'
      }
    }

    // Create new token
    const token = await createEmailVerificationToken(userId)

    return {
      success: true,
      message: 'สร้าง token สำหรับส่งอีเมลยืนยันใหม่สำเร็จ',
      token
    }
  } catch (error) {
    console.error('Resend verification error:', error)
    return {
      success: false,
      message: 'เกิดข้อผิดพลาดในการสร้าง token'
    }
  }
}
