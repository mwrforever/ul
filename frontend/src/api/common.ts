import axiosInstance from '@/utils/request'

export interface CaptchaResult {
  code: string
  message: string
}

export interface UploadResult {
  url: string
  fileName: string
}

export const commonApi = {
  // 发送验证码
  sendCaptcha: (target: string, type: string) =>
    axiosInstance.get<{ code: number; data: CaptchaResult }>('/common/captcha/send', {
      params: { target, type }
    }),

  // 上传文件
  upload: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return axiosInstance.post<{ code: number; data: UploadResult }>('/common/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
}
