<template>
  <div class="centers-page">
    <!-- Hero секция -->
    <section class="hero">
      <div class="hero-content">
        <h1 class="hero-title">Сервисные центры</h1>
        <p class="hero-subtitle">Профессиональный ремонт телефонов в вашем городе</p>
        <router-link to="/add-center" class="hero-btn" v-if="isLoggedIn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Добавить салон
        </router-link>
      </div>
    </section>

    <!-- Карта -->
    <div class="map-section">
      <div id="map" ref="mapRef" class="map"></div>
    </div>

    <!-- Фильтр -->
    <div class="filter-section">
      <div class="filter-group">
        <label>Город</label>
        <select v-model="selectedCity" @change="onCityChange">
          <option value="">Все города</option>
          <option v-for="city in cities" :key="city">{{ city }}</option>
        </select>
      </div>
      <div class="filter-stats">
        <span class="stats-number">{{ filteredCenters.length }}</span>
        <span class="stats-text">{{ filteredCenters.length === 1 ? 'центр' : 'центров' }}</span>
      </div>
    </div>

    <!-- Список центров -->
    <div class="centers-grid">
      <div 
        v-for="center in filteredCenters" 
        :key="center.id" 
        class="center-card"
        @click="selectCenter(center)"
      >
        <div class="card-image">
          <img 
            :src="getCenterImage(center)" 
            :alt="center.name"
            @error="handleImageError"
          >
        </div>
        <div class="card-content">
          <div class="card-header">
            <h3>{{ center.name }}</h3>
            <div class="card-rating">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#111" stroke="none">
                <polygon points="12 17.27 18.18 21 16.54 13.97 22 9.24 14.81 8.63 12 2 9.19 8.63 2 9.24 7.46 13.97 5.82 21 12 17.27"/>
              </svg>
              <span>4.8</span>
            </div>
          </div>
          <div class="card-details">
            <div class="detail">
              <span>📍</span>
              <span>{{ center.address }}</span>
            </div>
            <div class="detail">
              <span>📞</span>
              <span>{{ center.phone }}</span>
            </div>
            <div class="detail">
              <span>🏙️</span>
              <span>{{ center.city }}</span>
            </div>
          </div>
          <button class="btn-book">
            Записаться
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Модальное окно -->
    <Transition name="modal">
      <div v-if="selectedCenter" class="modal-overlay" @click.self="selectedCenter = null">
        <div class="modal">
          <div class="modal-header">
            <h3>Запись на ремонт</h3>
            <button class="modal-close" @click="selectedCenter = null">✕</button>
          </div>
          <div class="modal-center-name">{{ selectedCenter.name }}</div>
          <form @submit.prevent="bookAppointment">
            <div class="form-field">
              <input type="text" v-model="booking.name" placeholder="Ваше имя" required />
            </div>
            <div class="form-field">
              <input type="tel" v-model="booking.phone" placeholder="Телефон" required />
            </div>
            <div class="form-field">
              <input type="text" v-model="booking.device" placeholder="Модель телефона" required />
            </div>
            <div class="form-field">
              <textarea v-model="booking.problem" placeholder="Описание проблемы" rows="3"></textarea>
            </div>
            <div class="form-field">
              <input type="date" v-model="booking.date" required />
            </div>
            <button type="submit" class="btn-submit">Отправить заявку</button>
          </form>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { db, auth } from '../firebase/config'
import { collection, getDocs, addDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'

const centers = ref([])
const selectedCity = ref('')
const selectedCenter = ref(null)
const booking = ref({ name: '', phone: '', device: '', problem: '', date: '' })
const mapRef = ref(null)
const isLoggedIn = ref(false)
let map = null
let placemarks = []

const defaultCoordinates = {
  'Москва': [55.751574, 37.573856],
  'Санкт-Петербург': [59.931058, 30.360911],
  'Екатеринбург': [56.838011, 60.597465],
  'Новосибирск': [55.008352, 82.935733],
  'Казань': [55.796127, 49.106405]
}

const getCenterImage = (center) => {
  if (center.image && center.image.trim() !== '') return center.image
  return 'https://cdn-icons-png.flaticon.com/512/1538/1538959.png'
}

const handleImageError = (e) => {
  e.target.src = 'https://cdn-icons-png.flaticon.com/512/1538/1538959.png'
}

const cities = computed(() => [...new Set(centers.value.map(c => c.city))])

const filteredCenters = computed(() => {
  if (!selectedCity.value) return centers.value
  return centers.value.filter(c => c.city === selectedCity.value)
})

const loadCenters = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "centers"))
    const loaded = []
    querySnapshot.forEach((doc) => {
      loaded.push({ id: doc.id, ...doc.data() })
    })
    centers.value = loaded
    initMap()
  } catch (error) {
    console.error('Ошибка загрузки:', error)
  }
}

const initMap = () => {
  if (!window.ymaps || !document.getElementById('map')) return
  
  window.ymaps.ready(() => {
    map = new window.ymaps.Map('map', {
      center: [55.751574, 37.573856],
      zoom: 10,
      controls: ['zoomControl', 'fullscreenControl']
    })
    addPlacemarks()
  })
}

const addPlacemarks = () => {
  if (!map) return
  
  placemarks.forEach(placemark => map.geoObjects.remove(placemark))
  placemarks = []
  
  filteredCenters.value.forEach(center => {
    let coords = center.coordinates
    if (!coords || coords.length !== 2) {
      coords = defaultCoordinates[center.city] || [55.751574, 37.573856]
    }
    
    const placemark = new window.ymaps.Placemark(
      coords,
      {
        balloonContentHeader: `<strong>${center.name}</strong>`,
        balloonContentBody: `
          <p>${center.address}</p>
          <p>${center.phone}</p>
          <button onclick="window.bookCenter('${center.id}')" style="margin-top:8px; padding:6px 12px; background:#111; color:white; border:none; border-radius:20px; cursor:pointer">Записаться</button>
        `,
        hintContent: center.name
      },
      {
        preset: 'islands#circleIcon',
        iconColor: '#111111'
      }
    )
    map.geoObjects.add(placemark)
    placemarks.push(placemark)
  })
}

