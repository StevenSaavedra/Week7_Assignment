let currentEditId = null;
const editModal = new bootstrap.Modal(document.getElementById("editModal"));

document.getElementById("add-btn").addEventListener("click", async () => {
  const input = document.getElementById("task-input");
  if (input.value.trim() === "") return;

  const res = await fetch("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: input.value })
  });

  const task = await res.json();
  addTaskToDOM(task);
  input.value = "";
});

async function loadTasks() {
  const res = await fetch("/api/tasks");
  const tasks = await res.json();
  tasks.forEach(addTaskToDOM);
}

function addTaskToDOM(task) {
  const li = document.createElement("li");
  li.className = "list-group-item d-flex justify-content-between align-items-center fade-in";
  li.setAttribute("data-id", task.id);

  li.innerHTML = `
    <span>${task.text}</span>
    <div>
      <button class="btn btn-warning btn-sm me-2 edit-btn">Edit</button>
      <button class="btn btn-danger btn-sm delete-btn">Delete</button>
    </div>
  `;

  document.getElementById("task-list").appendChild(li);

  li.querySelector(".delete-btn").addEventListener("click", () => deleteTask(task.id, li));
  li.querySelector(".edit-btn").addEventListener("click", () => openEditModal(task.id, task.text));
}

async function deleteTask(id, element) {
  await fetch(`/api/tasks/${id}`, { method: "DELETE" });
  element.remove();
}

function openEditModal(id, text) {
  currentEditId = id;
  document.getElementById("edit-input").value = text;
  editModal.show();
}

document.getElementById("save-edit").addEventListener("click", async () => {
  const newText = document.getElementById("edit-input").value;

  await fetch(`/api/tasks/${currentEditId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: newText })
  });

  const li = document.querySelector(`[data-id="${currentEditId}"]`);
  li.querySelector("span").textContent = newText;

  editModal.hide();
});

loadTasks();
