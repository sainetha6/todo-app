"use client"; // Essential for Next.js App Router to allow hooks

import { useState, useEffect } from "react";
import styles from "./todo.module.css";

// 1. Define the shape of a Todo item
interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export default function TodoApp() {
  // 2. State Management
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [filter, setFilter] = useState<"all" | "completed" | "pending">("all");
  
  // Hydration fix: Check if component has mounted to avoid LocalStorage errors
  const [isMounted, setIsMounted] = useState(false);

  // 3. Load from Local Storage on startup
  useEffect(() => {
    setIsMounted(true); // Mark as mounted
    const savedTodos = localStorage.getItem("todos");
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos));
    }
  }, []);

  // 4. Save to Local Storage whenever 'todos' changes
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem("todos", JSON.stringify(todos));
    }
  }, [todos, isMounted]);

  // --- CRUD Functions ---

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newTodo: Todo = {
      id: crypto.randomUUID(), // Modern way to generate unique IDs
      text: inputValue,
      completed: false,
    };

    setTodos([newTodo, ...todos]); // Add to top of list
    setInputValue(""); // Clear input
  };

  const toggleComplete = (id: string) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  // Simple inline edit logic
  const editTodo = (id: string, newText: string) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, text: newText } : todo
      )
    );
    // Exit edit mode helper would go here if you used a separate state for editing ID
  };

  // --- Render Logic ---

  // Don't render until mounted to prevent hydration mismatch
  if (!isMounted) return null;

  // Filter the list based on state
  const filteredTodos = todos.filter((todo) => {
    if (filter === "completed") return todo.completed;
    if (filter === "pending") return !todo.completed;
    return true;
  });

  return (
    <div className={styles.container}>
      <h1 className={styles.header}>My Tasks</h1>

      {/* Add Task Form */}
      <form onSubmit={addTodo} className={styles.inputGroup}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add a new task..."
          className={styles.input}
        />
        <button type="submit" className={styles.btn}>
          Add
        </button>
      </form>

      {/* Filter Buttons */}
      <div className={styles.filters}>
        {["all", "completed", "pending"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`${styles.filterBtn} ${filter === f ? styles.active : ""}`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Todo List */}
      <ul className={styles.list}>
        {filteredTodos.length === 0 ? (
          <p style={{ textAlign: "center", color: "#888" }}>No tasks found.</p>
        ) : (
          filteredTodos.map((todo) => (
            <li
              key={todo.id}
              className={`${styles.item} ${todo.completed ? styles.completed : ""}`}
            >
              {/* Checkbox Area */}
              <div style={{ display: "flex", alignItems: "center", flex: 1 }}>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleComplete(todo.id)}
                  style={{ marginRight: "10px" }}
                />
                
                {/* Editable Span (Double click to edit logic simplified) */}
                <span 
                  onDoubleClick={() => {
                    const newText = prompt("Edit task:", todo.text);
                    if (newText) editTodo(todo.id, newText);
                  }}
                  style={{ cursor: "pointer", flex: 1 }}
                >
                  {todo.text}
                </span>
              </div>

              {/* Action Buttons */}
              <div className={styles.itemActions}>
                <button 
                  onClick={() => deleteTodo(todo.id)} 
                  className={styles.iconBtn}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}