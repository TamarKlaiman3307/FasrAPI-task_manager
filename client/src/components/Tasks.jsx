
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState("todo");
    const [priority, setPriority] = useState("medium");

    async function getTasks() {
        const data = await apiRequest("/tasks", "GET");
        setTasks(data);
    }

    // הוספת משימה
    async function addTask(e) {
        e.preventDefault();

        await apiRequest("/tasks", "POST", {
            title,
            description,
            status,
            priority
        });

        setTitle("");
        setDescription("");
        setStatus("todo");
        setPriority("medium");

        getTasks();
    }

    // עדכון משימה
    async function updateTask(id, newStatus, newPriority) {
        await apiRequest(`/tasks/${id}`, "PUT", {
            status: newStatus,
            priority: newPriority
        });

        getTasks();
    }

    // מחיקת משימה
    async function deleteTask(id) {
        await apiRequest(`/tasks/${id}`, "DELETE");
        getTasks();
    }

    useEffect(() => {
        getTasks();
    }, []);

    return (
        <div>
            <h1>ניהול משימות</h1>

            <h2>הוספת משימה</h2>

            <form onSubmit={addTask}>
                <input
                    placeholder="כותרת המשימה"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <input
                    placeholder="תיאור"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <option value="todo">לביצוע</option>
                    <option value="in_progress">בתהליך</option>
                    <option value="done">הושלמה</option>
                </select>

                <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                >
                    <option value="low">נמוכה</option>
                    <option value="medium">בינונית</option>
                    <option value="high">גבוהה</option>
                </select>

                <button type="submit">הוסף משימה</button>
            </form>

            <hr />

            <h2>רשימת המשימות</h2>

            {tasks.map(task => (
                <div key={task.id}>
                    <h3>{task.title}</h3>
                    <p>סטטוס: {task.status}</p>
                    <p>עדיפות: {task.priority}</p>

                    <button
                        onClick={() =>
                            updateTask(task.id, "done", task.priority)
                        }
                    >
                        סמן כהושלמה
                    </button>

                    <button onClick={() => deleteTask(task.id)}>
                        מחק
                    </button>
                </div>
            ))}
        </div>
    );
}

export default Tasks;
