import { useEffect, useState } from "react";

import Sidebar from "./components/sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import Enquiries from "./pages/Enquiries";
import StudentDetails from "./pages/StudentDetails";

import { getAllData, addPayment } from "./services/api";
import { normalizeData } from "./utils/normalizeData";

import "./App.css";

const fallbackEmployees = [{ id: "EMP001", name: "Tanmay Rasekar" }];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [enquiries, setEnquiries] = useState([]);
  const [employees, setEmployees] = useState(fallbackEmployees);

  const [selectedStudent, setSelectedStudent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentEmployee, setCurrentEmployee] = useState(fallbackEmployees[0]);

  // Load data from backend
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const apiData = await getAllData();
        const normalizedData = normalizeData(apiData);

        setEnquiries(normalizedData.enquiries);
        setEmployees(normalizedData.employees);

        const savedEmployeeId = localStorage.getItem("currentEmployee");

        const selectedEmployee =
          normalizedData.employees.find(
            (employee) => employee.id === savedEmployeeId,
          ) || normalizedData.employees[0];

        if (selectedEmployee) {
          setCurrentEmployee(selectedEmployee);
          localStorage.setItem("currentEmployee", selectedEmployee.id);
        }
      } catch (err) {
        console.error("Failed to load application data:", err);
        setError(err.message || "Unable to load data from the server.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Change current employee
  const handleEmployeeChange = (employeeId) => {
    const selectedEmployee = employees.find(
      (employee) => employee.id === employeeId,
    );

    if (!selectedEmployee) return;

    setCurrentEmployee(selectedEmployee);
    localStorage.setItem("currentEmployee", selectedEmployee.id);
  };

  // Open student details
  const handleViewStudent = (student) => {
    setSelectedStudent(student);
    setActivePage("Student Details");
  };

  // ADD PAYMENT - GOOGLE SHEETS
  const handleAddPayment = async (studentId, payment) => {
    await addPayment({
      studentId,
      employeeId: currentEmployee.id,
      amount: Number(payment.amount),
      paymentMode: payment.mode,
      paymentDate: payment.date,
    });

    // Refresh data from Google Sheets
    const apiData = await getAllData();
    const normalizedData = normalizeData(apiData);

    setEnquiries(normalizedData.enquiries);

    // Update selected student
    const updatedStudent = normalizedData.enquiries.find(
      (student) => student.id === studentId,
    );

    if (updatedStudent) {
      setSelectedStudent(updatedStudent);
    }

    return true;
  };

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard enquiries={enquiries} />;

      case "All Enquiries":
        return (
          <Enquiries
            enquiries={enquiries}
            setEnquiries={setEnquiries}
            currentEmployee={currentEmployee}
            onViewStudent={handleViewStudent}
          />
        );

      case "Student Details":
        return (
          <StudentDetails
            student={
              enquiries.find((item) => item.id === selectedStudent?.id) ||
              selectedStudent
            }
            currentEmployee={currentEmployee}
            onBack={() => setActivePage("All Enquiries")}
            onAddPayment={handleAddPayment}
          />
        );

      default:
        return <Dashboard enquiries={enquiries} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <main className="main-content">
        {currentEmployee && (
          <Header
            currentEmployee={currentEmployee}
            employees={employees}
            onEmployeeChange={handleEmployeeChange}
            activePage={activePage}
          />
        )}

        {error && (
          <div
            style={{
              padding: "12px 16px",
              margin: "16px",
              background: "#fee2e2",
              color: "#991b1b",
              borderRadius: "8px",
            }}
          >
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ padding: "30px" }}>Loading application data...</div>
        ) : (
          renderPage()
        )}
      </main>
    </div>
  );
}

export default App;
