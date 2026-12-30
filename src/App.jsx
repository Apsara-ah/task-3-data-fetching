
import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const controllerRef = useRef(null);

  async function fetchUsers() {
    // Stop any previous request
    controllerRef.current?.abort();

    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/users",
        { signal: controller.signal }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }

      const data = await response.json();

      if (!controller.signal.aborted) {
        setUsers(data);
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setError("Unable to load users. Please try again.");
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    fetchUsers();

    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  return (
    <div className="container">
      <h1>User Directory</h1>
      <p>Fetched from a public API</p>

      {loading && <h3>Loading users...</h3>}

      {error && (
        <div>
          <p>{error}</p>
          <button onClick={fetchUsers}>Retry</button>
        </div>
      )}

      {!loading && !error && users.length === 0 && (
        <p>No users found.</p>
      )}

      {!loading && !error && users.length > 0 && (
        <div className="user-list">
          {users.map((user) => (
            <div className="user-card" key={user.id}>
              <h3>{user.name}</h3>
              <p>{user.email}</p>
              <p>{user.phone}</p>
              <p>{user.company.name}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
