import { useEffect, useState } from 'react'
import { getAllActivities } from '../services/activityService'
import { AppLayout } from '../components/AppLayout'

export const AdminDashboard = () => {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllActivities().then((data) => setRows(data ?? [])).finally(() => setLoading(false))
  }, [])

  return (
    <AppLayout>
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <div className="card">
          {loading ? <p>Loading...</p> : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 border">When</th>
                    <th className="p-2 border">User</th>
                    <th className="p-2 border">Action</th>
                    <th className="p-2 border">Payload</th>
                  </tr>
                </thead>
                <tbody className="[&>tr:nth-child(even)]:bg-gray-50">
                  {rows.map((r) => (
                    <tr key={r.id} className="transition-colors hover:bg-blue-50">
                      <td className="p-2 border">{new Date(r.created_at).toLocaleString()}</td>
                      <td className="p-2 border">{r.user?.email ?? r.user_id}</td>
                      <td className="p-2 border">{r.action_type}</td>
                      <td className="p-2 border text-xs whitespace-pre-wrap">{JSON.stringify(r.payload)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
