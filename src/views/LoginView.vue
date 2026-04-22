<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <div class="login-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2">
              <path d="M12 2a10 10 0 0 0-10 10c0 4.42 2.87 8.17 6.84 9.5.5.1.68-.22.68-.48 0-.24-.01-.87-.01-1.71-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02.8-.22 1.65-.33 2.5-.33.85 0 1.7.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.56 4.94.36.31.68.92.68 1.85 0 1.34-.01 2.42-.01 2.75 0 .27.18.59.69.48A10.01 10.01 0 0 0 22 12 10 10 0 0 0 12 2z"/>
            </svg>
          </div>
          <h1>{{ isLogin ? 'Добро пожаловать' : 'Создать аккаунт' }}</h1>
          <p>{{ isLogin ? 'Войдите в свой аккаунт' : 'Зарегистрируйтесь для записи в сервис' }}</p>
        </div>
        
        <form @submit.prevent="handleSubmit">
          <div class="input-group">
            <input 
              type="email" 
              v-model="email" 
              placeholder="Email"
              required 
            />
          </div>
          <div class="input-group">
            <input 
              type="password" 
              v-model="password" 
              placeholder="Пароль"
              required 
            />
          </div>
          <button type="submit" class="btn-submit">
            {{ isLogin ? 'Войти' : 'Зарегистрироваться' }}
          </button>
        </form>
        
        <button class="toggle-mode" @click="toggleMode">
          {{ isLogin ? 'Нет аккаунта? Создать' : 'Уже есть аккаунт? Войти' }}
        </button>
        
        <p v-if="error" class="error-message">{{ error }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth } from '../firebase/config'
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth'

const isLogin = ref(true)
const email = ref('')
const password = ref('')
const error = ref('')
const router = useRouter()

const toggleMode = () => {
  isLogin.value = !isLogin.value
  error.value = ''
}

const handleSubmit = async () => {
  try {
    if (isLogin.value) {
      await signInWithEmailAndPassword(auth, email.value, password.value)
    } else {
      await createUserWithEmailAndPassword(auth, email.value, password.value)
    }
    router.push('/')
  } catch (err) {
    error.value = err.message
  }
}
</script>

<style scoped>
.login-page {
  min-height: calc(100vh - 70px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.login-container {
  width: 100%;
  max-width: 420px;
}

.login-card {
  background: white;
  border-radius: 32px;
  padding: 48px 40px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.02), 0 0 0 1px rgba(0, 0, 0, 0.02);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-icon {
  margin-bottom: 20px;
  color: #111;
}

.login-header h1 {
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin-bottom: 8px;
  color: #111;
}

.login-header p {
  color: #666;
  font-size: 0.9rem;
}

.input-group {
  margin-bottom: 16px;
}

.input-group input {
  width: 100%;
  padding: 14px 16px;
  border: 1px solid #e5e5e5;
  border-radius: 14px;
  font-size: 0.95rem;
  transition: all 0.2s ease;
  background: #fafafa;
}

.input-group input:focus {
  outline: none;
  border-color: #111;
  background: white;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}

.btn-submit {
  width: 100%;
  padding: 14px;
  background: #111;
  color: white;
  border: none;
  border-radius: 40px;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 8px;
}

.btn-submit:hover {
  background: #333;
  transform: translateY(-1px);
}

.toggle-mode {
  width: 100%;
  text-align: center;
  margin-top: 20px;
  background: none;
  border: none;
  color: #888;
  cursor: pointer;
  font-size: 0.85rem;
  transition: color 0.2s;
}

.toggle-mode:hover {
  color: #111;
}

.error-message {
  margin-top: 16px;
  padding: 12px;
  background: #fef2f2;
  color: #ff3b30;
  border-radius: 14px;
  font-size: 0.8rem;
  text-align: center;
}
</style>