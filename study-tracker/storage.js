const storageKey = 'study-tracker-state';

function saveState() {
    const state = {
        tasks: tasks,
        filter: taskFilter.value
    };

    try {
        localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (error) {
        appMessage.textContent = 'Не удалось сохранить данные в браузере.';
        console.error(error);
    }
}

function restoreState() {
    try {
        const savedState = localStorage.getItem(storageKey);

        if (!savedState) {
            return;
        }

        const state = JSON.parse(savedState);

        if (!Array.isArray(state.tasks)) {
            throw new Error('Неверный формат сохранённых заданий');
        }

        tasks = state.tasks.filter(function (task) {
            return task &&
                typeof task.id === 'string' &&
                typeof task.title === 'string' &&
                typeof task.subject === 'string' &&
                typeof task.deadline === 'string' &&
                typeof task.completed === 'boolean';
        });

        const allowedFilters = ['all', 'active', 'completed'];
        taskFilter.value = allowedFilters.includes(state.filter)
            ? state.filter
            : 'all';
    } catch (error) {
        appMessage.textContent = 'Не удалось восстановить сохранённые данные.';
        console.error(error);
    }
}
