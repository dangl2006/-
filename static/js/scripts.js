const apiUrl = 'http://127.0.0.1:8000/api/tasks/';

// Загрузка задач при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    fetchTasks();
    
    // Обработка формы создания задачи
    document.getElementById('task-form').addEventListener('submit', function(e) {
        e.preventDefault();
        createTask();
    });
});

// Получение списка задач
async function fetchTasks() {
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error('Ошибка загрузки задач');
        
        const tasks = await response.json();
        displayTasks(tasks);
    } catch (error) {
        console.error('Error:', error);
        showError('Не удалось загрузить задачи');
    }
}

// Отображение задач
function displayTasks(tasks) {
    const tasksList = document.getElementById('tasks-list');
    
    if (tasks.length === 0) {
        tasksList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <h5>Задач пока нет</h5>
                <p>Создайте первую задачу!</p>
            </div>
        `;
        return;
    }
    
    tasksList.innerHTML = tasks.map(task => `
        <div class="task-item ${task.priority}-priority p-3">
            <div class="d-flex justify-content-between align-items-start">
                <div class="flex-grow-1">
                    <h6 class="mb-1">${escapeHtml(task.title)}</h6>
                    ${task.deadline ? `
                        <div class="task-deadline">
                            <i class="far fa-clock me-1"></i>
                            ${formatDateTime(task.deadline)}
                        </div>
                    ` : ''}
                    <span class="priority-badge badge ${getPriorityClass(task.priority)}">
                        ${getPriorityText(task.priority)}
                    </span>
                </div>
                <div class="task-actions ml-3">
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="editTask(${task.task_id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${task.task_id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Создание новой задачи
async function createTask() {
    const title = document.getElementById('task-title').value;
    const deadline = document.getElementById('task-deadline').value;
    const priority = document.getElementById('task-priority').value;
    
    if (!title.trim()) {
        showError('Введите название задачи');
        return;
    }
    
    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: title,
                deadline: deadline ? deadline.replace('T', ' ') + ':00' : null,
                priority: priority
            }),
        });
        
        if (!response.ok) throw new Error('Ошибка создания задачи');
        
        // Очистка формы
        document.getElementById('task-form').reset();
        showSuccess('Задача создана успешно!');
        fetchTasks(); // Обновляем список
        
    } catch (error) {
        console.error('Error:', error);
        showError('Не удалось создать задачу');
    }
}

// Удаление задачи
async function deleteTask(taskId) {
    if (!confirm('Вы уверены, что хотите удалить эту задачу?')) {
        return;
    }
    
    try {
        const response = await fetch(`${apiUrl}${taskId}/`, {
            method: 'DELETE',
        });
        
        if (!response.ok) throw new Error('Ошибка удаления задачи');
        
        showSuccess('Задача удалена успешно!');
        fetchTasks(); // Обновляем список
        
    } catch (error) {
        console.error('Error:', error);
        showError('Не удалось удалить задачу');
    }
}

// Редактирование задачи (открытие модального окна)
async function editTask(taskId) {
    try {
        const response = await fetch(`${apiUrl}${taskId}/`);
        if (!response.ok) throw new Error('Ошибка загрузки задачи');
        
        const task = await response.json();
        
        // Заполняем форму редактирования
        document.getElementById('edit-task-id').value = task.task_id;
        document.getElementById('edit-title').value = task.title;
        
        if (task.deadline) {
            const deadlineDate = new Date(task.deadline);
            document.getElementById('edit-deadline').value = deadlineDate.toISOString().slice(0, 16);
        } else {
            document.getElementById('edit-deadline').value = '';
        }
        
        document.getElementById('edit-priority').value = task.priority;
        
        // Показываем модальное окно
        $('#editModal').modal('show');
        
    } catch (error) {
        console.error('Error:', error);
        showError('Не удалось загрузить задачу для редактирования');
    }
}

// Обновление задачи
async function updateTask() {
    const taskId = document.getElementById('edit-task-id').value;
    const title = document.getElementById('edit-title').value;
    const deadline = document.getElementById('edit-deadline').value;
    const priority = document.getElementById('edit-priority').value;
    
    if (!title.trim()) {
        showError('Введите название задачи');
        return;
    }
    
    try {
        const response = await fetch(`${apiUrl}${taskId}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: title,
                deadline: deadline ? deadline.replace('T', ' ') + ':00' : null,
                priority: priority
            }),
        });
        
        if (!response.ok) throw new Error('Ошибка обновления задачи');
        
        $('#editModal').modal('hide');
        showSuccess('Задача обновлена успешно!');
        fetchTasks(); // Обновляем список
        
    } catch (error) {
        console.error('Error:', error);
        showError('Не удалось обновить задачу');
    }
}

// Вспомогательные функции
function getPriorityClass(priority) {
    const classes = {
        'high': 'badge-danger',
        'medium': 'badge-warning',
        'low': 'badge-success'
    };
    return classes[priority] || 'badge-secondary';
}

function getPriorityText(priority) {
    const texts = {
        'high': 'Высокий',
        'medium': 'Средний',
        'low': 'Низкий'
    };
    return texts[priority] || 'Неизвестно';
}

function formatDateTime(dateTimeString) {
    const date = new Date(dateTimeString);
    return date.toLocaleString('ru-RU');
}

function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Уведомления
function showSuccess(message) {
    // Простое уведомление - можно заменить на toast
    alert('✅ ' + message);
}

function showError(message) {
    alert('❌ ' + message);
}