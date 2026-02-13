import nodemailer from 'nodemailer'

interface EmailOptions {
  to: string
  subject: string
  text?: string
  html?: string
}

// Create transporter with Gmail SMTP
const createTransporter = () => {
  const config = useRuntimeConfig()
  
  return nodemailer.createTransporter({
    host: config.smtpHost || 'smtp.gmail.com',
    port: parseInt(config.smtpPort || '465'),
    secure: true, // true for port 465, false for other ports
    auth: {
      user: config.smtpUser,
      pass: config.smtpPass
    },
    tls: {
      rejectUnauthorized: false
    }
  })
}

// Send email function
export const sendEmail = async (options: EmailOptions): Promise<{ success: boolean; message: string }> => {
  try {
    const config = useRuntimeConfig()
    const transporter = createTransporter()
    
    // Verify connection
    await transporter.verify()
    
    // Send email
    const info = await transporter.sendMail({
      from: {
        name: config.smtpSenderName || 'UPZ.IN.TH',
        address: config.smtpSenderEmail || 'upz.in.th@gmail.com'
      },
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html
    })
    
    console.log('Email sent:', info.messageId)
    
    return {
      success: true,
      message: 'ส่งอีเมลสำเร็จ'
    }
  } catch (error: any) {
    console.error('Email sending error:', error)
    return {
      success: false,
      message: error.message || 'ไม่สามารถส่งอีเมลได้'
    }
  }
}

// Send welcome email
export const sendWelcomeEmail = async (to: string, username: string): Promise<{ success: boolean; message: string }> => {
  const config = useRuntimeConfig()
  const appName = config.public.appName || 'Like-DD'
  
  return sendEmail({
    to,
    subject: `ยินดีต้อนรับสู่ ${appName}!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #8b5cf6;">👑 ยินดีต้อนรับสู่ ${appName}!</h2>
        <p>สวัสดี <strong>${username}</strong>,</p>
        <p>ขอบคุณที่สมัครสมาชิกกับเรา! บัญชีของคุณพร้อมใช้งานแล้ว</p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 10px; margin: 20px 0;">
          <p style="margin: 0;"><strong>🎁 ของขวัญต้อนรับ:</strong></p>
          <p style="margin: 10px 0 0 0; font-size: 24px; color: #8b5cf6;">100 Points</p>
        </div>
        <p>เริ่มต้นใช้งานได้เลย:</p>
        <ul>
          <li>เพิ่ม social media ของคุณเพื่อรับ likes/follows</li>
          <li>คลิกลิงก์ของผู้ใช้อื่นเพื่อสะสม points</li>
          <li>อัปเกรดเป็น VIP เพื่อรับโบนัส 20%</li>
        </ul>
        <p style="margin-top: 30px;">
          <a href="${config.public.appUrl || 'http://localhost:3000'}" 
             style="background: linear-gradient(135deg, #8b5cf6, #ec4899); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block;">
            เริ่มใช้งาน
          </a>
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <p style="color: #6b7280; font-size: 12px;">
          อีเมลนี้ส่งโดยอัตโนมัติจาก ${appName}<br>
          หากมีคำถาม กรุณาติดต่อเรา
        </p>
      </div>
    `
  })
}

// Send password reset email
export const sendPasswordResetEmail = async (to: string, resetToken: string): Promise<{ success: boolean; message: string }> => {
  const config = useRuntimeConfig()
  const appName = config.public.appName || 'Like-DD'
  const resetUrl = `${config.public.appUrl || 'http://localhost:3000'}/reset-password?token=${resetToken}`
  
  return sendEmail({
    to,
    subject: `รีเซ็ตรหัสผ่าน - ${appName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #8b5cf6;">🔐 รีเซ็ตรหัสผ่าน</h2>
        <p>เราได้รับคำขอรีเซ็ตรหัสผ่านของคุณ</p>
        <p>คลิกที่ลิงก์ด้านล่างเพื่อตั้งรหัสผ่านใหม่:</p>
        <p style="margin: 30px 0;">
          <a href="${resetUrl}" 
             style="background: linear-gradient(135deg, #8b5cf6, #ec4899); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block;">
            รีเซ็ตรหัสผ่าน
          </a>
        </p>
        <p style="color: #6b7280; font-size: 14px;">
          ลิงก์นี้จะหมดอายุใน 1 ชั่วโมง<br>
          หากคุณไม่ได้ขอรีเซ็ตรหัสผ่าน กรุณาละเว้นอีเมลนี้
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <p style="color: #6b7280; font-size: 12px;">
          อีเมลนี้ส่งโดยอัตโนมัติจาก ${appName}
        </p>
      </div>
    `
  })
}