const onCityChange = () => {
  addPlacemarks()
}

window.bookCenter = (centerId) => {
  const center = centers.value.find(c => c.id === centerId)
  if (center) selectCenter(center)
}

const showNotification = (message) => {
  const toast = document.createElement('div')
  toast.className = 'toast'
  toast.textContent = message
  document.body.appendChild(toast)
  setTimeout(() => toast.remove(), 3000)
}

const bookAppointment = async () => {
  if (!auth.currentUser) {
    showNotification('Пожалуйста, войдите в систему')
    return
  }
  
  if (!booking.value.name || !booking.value.phone || !booking.value.device || !booking.value.date) {
    showNotification('Заполните все обязательные поля')
    return
  }
  
  try {
    await addDoc(collection(db, "appointments"), {
      userId: auth.currentUser.uid,
      userEmail: auth.currentUser.email,
      centerId: selectedCenter.value.id,
      centerName: selectedCenter.value.name,
      clientName: booking.value.name,
      clientPhone: booking.value.phone,
      device: booking.value.device,
      problem: booking.value.problem,
      date: booking.value.date,
      status: "pending",
      createdAt: new Date()
    })
    showNotification('✅ Заявка отправлена')
    selectedCenter.value = null
    booking.value = { name: '', phone: '', device: '', problem: '', date: '' }
  } catch (error) {
    showNotification('❌ Ошибка: ' + error.message)
  }
}

const selectCenter = (center) => {
  if (!auth.currentUser) {
    showNotification('Пожалуйста, войдите в систему')
    return
  }
  selectedCenter.value = center
}

onMounted(() => {
  onAuthStateChanged(auth, (user) => {
    isLoggedIn.value = !!user
  })
  loadCenters()
  
  const script = document.createElement('script')
  script.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU'
  script.onload = initMap
  document.head.appendChild(script)
})

onUnmounted(() => {
  if (map) map.destroy()
})
</script>

<style scoped>
.centers-page {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px 64px;
}

/* Hero */
.hero {
  padding: 80px 0 60px;
  text-align: center;
}

.hero-title {
  font-size: 56px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: #111;
  margin-bottom: 16px;
}

.hero-subtitle {
  font-size: 18px;
  color: #666;
  margin-bottom: 32px;
}

.hero-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #111;
  color: white;
  text-decoration: none;
  padding: 10px 24px;
  border-radius: 40px;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.hero-btn:hover {
  background: #333;
  transform: translateY(-1px);
}

/* Карта */
.map-section {
  margin-bottom: 48px;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}

.map {
  width: 100%;
  height: 380px;
}

/* Фильтр */
.filter-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.filter-group label {
  font-size: 0.85rem;
  font-weight: 500;
  color: #888;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.filter-group select {
  padding: 8px 32px 8px 12px;
  border: 1px solid #e5e5e5;
  border-radius: 12px;
  background: white;
  font-size: 0.9rem;
  cursor: pointer;
  color: #111;
}

.filter-stats {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.stats-number {
  font-size: 1.2rem;
  font-weight: 600;
  color: #111;
}

.stats-text {
  font-size: 0.85rem;
  color: #888;
}

/* Сетка центров */
.centers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 24px;
}

.center-card {
  background: white;
  border-radius: 24px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.2, 0, 0, 1);
  border: 1px solid #f0f0f0;
}

.center-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.05);
  border-color: transparent;
}

.card-image {
  height: 140px;
  background: #f8f8f8;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-image img {
  width: 80px;
  height: 80px;
  object-fit: contain;
}

.card-content {
  padding: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.center-card h3 {
  font-size: 1.2rem;
  font-weight: 600;
  color: #111;
}

.card-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #f8f8f8;
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
}

.card-details {
  margin-bottom: 20px;
}

.detail {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 8px;
}

.btn-book {
  width: 100%;
  padding: 12px;
  background: #f8f8f8;
  border: none;
  border-radius: 14px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #111;
}

.btn-book:hover {
  background: #111;
  color: white;
}

/* Модальное окно */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 32px;
  width: 460px;
  max-width: 90%;
  max-height: 85vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h3 {
  font-size: 1.1rem;
  font-weight: 600;
}

.modal-close {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #888;
}

.modal-center-name {
  padding: 12px 24px;
  background: #f8f8f8;
  font-size: 0.85rem;
  font-weight: 500;
  color: #666;
}

.form-field {
  padding: 12px 24px;
}

.form-field input,
.form-field textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e5e5e5;
  border-radius: 12px;
  font-size: 0.9rem;
  font-family: inherit;
  transition: all 0.2s;
}

.form-field input:focus,
.form-field textarea:focus {
  outline: none;
  border-color: #111;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}

.btn-submit {
  margin: 8px 24px 24px;
  width: calc(100% - 48px);
  padding: 12px;
  background: #111;
  color: white;
  border: none;
  border-radius: 40px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-submit:hover {
  background: #333;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

/* Адаптивность */
@media (max-width: 768px) {
  .centers-page {
    padding: 0 20px 40px;
  }
  
  .hero {
    padding: 48px 0 32px;
  }
  
  .hero-title {
    font-size: 36px;
  }
  
  .hero-subtitle {
    font-size: 16px;
  }
  
  .filter-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .centers-grid {
    grid-template-columns: 1fr;
  }
  
  .map {
    height: 280px;
  }
}
</style>