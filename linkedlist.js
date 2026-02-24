class Node {
    constructor(id, title, priority, completed = false, timestamp = null) {
        this.id = id;
        this.title = title;
        this.priority = priority;
        this.completed = completed;
        
        if (timestamp === null) {
            this.timestamp = new Date().toISOString();
        } else {
            this.timestamp = timestamp;
        }
        
        this.next = null;
    }

    toJSON() {
        let jsonData = {
            id: this.id,
            title: this.title,
            priority: this.priority,
            completed: this.completed,
            timestamp: this.timestamp
        };
        return jsonData;
    }
}

class LinkedList {
    constructor() {
        this.head = null;
        this.size = 0;
    }

    getPriorityValue(priority) {
        const priorityMap = { 'High': 3, 'Medium': 2, 'Low': 1 };
        
        if (priorityMap[priority] === undefined) {
            return 1;
        }
        
        return priorityMap[priority];
    }

    createNode(id, title, priority) {
        let newNode = new Node(id, title, priority);
        return newNode;
    }

    insertByPriority(id, title, priority) {
        let newNode = this.createNode(id, title, priority);
        
        if (this.head === null) {
            this.head = newNode;
            this.size = this.size + 1;
            return;
        }

        let newPriorityValue = this.getPriorityValue(priority);
        let headPriorityValue = this.getPriorityValue(this.head.priority);

        if (newPriorityValue > headPriorityValue) {
            newNode.next = this.head;
            this.head = newNode;
            this.size = this.size + 1;
            return;
        }

        let current = this.head;
        let previous = null;

        while (current !== null) {
            let currentPriorityValue = this.getPriorityValue(current.priority);
            
            if (newPriorityValue > currentPriorityValue) {
                newNode.next = current;
                previous.next = newNode;
                this.size = this.size + 1;
                return;
            }

            previous = current;
            current = current.next;
        }

        previous.next = newNode;
        this.size = this.size + 1;
    }

    findNodeById(id) {
        let current = this.head;
        
        while (current !== null) {
            if (current.id === id) {
                return current;
            }
            current = current.next;
        }
        
        return null;
    }

    deleteNode(id) {
        if (this.head !== null && this.head.id === id) {
            this.head = this.head.next;
            this.size = this.size - 1;
            return true;
        }

        let current = this.head;
        let previous = null;

        while (current !== null) {
            if (current.id === id) {
                if (previous !== null) {
                    previous.next = current.next;
                    this.size = this.size - 1;
                    return true;
                }
                break;
            }
            previous = current;
            current = current.next;
        }

        return false;
    }

    updateNode(id, newTitle, newPriority) {
        let node = this.findNodeById(id);
        
        if (node === null) {
            return false;
        }

        if (node.priority === newPriority) {
            node.title = newTitle;
            return true;
        }

        let wasCompleted = node.completed;
        let originalTimestamp = node.timestamp;
        
        this.deleteNode(id);
        
        let newNode = new Node(id, newTitle, newPriority, wasCompleted, originalTimestamp);
        
        if (this.head === null) {
            this.head = newNode;
            this.size = this.size + 1;
            return true;
        }

        let newPriorityValue = this.getPriorityValue(newPriority);
        let headPriorityValue = this.getPriorityValue(this.head.priority);

        if (newPriorityValue > headPriorityValue) {
            newNode.next = this.head;
            this.head = newNode;
            this.size = this.size + 1;
            return true;
        }

        let current = this.head;
        let previous = null;

        while (current !== null) {
            let currentPriorityValue = this.getPriorityValue(current.priority);
            
            if (newPriorityValue > currentPriorityValue) {
                newNode.next = current;
                previous.next = newNode;
                this.size = this.size + 1;
                return true;
            }

            previous = current;
            current = current.next;
        }

        previous.next = newNode;
        this.size = this.size + 1;
        return true;
    }

    toggleComplete(id) {
        let node = this.findNodeById(id);
        
        if (node === null) {
            return null;
        }

        if (node.completed === true) {
            node.completed = false;
        } else {
            node.completed = true;
        }
        
        return node.completed;
    }

    traverseList(callback) {
        let current = this.head;
        let index = 0;

        while (current !== null) {
            callback(current, index);
            current = current.next;
            index = index + 1;
        }
    }

    toArray() {
        let arr = [];
        
        this.traverseList(function(node, index) {
            arr.push(node);
        });
        
        return arr;
    }

    filter(filterFn) {
        let result = [];
        
        this.traverseList(function(node, index) {
            let shouldInclude = filterFn(node);
            if (shouldInclude === true) {
                result.push(node);
            }
        });
        
        return result;
    }

    toJSON() {
        let arr = [];
        
        this.traverseList(function(node, index) {
            let jsonNode = node.toJSON();
            arr.push(jsonNode);
        });
        
        return arr;
    }

    fromJSON(jsonArray) {
        this.head = null;
        this.size = 0;

        let sortedTasks = jsonArray.sort(function(a, b) {
            let priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
            
            let aPriority = priorityOrder[a.priority];
            if (aPriority === undefined) {
                aPriority = 1;
            }
            
            let bPriority = priorityOrder[b.priority];
            if (bPriority === undefined) {
                bPriority = 1;
            }
            
            if (aPriority !== bPriority) {
                return bPriority - aPriority;
            }
            
            let aDate = new Date(b.timestamp);
            let bDate = new Date(a.timestamp);
            return aDate - bDate;
        });

        let i = 0;
        while (i < sortedTasks.length) {
            let taskData = sortedTasks[i];
            
            let newNode = new Node(
                taskData.id,
                taskData.title,
                taskData.priority,
                taskData.completed,
                taskData.timestamp
            );

            if (this.head === null) {
                this.head = newNode;
            } else {
                let current = this.head;
                while (current.next !== null) {
                    current = current.next;
                }
                current.next = newNode;
            }
            
            this.size = this.size + 1;
            i = i + 1;
        }
    }

    getSize() {
        return this.size;
    }

    clear() {
        this.head = null;
        this.size = 0;
    }
}