// Send VIP upgrade confirmation
export const sendVIPUpgradeEmail = async (to: string, username: string, expiryDate: Date): Promise<{ success: boolean; message: string }> => {
  const config = useRuntimeConfig()
  const appName = config.public.appName || 'Like-DD'
  
  return sendEmail({
    to,
    subject: `🌟 ยินดีด้วย! คุณเป็น VIP แล้ว - ${appName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #8b5cf6;">🌟 ยินดีด้วย! คุณเป็น VIP แล้ว</h2>
        <p>สวัสดี <strong>${username}</strong>,</p>
        <p>การอัปเกรดบัญชีของคุณเสร็จสมบูรณ์แล้ว!</p>
        <div style="background: linear-gradient(135deg, #8b5cf6, #ec4899); color: white; padding: 20px; border-radius: 10px; margin: 20px 0;">
          <p style="margin: 0; font-size: 20px;">⭐ VIP Member</p>
          <p style="margin: 10px 0 0 0;">หมดอายุ: ${expiryDate.toLocaleDateString('th-TH')}</p>
        </div>
        <p><strong>สิทธิพิเศษของคุณ:</strong></p>
        <ul>
          <li>✨ รับโบนัส 20% ทุกการคลิก</li>
          <li>🚀 ได้รับความสนใจจากผู้ใช้มากขึ้น</li>
          <li>💎 ไอคอน VIP พิเศษ</li>
        </ul>
        <p style="margin-top: 30px;">
          <a href="${config.public.appUrl || 'http://localhost:3000'}" 
             style="background: linear-gradient(135deg, #8b5cf6, #ec4899); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block;">
            ไปที่ Dashboard
          </a>
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <p style="color: #6b7280; font-size: 12px;">
          อีเมลนี้ส่งโดยอัตโนมัติจาก ${appName}
        </p>
      </div>
    `
  })
}

// Send email verification
export const sendVerificationEmail = async (to: string, username: string, token: string): Promise<{ success: boolean; message: string }> => {
  const config = useRuntimeConfig()
  const appName = config.public.appName || 'Like-DD'
  const verifyUrl = `${config.public.appUrl || 'http://localhost:3000'}/verify-email?token=${token}`
  
  return sendEmail({
    to,
    subject: `✉️ ยืนยันอีเมลของคุณ - ${appName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #8b5cf6;">✉️ ยืนยันอีเมลของคุณ</h2>
        <p>สวัสดี <strong>${username}</strong>,</p>
        <p>ขอบคุณที่สมัครสมาชิกกับ ${appName}!</p>
        <p>กรุณาคลิกที่ปุ่มด้านล่างเพื่อยืนยันอีเมลของคุณ:</p>
        <p style="margin: 30px 0;">
          <a href="${verifyUrl}" 
             style="background: linear-gradient(135deg, #8b5cf6, #ec4899); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block;">
            ✅ ยืนยันอีเมล
          </a>
        </p>
        <p style="color: #6b7280; font-size: 14px;">
          หรือคัดลอกลิงก์นี้ไปวางในเบราว์เซอร์:<br>
          <code style="background: #f3f4f6; padding: 8px; border-radius: 4px; word-break: break-all;">${verifyUrl}</code>
        </p>
        <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px;">
          <p style="margin: 0; color: #92400e; font-size: 14px;">
            <strong>⚠️ หมายเหตุ:</strong> ลิงก์นี้จะหมดอายุใน 24 ชั่วโมง
          </p>
        </div>
        <p style="color: #6b7280; font-size: 14px;">
          หากคุณไม่ได้สมัครสมาชิก กรุณาละเว้นอีเมลนี้
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <p style="color: #6b7280; font-size: 12px;">
          อีเมลนี้ส่งโดยอัตโนมัติจาก ${appName}
        </p>
      </div>
    `
  })
}
