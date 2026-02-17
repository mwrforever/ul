import { Form, Input, Button, Card, message } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { authApi } from '@/api/auth'
import { useAppDispatch } from '@/hooks/store'
import { setAuth } from '@/store/authSlice'

interface LoginFormValues {
  username: string
  password: string
}

function Login() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const handleSubmit = async (values: LoginFormValues) => {
    try {
      const response = await authApi.login(values)
      if (response.data.code === 200) {
        const { accessToken, refreshToken, userId, username } = response.data.data
        dispatch(setAuth({ token: accessToken, refreshToken, userId, username }))
        message.success('登录成功')
        navigate('/')
      }
    } catch (error) {
      message.error('用户名或密码错误')
    }
  }

  return (
    <div style={styles.container}>
      <Card title="万象生活平台 - 登录" style={styles.card}>
        <Form
          name="login"
          onFinish={handleSubmit}
          autoComplete="off"
          size="large"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input 
              prefix={<UserOutlined />} 
              placeholder="用户名" 
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密码"
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              登录
            </Button>
          </Form.Item>

          <div style={styles.footer}>
            还没有账号？<a onClick={() => navigate('/register')}>立即注册</a>
          </div>
        </Form>
      </Card>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: '#f0f2f5',
  },
  card: {
    width: 400,
  },
  footer: {
    textAlign: 'center',
  },
}

export default Login
