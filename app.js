class TodoApp {
    constructor() {
        this.taskList = new LinkedList();
        this.currentFilter = 'all';
        
        this.taskForm = document.getElementById('taskForm');
        this.taskTitleInput = document.getElementById('taskTitle');
        this.taskPriorityInput = document.getElementById('taskPriority');
        this.tasksListContainer = document.getElementById('tasksList');
        this.taskCountDisplay = document.getElementById('taskCount');
        
        this.modal = document.getElementById('editModal');
        this.editForm = document.getElementById('editForm');
        this.editTaskId = document.getElementById('editTaskId');
        this.editTaskTitle = document.getElementById('editTaskTitle');
        this.editTaskPriority = document.getElementById('editTaskPriority');
        this.modalClose = document.getElementById('modalClose');
        this.modalCancel = document.getElementById('modalCancel');
        this.filterButtons = document.querySelectorAll('.filter-btn');
        
        this.init();
    }

    init() {
        this.loadFromLocalStorage();
        this.renderTasks();
        this.attachEventListeners();
    }

    attachEventListeners() {
        let self = this;
        
        this.taskForm.addEventListener('submit', function(e) {
            self.handleAddTask(e);
        });
        
        this.editForm.addEventListener('submit', function(e) {
            self.handleEditTask(e);
        });
        
        this.modalClose.addEventListener('click', function() {
            self.closeModal();
        });
        
        this.modalCancel.addEventListener('click', function() {
            self.closeModal();
        });
        
        this.modal.addEventListener('click', function(e) {
            if (e.target === self.modal) {
                self.closeModal();
            }
        });
        
        let i = 0;
        while (i < this.filterButtons.length) {
            let btn = this.filterButtons[i];
            btn.addEventListener('click', function(e) {
                self.handleFilterChange(e);
            });
            i = i + 1;
        }
    }

    generateId() {
        return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    formatTime(timestamp) {
        let date = new Date(timestamp);
        let now = new Date();
        let diffMs = now - date;
        let diffMins = Math.floor(diffMs / 60000);
        let diffHours = Math.floor(diffMs / 3600000);
        let diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) {
            return 'Just now';
        }
        
        if (diffMins < 60) {
            return diffMins + ' min ago';
        }
        
        if (diffHours < 24) {
            return diffHours + 'h ago';
        }
        
        if (diffDays < 7) {
            return diffDays + 'd ago';
        }
        
        let options = {
            month: 'short',
            day: 'numeric'
        };
        
        if (date.getFullYear() !== now.getFullYear()) {
            options.year = 'numeric';
        }
        
        return date.toLocaleDateString('en-US', options);
    }

    handleAddTask(e) {
        e.preventDefault();
        
        let title = this.taskTitleInput.value.trim();
        let priority = this.taskPriorityInput.value;

        if (title === '' || priority === '') {
            alert('Please fill in all fields');
            return;
        }

        let taskId = this.generateId();
        this.taskList.insertByPriority(taskId, title, priority);
        this.taskForm.reset();
        this.renderTasks();
        this.saveToLocalStorage();
    }

    openEditModal(taskId) {
        let node = this.taskList.findNodeById(taskId);
        if (node === null) {
            return;
        }
        
        this.editTaskId.value = taskId;
        this.editTaskTitle.value = node.title;
        this.editTaskPriority.value = node.priority;
        this.modal.classList.add('show');
    }

    closeModal() {
        this.modal.classList.remove('show');
        this.editForm.reset();
    }

    handleEditTask(e) {
        e.preventDefault();
        
        let taskId = this.editTaskId.value;
        let newTitle = this.editTaskTitle.value.trim();
        let newPriority = this.editTaskPriority.value;

        if (newTitle === '') {
            alert('Task title cannot be empty');
            return;
        }

        let wasUpdated = this.taskList.updateNode(taskId, newTitle, newPriority);
        
        if (wasUpdated === true) {
            this.closeModal();
            this.renderTasks();
            this.saveToLocalStorage();
        }
    }

    toggleTaskComplete(taskId) {
        let newStatus = this.taskList.toggleComplete(taskId);
        
        if (newStatus !== null) {
            this.renderTasks();
            this.saveToLocalStorage();
        }
    }

    deleteTask(taskId) {
        let userConfirmed = confirm('Are you sure you want to delete this task?');
        
        if (userConfirmed === true) {
            let wasDeleted = this.taskList.deleteNode(taskId);
            
            if (wasDeleted === true) {
                this.renderTasks();
                this.saveToLocalStorage();
            }
        }
    }

    handleFilterChange(e) {
        let i = 0;
        while (i < this.filterButtons.length) {
            this.filterButtons[i].classList.remove('active');
            i = i + 1;
        }
        
        let button = e.target.closest('.filter-btn');
        button.classList.add('active');
        this.currentFilter = button.dataset.filter;
        this.renderTasks();
    }

    getFilteredTasks() {
        let filtered = [];
        
        if (this.currentFilter === 'all') {
            filtered = this.taskList.toArray();
        } else if (this.currentFilter === 'high') {
            filtered = this.taskList.filter(function(node) {
                return node.priority === 'High';
            });
        } else if (this.currentFilter === 'medium') {
            filtered = this.taskList.filter(function(node) {
                return node.priority === 'Medium';
            });
        } else if (this.currentFilter === 'low') {
            filtered = this.taskList.filter(function(node) {
                return node.priority === 'Low';
            });
        } else if (this.currentFilter === 'completed') {
            filtered = this.taskList.filter(function(node) {
                return node.completed === true;
            });
        } else if (this.currentFilter === 'pending') {
            filtered = this.taskList.filter(function(node) {
                return node.completed === false;
            });
        }
        
        return filtered;
    }

    renderTasks() {
        let filteredTasks = this.getFilteredTasks();
        this.tasksListContainer.innerHTML = '';

        let totalTasks = this.taskList.getSize();
        let hasFilteredTasks = filteredTasks.length > 0;
        
        if (totalTasks === 0 || hasFilteredTasks === false) {
            let emptyMessage;
            
            if (totalTasks === 0) {
                emptyMessage = 'No tasks yet. Add one to get started! 🚀';
            } else {
                emptyMessage = 'No tasks match your filter. 🔍';
            }
            
            let emptyDiv = document.createElement('div');
            emptyDiv.className = 'empty-state';
            let emptyP = document.createElement('p');
            emptyP.textContent = emptyMessage;
            emptyDiv.appendChild(emptyP);
            this.tasksListContainer.appendChild(emptyDiv);
            
            this.updateTaskCount();
            return;
        }

        let i = 0;
        while (i < filteredTasks.length) {
            let node = filteredTasks[i];
            let taskCard = this.createTaskCard(node);
            this.tasksListContainer.appendChild(taskCard);
            i = i + 1;
        }
        
        this.updateTaskCount();
    }

    createTaskCard(node) {
        let card = document.createElement('div');
        
        let classNames = 'task-card priority-' + node.priority.toLowerCase();
        if (node.completed === true) {
            classNames = classNames + ' completed';
        }
        
        card.className = classNames;
        card.id = 'card_' + node.id;

        let headerDiv = document.createElement('div');
        headerDiv.className = 'task-header';
        
        let contentDiv = document.createElement('div');
        contentDiv.className = 'task-content';
        
        let titleH3 = document.createElement('h3');
        titleH3.className = 'task-title';
        titleH3.textContent = this.escapeHtml(node.title);
        
        let metaDiv = document.createElement('div');
        metaDiv.className = 'task-meta';
        
        let prioritySpan = document.createElement('span');
        prioritySpan.className = 'priority-badge priority-' + node.priority.toLowerCase();
        prioritySpan.textContent = node.priority;
        
        let timeDiv = document.createElement('div');
        timeDiv.className = 'task-time';
        timeDiv.textContent = this.formatTime(node.timestamp);
        
        metaDiv.appendChild(prioritySpan);
        metaDiv.appendChild(timeDiv);
        
        contentDiv.appendChild(titleH3);
        contentDiv.appendChild(metaDiv);
        
        headerDiv.appendChild(contentDiv);
        
        let actionsDiv = document.createElement('div');
        actionsDiv.className = 'task-actions';
        
        let completeBtn = document.createElement('button');
        completeBtn.className = 'btn btn-sm btn-success btn-complete';
        completeBtn.dataset.id = node.id;
        if (node.completed === true) {
            completeBtn.textContent = '↩ Undo';
        } else {
            completeBtn.textContent = '✓ Done';
        }
        
        let editBtn = document.createElement('button');
        editBtn.className = 'btn btn-sm btn-edit btn-edit-task';
        editBtn.dataset.id = node.id;
        editBtn.textContent = '✏ Edit';
        
        let deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-sm btn-danger btn-delete';
        deleteBtn.dataset.id = node.id;
        deleteBtn.textContent = '🗑 Delete';
        
        actionsDiv.appendChild(completeBtn);
        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(deleteBtn);
        
        card.appendChild(headerDiv);
        card.appendChild(actionsDiv);
        
        let self = this;
        
        completeBtn.addEventListener('click', function() {
            self.toggleTaskComplete(node.id);
        });
        
        editBtn.addEventListener('click', function() {
            self.openEditModal(node.id);
        });
        
        deleteBtn.addEventListener('click', function() {
            self.deleteTask(node.id);
        });

        return card;
    }

    escapeHtml(text) {
        let result = '';
        
        let i = 0;
        while (i < text.length) {
            let char = text[i];
            
            if (char === '&') {
                result = result + '&amp;';
            } else if (char === '<') {
                result = result + '&lt;';
            } else if (char === '>') {
                result = result + '&gt;';
            } else if (char === '"') {
                result = result + '&quot;';
            } else if (char === "'") {
                result = result + '&#039;';
            } else {
                result = result + char;
            }
            
            i = i + 1;
        }
        
        return result;
    }

    updateTaskCount() {
        let totalTasks = this.taskList.getSize();
        let completedTasks = this.taskList.filter(function(node) {
            return node.completed === true;
        }).length;
        
        let countText;
        
        if (totalTasks === 1) {
            countText = '1 task';
        } else {
            countText = totalTasks + ' tasks';
        }
        
        if (totalTasks > 0) {
            countText = countText + ' (' + completedTasks + ' completed)';
        }

        this.taskCountDisplay.textContent = countText;
    }

    saveToLocalStorage() {
        try {
            let jsonData = this.taskList.toJSON();
            let jsonString = JSON.stringify(jsonData);
            localStorage.setItem('todoTasks', jsonString);
        } catch (error) {
            alert('Failed to save tasks.');
        }
    }

    loadFromLocalStorage() {
        try {
            let tasksData = localStorage.getItem('todoTasks');
            
            if (tasksData !== null && tasksData !== '') {
                let jsonArray = JSON.parse(tasksData);
                this.taskList.fromJSON(jsonArray);
            }
        } catch (error) {
            alert('Failed to load saved tasks.');
            this.taskList.clear();
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    window.todoApp = new TodoApp();
});

window.addEventListener('beforeunload', function() {
    if (window.todoApp !== undefined && window.todoApp !== null) {
        window.todoApp.saveToLocalStorage();
    }
});
