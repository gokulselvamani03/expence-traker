import { type NextRequest, NextResponse } from "next/server"

interface Expense {
  id: number
  name: string
  amount: number
  category: string
  date: string
}

// In-memory storage (in production, use a database)
const expenses: Expense[] = []
let nextId = 1

export async function GET() {
  return NextResponse.json(expenses)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, amount, category } = body

    // Validation
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json({ error: "Name is required and must be a non-empty string" }, { status: 400 })
    }

    if (!amount || typeof amount !== "number" || amount <= 0) {
      return NextResponse.json({ error: "Amount is required and must be a positive number" }, { status: 400 })
    }

    if (!category || typeof category !== "string") {
      return NextResponse.json({ error: "Category is required and must be a string" }, { status: 400 })
    }

    const validCategories = ["groceries", "transportation", "entertainment", "other"]
    if (!validCategories.includes(category)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 })
    }

    // Create new expense
    const newExpense: Expense = {
      id: nextId++,
      name: name.trim(),
      amount: Number(amount.toFixed(2)),
      category,
      date: new Date().toLocaleDateString(),
    }

    expenses.push(newExpense)

    return NextResponse.json(newExpense, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Invalid JSON data" }, { status: 400 })
  }
}
