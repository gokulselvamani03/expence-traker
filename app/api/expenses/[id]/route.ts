import { type NextRequest, NextResponse } from "next/server"

interface Expense {
  id: number
  name: string
  amount: number
  category: string
  date: string
}

// This should match the storage from the main route
// In production, use a shared database connection
declare global {
  var expenses: Expense[]
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid expense ID" }, { status: 400 })
    }

    // Find expense index
    const expenseIndex = global.expenses?.findIndex((expense) => expense.id === id) ?? -1

    if (expenseIndex === -1) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 })
    }

    // Remove expense
    global.expenses?.splice(expenseIndex, 1)

    return NextResponse.json({ message: "Expense deleted successfully" })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 })
  }
}
