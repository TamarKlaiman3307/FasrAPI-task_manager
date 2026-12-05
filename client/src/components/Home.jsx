
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";
import { logout } from "../services/authService";
import Background from "./Background";

function Home() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [requiresLogin, setRequiresLogin] = useState(
        () => !localStorage.getItem("access_token") && !localStorage.getItem("refresh_token")
    );
    const [activePanel, setActivePanel] = useState(null);

    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);

    const [details, setDetails] = useState(null);
    const [editingTaskId, setEditingTaskId] = useState(null);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const isAdmin = profile?.role === "admin";
    const isSecretary = profile?.role === "secretary";
    const isUser = profile?.role === "user";

    const canViewUsers = isAdmin || isSecretary;
    const canManageTasks = isAdmin || isUser;
    const canManageProjects = isAdmin || isUser;

    useEffect(() => {
        if (!localStorage.getItem("access_token") && !localStorage.getItem("refresh_token")) {
            return;
        }

        async function loadProfile() {
            try {
                const data = await apiRequest("/protected", "GET");
                setProfile(data);
            } catch (err) {
                if (!localStorage.getItem("access_token")) {
                    setRequiresLogin(true);
                } else {
                    setError(err.message);
                }
            }
        }

        loadProfile();
    }, []);

    function handleLogout() {
        logout();
        navigate("/login");
    }

    function openPanel(panel) {
        setActivePanel(panel);
        setTasks([]);
        setProjects([]);
        setUsers([]);
        setDetails(null);
        setEditingTaskId(null);
        setError("");
        setMessage("");
    }

    async function runAction(action) {
        setError("");
        setMessage("");
        setLoading(true);

        try {
            await action();
        } catch (err) {
            setError(err.message || "אירעה שגיאה");
        } finally {
            setLoading(false);
        }
    }

    // =========================
    // משימות
    // =========================

    async function getTasks() {
        openPanel("tasks");

        await runAction(async () => {
            const data = await apiRequest("/tasks", "GET");
            setTasks(data);
        });
    }

    async function getTaskById(e) {
        e.preventDefault();

        const id = Number(new FormData(e.currentTarget).get("id"));

        if (!id || id < 1) {
            setError("יש להזין מזהה משימה תקין");
            return;
        }

        await runAction(async () => {
            const data = await apiRequest(`/tasks/${id}`, "GET");
            setDetails({ type: "task", data });
        });
    }

    async function addTask(e) {
        e.preventDefault();

        const form = e.currentTarget;
        const values = new FormData(form);

        const body = {
            title: values.get("title"),
            description: values.get("description") || null,
            status: values.get("status"),
            priority: values.get("priority")
        };

        if (values.get("project_id")) {
            body.project_id = Number(values.get("project_id"));
        }

        if (isAdmin && values.get("user_id")) {
            body.user_id = Number(values.get("user_id"));
        }

        await runAction(async () => {
            await apiRequest("/tasks", "POST", body);
            form.reset();
            setMessage("המשימה נוספה בהצלחה");
        });
    }

    function canManageTask(task) {
        return isAdmin ||
            (isUser && Number(task.user_id) === Number(profile.id));
    }

    async function updateTask(e, task) {
        e.preventDefault();

        if (!canManageTask(task)) return;

        const values = new FormData(e.currentTarget);

        const body = {
            status: values.get("status"),
            priority: values.get("priority"),
            project_id: values.get("project_id")
                ? Number(values.get("project_id"))
                : null
        };

        if (isAdmin) {
            body.user_id = values.get("user_id")
                ? Number(values.get("user_id"))
                : null;
        }

        await runAction(async () => {
            await apiRequest(`/tasks/${task.id}`, "PUT", body);

            setEditingTaskId(null);
            setMessage("המשימה עודכנה בהצלחה");

            const data = await apiRequest("/tasks", "GET");
            setTasks(data);
        });
    }

    async function deleteTaskById(e) {
        e.preventDefault();

        const form = e.currentTarget;
        const id = Number(new FormData(form).get("id"));

        if (!id || id < 1) {
            setError("יש להזין מזהה משימה תקין");
            return;
        }

        await runAction(async () => {
            // השרת בודק שהמשימה שייכת למשתמש
            await apiRequest(`/tasks/${id}`, "DELETE");

            setTasks(current =>
                current.filter(task => Number(task.id) !== id)
            );

            setDetails(current =>
                current?.type === "task" &&
                    Number(current.data.id) === id
                    ? null
                    : current
            );

            form.reset();
            setMessage("המשימה נמחקה בהצלחה");
        });
    }

    async function deleteTask(id) {
        if (!window.confirm(`האם למחוק את משימה מספר ${id}?`)) {
            return;
        }

        await runAction(async () => {
            await apiRequest(`/tasks/${id}`, "DELETE");

            setTasks(current =>
                current.filter(task => Number(task.id) !== Number(id))
            );

            setMessage("המשימה נמחקה בהצלחה");
        });
    }

    // =========================
    // פרויקטים
    // =========================

    async function getProjects() {
        openPanel("projects");

        await runAction(async () => {
            const data = await apiRequest("/projects", "GET");
            setProjects(data);
        });
    }

    async function getProjectById(e) {
        e.preventDefault();

        const id = Number(new FormData(e.currentTarget).get("id"));

        if (!id || id < 1) {
            setError("יש להזין מזהה פרויקט תקין");
            return;
        }

        await runAction(async () => {
            const data = await apiRequest(`/projects/${id}`, "GET");
            setDetails({ type: "project", data });
        });
    }

    async function addProject(e) {
        e.preventDefault();

        const form = e.currentTarget;
        const values = new FormData(form);

        await runAction(async () => {
            await apiRequest("/projects", "POST", {
                name: values.get("name"),
                description: values.get("description") || null
            });

            form.reset();
            setMessage("הפרויקט נוסף בהצלחה");
        });
    }

    // =========================
    // משתמשים
    // =========================

    async function getUsers() {
        if (!canViewUsers) return;

        openPanel("users");

        await runAction(async () => {
            const data = await apiRequest("/users", "GET");
            setUsers(data);
        });
    }

    async function getUserById(e) {
        e.preventDefault();

        if (!canViewUsers) return;

        const id = Number(new FormData(e.currentTarget).get("id"));

        if (!id || id < 1) {
            setError("יש להזין מזהה משתמש תקין");
            return;
        }

        await runAction(async () => {
            const data = await apiRequest(`/users/${id}`, "GET");
            setDetails({ type: "user", data });
        });
    }

    async function addUser(e) {
        e.preventDefault();

        if (!isAdmin) return;

        const form = e.currentTarget;
        const values = new FormData(form);

        await runAction(async () => {
            await apiRequest("/register", "POST", {
                name: values.get("name"),
                email: values.get("email"),
                password: values.get("password")
            });

            form.reset();
            setMessage("המשתמש נוסף בהצלחה");
        });
    }

    async function deleteUser(id) {
        if (!isAdmin) return;

        if (!window.confirm(`למחוק את משתמש מספר ${id}?`)) {
            return;
        }

        await runAction(async () => {
            await apiRequest(`/users/${id}`, "DELETE");

            setUsers(current =>
                current.filter(user => Number(user.id) !== Number(id))
            );

            setMessage("המשתמש נמחק בהצלחה");
        });
    }

    // =========================
    // טעינה
    // =========================

    if (!profile) {
        if (requiresLogin) {
            return (
                <div className="home">
                    <Background />
                    <h1>צריך להתחבר כדי לראות את דף הבית</h1>
                    <button onClick={() => navigate("/login")}>להתחברות</button>
                </div>
            );
        }

        return (
            <div className="home">
                <Background />
                {error ? <p className="error">{error}</p> : <p>טוען נתונים...</p>}
                <button onClick={handleLogout}>התנתקות</button>
            </div>
        );
    }

    // =========================
    // תצוגה
    // =========================

    return (
        <div className="home">
            <Background />

            <header>
                <h1>שלום, {profile.name}</h1>
                <button onClick={handleLogout}>התנתקות</button>
            </header>

            <hr />

            <h2>פעולות</h2>

            <div className="main-actions">
                <button onClick={getTasks}>
                    הצגת משימות
                </button>

                <button onClick={getProjects}>
                    הצגת פרויקטים
                </button>

                {canManageTasks && (
                    <>
                        <button onClick={() => openPanel("addTask")}>
                            הוספת משימה
                        </button>

                        <button onClick={() => openPanel("deleteTask")}>
                            מחיקת משימה
                        </button>
                    </>
                )}

                {canManageProjects && (
                    <button onClick={() => openPanel("addProject")}>
                        הוספת פרויקט
                    </button>
                )}

                {canViewUsers && (
                    <button onClick={getUsers}>
                        הצגת משתמשים
                    </button>
                )}

                {isAdmin && (
                    <button onClick={() => openPanel("addUser")}>
                        הוספת משתמש
                    </button>
                )}
            </div>

            {error && <p className="error">{error}</p>}
            {message && <p className="success">{message}</p>}
            {loading && <p>טוען...</p>}

            {/* הוספת משימה */}
            {activePanel === "addTask" && (
                <section>
                    <h2>הוספת משימה</h2>

                    <form onSubmit={addTask}>
                        <input name="title" placeholder="כותרת המשימה" required />
                        <input name="description" placeholder="תיאור המשימה" />

                        <label>סטטוס</label>
                        <select name="status" defaultValue="todo">
                            <option value="todo">לביצוע</option>
                            <option value="in_progress">בתהליך</option>
                            <option value="done">הושלמה</option>
                        </select>

                        <label>עדיפות</label>
                        <select name="priority" defaultValue="medium">
                            <option value="low">נמוכה</option>
                            <option value="medium">בינונית</option>
                            <option value="high">גבוהה</option>
                        </select>

                        <input
                            name="project_id"
                            type="number"
                            placeholder="מזהה פרויקט (לא חובה)"
                        />

                        {isAdmin && (
                            <input
                                name="user_id"
                                type="number"
                                placeholder="מזהה משתמש לשיוך"
                            />
                        )}

                        <button type="submit">שמירת משימה</button>
                    </form>
                </section>
            )}

            {/* מחיקת משימה */}
            {activePanel === "deleteTask" && canManageTasks && (
                <section>
                    <h2>מחיקת משימה</h2>

                    <form onSubmit={deleteTaskById}>
                        <input
                            name="id"
                            type="number"
                            min="1"
                            placeholder="מזהה משימה"
                            required
                        />

                        <button type="submit">
                            מחיקת משימה
                        </button>
                    </form>
                </section>
            )}

            {/* הוספת פרויקט */}
            {activePanel === "addProject" && (
                <section>
                    <h2>הוספת פרויקט</h2>

                    <form onSubmit={addProject}>
                        <input name="name" placeholder="שם הפרויקט" required />
                        <input name="description" placeholder="תיאור הפרויקט" />
                        <button type="submit">שמירת פרויקט</button>
                    </form>
                </section>
            )}

            {/* הוספת משתמש */}
            {activePanel === "addUser" && isAdmin && (
                <section>
                    <h2>הוספת משתמש</h2>

                    <form onSubmit={addUser}>
                        <input name="name" placeholder="שם" required />
                        <input name="email" type="email" placeholder="אימייל" required />
                        <input name="password" type="password" placeholder="סיסמה" required />
                        <button type="submit">שמירת משתמש</button>
                    </form>
                </section>
            )}

            {/* הצגת משימות */}
            {activePanel === "tasks" && (
                <section>
                    <h2>משימות</h2>

                    <form onSubmit={getTaskById}>
                        <input
                            name="id"
                            type="number"
                            placeholder="מזהה משימה"
                            required
                        />
                        <button type="submit">חיפוש משימה</button>
                    </form>

                    {details?.type === "task" && (
                        <div className="task-card">
                            <h3>{details.data.title}</h3>
                            <p>מזהה: {details.data.id}</p>
                            <p>סטטוס: {details.data.status}</p>
                            <p>עדיפות: {details.data.priority}</p>
                            <p>משתמש: {details.data.user_id}</p>
                            <p>פרויקט: {details.data.project_id || "לא משויך"}</p>
                        </div>
                    )}

                    {tasks.map(task => (
                        <div className="task-card" key={task.id}>
                            <h3>{task.title}</h3>
                            <p>מזהה: {task.id}</p>
                            <p>סטטוס: {task.status}</p>
                            <p>עדיפות: {task.priority}</p>
                            <p>מזהה משתמש: {task.user_id}</p>
                            <p>מזהה פרויקט: {task.project_id || "לא משויך"}</p>

                            {canManageTask(task) && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => setEditingTaskId(
                                            editingTaskId === task.id ? null : task.id
                                        )}
                                    >
                                        {editingTaskId === task.id
                                            ? "סגירת עדכון"
                                            : "עדכון משימה"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => deleteTask(task.id)}
                                    >
                                        מחיקת משימה
                                    </button>
                                </>
                            )}

                            {editingTaskId === task.id && canManageTask(task) && (
                                <form onSubmit={e => updateTask(e, task)}>
                                    <h4>עדכון משימה</h4>

                                    <select name="status" defaultValue={task.status}>
                                        <option value="todo">לביצוע</option>
                                        <option value="in_progress">בתהליך</option>
                                        <option value="done">הושלמה</option>
                                    </select>

                                    <select name="priority" defaultValue={task.priority}>
                                        <option value="low">נמוכה</option>
                                        <option value="medium">בינונית</option>
                                        <option value="high">גבוהה</option>
                                    </select>

                                    <input
                                        name="project_id"
                                        type="number"
                                        defaultValue={task.project_id || ""}
                                        placeholder="מזהה פרויקט"
                                    />

                                    {isAdmin && (
                                        <input
                                            name="user_id"
                                            type="number"
                                            defaultValue={task.user_id || ""}
                                            placeholder="מזהה משתמש"
                                        />
                                    )}

                                    <button type="submit">שמירת עדכון</button>
                                </form>
                            )}
                        </div>
                    ))}

                    {tasks.length === 0 && !loading && (
                        <p>אין משימות להצגה</p>
                    )}
                </section>
            )}

            {/* פרויקטים */}
            {activePanel === "projects" && (
                <section>
                    <h2>פרויקטים</h2>

                    <form onSubmit={getProjectById}>
                        <input
                            name="id"
                            type="number"
                            placeholder="מזהה פרויקט"
                            required
                        />
                        <button type="submit">חיפוש פרויקט</button>
                    </form>

                    {details?.type === "project" && (
                        <div className="project-card">
                            <h3>{details.data.name}</h3>
                            <p>מזהה: {details.data.id}</p>
                            <p>תיאור: {details.data.description || "אין תיאור"}</p>
                        </div>
                    )}

                    {projects.map(project => (
                        <div className="project-card" key={project.id}>
                            <h3>{project.name}</h3>
                            <p>מזהה: {project.id}</p>
                            <p>תיאור: {project.description || "אין תיאור"}</p>
                        </div>
                    ))}

                    {projects.length === 0 && !loading && (
                        <p>אין פרויקטים להצגה</p>
                    )}
                </section>
            )}

            {/* משתמשים */}
            {activePanel === "users" && canViewUsers && (
                <section>
                    <h2>משתמשים</h2>

                    <form onSubmit={getUserById}>
                        <input
                            name="id"
                            type="number"
                            placeholder="מזהה משתמש"
                            required
                        />
                        <button type="submit">חיפוש משתמש</button>
                    </form>

                    {details?.type === "user" && (
                        <div className="user-card">
                            <h3>{details.data.name}</h3>
                            <p>מזהה: {details.data.id}</p>
                            <p>אימייל: {details.data.email}</p>
                        </div>
                    )}

                    {users.map(user => (
                        <div className="user-card" key={user.id}>
                            <h3>{user.name}</h3>
                            <p>מזהה: {user.id}</p>
                            <p>אימייל: {user.email}</p>

                            {isAdmin && (
                                <button
                                    type="button"
                                    onClick={() => deleteUser(user.id)}
                                >
                                    מחיקת משתמש
                                </button>
                            )}
                        </div>
                    ))}

                    {users.length === 0 && !loading && (
                        <p>אין משתמשים להצגה</p>
                    )}
                </section>
            )}
        </div>
    );
}

export default Home;
