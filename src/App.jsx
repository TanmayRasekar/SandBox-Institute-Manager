import { useEffect, useState } from "react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import Enquiries from "./pages/Enquiries";
import StudentDetails from "./pages/StudentDetails";
import FollowUps from "./pages/FollowUps";

import {
  getAllData,
  addPayment,
  addFollowUp,
  updateFollowUpStatus,
  updateEnquiry,
} from "./services/api";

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
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const [currentEmployee, setCurrentEmployee] = useState(fallbackEmployees[0]);

  // Dashboard navigation filter
  const [dashboardFilter, setDashboardFilter] = useState(null);

  // Load application data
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

  // Change employee
  const handleEmployeeChange = (employeeId) => {
    const selectedEmployee = employees.find(
      (employee) => employee.id === employeeId,
    );

    if (!selectedEmployee) return;

    setCurrentEmployee(selectedEmployee);
    localStorage.setItem("currentEmployee", selectedEmployee.id);
  };

  // Navigate from dashboard analytics
  const handleDashboardNavigation = (page, filter = null) => {
    setDashboardFilter(filter);
    setActivePage(page);
  };

  // Open student details
  const handleViewStudent = (student) => {
    setSelectedStudent(student);
    setActivePage("Student Details");
  };

  // Update enquiry status
  const handleStatusChange = async (studentId, newStatus) => {
    const student = enquiries.find((item) => item.id === studentId);

    if (!student || student.status === newStatus) return;
    if (updatingStatusId !== null) return;

    setUpdatingStatusId(studentId);

    try {
      await updateEnquiry(studentId, {
        employeeId: currentEmployee.id,
        updates: {
          status: newStatus,
        },
      });

      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === studentId ? { ...item, status: newStatus } : item,
        ),
      );

      try {
        const apiData = await getAllData();
        const normalizedData = normalizeData(apiData);
        setEnquiries(normalizedData.enquiries);
      } catch (refreshError) {
        console.error(
          "Status saved, but refreshing data failed:",
          refreshError,
        );
      }
    } catch (error) {
      console.error("Status update failed:", error);
      alert(error.message || "Unable to update enquiry status.");
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // Add follow-up
  const handleAddFollowUp = async (followUp) => {
    await addFollowUp(followUp);

    try {
      const apiData = await getAllData();
      const normalizedData = normalizeData(apiData);
      setEnquiries(normalizedData.enquiries);
    } catch (refreshError) {
      console.error(
        "Follow-up was saved, but refreshing the list failed:",
        refreshError,
      );
    }

    return true;
  };

  // Update follow-up status
  const handleUpdateFollowUpStatus = async (followUpId, status) => {
    await updateFollowUpStatus(followUpId, status, currentEmployee.id);

    try {
      const apiData = await getAllData();
      const normalizedData = normalizeData(apiData);
      setEnquiries(normalizedData.enquiries);
    } catch (refreshError) {
      console.error(
        "Follow-up status saved, but refreshing data failed:",
        refreshError,
      );
    }

    return true;
  };

  // Add payment
  const handleAddPayment = async (studentId, payment) => {
    await addPayment({
      studentId,
      employeeId: currentEmployee.id,
      amount: Number(payment.amount),
      paymentMode: payment.mode,
      paymentDate: payment.date,
    });

    try {
      const apiData = await getAllData();
      const normalizedData = normalizeData(apiData);

      setEnquiries(normalizedData.enquiries);

      const updatedStudent = normalizedData.enquiries.find(
        (student) => student.id === studentId,
      );

      if (updatedStudent) {
        setSelectedStudent(updatedStudent);
      }
    } catch (refreshError) {
      console.error("Payment saved, but refreshing data failed:", refreshError);
    }

    return true;
  };

  // Update student course fees
  const handleUpdateFees = async (studentId, newTotalFees) => {
    const student = enquiries.find((item) => item.id === studentId);

    if (!student) {
      throw new Error("Student not found.");
    }

    const totalFees = Number(newTotalFees);

    if (!Number.isFinite(totalFees) || totalFees < 0) {
      throw new Error("Please enter a valid fee amount.");
    }

    const feesPaid = (student.payments || []).reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0,
    );

    if (totalFees < feesPaid) {
      throw new Error(
        "Total course fees cannot be less than the amount already paid.",
      );
    }

    await updateEnquiry(studentId, {
      employeeId: currentEmployee.id,
      updates: {
        totalFees,
      },
    });

    const apiData = await getAllData();
    const normalizedData = normalizeData(apiData);

    setEnquiries(normalizedData.enquiries);

    const updatedStudent = normalizedData.enquiries.find(
      (item) => item.id === studentId,
    );

    if (updatedStudent) {
      setSelectedStudent(updatedStudent);
    }

    return true;
  };

  // Render active page
  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return (
          <Dashboard
            enquiries={enquiries}
            onNavigate={handleDashboardNavigation}
          />
        );

      case "All Enquiries":
        return (
          <Enquiries
            enquiries={enquiries}
            setEnquiries={setEnquiries}
            currentEmployee={currentEmployee}
            onViewStudent={handleViewStudent}
            onStatusChange={handleStatusChange}
            updatingStatusId={updatingStatusId}
            initialStatusFilter={dashboardFilter}
          />
        );

      case "Follow-ups":
        return (
          <FollowUps
            enquiries={enquiries}
            currentEmployee={currentEmployee}
            onAddFollowUp={handleAddFollowUp}
            onUpdateFollowUpStatus={handleUpdateFollowUpStatus}
            initialFilter={dashboardFilter}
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
            onUpdateFees={handleUpdateFees}
          />
        );

      default:
        return <Dashboard enquiries={enquiries} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={(page) => {
          setDashboardFilter(null);
          setActivePage(page);
        }}
      />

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
