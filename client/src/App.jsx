import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Check, ListTodo, ClipboardList } from 'lucide-react';
import './index.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(API_URL);
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const response = await axios.post(API_URL, { title });
      setTasks([...tasks, response.data]);
      setTitle('');
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const updatedTask = { ...task, completed: !task.completed };
      const response = await axios.put(`${API_URL}/${task.id}`, updatedTask);
      setTasks(tasks.map(t => (t.id === task.id ? response.data : t)));
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleDeleteTask = async (id, e) => {
    e.stopPropagation();
    try {
      await axios.delete(`${API_URL}/${id}`);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  return (
    <div className="dashboard">
      <header className="header">
        <h1>Task Management Workspace</h1>
        <p>Organize your tasks efficiently in a clean, professional environment.</p>
      </header>

      <main className="main-content">
        {/* Left Column: Add Task Section */}
        <section className="section-card add-task-section">
          <h2 className="section-title">
            <Plus size={20} style={{ color: 'var(--accent)' }} />
            Create New Task
          </h2>
          <form className="input-group" onSubmit={handleAddTask}>
            <input
              type="text"
              className="task-input"
              placeholder="What do you need to do?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <button type="submit" className="add-button" disabled={!title.trim()}>
              Add Task
            </button>
          </form>
        </section>

        {/* Right Column: Tasks List Section */}
        <section className="section-card tasks-list-section">
          <h2 className="section-title">
            <ClipboardList size={20} style={{ color: 'var(--accent)' }} />
            Your Tasks
          </h2>

          {loading ? (
            <div className="loader-container">
              <div className="loader"></div>
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <ListTodo size={40} />
              <p>No tasks found. Create a new task to get started.</p>
            </div>
          ) : (
            <div className="tasks-list">
              {tasks.map(task => (
                <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                  <div
                    className="task-content"
                    onClick={() => handleToggleComplete(task)}
                  >
                    <div className="checkbox">
                      {task.completed && <Check size={14} strokeWidth={3} />}
                    </div>
                    <span className="task-text">{task.title}</span>
                  </div>

                  <button
                    className="delete-btn"
                    onClick={(e) => handleDeleteTask(task.id, e)}
                    title="Delete task"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
