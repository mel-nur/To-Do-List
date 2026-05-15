let tasks = [];
let currentModalAction = null;

window.onload = () => {
  loadTasks();
}

function firstUpperCase(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function addTask() {
  const taskInput = document.getElementById("task");
  const text = taskInput.value.trim();

  if(text === ""){
    alert("Lütfen bir görev giriniz!");
    return ;
  }

  const newTask = {
    id: Date.now(),
    text: firstUpperCase(text),
    completed: false,
    createdAt: new Date().toLocaleDateString()
  };

  tasks.push(newTask);
  taskInput.value = "";
  saveAndRefresh();
  showFeedback("Görev başarıyla eklendi!");
}

function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? {...t, completed: !t.completed } : t);
  saveAndRefresh();
}


function removeTask(id) {
    openModal(
        "Görevi Sil",
        "Bu görevi silmek istediğinize emin misiniz?",
        () => {
            tasks = tasks.filter(t => t.id !== id);
            saveAndRefresh();
            showFeedback("Görev silindi.");
        }
    );
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    
    openModal(
        "Görevi Düzenle",
        "Yeni metni giriniz:",
        (newText) => {
            const text = firstUpperCase(newText);
            tasks = tasks.map(t => t.id === id ? { ...t, text: text } : t);
            saveAndRefresh();
            showFeedback("Görev güncellendi.");
        },
        true, 
        task.text
    );
}

function clearAll() {
    if (tasks.length === 0) return;
    openModal(
        "Listeyi Temizle",
        "Tüm görevler kalıcı olarak silinecek. Emin misiniz?",
        () => {
            tasks = [];
            saveAndRefresh();
            showFeedback("Liste temizlendi.");
        }
    );
}

function openModal(title, message, acionCallback, isEdit = false, defaultValue = "") {
  const modal = document.getElementById("modal");
  const input = document.getElementById("modalInput");
  const confirmBtn = document.getElementById("confirmBtn");

  document.getElementById("modalTitle").innerText = title;
  document.getElementById("modalMessage").innerText = message;

  currentModalAction = acionCallback;

  if(isEdit) {
    input.style.display = "block";
    input.value = defaultValue;
    setTimeout(() => input.focus(), 100);
  }else {
    input.style.display = "none";
  }

  modal.classList.add("show");

  confirmBtn.onclick = () => {
        if (isEdit) {
            const val = input.value.trim();
            if (val === "") {
                alert("Lütfen bir değer giriniz!");
                return;
            }
            currentModalAction(val); 
        } else {
            currentModalAction(); 
        }
        closeModal();
    };
}

function closeModal() {
  document.getElementById("modal").classList.remove("show");
  currentModalAction = null;
}


function displayTasks(filter = 'all') {
    const listElement = document.getElementById("list");
    listElement.innerHTML = "";

    let filteredTasks = tasks.filter(task => {
        if (filter === 'active') return !task.completed;
        if (filter === 'completed') return task.completed;
        return true;
    });

    filteredTasks.forEach((task) => {
        const li = document.createElement("li");
        li.className = task.completed ? "completed" : "";
        li.innerHTML = `
            <div class="task-content" onclick="toggleTask(${task.id})">
                <span class="status-icon">${task.completed ? '✅' : '⏳'}</span>
                <span class="task-text">${task.text}</span>
            </div>
            <div class="actions">
                <button class="edit-btn" onclick="event.stopPropagation(); editTask(${task.id})">Düzenle</button>
                <button class="delete-btn" onclick="event.stopPropagation(); removeTask(${task.id})">Sil</button>
            </div>
        `;
        listElement.appendChild(li);
    });
}

function saveAndRefresh() {
    saveTasks();
    displayTasks();
}

function sortTasks() {
    tasks.sort((a, b) => a.text.localeCompare(b.text));
    saveAndRefresh();
}

function showFeedback(msg) {
    const info = document.getElementById("info");
    info.innerText = msg;
    info.classList.add("show");
    setTimeout(() => info.classList.remove("show"), 2000);
}

function saveTasks() {
    localStorage.setItem("tasks_v2", JSON.stringify(tasks));
}

function loadTasks() {
    const savedTasks = localStorage.getItem("tasks_v2");
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
        displayTasks();
    }
}

document.getElementById("task").addEventListener("keypress", (e) => {
    if (e.key === "Enter") addTask();
});

window.addEventListener("click", (event) => {
    const modal = document.getElementById("modal");
    if (event.target === modal) closeModal();
});

window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
});