<template>
  <div class="add-center-page">
    <div class="page-header">
      <h1>Добавить сервисный центр</h1>
      <p>Поделитесь информацией о новом сервисном центре</p>
    </div>

    <div class="form-container">
      <form @submit.prevent="submitCenter">
        <div class="form-group">
          <label>Название центра</label>
          <input type="text" v-model="form.name" placeholder="Например: iPhone-Сервис" required />
        </div>

        <div class="form-group">
          <label>Город</label>
          <select v-model="form.city" required>
            <option value="">Выберите город</option>
            <option value="Москва">Москва</option>
            <option value="Санкт-Петербург">Санкт-Петербург</option>
            <option value="Екатеринбург">Екатеринбург</option>
            <option value="Новосибирск">Новосибирск</option>
            <option value="Казань">Казань</option>
            <option value="Нижний Новгород">Нижний Новгород</option>
            <option value="Челябинск">Челябинск</option>
            <option value="Самара">Самара</option>
          </select>
        </div>

        <div class="form-group">
          <label>Адрес</label>
          <input type="text" v-model="form.address" placeholder="ул. Примерная, д. 123" required />
        </div>

        <div class="form-group">
          <label>Телефон</label>
          <input type="tel" v-model="form.phone" placeholder="+7 (999) 123-45-67" required />
        </div>

        <div class="form-group">
          <label>Ссылка на логотип</label>
          <input type="url" v-model="form.image" placeholder="https://example.com/logo.png" />
        </div>

        <div class="form-group">
          <label>Координаты для карты</label>
          <div class="coordinates-row">
            <input type="text" v-model="form.lat" placeholder="Широта (55.751574)" />
            <input type="text" v-model="form.lng" placeholder="Долгота (37.573856)" />
          </div>
          <div class="hint">Найдите координаты на <a href="https://yandex.ru/maps" target="_blank">Яндекс.Картах</a></div>
        </div>

        <div class="form-group">
          <label>Режим работы</label>
          <input type="text" v-model="form.workHours" placeholder="Пн-Пт: 10:00-20:00" />
        </div>

        <div class="form-group">
          <label>Описание</label>
          <textarea v-model="form.description" placeholder="Расскажите о сервисном центре..." rows="3"></textarea>
        </div>

        <button type="submit" class="btn-submit" :disabled="loading">
          {{ loading ? 'Добавление...' : 'Добавить центр' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { db, auth } from '../firebase/config'
import { collection, addDoc } from 'firebase/firestore'

const router = useRouter()
const loading = ref(false)

const form = ref({
  name: '',
  city: '',
  address: '',
  phone: '',
  image: '',
  lat: '',
  lng: '',
  workHours: '',
  description: ''
})

const showNotification = (message, isError = false) => {
  const toast = document.createElement('div')
  toast.className = 'toast'
  toast.textContent = message
  if (isError) toast.style.background = '#ff3b30'
  document.body.appendChild(toast)
  setTimeout(() => toast.remove(), 3000)
}

const submitCenter = async () => {
  if (!auth.currentUser) {
    showNotification('Пожалуйста, войдите в систему', true)
    router.push('/login')
    return
  }

  if (!form.value.name || !form.value.city || !form.value.address || !form.value.phone) {
    showNotification('Заполните все обязательные поля', true)
    return
  }

  loading.value = true

  try {
    const centerData = {
      name: form.value.name,
      city: form.value.city,
      address: form.value.address,
      phone: form.value.phone,
      image: form.value.image || null,
      workHours: form.value.workHours || null,
      description: form.value.description || null,
      coordinates: form.value.lat && form.value.lng 
        ? [parseFloat(form.value.lat), parseFloat(form.value.lng)]
        : null,
      createdBy: auth.currentUser.uid,
      createdByEmail: auth.currentUser.email,
      createdAt: new Date(),
      status: 'active'
    }

    await addDoc(collection(db, "centers"), centerData)
    showNotification('✅ Сервисный центр добавлен')
    
    form.value = {
      name: '', city: '', address: '', phone: '', image: '', lat: '', lng: '', workHours: '', description: ''
    }
    
    setTimeout(() => router.push('/'), 1500)
  } catch (error) {
    showNotification('❌ Ошибка: ' + error.message, true)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.add-center-page {
  max-width: 640px;
  margin: 0 auto;
  padding: 48px 32px;
}

.page-header {
  text-align: center;
  margin-bottom: 48px;
}

.page-header h1 {
  font-size: 36px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #111;
  margin-bottom: 12px;
}

.page-header p {
  color: #666;
  font-size: 1rem;
}

.form-container {
  background: white;
  border-radius: 28px;
  padding: 40px;
  border: 1px solid #f0f0f0;
}

.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  font-size: 0.85rem;
  color: #111;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 14px;
  border: 1px solid #e5e5e5;
  border-radius: 14px;
  font-size: 0.9rem;
  font-family: inherit;
  transition: all 0.2s ease;
  background: #fafafa;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #111;
  background: white;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}

.coordinates-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 8px;
}

.hint {
  font-size: 0.7rem;
  color: #888;
  margin-top: 4px;
}

.hint a {
  color: #111;
  text-decoration: none;
}

.hint a:hover {
  text-decoration: underline;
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
  margin-top: 16px;
}

.btn-submit:hover:not(:disabled) {
  background: #333;
  transform: translateY(-1px);
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .add-center-page {
    padding: 32px 20px;
  }
  
  .page-header h1 {
    font-size: 28px;
  }
  
  .form-container {
    padding: 24px;
  }
  
  .coordinates-row {
    grid-template-columns: 1fr;
  }
}
</style>