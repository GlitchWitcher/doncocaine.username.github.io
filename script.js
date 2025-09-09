// Инициализация Telegram Web App
let tg = window.Telegram.WebApp;
tg.expand();
tg.enableClosingConfirmation();

// Текущий пользователь
let currentUser = null;

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    initApp();
    loadUserData();
    loadMaterials();
});

// Инициализация
function initApp() {
    console.log('College Mini App initialized');
}

// Загрузка данных пользователя
async function loadUserData() {
    try {
        // В реальном приложении user_id должен приходить из Telegram Web App
        const initData = tg.initData;
        const user = tg.initDataUnsafe.user;

        if (user) {
            currentUser = user;
            document.getElementById('userInfo').innerHTML = `
                <strong>${user.first_name}</strong> ${user.last_name || ''}
                ${user.username ? `(@${user.username})` : ''}
            `;

            // Загружаем профиль из базы
            const response = await fetch(`/api/user/${user.id}`);
            const data = await response.json();

            if (data.success) {
                updateProfile(data.user);
            }
        }
    } catch (error) {
        console.error('Error loading user data:', error);
        document.getElementById('userInfo').textContent = 'Гость';
    }
}

// Загрузка расписания
async function loadSchedule(day) {
    const content = document.getElementById('schedule-content');
    content.innerHTML = '<div class="loading">Загрузка расписания...</div>';

    try {
        const response = await fetch(`/api/schedule/${day}`);
        const data = await response.json();

        if (data.success) {
            displaySchedule(data.lessons, day);
        } else {
            content.innerHTML = `<div class="error">Ошибка: ${data.error}</div>`;
        }
    } catch (error) {
        content.innerHTML = `<div class="error">Ошибка загрузки: ${error.message}</div>`;
    }
}

// Отображение расписания
function displaySchedule(lessons, day) {
    const days = {
        'monday': 'Понедельник',
        'tuesday': 'Вторник',
        'wednesday': 'Среда',
        'thursday': 'Четверг',
        'friday': 'Пятница'
    };

    const content = document.getElementById('schedule-content');

    if (lessons.length === 0) {
        content.innerHTML = `
            <div class="lesson-card">
                <h3>${days[day]}</h3>
                <p>🎉 Пар нет! Можно отдохнуть.</p>
            </div>
        `;
        return;
    }

    let html = `<h3>${days[day]}</h3>`;

    lessons.forEach(lesson => {
        html += `
            <div class="lesson-card">
                <div class="lesson-time">${lesson.time}</div>
                <div class="lesson-subject">${lesson.subject}</div>
                <div class="lesson-details">
                    🏫 ${lesson.room} | 👨‍🏫 ${lesson.teacher}
                </div>
            </div>
        `;
    });

    content.innerHTML = html;
}

// Загрузка материалов
async function loadMaterials() {
    const content = document.getElementById('materials-content');
    content.innerHTML = '<div class="loading">Загрузка материалов...</div>';

    try {
        const response = await fetch('/api/materials');
        const data = await response.json();

        if (data.success) {
            displayMaterials(data.subjects);
        } else {
            content.innerHTML = `<div class="error">Ошибка: ${data.error}</div>`;
        }
    } catch (error) {
        content.innerHTML = `<div class="error">Ошибка загрузки: ${error.message}</div>`;
    }
}

// Отображение материалов
function displayMaterials(subjects) {
    let html = '<div class="materials-list">';

    subjects.forEach(subject => {
        html += `
            <div class="material-item" onclick="loadSubjectMaterials('${subject}')">
                <div class="material-name">${subject}</div>
                <div class="material-meta">Нажмите для просмотра материалов</div>
            </div>
        `;
    });

    html += '</div>';
    document.getElementById('materials-content').innerHTML = html;
}

// Загрузка материалов по предмету
async function loadSubjectMaterials(subject) {
    const content = document.getElementById('materials-content');
    content.innerHTML = '<div class="loading">Загрузка материалов...</div>';

    try {
        const response = await fetch(`/api/materials/${subject}`);
        const data = await response.json();

        if (data.success) {
            displaySubjectMaterials(subject, data.materials);
        } else {
            content.innerHTML = `<div class="error">Ошибка: ${data.error}</div>`;
        }
    } catch (error) {
        content.innerHTML = `<div class="error">Ошибка загрузки: ${error.message}</div>`;
    }
}

// Отображение материалов по предмету
function displaySubjectMaterials(subject, materials) {
    let html = `
        <button onclick="loadMaterials()" style="margin-bottom: 15px; padding: 8px 16px; background: #e2e8f0; border: none; border-radius: 8px; cursor: pointer;">
            ← Назад к предметам
        </button>
        <h3>${subject}</h3>
    `;

    if (materials.length === 0) {
        html += '<p>Материалы не найдены</p>';
    } else {
        materials.forEach(material => {
            html += `
                <div class="material-item">
                    <div class="material-name">${material.name}</div>
                    <div class="material-desc">${material.description || 'Описание отсутствует'}</div>
                    <div class="material-meta">
                        📁 ${material.type} | 📅 ${new Date(material.date).toLocaleDateString()}
                    </div>
                </div>
            `;
        });
    }

    document.getElementById('materials-content').innerHTML = html;
}

// Обновление профиля
function updateProfile(userData) {
    const content = document.getElementById('profile-content');

    content.innerHTML = `
        <div class="profile-card">
            <h3>${userData.first_name} ${userData.last_name || ''}</h3>
            <p><strong>ID:</strong> ${userData.user_id}</p>
            <p><strong>Группа:</strong> ${userData.group || 'Не указана'}</p>
            <p><strong>Username:</strong> ${userData.username || 'Не указан'}</p>
        </div>
    `;
}

// Переключение вкладок
function showTab(tabName) {
    // Скрыть все вкладки
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Показать выбранную вкладку
    document.getElementById(tabName).classList.add('active');

    // Обновить активные кнопки
    document.querySelectorAll('.tab').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // Загрузить данные для вкладки
    if (tabName === 'schedule') {
        loadSchedule('monday');
    } else if (tabName === 'materials') {
        loadMaterials();
    }
}

// Отправка данных обратно в бота
function sendDataToBot(data) {
    tg.sendData(JSON.stringify(data));
}