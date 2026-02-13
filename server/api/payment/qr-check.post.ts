import { verifyToken, extractToken } from '../../utils/auth'
import { execute, queryOne } from '../../utils/database'

// QR Pay API Configuration
const QRPAY_TOKEN = 'be565655b8e3be8f10cc43101459862f'
const QRPAY_BASE_URL = 'https://ro.debug-pay.com/api/payment'

export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, 'Authorization')
  const token = extractToken(authHeader)

  if (!token) {
    throw createError({ statusCode: 401, message: 'กรุณาเข้าสู่ระบบ' })
  }

  const payload = verifyToken(token)
  if (!payload) {
    throw createError({ statusCode: 401, message: 'Token ไม่ถูกต้อง' })
  }

  const body = await readBody(event)
  const { refId, points } = body

  if (!refId) {
    throw createError({ statusCode: 400, message: 'กรุณาระบุ refId' })
  }

  try {
    // Check payment status from debug-pay.com API
    const checkUrl = `${QRPAY_BASE_URL}/checkConfirm/${QRPAY_TOKEN}/${refId}`
    
    const response = await $fetch<{ resCode: string; transactionId: string; msg: string }>(checkUrl, {
      method: 'GET'
    })

    // resCode: 00 = Success, 01 = Waiting, 02 = Success
    if (response.resCode === '00' || response.resCode === '02') {
      // Payment successful - add points to user
      await execute(
        'UPDATE users SET points = points + ? WHERE id = ?',
        [points, payload.userId]
      )

      // Update transaction status
      await execute(
        `UPDATE transactions SET type = 'purchase', description = CONCAT(description, ' - สำเร็จ') 
         WHERE reference_id = ? AND user_id = ?`,
        [refId, payload.userId]
      )

      // Get updated user
      const user = await queryOne('SELECT points FROM users WHERE id = ?', [payload.userId])

      return {
        success: true,
        status: 'completed',
        message: `ได้รับ ${points} points สำเร็จ!`,
        newPoints: user?.points || 0
      }
    } else {
      // Still waiting
      return {
        success: true,
        status: 'pending',
        message: response.msg || 'รอการชำระเงิน'
      }
    }
  } catch (error: any) {
    console.error('QR Pay Check Error:', error)
    throw createError({ 
      statusCode: 500, 
      message: 'ไม่สามารถตรวจสอบสถานะได้' 
    })
  }
})
