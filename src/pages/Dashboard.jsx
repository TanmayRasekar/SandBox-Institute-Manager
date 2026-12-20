import styles from "./Dashboard.module.css";
import StatCard from "../components/StatCard";

const Dashboard = ({ enquiries = [] }) => {
  const totalEnquiries = enquiries.length;

  const interestedStudents = enquiries.filter(
    (student) => student.status === "Interested",
  ).length;

  const pendingFollowUps = enquiries.filter(
    (student) => student.status === "Follow up",
  ).length;

  const confirmedAdmissions = enquiries.filter(
    (student) => student.status === "Confirmed",
  ).length;

  const stats = [
    {
      title: "Total Enquiries",
      value: totalEnquiries,
      description: "All recorded enquiries",
      icon: "▤",
      color: "blue",
    },
    {
      title: "Interested Students",
      value: interestedStudents,
      description: "Students showing interest",
      icon: "◷",
      color: "purple",
    },
    {
      title: "Follow-ups Pending",
      value: pendingFollowUps,
      description: "Require further communication",
      icon: "↻",
      color: "orange",
    },
    {
      title: "Admissions",
      value: confirmedAdmissions,
      description: "Successfully confirmed students",
      icon: "✓",
      color: "green",
    },
  ];

  return (
    <div className={styles.dashboardContent}>
      <section className={styles.statsGrid}>
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            description={stat.description}
            icon={stat.icon}
            color={stat.color}
          />
        ))}
      </section>

      <section className={styles.welcomeBanner}>
        <span>ADMISSIONS OVERVIEW</span>

        <h2>Welcome to your admission workspace.</h2>

        <p>
          Manage student enquiries, track follow-ups and monitor admissions from
          one place.
        </p>

        <div className={styles.bannerDecoration}>S.</div>
      </section>
    </div>
  );
};

export default Dashboard;
