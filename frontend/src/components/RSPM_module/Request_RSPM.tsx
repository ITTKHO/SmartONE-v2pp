// Tracking_RSPM.tsx
import React, { useState, useEffect } from "react";
import styles from "./request_RSPM.module.css";
import Header from "../Header";
import Sidebar from "./Sidebar_RSPM";
import Footer from "../Footer";
import axios from "axios";
import { FaSearch, FaEdit, FaTrash, FaClipboardList, FaChartBar, FaUsers, FaThumbsUp } from "react-icons/fa";

const Request_RSPM: React.FC = () => {

  const currentYearTH = new Date().getFullYear() + 543;

  const [filterStatus, setFilterStatus] = useState("ทั้งหมด");
  const [filterMonth, setFilterMonth] = useState("all");

  const [filterYear, setFilterYear] = useState(String(currentYearTH));

  const [records, setRecords] = useState<any[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<any[]>([]);


  const [selectedData, setSelectedData] = useState<any | null>(null);
  // Popup แสดงรายละเอียด
  const [popupOpen, setPopupOpen] = useState(false);

  // Popup แก้ไข
  const [editPopupOpen, setEditPopupOpen] = useState(false);

  // Popup ยืนยันลบ
  const [deletePopupOpen, setDeletePopupOpen] = useState(false);




  // โหลดข้อมูลคำร้อง (requests)
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get("http://sy-solution-lab.mooo.com:3001/api/requests/all");
        console.log("📌 API DATA:", res.data[0]);   // <--- ดูตัวอย่างข้อมูลจริง
        setRecords(res.data);
        setFilteredRecords(res.data);
      } catch (err) {
        console.error("❌ Load error:", err);
      }
    };
    fetchData();
  }, []);

  // ฟิลเตอร์ข้อมูลเมื่อปีหรือสถานะถูกเปลี่ยน
  useEffect(() => {
    let data = [...records];
  // ฟิลเตอร์เดือน
  if (filterMonth !== "all") {
    data = data.filter((item) => {
      if (!item.dateSaved) return false;

      const d = new Date(item.dateSaved);
      if (isNaN(d.getTime())) return false;

      const month = String(d.getMonth() + 1).padStart(2, "0");
      return month === filterMonth;
    });
  }

    // ฟิลเตอร์สถานะ
    if (filterStatus !== "ทั้งหมด") {
      data = data.filter((item) => item.status === filterStatus);
    }

    // ฟิลเตอร์ปี (เทียบปีจาก dateSaved)
data = data.filter((item) => {
  if (!item.dateSaved || isNaN(new Date(item.dateSaved).getTime())) {
    return true;
  }

  const date = new Date(item.dateSaved);
  if (isNaN(date.getTime())) return true;

  const y = date.getFullYear() + 543;
  return String(y) === filterYear;
});


    setFilteredRecords(data);
 }, [filterStatus, filterMonth, filterYear, records]);

  // แปลงวันที่ไทย
  const formatThaiDate = (date: string | null | undefined): string => {
    if (!date) return "-";
    const d = new Date(date);
    return d.toLocaleString("th-TH", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // สรุปการ์ด
  const summary = [
    {
      title: "จำนวนคำร้องทั้งหมด",
      value: records.length,
      color: "linear-gradient(135deg, #2196f3, #1e88e5)",
      icon: <FaClipboardList />,
    },
    {
      title: "คำร้องกำลังพิจารณา",
      value: records.filter(r => r.status === "กำลังพิจารณา").length,
      color: "linear-gradient(135deg, #ff9800, #fb8c00)",
      icon: <FaChartBar />,
    },
    {
      title: "คำร้องกำลังดำเนินการ",
      value: records.filter(r => r.status === "กำลังดำเนินงาน").length,
      color: "linear-gradient(135deg, #f44336, #e53935)",
      icon: <FaUsers />,
    },
    {
      title: "ดำเนินการสำเร็จ",
      value: records.filter(r => r.status === "ดำเนินการสำเร็จ").length,
      color: "linear-gradient(135deg, #4caf50, #43a047)",
      icon: <FaThumbsUp />,
    },
  ];
const updateRequest = async () => {
  if (!selectedData) return;

  const payload: any = {
    ...selectedData,   // ส่งทุกฟิลด์กลับไป DB
  };

  // รวมพิกัด
  if (selectedData.latitude && selectedData.longitude) {
    payload.location = `${selectedData.latitude},${selectedData.longitude}`;
  }

  // ลบ key ที่ไม่ต้องส่ง
  delete payload._id;
  delete payload.id;
  delete payload.latitude;
  delete payload.longitude;

  try {
    const res = await axios.put(
      `http://sy-solution-lab.mooo.com:3001/api/requests/update/${selectedData.id}`,
      payload
    );

    if (res.data.success) {
      alert("อัปเดตสำเร็จ ✔");

      setRecords(prev =>
        prev.map(item =>
          item.id === selectedData.id ? { ...item, ...payload } : item
        )
      );

      setFilteredRecords(prev =>
        prev.map(item =>
          item.id === selectedData.id ? { ...item, ...payload } : item
        )
      );

      setEditPopupOpen(false);
    }
  } catch (err) {
    console.error("❌ Update failed:", err);
    alert("เกิดข้อผิดพลาดในการอัปเดตข้อมูล");
  }
};





  const handleDeleteConfirm = async () => {
    if (!selectedData) return;

    try {
      await axios.delete(`http://sy-solution-lab.mooo.com:3001/api/requests/delete/${selectedData.id}`);

      // ลบข้อมูลออกจาก state
setRecords(prev => prev.filter(item => item.id !== selectedData.id));
setFilteredRecords(prev => prev.filter(item => item.id !== selectedData.id));


      setDeletePopupOpen(false);
      alert("ลบข้อมูลสำเร็จ ✔");
    } catch (err) {
      console.error("❌ Delete error:", err);
      alert("เกิดข้อผิดพลาดในการลบข้อมูล");
    }
  };

  return (
    <div className={styles.layout}>
      <Header />
      <div className={styles.mainContainer}>
        <Sidebar />

        <div className={styles.container}>
          <h2 className={styles.pageTitle}>ติดตามการดำเนินงาน</h2>
          {/* 🔹 ส่วนหัวข้อมูลการติดตาม */}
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

              <select
  className={styles.trackDropdown}
  value={filterMonth}
  onChange={(e) => setFilterMonth(e.target.value)}
>
  <option value="all">ทุกเดือน</option>
  <option value="01">มกราคม</option>
  <option value="02">กุมภาพันธ์</option>
  <option value="03">มีนาคม</option>
  <option value="04">เมษายน</option>
  <option value="05">พฤษภาคม</option>
  <option value="06">มิถุนายน</option>
  <option value="07">กรกฎาคม</option>
  <option value="08">สิงหาคม</option>
  <option value="09">กันยายน</option>
  <option value="10">ตุลาคม</option>
  <option value="11">พฤศจิกายน</option>
  <option value="12">ธันวาคม</option>
</select>


              <select
                className={styles.trackDropdownYear}
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
              >
                <option>2568</option>
                <option>2567</option>
                <option>2566</option>
              </select>

            </div>
          </div>

          {/* ▬▬▬▬▬ Summary 4 Cards ▬▬▬▬▬ */}
          <div className={styles.summaryContainer}>
            {summary.map((item, index) => (
              <div key={index} className={styles.summaryCard} style={{ background: item.color }}>
                <h4>{item.title}</h4>
                <p className={styles.summaryValue}>{item.value}</p>
                <div className={styles.summaryIcon}>{item.icon}</div>
              </div>
            ))}
          </div>
         <div className={styles.filterRow}>
  <div className={styles.filterGroup}>

    {/* ฟิลเตอร์สถานะ */}
    <select
      className={styles.filterStatusSelect}
      value={filterStatus}
      onChange={(e) => setFilterStatus(e.target.value)}
    >
      <option value="ทั้งหมด">ทั้งหมด</option>
      <option value="กำลังพิจารณา">กำลังพิจารณา</option>
      <option value="กำลังดำเนินงาน">กำลังดำเนินงาน</option>
      <option value="ดำเนินการสำเร็จ">ดำเนินการสำเร็จ</option>
    </select>

    {/* ฟิลเตอร์ปี */}
    <select
      className={styles.filterYearSelect}
      value={filterYear}
      onChange={(e) => setFilterYear(e.target.value)}
    >
      <option>2568</option>
      <option>2567</option>
      <option>2566</option>
    </select>

  </div>

  {/* ปุ่ม + */}
  <div className={styles.filterAddButtonWrap}>
    <button
      className={styles.filterAddButton}
      onClick={() => (window.location.href = "/tracking")}
    >
      +
    </button>
  </div>
</div>

          {/* ▬▬▬▬▬ ตารางแสดงข้อมูล ▬▬▬▬▬ */}
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>ลำดับ</th>
                <th>เลขที่คำร้อง</th>
                <th>ชื่อ-นามสกุล</th>
                <th>เบอร์โทรศัพท์</th>
                <th>ประเภทปัญหา</th>
                <th>สถานะ</th>
                <th>วันที่บันทึก</th>
                <th>จัดการ</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.map((r, index) => (
                <tr key={r.id ?? r._id}>

                  {/* 1 ลำดับ */}
                  <td>{index + 1}</td>

                  {/* 2 เลขที่คำร้อง */}
                  <td>{r.requestId}</td>

                  {/* 3 ชื่อ */}
                  <td>{r.firstName} {r.lastName}</td>

                  {/* 4 เบอร์โทร */}
                  <td>{r.phone}</td>

                  {/* 5 ประเภทปัญหา */}
                  <td>{r.problemType}</td>

                  {/* 6 สถานะ */}
                  <td>
                    <span
                      className={`${styles.statusBadge} ${r.status === "รับเรื่อง"
                          ? styles.statusWhite
                          : r.status === "กำลังพิจารณา"
                            ? styles.statusYellow
                            : r.status === "กำลังดำเนินงาน"
                              ? styles.statusBlue
                              : r.status === "ดำเนินการสำเร็จ"
                                ? styles.statusGreen
                                : ""
                        }`}
                    >
                      {r.status}
                    </span>
                  </td>

                  {/* 7 วันที่บันทึก */}
                  <td>{formatThaiDate(r.dateSaved)}</td>

                  {/* 8 ปุ่มจัดการ */}
                  <td className={styles.actionBtns}>

                    {/* ดูข้อมูล */}
                    {/* ดูข้อมูล */}
                    <FaSearch
  className={styles.iconBtn}
  onClick={() => {
    // -------------------------
    // แปลงพิกัด
    // -------------------------
    let latitude = "";
    let longitude = "";

    if (r.location && r.location.includes(",")) {
      const [lat, lng] = r.location.split(",");
      latitude = lat.trim();
      longitude = lng.trim();
    }

    // -------------------------
    // แปลงรูปภาพ (รองรับ '' , "" , JSON array)
    // -------------------------
    const fixArray = (value: any) => {
      if (!value) return [];
      if (Array.isArray(value)) return value;

      // แปลง '....' → "...."
      let str = value.replace(/'/g, '"');

      try {
        return JSON.parse(str);
      } catch {
        return [];
      }
    };

    const beforeImgs = fixArray(r.beforeImages);
    const afterImgs = fixArray(r.afterImages);

    // -------------------------
    // เซ็ตข้อมูลลง popup
    // -------------------------
    setSelectedData({
      ...r,
      id: r.id || r._id,
      latitude,
      longitude,
      beforeImages: beforeImgs,
      afterImages: afterImgs,
    });

    setPopupOpen(true);
  }}
/>



                    {/* แก้ไข */}
                   <FaEdit
  className={styles.iconBtnEdit}
  onClick={() => {
    let latitude = "";
    let longitude = "";

    if (r.location && r.location.includes(",")) {
      const [lat, lng] = r.location.split(",");
      latitude = lat.trim();
      longitude = lng.trim();
    }

    setSelectedData({
      ...r,
      id: r.id || r._id,
      latitude,
      longitude,
    });

    setEditPopupOpen(true);
  }}
/>
                    {/* ลบ */}
                    <FaTrash
                      className={styles.iconBtnDelete}
                      onClick={() => {
                    setSelectedData({
  ...r,
  id: r.id || r._id,
});

                        setDeletePopupOpen(true);
                      }}
                    />

                  </td>
                </tr>
              ))}
            </tbody>

          </table>

        </div>
      </div>

      <Footer />

      {/* Popup ดูข้อมูลคำร้อง */}
{popupOpen && selectedData && (
  <div className={styles.popupOverlay} onClick={() => setPopupOpen(false)}>
    <div className={styles.popupEditBox} onClick={(e) => e.stopPropagation()}>

      <h2 className={styles.popupTitle}>รายละเอียดคำร้อง (อ่านอย่างเดียว)</h2>

      <div className={styles.editGridFull}>

        {/* เลขที่คำร้อง */}
        <div className={styles.fieldGroup}>
          <label>เลขที่คำร้อง</label>
          <input
            className={styles.inputField}
            value={selectedData.requestId}
            readOnly
          />
        </div>

        {/* ชื่อ */}
        <div className={styles.fieldGroup}>
          <label>ชื่อ</label>
          <input
            className={styles.inputField}
            value={selectedData.firstName}
            readOnly
          />
        </div>

        {/* นามสกุล */}
        <div className={styles.fieldGroup}>
          <label>นามสกุล</label>
          <input
            className={styles.inputField}
            value={selectedData.lastName}
            readOnly
          />
        </div>

        {/* เบอร์โทร */}
        <div className={styles.fieldGroup}>
          <label>เบอร์โทรศัพท์</label>
          <input
            className={styles.inputField}
            value={selectedData.phone}
            readOnly
          />
        </div>

        {/* สถานะ */}
        <div className={styles.fieldGroup}>
          <label>สถานะ</label>
          <input
            className={styles.inputField}
            value={selectedData.status}
            readOnly
          />
        </div>

        {/* ประเภทปัญหา */}
        <div className={styles.fieldGroupFull}>
          <label>ประเภทปัญหา</label>
          <input
            className={styles.inputField}
            value={selectedData.problemType}
            readOnly
          />
        </div>

        {/* รายละเอียด */}
        <div className={styles.fieldGroupFull}>
          <label>รายละเอียด</label>
          <textarea
            className={styles.textAreaField}
            rows={3}
            value={selectedData.problemDetail}
            readOnly
          />
        </div>

        {/* ละติจูด */}
        <div className={styles.fieldGroup}>
          <label>ละติจูด</label>
          <input
            className={styles.inputField}
            value={selectedData.latitude}
            readOnly
          />
        </div>

        {/* ลองจิจูด */}
        <div className={styles.fieldGroup}>
          <label>ลองจิจูด</label>
          <input
            className={styles.inputField}
            value={selectedData.longitude}
            readOnly
          />
        </div>

        {/* วันที่บันทึก */}
        <div className={styles.fieldGroupFull}>
          <label>วันที่บันทึก</label>
          <input
            className={styles.inputField}
            value={selectedData.dateSaved}
            readOnly
          />
        </div>

      </div>

      {/* ปุ่มปิด */}
      <div className={styles.btnRow}>
        <button className={styles.cancelBtn} onClick={() => setPopupOpen(false)}>
          ปิด
        </button>
      </div>

    </div>
  </div>
)}


      {editPopupOpen && selectedData && (
        <div className={styles.popupOverlay} onClick={() => setEditPopupOpen(false)}>
          <div className={styles.popupEditBox} onClick={(e) => e.stopPropagation()}>

            <h2 className={styles.popupTitle}>แก้ไขข้อมูลคำร้องทั้งหมด</h2>

            <div className={styles.editGridFull}>

              {/* เลขที่คำร้อง */}
              <div className={styles.fieldGroup}>
                <label>เลขที่คำร้อง</label>
                <input
                  className={styles.inputField}
                  value={selectedData.requestId}
                  onChange={(e) =>
                    setSelectedData({ ...selectedData, requestId: e.target.value })
                  }
                />
              </div>

              {/* ชื่อ */}
              <div className={styles.fieldGroup}>
                <label>ชื่อ</label>
                <input
                  className={styles.inputField}
                  value={selectedData.firstName}
                  onChange={(e) =>
                    setSelectedData({ ...selectedData, firstName: e.target.value })
                  }
                />
              </div>

              {/* นามสกุล */}
              <div className={styles.fieldGroup}>
                <label>นามสกุล</label>
                <input
                  className={styles.inputField}
                  value={selectedData.lastName}
                  onChange={(e) =>
                    setSelectedData({ ...selectedData, lastName: e.target.value })
                  }
                />
              </div>

              {/* เบอร์โทร */}
              <div className={styles.fieldGroup}>
                <label>เบอร์โทรศัพท์</label>
                <input
                  className={styles.inputField}
                  value={selectedData.phone}
                  onChange={(e) =>
                    setSelectedData({ ...selectedData, phone: e.target.value })
                  }
                />
              </div>

              {/* สถานะ */}
              <div className={styles.fieldGroup}>
                <label>สถานะ</label>
                <select
                  className={styles.inputField}
                  value={selectedData.status}
                  onChange={(e) =>
                    setSelectedData({ ...selectedData, status: e.target.value })
                  }
                >
                  <option value="รับเรื่อง">รับเรื่อง</option>
                  <option value="กำลังพิจารณา">กำลังพิจารณา</option>
                  <option value="กำลังดำเนินงาน">กำลังดำเนินงาน</option>
                  <option value="ดำเนินการสำเร็จ">ดำเนินการสำเร็จ</option>
                </select>
              </div>

              {/* ประเภทปัญหา */}
              <div className={styles.fieldGroupFull}>
                <label>ประเภทปัญหา</label>
                <input
                  className={styles.inputField}
                  value={selectedData.problemType}
                  onChange={(e) =>
                    setSelectedData({ ...selectedData, problemType: e.target.value })
                  }
                />
              </div>

              {/* รายละเอียด */}
              <div className={styles.fieldGroupFull}>
                <label>รายละเอียด</label>
                <textarea
                  className={styles.textAreaField}
                  rows={3}
                  value={selectedData.problemDetail}
                  onChange={(e) =>
                    setSelectedData({ ...selectedData, problemDetail: e.target.value })
                  }
                />
              </div>

              {/* ละติจูด */}
              <div className={styles.fieldGroup}>
                <label>ละติจูด</label>
                <input
                  className={styles.inputField}
                  value={selectedData.latitude}
                  onChange={(e) =>
                    setSelectedData({ ...selectedData, latitude: e.target.value })
                  }
                />
              </div>

              {/* ลองจิจูด */}
              <div className={styles.fieldGroup}>
                <label>ลองจิจูด</label>
                <input
                  className={styles.inputField}
                  value={selectedData.longitude}
                  onChange={(e) =>
                    setSelectedData({ ...selectedData, longitude: e.target.value })
                  }
                />
              </div>

              {/* วันที่บันทึก */}
              <div className={styles.fieldGroupFull}>
                <label>วันที่บันทึก</label>
                <input
                  className={styles.inputField}
                  value={selectedData.dateSaved}
                  onChange={(e) =>
                    setSelectedData({ ...selectedData, dateSaved: e.target.value })
                  }
                />
              </div>

            </div>

            <div className={styles.btnRow}>
             <button className={styles.saveBtn} onClick={updateRequest}>
  บันทึก
</button>

              <button className={styles.cancelBtn} onClick={() => setEditPopupOpen(false)}>ปิด</button>
            </div>

          </div>
        </div>
      )}



      {/* Popup ยืนยันลบ */}
      {deletePopupOpen && selectedData && (
        <div className={styles.popupOverlay} onClick={() => setDeletePopupOpen(false)}>
          <div className={styles.popupDeleteBox} onClick={(e) => e.stopPropagation()}>

            <h3>ยืนยันการลบ?</h3>
            <p>คุณต้องการลบรายการ <strong>{selectedData.requestId}</strong> ใช่หรือไม่?</p>

            <div className={styles.deleteBtnRow}>
              <button className={styles.cancelBtn} onClick={() => setDeletePopupOpen(false)}>
                ยกเลิก
              </button>

              <button className={styles.confirmDeleteBtn} onClick={handleDeleteConfirm}>
                ✔ ยืนยันลบ
              </button>
            </div>

          </div>
        </div>
      )}


    </div>
  );
};

export default Request_RSPM;
