import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { supabase } from "../supabaseClient";
import {
  formatDisplayIST,
  formatDurationHMS,
  getISTDateAndTimestamp,
  parseDurationHMS,
} from "../utils";
import "./Home.css"

function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { dateStr: todayStr } = getISTDateAndTimestamp();

        // Fetch today's entries
        const { data: entries, error } = await supabase
          .from('entry')
          .select('*')
          .eq('date_', todayStr);

        if (error) throw error;

        const safeEntries = entries || [];
        const uniqueStudents = new Set(safeEntries.map(e => e.reg_no)).size;
        const activeStudents = safeEntries.filter(e => !e.out_time).length;
        const totalCheckouts = safeEntries.filter(e => e.out_time).length;

        // Calculate Average Usage Time
        let totalMs = 0;
        let checkoutCount = 0;
        safeEntries.forEach(e => {
          const ms = parseDurationHMS(e.total_time);
          if (ms !== null) {
            totalMs += ms;
            checkoutCount++;
          }
        });

        const avgStr =
          checkoutCount > 0 ? formatDurationHMS(totalMs / checkoutCount) : "00:00:00";

        // Most Used Systems
        const systemCount = {};
        safeEntries.forEach(e => {
          systemCount[e.system_no] = (systemCount[e.system_no] || 0) + 1;
        });

        const sortedSystems = Object.entries(systemCount)
          .map(([sys, count]) => ({ system_no: sys, system_usage: count }))
          .sort((a, b) => b.system_usage - a.system_usage)
          .slice(0, 5); // top 5

        setData({
          studentsToday: uniqueStudents,
          activeStudents,
          totalCheckouts,
          averageUsage: avgStr,
          systems: sortedSystems
        });
      } catch (err) {
        console.error("Error fetching stats:", err);
        setErrorMsg(err.message || "Failed to load dashboard stats.");
      }
    };

    fetchStats();
  }, []);

  const downloadExcel = async () => {
    try {
      const { data: allEntries, error } = await supabase
        .from('entry')
        .select('id, date_, name, reg_no, system_no, in_time, out_time, total_time')
        .order('id', { ascending: true });

      if (error) throw error;

      // Format dates for better readability
      const formattedData = (allEntries || []).map(e => ({
        ...e,
        in_time: formatDisplayIST(e.in_time),
        out_time: e.out_time ? formatDisplayIST(e.out_time) : 'Active'
      }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Entries");
      XLSX.writeFile(workbook, "Attendance_Report.xlsx");

    } catch (err) {
      console.error("Error downloading excel:", err);
      alert("Failed to download excel: " + err.message);
    }
  };

  if (errorMsg) {
    return (
      <div className="admin-dsb">
        <h1 className="deptname">Lab Analytics Dashboard</h1>
        <p style={{ color: "crimson", fontWeight: "bold" }}>Error: {errorMsg}</p>
        <button onClick={() => navigate("/")} style={{ marginTop: "20px", padding: "10px 20px", cursor: "pointer" }}>
          Back to Home
        </button>
      </div>
    );
  }

  if (!data) return <h2>Loading...</h2>;

  return (
    <div className="admin-dsb">
      <h1 className="deptname">Lab Analytics Dashboard</h1>
      <p>Students Today: {data.studentsToday}</p>
      <p>Currently in Lab: {data.activeStudents}</p>
      <p>Total Checkouts: {data.totalCheckouts}</p>
      <p>Average Usage Time: {data.averageUsage}</p>
      
      <h2>Most Used Systems</h2>
      {data.systems.length > 0 ? (
        data.systems.map(sys => (
          <p key={sys.system_no}>
            {sys.system_no} : {sys.system_usage}
          </p>
        ))
      ) : (
        <p>No usage data for today.</p>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '20px' }}>
        <button onClick={downloadExcel} style={{ padding: '10px 20px', cursor: 'pointer' }}>
          Download All Entries (Excel)
        </button>
        <button onClick={() => navigate("/")} style={{ padding: '10px 20px', cursor: 'pointer' }}>
          Back to Home
        </button>
      </div>

    </div>
  );
}

export default AdminDashboard;