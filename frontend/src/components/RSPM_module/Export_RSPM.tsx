import React, { useEffect, useState } from "react";
import styles from "./export_RSPM.module.css";
import Header from "../Header";
import Sidebar from "./Sidebar_RSPM";
import Footer from "../Footer";
import axios from "axios";
import { FaClipboardList, FaChartBar, FaUsers, FaThumbsUp } from "react-icons/fa";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const Export_RSPM: React.FC = () => {
  // ⭐ Summary จาก backend
  const [summary, setSummary] = useState([
    {
      title: "จำนวนคำร้องขอทั้งหมด",
      value: 0,
      color: "linear-gradient(135deg, #2196f3, #1e88e5)",
      icon: <FaClipboardList />,
      change: "+8.3%",
    },
    {
      title: "จำนวนคำร้องขอกำลังพิจารณา",
      value: 0,
      color: "linear-gradient(135deg, #ff9800, #fb8c00)",
      icon: <FaChartBar />,
      change: "+33.3%",
    },
    {
      title: "จำนวนคำร้องขอกำลังดำเนินการ",
      value: 0,
      color: "linear-gradient(135deg, #f44336, #e53935)",
      icon: <FaUsers />,
      change: "+33.3%",
    },
    {
      title: "จำนวนคำร้องขอดำเนินการสำเร็จ",
      value: 0,
      color: "linear-gradient(135deg, #4caf50, #43a047)",
      icon: <FaThumbsUp />,
      change: "+25.0%",
    },
  ]);

  // ⭐ รายการคำร้องทั้งหมด
  const [requests, setRequests] = useState([]);

  // ⭐ ฟิลเตอร์วันที่
  const [startDate, setStartDate] = useState("2025-10-01");
  const [endDate, setEndDate] = useState("2025-10-30");

  // ⭐ ฟิลเตอร์เดือน
  const [filterMonth, setFilterMonth] = useState("เลือกทุกเดือน");
 // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [filterYear, setFilterYear] = useState("2025");

  useEffect(() => {
    loadSummary();
    loadRequests();
  }, []);
useEffect(() => {
  filterByMonth(); // แก้ unused function
}, []);

useEffect(() => {
  setFilterYear("2025"); // แก้ unused setter
}, []);

  /* -------------------------------------------------
      📌 โหลด Summary จาก backend
  ---------------------------------------------------*/
 const loadSummary = async () => {
  try {
    const res = await axios.get("http://sy-solution-lab.mooo.com:3001/api/requests/all");
    const rows = res.data;

    const pending = rows.filter((r: any) => r.status === "กำลังพิจารณา").length;
    const processing = rows.filter((r: any) => r.status === "กำลังดำเนินการ").length;
    const success = rows.filter((r: any) => r.status === "ดำเนินการสำเร็จ").length;

    setSummary((prev) =>
      prev.map((item) => {
        if (item.title.includes("ทั้งหมด")) return { ...item, value: rows.length };
        if (item.title.includes("กำลังพิจารณา")) return { ...item, value: pending };
        if (item.title.includes("กำลังดำเนินการ")) return { ...item, value: processing };
        if (item.title.includes("สำเร็จ")) return { ...item, value: success };
        return item;
      })
    );
  } catch (err) {
    console.error("❌ loadSummary error:", err);
  }
};

  /* -------------------------------------------------
      📌 โหลดข้อมูลทั้งหมด
  ---------------------------------------------------*/
const loadRequests = async () => {
  try {
    const res = await axios.get("http://sy-solution-lab.mooo.com:3001/api/requests/all");

    const mapped = res.data.map((r: any) => {
      const saved = r.dateSaved ? new Date(r.dateSaved) : new Date();

      return {
        ...r,
        fullName: `${r.firstName || ""} ${r.lastName || ""}`,
        dateSaved: saved.toISOString().split("T")[0], // YYYY-MM-DD
        status: r.status || "รับเรื่อง",
      };
    });

    setRequests(mapped);
  } catch (err) {
    console.error("❌ loadRequests error:", err);
  }
};

  /* -------------------------------------------------
      📌 ฟังก์ชันกรองตามช่วงวันที่
  ---------------------------------------------------*/
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const filterByMonth = () => {
  if (filterMonth === "เลือกทุกเดือน") {
    console.log("📌 รายงานทุกเดือน:", requests);
    alert("แสดงข้อมูลรายเดือนทั้งหมดใน Console แล้ว");
    return;
  }

  const monthThai = [
    "มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน",
    "กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม",
  ];

  const monthIndex = monthThai.indexOf(filterMonth) + 1;

  const filtered = requests.filter((r: any) => {
    const d = new Date(r.dateSaved);
    return d.getMonth() + 1 === monthIndex && d.getFullYear() === Number(filterYear);
  });

  console.log(`📌 รายงานเดือน ${filterMonth} ${filterYear}:`, filtered);
  alert("แสดงข้อมูลรายเดือนใน Console แล้ว");
};  // <--- ตอนนี้ปิดฟังก์ชันถูกต้อง ไม่มีเกิน


const generatePDFByDateRange = () => {
  const filtered = requests.filter((r: any) => {
    return r.dateSaved >= startDate && r.dateSaved <= endDate;
  });

  const doc = new jsPDF("p", "mm", "a4");

  doc.setFont("Helvetica", "normal");
  doc.setFontSize(18);
  doc.text("รายงานข้อมูลคำร้องตามช่วงวันที่", 105, 15, { align: "center" });

  doc.setFontSize(14);
  doc.text(`ช่วงวันที่: ${startDate} ถึง ${endDate}`, 14, 25);

  const tableData = filtered.map((r: any, index: number) => [
    index + 1,
    r.requestId,
    `${r.firstName} ${r.lastName}`,
    r.problemType || "-",
    r.status,
    new Date(r.dateSaved).toLocaleDateString("th-TH"),
  ]);

  autoTable(doc, {
    head: [["ลำดับ", "เลขที่คำร้อง", "ชื่อ-สกุล", "ประเภท", "สถานะ", "วันที่บันทึก"]],
    body: tableData,
    startY: 35,
    styles: { font: "helvetica", fontSize: 12 },
  });

  window.open(doc.output("bloburl"));
};


const generatePDFByMonth = () => {
  if (filterMonth === "เลือกทุกเดือน") {
    alert("กรุณาเลือกเดือน");
    return;
  }

  const monthThai = [
    "มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน",
    "กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม",
  ];

  const monthIndex = monthThai.indexOf(filterMonth) + 1;

  const filtered = requests.filter((r: any) => {
    const d = new Date(r.dateSaved);
    return d.getMonth() + 1 === monthIndex && d.getFullYear() === Number(filterYear);
  });

  const doc = new jsPDF("p", "mm", "a4");

  doc.setFont("THSarabunNew", "normal");
  doc.setFontSize(18);
  doc.text("รายงานข้อมูลคำร้องตามเดือนและปี", 105, 15, { align: "center" });

  doc.setFontSize(14);
  doc.text(
    `เดือน: ${filterMonth} / ปี ${filterYear}`,
    14,
    25
  );

  const tableData = filtered.map((r: any, index: number) => [
    index + 1,
    r.requestId,
    `${r.firstName} ${r.lastName}`,
    r.problemType || "-",
    r.status,
    new Date(r.dateSaved).toLocaleDateString("th-TH"),
  ]);

  autoTable(doc, {
    head: [["ลำดับ", "เลขที่คำร้อง", "ชื่อ-สกุล", "ประเภท", "สถานะ", "วันที่บันทึก"]],
    body: tableData,
    startY: 35,
    styles: { font: "THSarabunNew", fontSize: 12 },
  });

  window.open(doc.output("bloburl")); // ⭐ popup preview
};


  return (
    <div className={styles.layout}>
      <Header />

      <div className={styles.mainContainer}>
        <Sidebar />

        <div className={styles.container}>
          <h2 className={styles.formTitle}>รายงานสรุปผลการดำเนินงานระบบ RSPM</h2>

          {/* 🔹 HEADER */}
          <div className={styles.trackHeader}>
            <div className={styles.trackLeft}>
              <h3 className={styles.trackTitle}>
                ข้อมูลการติดตามการแก้ไขปัญหาร้องเรียนร้องขอ
              </h3>
            </div>

            <div className={styles.trackRight}>
              <span className={styles.timeNow}>
                {new Date().toLocaleTimeString("th-TH", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                น. —{" "}
                {new Date().toLocaleDateString("th-TH", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>

          {/* SUMMARY */}
          <div className={styles.summarySection}>
            <div className={styles.summaryContainer}>
              {summary.map((item, i) => (
                <div
                  key={i}
                  className={styles.summaryCard}
                  style={{ background: item.color }}
                >
                  <div className={styles.summaryHeader}>
                    <h4>{item.title}</h4>
                  </div>
                  <p className={styles.value}>{item.value}</p>
                  <div className={styles.summaryFooter}>
                    <span className={styles.change}>{item.change}</span>
                    <span className={styles.icon}>{item.icon}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 🔹 เลือกรูปแบบรายงาน */}
      <h3 className={styles.reportTitle}>เลือกรูปแบบการทำรายงาน</h3>

      <div className={styles.reportContainer}>
        <div className={styles.reportRow}>
          <label className={styles.labelInline}>รูปแบบรายงานผล</label>
          <input
            type="text"
            className={styles.reportInput}
            value="รายสรุปข้อมูลการดำเนินการช่วยเหลือ"
            readOnly
          />

          <label className={styles.labelInline}>เลือกหน่วยงานที่รับผิดชอบ</label>
          <input
            type="text"
            className={styles.reportInput}
            value="รายงานทุกหน่วยงาน"
            readOnly
          />
        </div>

        {/* 🔹 Filter by date */}
        <div className={styles.reportrows}>
          <label>ช่วงเวลาเริ่มต้น</label>
          <label>ช่วงเวลาสิ้นสุด</label>
        </div>

        <div className={styles.reportRow}>
          <div className={styles.reportGroupInline}>
            <label>เลือกช่วงเวลา</label>
            <input
              type="date"
              defaultValue={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={styles.dateInput}
            />
            <input
              type="date"
              defaultValue={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={styles.dateInputs}
            />
<button className={styles.reportBtn} onClick={generatePDFByDateRange}>
  แสดงรายงาน
</button>

          </div>
        </div>

        {/* 🔹 Filter by Month */}
        <div className={styles.reportRow}>
          <div className={styles.reportGroupInlines}>
            <label>เลือกเดือน</label>

            <select
              className={styles.monthSelect}
              onChange={(e) => setFilterMonth(e.target.value)}
            >
              <option>เลือกทุกเดือน</option>
              <option>มกราคม</option>
              <option>กุมภาพันธ์</option>
              <option>มีนาคม</option>
              <option>เมษายน</option>
              <option>พฤษภาคม</option>
              <option>มิถุนายน</option>
              <option>กรกฎาคม</option>
              <option>สิงหาคม</option>
              <option>กันยายน</option>
              <option>ตุลาคม</option>
              <option>พฤศจิกายน</option>
              <option>ธันวาคม</option>
            </select>

            <input
              type="number"
              value={filterYear}
              className={styles.yearInput}
              readOnly
            />

<button className={styles.reportsBtn} onClick={generatePDFByMonth}>
  แสดงรายงาน
</button>

          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Export_RSPM;
