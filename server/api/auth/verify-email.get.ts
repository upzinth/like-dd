import { verifyEmailToken } from '../../utils/emailVerification'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { token } = query

  if (!token || typeof token !== 'string') {
    throw createError({
      statusCode: 400,
      message: 'กรุณาระบุ token สำหรับยืนยันอีเมล'
    })
  }

  const result = await verifyEmailToken(token)

  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.message
    })
  }

  return {
    success: true,
    message: result.message
  }
})
