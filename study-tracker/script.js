const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskSubjectInput = document.getElementById('task-subject');
const taskDeadlineInput = document.getElementById('task-deadline');
const taskList = document.getElementById('task-list');
const taskFilter = document.getElementById('task-filter');
const taskStats = document.getElementById('task-stats');
const emptyMessage = document.getElementById('empty-message');
const appMessage = document.getElementById('app-message');
const loadExamplesButton = document.getElementById('load-examples');

let tasks = [];

function isTaskOverdue(task) {
    if (!task.deadline || task.completed) {
        return false;
    }

    const deadlineDate = new Date(task.deadline + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return deadlineDate < today;
}

function createTaskCard(task) {
    const taskItem = document.createElement('li');
    taskItem.className = 'task-card';
    taskItem.classList.toggle('is-completed', task.completed);
    taskItem.classList.toggle('is-overdue', isTaskOverdue(task));

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', 'Выполнено: ' + task.title);

    const details = document.createElement('div');
    details.className = 'task-details';

    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;

    const meta = document.createElement('p');
    meta.className = 'task-meta';

    const deadlineText = task.deadline
        ? new Date(task.deadline + 'T00:00:00').toLocaleDateString('ru-RU')
        : 'Без срока';

    meta.textContent = task.subject + ' · ' + deadlineText;

    if (isTaskOverdue(task)) {
        meta.textContent += ' · Просрочено';
    }

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = 'Удалить';
    deleteButton.setAttribute('aria-label', 'Удалить: ' + task.title);

    checkbox.addEventListener('change', function () {
        task.completed = checkbox.checked;
        saveState();
        renderTasks();
    });

    deleteButton.addEventListener('click', function () {
        tasks = tasks.filter(function (currentTask) {
            return currentTask.id !== task.id;
        });

        saveState();
        renderTasks();
    });

    details.append(title, meta);
    taskItem.append(checkbox, details, deleteButton);

    return taskItem;
}

function renderTasks() {
    taskList.replaceChildren();

    const visibleTasks = tasks.filter(function (task) {
        if (taskFilter.value === 'active') {
            return !task.completed;
        }

        if (taskFilter.value === 'completed') {
            return task.completed;
        }

        return true;
    });

    visibleTasks.forEach(function (task) {
        taskList.append(createTaskCard(task));
    });

    const completedCount = tasks.filter(function (task) {
        return task.completed;
    }).length;

    taskStats.textContent =
        `Всего: ${tasks.length} · Активных: ${tasks.length - completedCount} · Выполнено: ${completedCount}`;

    emptyMessage.hidden = visibleTasks.length > 0;
    emptyMessage.textContent = tasks.length === 0
        ? 'Заданий пока нет. Добавь первое!'
        : 'В этом фильтре пока нет заданий.';
}

function addTask(event) {
    event.preventDefault();

    const title = taskTitleInput.value.trim();

    if (!title) {
        appMessage.textContent = 'Введи название задания, а не только пробелы.';
        return;
    }

    tasks.push({
        id: crypto.randomUUID(),
        title: title,
        subject: taskSubjectInput.value.trim() || 'Без предмета',
        deadline: taskDeadlineInput.value,
        completed: false
    });

    appMessage.textContent = '';
    saveState();
    renderTasks();
    taskForm.reset();
    taskTitleInput.focus();
}

function handleExamplesLoad() {
    loadExamplesButton.disabled = true;
    loadExamplesButton.textContent = 'Загрузка…';
    appMessage.textContent = '';

    loadExampleTasks()
        .then(function (exampleTasks) {
            const newTasks = exampleTasks.filter(function (exampleTask) {
                return !tasks.some(function (task) {
                    return task.id === exampleTask.id;
                });
            });

            tasks.push(...newTasks);
            saveState();
            renderTasks();

            appMessage.textContent = newTasks.length > 0
                ? 'Примеры добавлены.'
                : 'Эти примеры уже есть в списке.';
        })
        .catch(function (error) {
            appMessage.textContent = 'Не удалось загрузить примеры.';
            console.error(error);
        })
        .finally(function () {
            loadExamplesButton.disabled = false;
            loadExamplesButton.textContent = 'Загрузить примеры';
        });
}

taskForm.addEventListener('submit', addTask);

taskFilter.addEventListener('change', function () {
    saveState();
    renderTasks();
});

loadExamplesButton.addEventListener('click', handleExamplesLoad);

restoreState();
renderTasks();