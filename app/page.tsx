"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Trash2,
  Plus,
  ShoppingCart,
  Car,
  Coffee,
  Home,
  Gamepad2,
  MoreHorizontal,
  Calendar,
  Wallet,
  Filter,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Expense {
  id: number
  name: string
  amount: number
  category: string
  date: string
}

const categories = [
  { value: "food", label: "Food & Dining", icon: Coffee, color: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "groceries", label: "Groceries", icon: ShoppingCart, color: "bg-teal-50 text-teal-700 border-teal-200" },
  {
    value: "transportation",
    label: "Transportation",
    icon: Car,
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  { value: "housing", label: "Housing", icon: Home, color: "bg-slate-50 text-slate-700 border-slate-200" },
  {
    value: "entertainment",
    label: "Entertainment",
    icon: Gamepad2,
    color: "bg-purple-50 text-purple-700 border-purple-200",
  },
  { value: "other", label: "Other", icon: MoreHorizontal, color: "bg-gray-50 text-gray-700 border-gray-200" },
]

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [name, setName] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const { toast } = useToast()

  // Fetch expenses on component mount
  useEffect(() => {
    fetchExpenses()
  }, [])

  const fetchExpenses = async () => {
    try {
      const response = await fetch("/api/expenses")
      if (response.ok) {
        const data = await response.json()
        setExpenses(data)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch expenses",
        variant: "destructive",
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim() || !amount || !category) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields",
        variant: "destructive",
      })
      return
    }

    const amountNum = Number.parseFloat(amount)
    if (isNaN(amountNum) || amountNum <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid positive amount",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          amount: amountNum,
          category,
        }),
      })

      if (response.ok) {
        const newExpense = await response.json()
        setExpenses((prev) => [...prev, newExpense])
        setName("")
        setAmount("")
        setCategory("")
        setIsDialogOpen(false)
        toast({
          title: "Success",
          description: "Expense added successfully!",
        })
      } else {
        throw new Error("Failed to add expense")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add expense",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const deleteExpense = async (id: number) => {
    try {
      const response = await fetch(`/api/expenses/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setExpenses((prev) => prev.filter((expense) => expense.id !== id))
        toast({
          title: "Success",
          description: "Expense deleted successfully!",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete expense",
        variant: "destructive",
      })
    }
  }

  const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const dailyBudget = 100 // Example daily budget
  const budgetRemaining = dailyBudget - totalAmount
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  const filteredExpenses =
    selectedCategory === "all" ? expenses : expenses.filter((expense) => expense.category === selectedCategory)

  const getCategoryData = (categoryValue: string) => {
    return categories.find((cat) => cat.value === categoryValue) || categories[categories.length - 1]
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-3 py-6">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Daily Expense Tracker</h1>
          <p className="text-gray-600 text-lg">Stay on top of your spending</p>
        </div>

        <Card className="bg-white shadow-sm border-0 ring-1 ring-gray-200/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-600">{today}</span>
              </div>
              <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">
                {expenses.length} expenses
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <p className="text-sm text-gray-500 font-medium">Total Spent</p>
                <p className="text-2xl font-bold text-gray-900">${totalAmount.toFixed(2)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-gray-500 font-medium">Daily Budget</p>
                <p className="text-2xl font-bold text-indigo-600">${dailyBudget.toFixed(2)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-gray-500 font-medium">Remaining</p>
                <p className={`text-2xl font-bold ${budgetRemaining >= 0 ? "text-teal-600" : "text-red-600"}`}>
                  ${budgetRemaining.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm border-0 ring-1 ring-gray-200/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filter by category:</span>
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant={selectedCategory === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory("all")}
                  className="h-8 text-xs"
                >
                  All
                </Button>
                {categories.map((cat) => {
                  const Icon = cat.icon
                  return (
                    <Button
                      key={cat.value}
                      variant={selectedCategory === cat.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(cat.value)}
                      className="h-8 text-xs gap-1"
                    >
                      <Icon className="h-3 w-3" />
                      {cat.label}
                    </Button>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm border-0 ring-1 ring-gray-200/50">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-semibold text-gray-900">Recent Expenses</CardTitle>
            <CardDescription className="text-gray-600">
              {filteredExpenses.length === 0 ? "No expenses found" : `${filteredExpenses.length} expense(s)`}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredExpenses.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Wallet className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p className="font-medium">No expenses found</p>
                  <p className="text-sm text-gray-400">Add your first expense to get started!</p>
                </div>
              ) : (
                filteredExpenses.map((expense) => {
                  const categoryData = getCategoryData(expense.category)
                  const Icon = categoryData.icon
                  return (
                    <div
                      key={expense.id}
                      className="flex items-center gap-4 p-4 bg-gray-50/50 rounded-xl hover:bg-gray-100/50 transition-all duration-200 group"
                    >
                      <div className={`p-2 rounded-lg ${categoryData.color} border`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 truncate">{expense.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className={`text-xs ${categoryData.color} border`}>
                            {categoryData.label}
                          </Badge>
                          <span className="text-xs text-gray-500">{expense.date}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-lg text-gray-900">${expense.amount.toFixed(2)}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteExpense(expense.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-600 hover:bg-red-50 h-8 w-8 p-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </CardContent>
        </Card>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 bg-indigo-600 hover:bg-indigo-700 z-50"
              size="icon"
            >
              <Plus className="h-6 w-6" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md bg-white border-0 shadow-xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold text-gray-900">Add New Expense</DialogTitle>
              <DialogDescription className="text-gray-600">Enter your expense details below</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                  Expense Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="e.g., Coffee, Gas, Movie tickets"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border-gray-200 focus:border-indigo-500 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount" className="text-sm font-medium text-gray-700">
                  Amount ($)
                </Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="border-gray-200 focus:border-indigo-500 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category" className="text-sm font-medium text-gray-700">
                  Category
                </Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger className="border-gray-200 focus:border-indigo-500 focus:ring-indigo-500">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => {
                      const Icon = cat.icon
                      return (
                        <SelectItem key={cat.value} value={cat.value}>
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" />
                            {cat.label}
                          </div>
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading} className="flex-1 bg-indigo-600 hover:bg-indigo-700">
                  {isLoading ? "Adding..." : "Add Expense"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
