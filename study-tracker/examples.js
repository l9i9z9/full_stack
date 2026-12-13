function loadExampleTasks() {
    return new Promise(function (resolve) {
        setTimeout(function () {
            resolve([
                {
                    id: 'example-javascript',
                    title: 'Повторить методы массивов',
                    subject: 'JavaScript',
                    deadline: '',
                    completed: false
                },
                {
                    id: 'example-english',
                    title: 'Выучить 10 новых слов',
                    subject: 'Английский',
                    deadline: '',
                    completed: false
                }
            ]);
        }, 800);
    });
}