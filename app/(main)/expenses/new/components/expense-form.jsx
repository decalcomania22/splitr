"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { api } from "@/convex/_generated/api";
import { useConvexMutation, useConvexQuery } from "@/hooks/use-convex-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ParticipantSelector } from "./participant-selector";
import { GroupSelector } from "./group-selector";
import { CategorySelector } from "./category-selector";
import { SplitSelector } from "./split-selector";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";
import { getAllCategories } from "@/lib/expense-categories";

// Schema
const expenseSchema = z.object({
  description: z.string().min(1, "Description is required"),
  amount: z
    .string()
    .min(1, "Amount is required")
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: "Amount must be a positive number",
    }),
  category: z.string().optional(),
  date: z.date(),
  paidByUserId: z.string().min(1, "Payer is required"),
  splitType: z.enum(["equal", "percentage", "exact"]),
  groupId: z.string().optional(),
});

export function ExpenseForm({ type = "individual", onSuccess }) {
  const [participants, setParticipants] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [splits, setSplits] = useState([]);

  const { data: currentUser } = useConvexQuery(api.users.getCurrentUser);
  const createExpense = useConvexMutation(api.expenses.createExpense);
  const categories = getAllCategories();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      description: "",
      amount: "",
      category: "",
      date: new Date(),
      paidByUserId: "",
      splitType: "equal",
      groupId: undefined,
    },
  });

  const amountValue = watch("amount");
  const paidByUserId = watch("paidByUserId");

  // ✅ Effect 1: Initialize participants safely
  useEffect(() => {
    if (currentUser) {
      setParticipants((prev) => {
        if (prev.length > 0) return prev;

        return [
          {
            id: currentUser._id,
            name: currentUser.name,
            email: currentUser.email,
            imageUrl: currentUser.imageUrl,
          },
        ];
      });
    }
  }, [currentUser]);

  // ✅ Effect 2: Set default payer (separate to avoid dependency issues)
  useEffect(() => {
    if (currentUser) {
      setValue("paidByUserId", currentUser._id);
    }
  }, [currentUser]); // 🚫 no setValue dependency

  const onSubmit = async (data) => {
    try {
      const amount = parseFloat(data.amount);

      const formattedSplits = splits.map((split) => ({
        userId: split.userId,
        amount: split.amount,
        paid: split.userId === data.paidByUserId,
      }));

      const totalSplitAmount = formattedSplits.reduce(
        (sum, split) => sum + split.amount,
        0
      );

      if (Math.abs(totalSplitAmount - amount) > 0.01) {
        toast.error("Split amounts don't match total");
        return;
      }

      const groupId = type === "individual" ? undefined : data.groupId;

      await createExpense.mutate({
        description: data.description,
        amount,
        category: data.category || "Other",
        date: data.date.getTime(),
        paidByUserId: data.paidByUserId,
        splitType: data.splitType,
        splits: formattedSplits,
        groupId,
      });

      toast.success("Expense created!");
      reset();

      const otherParticipant = participants.find(
        (p) => p.id !== currentUser._id
      );

      if (onSuccess) {
        onSuccess(type === "individual" ? otherParticipant?.id : groupId);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (!currentUser) return null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        {/* Description + Amount */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Description</Label>
            <Input {...register("description")} />
            {errors.description && (
              <p className="text-red-500 text-sm">
                {errors.description.message}
              </p>
            )}
          </div>

          <div>
            <Label>Amount</Label>
            <Input type="number" step="0.01" {...register("amount")} />
            {errors.amount && (
              <p className="text-red-500 text-sm">
                {errors.amount.message}
              </p>
            )}
          </div>
        </div>

        {/* Category + Date */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CategorySelector
            categories={categories}
            onChange={(val) => setValue("category", val)}
          />

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn("w-full justify-start")}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {format(selectedDate, "PPP")}
              </Button>
            </PopoverTrigger>

            <PopoverContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  setSelectedDate(date);
                  setValue("date", date);
                }}
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Participants */}
        {type === "individual" && (
          <ParticipantSelector
            participants={participants}
            onParticipantsChange={setParticipants}
          />
        )}

        {/* Paid By */}
        <select {...register("paidByUserId")} className="w-full border p-2">
          <option value="">Select payer</option>
          {participants.map((p) => (
            <option key={p.id} value={p.id}>
              {p.id === currentUser._id ? "You" : p.name}
            </option>
          ))}
        </select>

        {/* Split Type */}
        <div>
          <Label>Split type</Label>

          <Tabs
            defaultValue="equal"
            onValueChange={(v) => setValue("splitType", v)}
          >
            {/* ✅ PERFECT ALIGNMENT */}
            <TabsList className="flex w-full gap-2">
              <TabsTrigger value="equal" className="flex-1 text-center py-2">
                Equal
              </TabsTrigger>

              <TabsTrigger
                value="percentage"
                className="flex-1 text-center py-2"
              >
                Percentage
              </TabsTrigger>

              <TabsTrigger value="exact" className="flex-1 text-center py-2">
                Exact Amounts
              </TabsTrigger>
            </TabsList>

            <TabsContent value="equal" className="pt-4">
              <SplitSelector
                type="equal"
                amount={parseFloat(amountValue) || 0}
                participants={participants}
                paidByUserId={paidByUserId}
                onSplitsChange={setSplits}
              />
            </TabsContent>

            <TabsContent value="percentage" className="pt-4">
              <SplitSelector
                type="percentage"
                amount={parseFloat(amountValue) || 0}
                participants={participants}
                paidByUserId={paidByUserId}
                onSplitsChange={setSplits}
              />
            </TabsContent>

            <TabsContent value="exact" className="pt-4">
              <SplitSelector
                type="exact"
                amount={parseFloat(amountValue) || 0}
                participants={participants}
                paidByUserId={paidByUserId}
                onSplitsChange={setSplits}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting || participants.length <= 1}
      >
        {isSubmitting ? "Creating..." : "Create Expense"}
      </Button>
    </form>
  );
}