let taskList = [];

const taskForm = document.getElementById('task-form');
const searchTaskInput = document.getElementById('searchInputTask');
const buttonCompletedTasks = document.getElementById('buttonCompletedTasks');
const buttonPendingTasks = document.getElementById('buttonCanceledTasks');

buttonCompletedTasks.addEventListener('click', (e) => {
    const completedTasks = taskList.filter(task => task.completed == true);

    showTasks(completedTasks);
});

buttonPendingTasks.addEventListener('click', () => {
    const penddingTasks = taskList.filter(task => task.completed == false);

    showTasks(penddingTasks);
})

searchTaskInput.addEventListener('input', (e) => {
    const searchText = e.target.value.toLowerCase();
    const taskFound = taskList.filter(task => {
        const title = (task.title || '').toLowerCase();
        return title.includes(searchText);
    });

    showTasks(taskFound);
});

taskForm.addEventListener('submit', async (e) => {
    e.preventDefault(); 
    const titleValue = document.getElementById('task-title').value;
    const dateValue = document.getElementById('endline-date').value;
    createTask(titleValue, dateValue);
});

const getTasks = async () => {
    try {
        const response = await axios.get("http://localhost:3000/tasks");
        taskList = []; 
        response.data.forEach(task => {
            taskList.push(task);   
        });
        showTasks();
    } catch (error) {
        console.error("Error obteniendo tareas:", error);
    }
}

const showTasks = (taskToSearch = taskList) => {
    const container = document.getElementById('principal-container');
    container.innerHTML = '';
    taskToSearch.forEach(task => {
        if(task.completed) {
            container.innerHTML += `
                <div class="col-4 my-4">
                    <div class="card shadow rounded h-100">
                        <div class="card-header bg-success">
                            <h3 class="text-white">${task.title || 'Tarea'}</h3>
                        </div>
                        <div class="card-body">
                            <p class="text-danger">Fecha limite: ${task.date}</p>
                        </div>
                        <div class="card-footer">
                            <button type="button" class="btn btn-danger" onclick="deleteTask('${task.id}')">Eliminar</button>
                        </div>
                    </div>
                </div>
            `;
        } else {
            container.innerHTML += `
                 <div class="col-4 my-4">
                     <div class="card shadow rounded h-100">
                         <div class="card-header bg-primary">
                             <h3 class="text-white">${task.title || 'Tarea'}</h3>
                         </div>
                         <div class="card-body">
                            <p class="text-danger">Fecha limite: ${task.date}</p>
                         </div>
                         <div class="card-footer">
                            <button type="button" class="btn btn-success" onclick="completeTask('${task.id}')">Completar</button>
                            <button type="button" class="btn btn-warning" data-bs-toggle="modal" data-bs-target="#editModal" onclick="prepareEditModal('${task.id}')">Editar</button>
                            <button type="button" class="btn btn-danger" onclick="deleteTask('${task.id}')">Eliminar</button>
                         </div>
                     </div>
                 </div>
             `;
        }
    });
}

const deleteTask = async (id) => {
    try{
        await axios.delete('http://localhost:3000/tasks/' + id);
        alert('Tarea eliminada correctamente.');
        getTasks(); 
    }catch(error) {
        alert(error);
    }
}

const completeTask = async (id) => {
    const task = taskList.find(task => task.id === id); 
    
    try{
        await axios.patch('http://localhost:3000/tasks/' + id, {
            "completed": true
        });
        alert('Tarea completada.');
        getTasks();
    }catch(error) {
        alert(error);
    }
}

const createTask = async (titleValue, dateValue) => {
    if(titleValue.trim() === '') {
        alert('El campo "Tarea" no puede estar vacio.');
        return;
    }
    if(dateValue.trim() === '') {
        alert('El campo "Fecha limite" no puede estar vacio.');
        return;
    }

    const newTask = {
        "title": titleValue,
        "date": dateValue,
        "completed": false
    };

    try{
        await axios.post("http://localhost:3000/tasks", newTask);
        alert('Tarea agregada correctamente.');
        taskForm.reset(); 
        getTasks(); 
    }catch(error) {
        console.error('Error al crear la tarea:', error);
    }
}

const prepareEditModal = (id) => {
    const task = taskList.find(t => t.id === id); 
    
    if (task) {
        document.getElementById('edit-task-id').value = task.id;
        document.getElementById('edit-task-title').value = task.title;
        document.getElementById('edit-endline-date').value = task.date;
    }
}

const updateTask = async () => {
    const id = document.getElementById('edit-task-id').value;
    const updatedTitle = document.getElementById('edit-task-title').value;
    const updatedDate = document.getElementById('edit-endline-date').value;

    if(updatedTitle.trim() === '' || updatedDate.trim() === '') {
        alert('Los campos no pueden estar vacíos.');
        return;
    }

    try {
        await axios.patch(`http://localhost:3000/tasks/${id}`, {
            title: updatedTitle,
            date: updatedDate
        });
        
        alert('Tarea actualizada correctamente.');
        
        const editModalBootstrap = document.getElementById('editModal');
        const modalInstance = bootstrap.Modal.getInstance(editModalBootstrap) || new bootstrap.Modal(editModalBootstrap);
        modalInstance.hide();

        getTasks(); 
    } catch (error) {
        alert('Error al actualizar la tarea: ' + error);
    }
}

document.getElementById('btn-save-edit').addEventListener('click', updateTask);

getTasks();