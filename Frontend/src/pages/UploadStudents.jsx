import { useState } from "react";
import "./Home.css"
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { supabase } from "../supabaseClient";
import { normalizeAndDeduplicateStudents } from "../utils";

function UploadStudents() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleUpload = async (e) => {
    e.preventDefault();
    const form = e.target;
    if (!file) {
      setStatus({ type: "error", message: "Please select a file first!" });
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve(new Uint8Array(event.target.result));
        reader.onerror = (error) => reject(error);
        reader.readAsArrayBuffer(file);
      });

      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      const json = XLSX.utils.sheet_to_json(worksheet);
      let students = normalizeAndDeduplicateStudents(json);

      // Fallback for headerless single/multi-row CSVs
      if (students.length === 0) {
        const rawRows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        students = normalizeAndDeduplicateStudents(rawRows);
      }

      if (students.length === 0) {
        const msg = "No valid student rows found. Ensure columns are reg_no and student_name.";
        setStatus({ type: "error", message: msg });
        alert(msg);
        return;
      }

      const { error } = await supabase
        .from('student')
        .upsert(students, { onConflict: 'reg_no' });

      if (error) {
        console.error("Supabase Error:", error);
        throw new Error(error.message);
      }

      const preview = students
        .slice(0, 3)
        .map((s) => `${s.reg_no} (${s.student_name})`)
        .join(", ");
      const successMsg = `Successfully uploaded ${students.length} student(s): ${preview}${students.length > 3 ? "..." : ""}`;
      setStatus({ type: "success", message: successMsg });
      alert(`Successfully uploaded ${students.length} students!`);
      setFile(null);
      form.reset();
    } catch (error) {
      console.error("Error uploading students:", error);
      const errMsg = "Failed to upload students: " + error.message;
      setStatus({ type: "error", message: errMsg });
      alert(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="uploading">
      <h2 className="deptname">Upload Student Excel</h2>

      <form onSubmit={handleUpload} className="ooo">
        <input 
          className="inputseting" 
          type="file" 
          accept=".xlsx,.csv" 
          onChange={(e) => {
            setFile(e.target.files[0] || null);
            setStatus(null);
          }}
          required 
        />
        <br /><br />
        <div className="buttonkacenter">
          <button className="buttonuu" type="submit" disabled={loading}>
            {loading ? "Uploading..." : "Upload"}
          </button>
        </div>
        {status && (
          <p
            style={{
              marginTop: "14px",
              padding: "10px",
              borderRadius: "6px",
              backgroundColor: status.type === "error" ? "#ffe6e6" : "#e6ffed",
              color: status.type === "error" ? "#a80000" : "#0b5e20",
              fontWeight: "bold",
            }}
          >
            {status.message}
          </p>
        )}
      </form>
      
      <hr style={{ margin: "30px 0" }} />
      <div style={{ display: "flex", gap: "12px", marginTop: "10px" }}>
        <button
          onClick={() => navigate("/admin")}
          className="dashboard-btn"
        >
          View Admin Dashboard
        </button>
        <button
          onClick={() => navigate("/")}
          className="dashboard-btn"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}

export default UploadStudents;
