"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import api from "@/lib/api"
import { useRouter } from "next/navigation"

export default function ProfileSetupPage() {
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    country: "",
    currency: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async () => {
    setError("")

    if (!form.fullName || !form.country || !form.currency) {
      setError("Please fill all required fields.")
      return
    }

    try {
      setIsLoading(true)
      const response = await api.users.updateProfile(form)
      if (response.data) {
        router.push("/dashboard")
      }
    } catch (err: any) {
      if (err.response?.data?.message) {
        setError(err.response.data.message)
      } else {
        setError("Something went wrong. Please try again.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md p-6">
        <CardHeader>
          <CardTitle>Complete Your Profile</CardTitle>
          <CardDescription>
            Tell us a bit more about you to personalize your portfolio experience.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {error && <p className="text-sm text-red-500">{error}</p>}

          <Input
            placeholder="Full Name"
            value={form.fullName}
            onChange={(e) => handleChange("fullName", e.target.value)}
          />

          <Input
            placeholder="Phone Number (optional)"
            value={form.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
          />

          <Select
            value={form.country}
            onValueChange={(val) => handleChange("country", val)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Country" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="IN">India</SelectItem>
              <SelectItem value="US">United States</SelectItem>
              <SelectItem value="UK">United Kingdom</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={form.currency}
            onValueChange={(val: any) => handleChange("currency", val)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Preferred Currency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="INR">INR (₹)</SelectItem>
              <SelectItem value="USD">USD ($)</SelectItem>
              <SelectItem value="EUR">EUR (€)</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Saving..." : "Save & Continue"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
