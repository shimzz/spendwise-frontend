import { useState, useEffect } from "react";
import Layout from "@/components/layout/Layout";
import { useCurrency } from "@/context/CurrencyContext";
import {
  fetchGoals,
  createGoal,
  contributeToGoal,
  deleteGoal,
} from "@/services/goalService";
import type { Goal } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Target, Plus, Trash2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function Goals() {
  const { currency } = useCurrency();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  // Create Goal States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [initialAmount, setInitialAmount] = useState("");

  // Contribute States
  const [isContributeOpen, setIsContributeOpen] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState("");
  const [contributeAmount, setContributeAmount] = useState("");

  const loadGoals = async () => {
    try {
      setLoading(true);
      const data = await fetchGoals();
      setGoals(data);
    } catch (error) {
      toast.error("Failed to load goals");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createGoal({
        title,
        targetAmount: Number(targetAmount),
        targetDate,
        currentAmount: Number(initialAmount) || 0,
      });
      toast.success("Goal created successfully!");
      setIsCreateOpen(false);
      setTitle("");
      setTargetAmount("");
      setTargetDate("");
      setInitialAmount("");
      loadGoals();
    } catch (error) {
      toast.error("Failed to create goal");
    }
  };

  const handleContribute = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await contributeToGoal(selectedGoalId, Number(contributeAmount));
      toast.success("Amount added to goal!");
      setIsContributeOpen(false);
      setContributeAmount("");
      setSelectedGoalId("");
      loadGoals();
    } catch (error) {
      toast.error("Failed to contribute");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this goal?")) return;
    try {
      await deleteGoal(id);
      toast.success("Goal deleted");
      loadGoals();
    } catch (error) {
      toast.error("Failed to delete goal");
    }
  };

  return (
    <Layout>
      <div className="w-full space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold text-[#0B1120] dark:text-white flex items-center gap-2">
              <Target className="text-[#5C4EE5]" /> Savings Goals
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
              Track your progress towards financial goals.
            </p>
          </div>

          {/* Create Goal Dialog */}
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger className="bg-[#5C4EE5] hover:bg-[#4b3ec4] text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors cursor-pointer text-sm">
              <Plus size={18} /> Create Goal
            </DialogTrigger>
            <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold dark:text-white">
                  Create New Goal
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateGoal} className="space-y-4 mt-4">
                <div>
                  <Label className="dark:text-slate-300">Goal Name</Label>
                  <Input
                    placeholder="e.g. New Laptop"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="dark:bg-slate-800 dark:border-slate-700"
                  />
                </div>
                <div>
                  <Label className="dark:text-slate-300">
                    Target Amount ({currency})
                  </Label>
                  <Input
                    type="number"
                    placeholder="e.g. 150000"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    required
                    className="dark:bg-slate-800 dark:border-slate-700"
                  />
                </div>
                <div>
                  <Label className="dark:text-slate-300">Target Date</Label>
                  <Input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    required
                    className="dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  />
                </div>
                <div>
                  <Label className="dark:text-slate-300">
                    Initial Amount Saved (Optional)
                  </Label>
                  <Input
                    type="number"
                    placeholder="e.g. 10000"
                    value={initialAmount}
                    onChange={(e) => setInitialAmount(e.target.value)}
                    className="dark:bg-slate-800 dark:border-slate-700"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-[#5C4EE5] hover:bg-[#4b3ec4] text-white"
                >
                  Save Goal
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Goals List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-[#5C4EE5] h-10 w-10" />
          </div>
        ) : goals.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
            <Target className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-4" />
            <p className="text-slate-500 dark:text-slate-400">
              No goals set yet. Create one to start saving!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {goals.map((goal) => {
              const progress = Math.min(
                (goal.currentAmount / goal.targetAmount) * 100,
                100,
              );
              const remaining = goal.targetAmount - goal.currentAmount;
              const isCompleted = progress >= 100;

              return (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={goal._id}
                  className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-4">
                      <div
                        className={`p-3 rounded-xl ${isCompleted ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600" : "bg-indigo-50 dark:bg-indigo-500/10 text-[#5C4EE5]"}`}
                      >
                        <Target size={24} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                          {goal.title}
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Target:{" "}
                          {new Date(goal.targetDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-left md:text-right">
                      <p className="text-xl font-extrabold text-slate-800 dark:text-white">
                        {currency} {goal.currentAmount.toLocaleString()}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        of {currency} {goal.targetAmount.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Custom Progress Bar Yahan Add Kiya Hai */}
                  <div className="space-y-2 mb-4">
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isCompleted ? "bg-emerald-500" : "bg-[#5C4EE5]"
                        }`}
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-sm font-medium">
                      <span
                        className={
                          isCompleted ? "text-emerald-500" : "text-[#5C4EE5]"
                        }
                      >
                        {progress.toFixed(1)}% complete
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {currency}{" "}
                        {remaining > 0 ? remaining.toLocaleString() : 0}{" "}
                        remaining
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
                    {!isCompleted && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedGoalId(goal._id);
                          setIsContributeOpen(true);
                        }}
                        className="dark:border-slate-700 dark:text-slate-300"
                      >
                        Contribute
                      </Button>
                    )}
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(goal._id)}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Global Contribute Dialog */}
        <Dialog open={isContributeOpen} onOpenChange={setIsContributeOpen}>
          <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
            <DialogHeader>
              <DialogTitle className="dark:text-white">
                Add Funds to Goal
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleContribute} className="space-y-4 mt-4">
              <div>
                <Label className="dark:text-slate-300">
                  Amount ({currency})
                </Label>
                <Input
                  type="number"
                  placeholder="e.g. 5000"
                  value={contributeAmount}
                  onChange={(e) => setContributeAmount(e.target.value)}
                  required
                  className="dark:bg-slate-800 dark:border-slate-700"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                Add to Goal
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
