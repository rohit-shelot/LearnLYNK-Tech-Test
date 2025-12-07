"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../supabase-client";

export default function TodayTasksPage() {
  const queryClient = useQueryClient();

  const [session, setSession] = useState<any>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      setLoadingSession(false);
    }
    load();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");

  const startOfDay = `${yyyy}-${mm}-${dd}T00:00:00`;
  const endOfDay = `${yyyy}-${mm}-${dd}T23:59:59`;

  const tasksQuery = useQuery({
    queryKey: ["today-tasks"],
    enabled: !!session,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .gte("due_at", startOfDay)
        .lte("due_at", endOfDay);

      if (error) throw error;
      return data;
    },
  });

const updateTask = useMutation({
  mutationFn: async (taskId: string) => {
    const { error } = await supabase
      .from("tasks")
      .update({ status: "completed" })
      .eq("id", taskId);

    if (error) throw error;
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["today-tasks"] });
  },
});

  if (loadingSession)
    return <p>Loading session...</p>;

  if (!session)
    return <p>You must be logged in.</p>;

  if (tasksQuery.isLoading)
    return <p>Loading tasks...</p>;

  if (tasksQuery.isError)
    return <p>Error loading tasks</p>;

  const data = tasksQuery.data;

  return (
  <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-6 text-white">
    <div className="max-w-4xl mx-auto">

      <h1 className="text-4xl font-extrabold mb-6 text-center drop-shadow-lg">
        Today's Tasks
      </h1>

      <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/20">

        <table className="w-full border-collapse">
          <thead>
            <tr className="text-left text-gray-300 border-b border-white/20">
              <th className="py-3">Type</th>
              <th className="py-3">Description</th>
              <th className="py-3">Due</th>
              <th className="py-3">Status</th>
              <th className="py-3 text-center">Action</th>
            </tr>
          </thead>

          <tbody>
            {data?.map((task: any) => (
              <tr
                key={task.id}
                className="border-b border-white/10 hover:bg-white/5 transition-all"
              >
                <td className="py-3 capitalize">{task.type}</td>
                <td className="py-3">{task.description}</td>

                <td className="py-3 text-gray-300">
                  {new Date(task.due_at).toLocaleString()}
                </td>

                <td className="py-3">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      task.status === 'completed'
                        ? 'bg-green-600/60 text-white border border-green-400/40'
                        : 'bg-yellow-600/60 text-white border border-yellow-400/40'
                    }`}
                  >
                    {task.status}
                  </span>
                </td>

                <td className="py-3 text-center">
                  {task.status !== "completed" ? (
                    <button
                      onClick={() => updateTask.mutate(task.id)}
                      className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 active:scale-95 transition text-white font-semibold shadow-md"
                    >
                      Mark Complete
                    </button>
                  ) : (
                    <span className="text-green-400 font-semibold">Done ✔</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {data?.length === 0 && (
          <p className="text-center text-gray-300 mt-4">
            🎉 No tasks for today!
          </p>
        )}
      </div>
    </div>
  </div>
);}