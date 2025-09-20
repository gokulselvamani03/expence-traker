const express = require("express")
const path = require("path")
const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(express.json())
app.use(express.static("public"))

// In-memory storage for expenses
const expenses = []

// POST endpoint to add a new expense
app.post("/api/expenses", (req, res) => {
  const { name, amount, category } = req.body

  // Validate required fields
  if (!name || !amount || !category) {
    return res.status(400).json({
      error: "Missing required fields: name, amount, and category are required",
    })
  }

  // Create new expense with unique ID
  const newExpense = {
    id: Date.now(), // Simple ID generation
    name: name.trim(),
    amount: Number.parseFloat(amount),
    category: category,
    date: new Date().toISOString().split("T")[0], // Current date in YYYY-MM-DD format
  }

  expenses.push(newExpense)
  res.status(201).json(newExpense)
})

// GET endpoint to fetch all expenses
app.get("/api/expenses", (req, res) => {
  res.json(expenses)
})

// Serve the main HTML file
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"))
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
