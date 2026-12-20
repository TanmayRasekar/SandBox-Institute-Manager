import { useRef, useState } from "react";
import styles from "./StudentDetails.module.css";

const StudentDetails = ({ student, onBack, onAddPayment, currentEmployee }) => {
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [isSavingPayment, setIsSavingPayment] = useState(false);
  const paymentLock = useRef(false);

  if (!student) return null;

  const payments = student.payments || [];

  const totalFees = Number(student.totalFees || 0);

  const feesPaid = payments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0,
  );

  const feesBalance = totalFees - feesPaid;

  const formatDate = (date) => {
    if (!date) return "—";

    const dateString = String(date);
    let parsedDate;

    // Handle YYYY-MM-DD format
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      const [year, month, day] = dateString.split("-").map(Number);
      parsedDate = new Date(year, month - 1, day);
    } else {
      // Handle full ISO timestamps and other date formats
      parsedDate = new Date(dateString);
    }

    if (isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handlePayment = async (e) => {
    e.preventDefault();

    if (paymentLock.current) return;

    const amount = Number(paymentAmount);

    if (!amount || amount <= 0) {
      alert("Enter a valid payment amount.");
      return;
    }

    if (amount > feesBalance) {
      alert("Payment cannot exceed the remaining fee balance.");
      return;
    }

    paymentLock.current = true;
    setIsSavingPayment(true);

    try {
      await onAddPayment(student.id, {
        amount,
        mode: paymentMode,
        date: paymentDate,
      });

      setPaymentAmount("");
      setPaymentMode("UPI");
      setPaymentDate(new Date().toISOString().slice(0, 10));
      setShowPaymentForm(false);

      alert("Payment recorded successfully!");
    } catch (error) {
      console.error("Payment failed:", error);
      alert(error.message || "Unable to record payment.");
    } finally {
      paymentLock.current = false;
      setIsSavingPayment(false);
    }
  };

  const initials = student.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div className={styles.detailsPage}>
      <button className={styles.backButton} onClick={onBack}>
        ← Back to Enquiries
      </button>

      <div className={styles.pageHeading}>
        <div>
          <h2>Student Details</h2>
          <p>Complete student information and fee records.</p>
        </div>

        <span className={styles.studentId}>{student.id}</span>
      </div>

      {/* Student Information */}

      <section className={styles.card}>
        <div className={styles.studentHeader}>
          <div className={styles.avatar}>{initials}</div>

          <div>
            <h3>{student.name}</h3>
            <p>{student.course}</p>
          </div>

          <span className={styles.status}>{student.status}</span>
        </div>

        <div className={styles.detailsGrid}>
          <div>
            <span>Phone Number</span>
            <strong>{student.phone || "—"}</strong>
          </div>

          <div>
            <span>Email Address</span>
            <strong>{student.email || "—"}</strong>
          </div>

          <div>
            <span>Age</span>
            <strong>{student.age || "—"}</strong>
          </div>

          <div>
            <span>Course</span>
            <strong>{student.course || "—"}</strong>
          </div>

          <div>
            <span>Enquiry Date</span>
            <strong>{formatDate(student.enquiryDate)}</strong>
          </div>

          <div>
            <span>Follow-up Date</span>
            <strong>{formatDate(student.followUpDate)}</strong>
          </div>

          <div>
            <span>Received By</span>
            <strong>{student.receivedBy?.name || "—"}</strong>
          </div>
        </div>

        <div className={styles.remarks}>
          <span>Remarks</span>
          <p>{student.remarks || "No remarks available."}</p>
        </div>
      </section>

      {/* Fee Summary */}

      <div className={styles.sectionHeading}>
        <div>
          <h3>Fee Management</h3>
          <p>Track course fees and student payments.</p>
        </div>

        <button
          className={styles.addPaymentButton}
          onClick={() => setShowPaymentForm(!showPaymentForm)}
          disabled={feesBalance <= 0}
        >
          + Record Payment
        </button>
      </div>

      <div className={styles.feeCards}>
        <div className={styles.feeCard}>
          <span>Total Course Fees</span>
          <h3>₹{totalFees.toLocaleString("en-IN")}</h3>
        </div>

        <div className={styles.feeCard}>
          <span>Fees Paid</span>
          <h3 className={styles.paid}>₹{feesPaid.toLocaleString("en-IN")}</h3>
        </div>

        <div className={styles.feeCard}>
          <span>Balance Remaining</span>
          <h3 className={styles.balance}>
            ₹{feesBalance.toLocaleString("en-IN")}
          </h3>
        </div>
      </div>

      {/* Payment Form */}

      {showPaymentForm && (
        <section className={styles.paymentForm}>
          <h3>Record New Payment</h3>

          <form onSubmit={handlePayment}>
            <div className={styles.formGrid}>
              <div>
                <label>Payment Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  max={feesBalance}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="Enter amount"
                  required
                />
              </div>

              <div>
                <label>Payment Mode</label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                >
                  <option>UPI</option>
                  <option>Cash</option>
                  <option>Bank Transfer</option>
                  <option>Card</option>
                  <option>Cheque</option>
                </select>
              </div>

              <div>
                <label>Payment Date</label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.formActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setShowPaymentForm(false)}
                disabled={isSavingPayment}
              >
                Cancel
              </button>

              <button
                type="submit"
                className={styles.saveButton}
                disabled={isSavingPayment}
              >
                {isSavingPayment ? "Saving Payment..." : "Save Payment"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Payment History */}

      <section className={styles.card}>
        <div className={styles.sectionTitle}>
          <div>
            <h3>Payment History</h3>
            <p>All payments received from this student.</p>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.paymentTable}>
            <thead>
              <tr>
                <th>DATE</th>
                <th>AMOUNT</th>
                <th>PAYMENT MODE</th>
                <th>RECEIVED BY</th>
              </tr>
            </thead>

            <tbody>
              {payments.length > 0 ? (
                [...payments]
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map((payment) => (
                    <tr key={payment.id}>
                      <td>{formatDate(payment.date)}</td>
                      <td className={styles.paymentAmount}>
                        ₹{Number(payment.amount).toLocaleString("en-IN")}
                      </td>
                      <td>{payment.mode}</td>
                      <td>{payment.receivedBy || "—"}</td>
                    </tr>
                  ))
              ) : (
                <tr>
                  <td colSpan="4" className={styles.emptyState}>
                    No payment records available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default StudentDetails;
