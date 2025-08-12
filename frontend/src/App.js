import React, { useState, useEffect } from "react";
import {
  createUser,
  getItems,
  createItem,
  updateItem,
  deleteItem,
} from "./api.js";

function App() {
  const [user, setUser] = useState({ name: "", email: "" });
  const [userCreated, setUserCreated] = useState(false);

  const [items, setItems] = useState([]);
  const [itemForm, setItemForm] = useState({ name: "", description: "" });
  const [editId, setEditId] = useState(null);

  // Create user
  const handleUserSubmit = async (e) => {
    e.preventDefault();
    if (!user.name || !user.email) {
      alert("Fill user name and email");
      return;
    }
    try {
      await createUser(user);
      setUserCreated(true);
      alert("User created! You can now manage items.");
    } catch (err) {
      alert("Failed to create user");
    }
  };

  // Fetch items
  const fetchItems = async () => {
    try {
      const res = await getItems();
      setItems(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (userCreated) fetchItems();
  }, [userCreated]);

  // Handle CRUD form submit
  const handleItemSubmit = async (e) => {
    e.preventDefault();
    if (!itemForm.name) {
      alert("Item name is required");
      return;
    }
    try {
      if (editId) {
        await updateItem(editId, itemForm);
        setEditId(null);
      } else {
        await createItem(itemForm);
      }
      setItemForm({ name: "", description: "" });
      fetchItems();
    } catch (err) {
      alert("Failed to save item");
    }
  };

  const handleEdit = (item) => {
    setEditId(item.id);
    setItemForm({ name: item.name, description: item.description || "" });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete item?")) {
      try {
        await deleteItem(id);
        fetchItems();
      } catch (err) {
        alert("Failed to delete");
      }
    }
  };

  if (!userCreated) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Create User</h2>
        <form onSubmit={handleUserSubmit}>
          <input
            placeholder="Name"
            value={user.name}
            onChange={(e) => setUser({ ...user, name: e.target.value })}
          />
          <br />
          <input
            placeholder="Email"
            value={user.email}
            onChange={(e) => setUser({ ...user, email: e.target.value })}
          />
          <br />
          <button type="submit">Create User</button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Manage Items</h2>
      <form onSubmit={handleItemSubmit}>
        <input
          placeholder="Item Name"
          value={itemForm.name}
          onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
        />
        <br />
        <input
          placeholder="Description"
          value={itemForm.description}
          onChange={(e) =>
            setItemForm({ ...itemForm, description: e.target.value })
          }
        />
        <br />
        <button type="submit">{editId ? "Update" : "Add"} Item</button>
        {editId && (
          <button
            type="button"
            onClick={() => {
              setEditId(null);
              setItemForm({ name: "", description: "" });
            }}
          >
            Cancel
          </button>
        )}
      </form>

      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <b>{item.name}</b> - {item.description || "No description"}{" "}
            <button onClick={() => handleEdit(item)}>Edit</button>{" "}
            <button onClick={() => handleDelete(item.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
