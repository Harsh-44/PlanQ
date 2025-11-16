import { useState, useEffect } from 'react'
import { supabase } from './library/supabase'
import { createTask, getTasks } from './services/tasks'
import './App.css'

function App() {
  const [title, setTitle] = useState("")
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [notes, setNotes] = useState("")
  const [tasks, setTasks] = useState([])

  // Test fetching tasks
  useEffect(() => {
    async function loadTasks() {
      const data = await getTasks()
      console.log("TASKS:", data)
      setTasks(data)
    }
    loadTasks()
  }, [])

  // Test createTask()
  async function handleCreateTask() {
    try {
      await createTask({
        title,
        date,
        time,
        category_id: categoryId, // respect your backend design
        notes
      })

      alert("Task created!")

      // Refresh tasks list
      const data = await getTasks()
      setTasks(data)

    } catch (err) {
      console.error(err)
      alert("Error creating task (check console)")
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>App Running — Task Test</h1>

      <h2>Create Task</h2>

      <input
        placeholder="Task title"
        value={title}
        onChange={e => setTitle(e.target.value)}
      /><br/><br/>

      <input
        type="date"
        value={date}
        onChange={e => setDate(e.target.value)}
      /><br/><br/>

      <input
        type="time"
        value={time}
        onChange={e => setTime(e.target.value)}
      /><br/><br/>

      <input
        placeholder="Category ID (UUID)"
        value={categoryId}
        onChange={e => setCategoryId(e.target.value)}
      /><br/><br/>

      <textarea
        placeholder="Notes"
        value={notes}
        onChange={e => setNotes(e.target.value)}
      /><br/><br/>

      <button onClick={handleCreateTask}>
        Create Task
      </button>

      <h2>Existing Tasks</h2>
      <ul>
        {tasks.map(t => (
          <li key={t.id}>
            {t.title} — {t.date} {t.time}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
