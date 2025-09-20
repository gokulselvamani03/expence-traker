// DOM elements
const expenseForm = document.getElementById("expense-form")
const expensesList = document.getElementById("expenses-list")
const totalAmountElement = document.getElementById("total-amount")

// State
let expenses = []

// Initialize the app
document.addEventListener("DOMContentLoaded", () => {
  loadExpenses()
  setupEventListeners()
})

// Setup event listeners
function setupEventListeners() {
  expenseForm.addEventListener("submit", handleFormSubmit)
}

// Handle form submission
async function handleFormSubmit(event) {
  event.preventDefault()

  const formData = new FormData(expenseForm)
  const expenseData = {
    name: formData.get("name").trim(),
    amount: Number.parseFloat(formData.get("amount")),
    category: formData.get("category"),
  }

  // Validate form data
  if (!expenseData.name || !expenseData.amount || !expenseData.category) {
    showMessage("Please fill in all fields", "error")
    return
  }

  if (expenseData.amount <= 0) {
    showMessage("Amount must be greater than 0", "error")
    return
  }

  try {
    // Disable submit button during request
    const submitBtn = expenseForm.querySelector(".submit-btn")
    submitBtn.disabled = true
    submitBtn.textContent = "Adding..."

    // Send POST request to add expense
    const response = await fetch("/api/expenses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(expenseData),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || "Failed to add expense")
    }

    const newExpense = await response.json()

    // Add to local state and update UI
    expenses.push(newExpense)
    renderExpenses()
    updateTotal()

    // Reset form and show success message
    expenseForm.reset()
    showMessage("Expense added successfully!", "success")
  } catch (error) {
    console.error("Error adding expense:", error)
    showMessage(error.message || "Failed to add expense", "error")
  } finally {
    // Re-enable submit button
    const submitBtn = expenseForm.querySelector(".submit-btn")
    submitBtn.disabled = false
    submitBtn.textContent = "Add Expense"
  }
}

// Load expenses from server
async function loadExpenses() {
  try {
    const response = await fetch("/api/expenses")
    if (!response.ok) {
      throw new Error("Failed to load expenses")
    }

    expenses = await response.json()
    renderExpenses()
    updateTotal()
  } catch (error) {
    console.error("Error loading expenses:", error)
    showMessage("Failed to load expenses", "error")
  }
}

// Render expenses list
function renderExpenses() {
  if (expenses.length === 0) {
    expensesList.innerHTML = `
            <div class="empty-state">
                No expenses added yet. Add your first expense above!
            </div>
        `
    return
  }

  expensesList.innerHTML = expenses
    .sort((a, b) => new Date(b.date) - new Date(a.date)) // Sort by date, newest first
    .map(
      (expense) => `
            <div class="expense-item">
                <div class="expense-details">
                    <div class="expense-name">${escapeHtml(expense.name)}</div>
                    <span class="expense-category">${escapeHtml(expense.category)}</span>
                </div>
                <div class="expense-amount">$${expense.amount.toFixed(2)}</div>
            </div>
        `,
    )
    .join("")
}

// Update total amount
function updateTotal() {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  totalAmountElement.textContent = `Total: $${total.toFixed(2)}`
}

// Show success/error messages
function showMessage(message, type) {
  // Remove existing messages
  const existingMessage = document.querySelector(".success-message, .error-message")
  if (existingMessage) {
    existingMessage.remove()
  }

  // Create new message element
  const messageElement = document.createElement("div")
  messageElement.className = `${type}-message`
  messageElement.textContent = message

  // Insert message before the form
  const formSection = document.querySelector(".form-section")
  formSection.insertBefore(messageElement, expenseForm)

  // Auto-remove message after 5 seconds
  setTimeout(() => {
    if (messageElement.parentNode) {
      messageElement.remove()
    }
  }, 5000)
}

// Utility function to escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement("div")
  div.textContent = text
  return div.innerHTML
}

// Add some visual feedback for form interactions
document.addEventListener("DOMContentLoaded", () => {
  const inputs = document.querySelectorAll("input, select")

  inputs.forEach((input) => {
    input.addEventListener("focus", function () {
      this.parentElement.classList.add("focused")
    })

    input.addEventListener("blur", function () {
      this.parentElement.classList.remove("focused")
    })
  })
})
