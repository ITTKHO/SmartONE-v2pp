// src/components/RSPM_module/InternalAgencies_RSPM.tsx
import React, { useMemo, useState } from "react";
import Header from "../Header";
import Sidebar from "./Sidebar_RSPM";
import Footer from "../Footer";
import styles from "./internalagencies_RSPM.module.css";

type InternalAgency = {
    id: string;
    name: string; // ชื่อหน่วยงานเต็ม
    shortName: string; // ชื่อย่อ / กลุ่ม
    unitHead: string; // หัวหน้าหน่วยงาน / ผู้รับผิดชอบ
    extension: string; // เบอร์ต่อ
    responsibility: string; // ภารกิจ / หน้าที่หลัก
    note?: string;
};

type Staff = {
    name: string;
    position: string;
};

// 🔹 ม็อคข้อมูลหน่วยงานภายในเทศบาลตำบลอุโมง (เวอร์ชันปรับใหม่)
const INTERNAL_AGENCIES: InternalAgency[] = [
    {
        id: "1",
        name: "สำนักปลัดเทศบาล",
        shortName: "สำนักปลัด",
        unitHead: "หัวหน้าสำนักปลัดเทศบาล",
        extension: "101",
        responsibility:
            "งานธุรการ งานสารบรรณกลาง งานนโยบายและแผน งานการประชุมสภาเทศบาล และงานบริหารงานบุคคลของเทศบาล",
    },
    {
        id: "2",
        name: "ฝ่ายอำนวยการ (สำนักปลัด)",
        shortName: "ฝ่ายอำนวยการ",
        unitHead: "หัวหน้าฝ่ายอำนวยการ",
        extension: "102",
        responsibility:
            "สนับสนุนงานนายกเทศมนตรีและผู้บริหาร รับผิดชอบงานเอกสาร ข้อมูลประกอบการตัดสินใจ และการประสานงานระหว่างกอง/ฝ่าย",
    },
    {
        id: "3",
        name: "ฝ่ายปกครองและทะเบียนราษฎร",
        shortName: "ฝ่ายปกครอง/ทะเบียน",
        unitHead: "หัวหน้าฝ่ายปกครองและทะเบียน",
        extension: "103",
        responsibility:
            "งานทะเบียนราษฎร งานบัตรประจำตัวประชาชน การย้ายที่อยู่ การแจ้งเกิด/ตาย และข้อมูลทะเบียนบ้านในเขตเทศบาล",
    },
    {
        id: "4",
        name: "งานป้องกันและบรรเทาสาธารณภัย",
        shortName: "ป้องกันฯ",
        unitHead: "หัวหน้าฝ่ายป้องกันและบรรเทาสาธารณภัย",
        extension: "104",
        responsibility:
            "เตรียมความพร้อม รับแจ้งเหตุ ออกปฏิบัติการกรณีอัคคีภัย น้ำท่วม อุบัติเหตุ และอบรมซ้อมแผนป้องกันภัยให้ประชาชน",
    },
    {
        id: "5",
        name: "งานประชาสัมพันธ์และศูนย์ข้อมูลข่าวสาร",
        shortName: "ประชาสัมพันธ์",
        unitHead: "เจ้าหน้าที่ประชาสัมพันธ์",
        extension: "105",
        responsibility:
            "เผยแพร่ข้อมูลข่าวสารของเทศบาลผ่านเว็บไซต์ เฟซบุ๊ก ป้ายประกาศ หอกระจายข่าว และรับเรื่องร้องเรียนเบื้องต้น",
    },
    {
        id: "6",
        name: "กองคลัง",
        shortName: "กองคลัง",
        unitHead: "ผู้อำนวยการกองคลัง",
        extension: "106",
        responsibility:
            "วางแผนและบริหารงบประมาณ การเงิน การบัญชี การพัสดุ และรายงานทางการเงินของเทศบาล",
    },
    {
        id: "7",
        name: "ฝ่ายการเงินและบัญชี (กองคลัง)",
        shortName: "ฝ่ายการเงิน",
        unitHead: "หัวหน้าฝ่ายการเงินและบัญชี",
        extension: "107",
        responsibility:
            "จัดทำฎีกาเบิกจ่ายเงิน รับ-จ่ายเงินของเทศบาล บันทึกบัญชี และจัดทำงบการเงินประจำปี",
    },
    {
        id: "8",
        name: "ฝ่ายพัฒนารายได้ (กองคลัง)",
        shortName: "ฝ่ายพัฒนารายได้",
        unitHead: "หัวหน้าฝ่ายพัฒนารายได้",
        extension: "108",
        responsibility:
            "จัดเก็บภาษีที่ดินและสิ่งปลูกสร้าง ภาษีป้าย ค่าธรรมเนียมต่าง ๆ และประชาสัมพันธ์ให้ประชาชนชำระภาษีตรงเวลา",
    },
    {
        id: "9",
        name: "กองช่าง",
        shortName: "กองช่าง",
        unitHead: "ผู้อำนวยการกองช่าง",
        extension: "109",
        responsibility:
            "วางแผน ออกแบบ และควบคุมงานก่อสร้าง ถนน ทางเท้า ระบบระบายน้ำ และโครงสร้างพื้นฐานในเขตเทศบาล",
    },
    {
        id: "10",
        name: "ฝ่ายก่อสร้างและบำรุงรักษา (กองช่าง)",
        shortName: "ฝ่ายก่อสร้าง",
        unitHead: "หัวหน้าฝ่ายก่อสร้างและบำรุงรักษา",
        extension: "110",
        responsibility:
            "ซ่อมแซมถนน ทางเท้า ท่อระบายน้ำ ไฟฟ้าสาธารณะ และสิ่งก่อสร้างสาธารณะอื่น ๆ ตามคำร้องของประชาชน",
    },
    {
        id: "11",
        name: "กองสวัสดิการสังคม",
        shortName: "กองสวัสดิการ",
        unitHead: "ผู้อำนวยการกองสวัสดิการสังคม",
        extension: "111",
        responsibility:
            "ดูแลโครงการช่วยเหลือผู้สูงอายุ ผู้พิการ ผู้ยากไร้ และกลุ่มเปราะบาง รวมทั้งกิจกรรมเสริมสร้างคุณภาพชีวิต",
    },
    {
        id: "12",
        name: "กองสาธารณสุขและสิ่งแวดล้อม",
        shortName: "กองสาธารณสุข",
        unitHead: "ผู้อำนวยการกองสาธารณสุขและสิ่งแวดล้อม",
        extension: "112",
        responsibility:
            "งานจัดเก็บขยะมูลฝอย การควบคุมโรคติดต่อ งานรักษาความสะอาด และรณรงค์ด้านสิ่งแวดล้อมในชุมชน",
    },
    {
        id: "13",
        name: "ฝ่ายบริการสาธารณสุขชุมชน",
        shortName: "ฝ่ายบริการสาธารณสุข",
        unitHead: "หัวหน้าฝ่ายบริการสาธารณสุข",
        extension: "113",
        responsibility:
            "จัดกิจกรรมตรวจคัดกรองสุขภาพเบื้องต้น เยี่ยมบ้านผู้ป่วยติดเตียง และงานส่งเสริมสุขภาพในชุมชน",
    },
    {
        id: "14",
        name: "กองการศึกษา ศาสนา และวัฒนธรรม",
        shortName: "กองการศึกษา",
        unitHead: "ผู้อำนวยการกองการศึกษา",
        extension: "114",
        responsibility:
            "ดูแลศูนย์พัฒนาเด็กเล็ก การศึกษานอกระบบ กิจกรรมเด็กและเยาวชน และงานศาสนา/วัฒนธรรมท้องถิ่น",
    },
    {
        id: "15",
        name: "ศูนย์อินเทอร์เน็ตชุมชนและเทคโนโลยีดิจิทัล",
        shortName: "ศูนย์อินเทอร์เน็ตชุมชน",
        unitHead: "เจ้าหน้าที่ศูนย์อินเทอร์เน็ตชุมชน",
        extension: "115",
        responsibility:
            "ให้บริการอินเทอร์เน็ตสาธารณะ อบรมการใช้คอมพิวเตอร์และเทคโนโลยีดิจิทัลแก่ประชาชน และสนับสนุนระบบสารสนเทศของเทศบาล",
    },
];

// 🔹 รายชื่อเจ้าหน้าที่ตามหน่วยงาน
const STAFF_BY_AGENCY: Record<string, Staff[]> = {
    "1": [
        { name: "นางสาววิภาดา ใจดี", position: "หัวหน้าสำนักปลัดเทศบาล" },
        { name: "นายสมชาย อินทร์คำ", position: "นักจัดการงานทั่วไปชำนาญการ" },
    ],
    "2": [
        { name: "นายธีรภัทร ศรีสกุล", position: "หัวหน้าฝ่ายอำนวยการ" },
        { name: "นางสุรีรัตน์ ปัญญา", position: "เจ้าพนักงานธุรการ" },
    ],
    "3": [
        { name: "นางสาวชลธิชา คำปัน", position: "หัวหน้าฝ่ายปกครองและทะเบียน" },
        { name: "นายนนทพัทธ์ กันธิยะ", position: "เจ้าพนักงานทะเบียนราษฎร" },
    ],
    "4": [
        {
            name: "นายสุริยา ตันใจ",
            position: "หัวหน้างานป้องกันและบรรเทาสาธารณภัย",
        },
        { name: "นายอนันต์ เมืองคำ", position: "พนักงานขับรถดับเพลิง" },
    ],
    "5": [
        {
            name: "นางสาวรัตน์ติยา แก้ววงค์",
            position: "เจ้าหน้าที่ประชาสัมพันธ์",
        },
    ],
    "6": [
        {
            name: "นางอุไรวรรณ สุทธิมณี",
            position: "ผู้อำนวยการกองคลัง",
        },
        { name: "นายธนกร ปัญโญ", position: "นักวิชาการเงินและบัญชี" },
    ],
    "7": [
        {
            name: "นางสาวศศิธร มูลเมือง",
            position: "หัวหน้าฝ่ายการเงินและบัญชี",
        },
    ],
    "8": [
        {
            name: "นายปิยะวัฒน์ วรรณา",
            position: "หัวหน้าฝ่ายพัฒนารายได้",
        },
        {
            name: "นางสาวกมลชนก จันทร์เพ็ญ",
            position: "เจ้าพนักงานจัดเก็บรายได้",
        },
    ],
    "9": [
        {
            name: "นายสมพงษ์ ใจชื่น",
            position: "ผู้อำนวยการกองช่าง",
        },
        { name: "นายพงศกร อินต๊ะ", position: "วิศวกรโยธา" },
    ],
    "10": [
        {
            name: "นายอนุชา รัตนชัย",
            position: "หัวหน้าฝ่ายก่อสร้างและบำรุงรักษา",
        },
    ],
    "11": [
        {
            name: "นางกรรณิการ์ อินทร์จันทร์",
            position: "ผอ.กองสวัสดิการสังคม",
        },
    ],
    "12": [
        {
            name: "นายสมโภชน์ ทองดี",
            position: "ผอ.กองสาธารณสุขและสิ่งแวดล้อม",
        },
    ],
    "13": [
        {
            name: "นางสาวชนิดา วงศ์คำ",
            position: "หัวหน้าฝ่ายบริการสาธารณสุขชุมชน",
        },
    ],
    "14": [
        {
            name: "นางสาวอัญชลี สุขโข",
            position: "ผอ.กองการศึกษา ศาสนาและวัฒนธรรม",
        },
    ],
    "15": [
        {
            name: "นายวีรภัทร ชุมปัญญา",
            position: "เจ้าหน้าที่ศูนย์อินเทอร์เน็ตชุมชน",
        },
    ],
};

const InternalAgencies_RSPM: React.FC = () => {
    const [searchText, setSearchText] = useState("");
    const [selectedAgency, setSelectedAgency] = useState<InternalAgency | null>(
        null
    );
    const [showDetail, setShowDetail] = useState(false);

    const totalInternal = INTERNAL_AGENCIES.length;

    const filteredAgencies = useMemo(() => {
        const text = searchText.trim().toLowerCase();
        if (!text) return INTERNAL_AGENCIES;

        return INTERNAL_AGENCIES.filter((a) => {
            return (
                a.name.toLowerCase().includes(text) ||
                a.shortName.toLowerCase().includes(text) ||
                a.unitHead.toLowerCase().includes(text) ||
                a.extension.toLowerCase().includes(text) ||
                a.responsibility.toLowerCase().includes(text)
            );
        });
    }, [searchText]);

    const openDetail = (agency: InternalAgency) => {
        setSelectedAgency(agency);
        setShowDetail(true);
    };

    const closeDetail = () => {
        setShowDetail(false);
        setSelectedAgency(null);
    };

    return (
        <div className={styles.layout}>
            <Header />

            <div style={{ display: "flex", flex: 1, width: "100%" }}>
                <Sidebar />

                <div className={styles.mainContainer}>
                    <div className={styles.container}>
                        <h1 className={styles.formTitle}>
                            หน่วยงานภายในเทศบาลตำบลอุโมง (Internal Agencies)
                        </h1>

                        {/* สรุป */}
                        <section className={styles.summarySection}>
                            <div className={styles.summaryHeader}>
                                <h4>สรุปหน่วยงานภายในสำนักงานเทศบาลตำบลอุโมง</h4>
                            </div>

                            <div className={styles.summaryContainer}>
                                <div
                                    className={styles.summaryCard}
                                    style={{ backgroundColor: "#0b57d0" }}
                                >
                                    <div className={styles.summaryHeader}>
                                        <h4>จำนวนหน่วยงานภายในทั้งหมด</h4>
                                    </div>
                                    <div className={styles.value}>{totalInternal}</div>
                                    <div className={styles.summaryFooter}>
                                        <span className={styles.change}>
                                            ภายในสำนักงานเทศบาลตำบลอุโมง
                                        </span>
                                        <span className={styles.icon}>🏢</span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Filter */}
                        <div className={styles.filterContainer}>
                            <div className={styles.filterItem}>
                                <label>ค้นหาหน่วยงานภายใน</label>
                                <input
                                    type="text"
                                    placeholder="ชื่อหน่วยงาน, ชื่อย่อ, ผู้รับผิดชอบ, เบอร์ต่อ, ภารกิจ..."
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* ตารางหน่วยงานภายใน */}
                        <table className={styles.dataTable}>
                            <thead>
                                <tr>
                                    <th>ลำดับ</th>
                                    <th>หน่วยงาน</th>
                                    <th>ชื่อย่อ</th>
                                    <th>หัวหน้าหน่วยงาน / ผู้รับผิดชอบ</th>
                                    <th>เบอร์โทร/เบอร์ต่อ</th>
                                    <th>การดำเนินการ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredAgencies.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className={styles.emptyState}>
                                            ไม่พบหน่วยงานภายในตามเงื่อนไขที่ค้นหา
                                        </td>
                                    </tr>
                                ) : (
                                    filteredAgencies.map((a, index) => (
                                        <tr key={a.id}>
                                            <td>{index + 1}</td>
                                            <td>{a.name}</td>
                                            <td>{a.shortName}</td>
                                            <td>{a.unitHead}</td>
                                            <td>{a.extension}</td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className={styles.viewButton}
                                                    onClick={() => openDetail(a)}
                                                >
                                                    ดูรายละเอียด
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <Footer />

            {/* Modal แสดงรายละเอียดหน่วยงาน */}
            {showDetail && selectedAgency && (
                <div className={styles.modalOverlay} onClick={closeDetail}>
                    <div
                        className={styles.modalBox}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className={styles.modalHeader}>
                            <h3>รายละเอียดหน่วยงานภายใน</h3>
                            <button
                                className={styles.modalClose}
                                onClick={closeDetail}
                                aria-label="ปิด"
                                type="button"
                            >
                                ×
                            </button>
                        </div>

                        <div className={styles.modalBody}>
                            <div className={styles.modalRow}>
                                <label>ชื่อหน่วยงาน</label>
                                <span>{selectedAgency.name}</span>
                            </div>

                            <div className={styles.modalRow}>
                                <label>ชื่อย่อ</label>
                                <span>{selectedAgency.shortName}</span>
                            </div>

                            <div className={styles.modalRow}>
                                <label>หัวหน้าหน่วยงาน / ผู้รับผิดชอบ</label>
                                <span>{selectedAgency.unitHead}</span>
                            </div>

                            <div className={styles.modalRow}>
                                <label>เบอร์ติดต่อ / เบอร์ต่อ</label>
                                <span>{selectedAgency.extension}</span>
                            </div>

                            <div className={styles.modalRow}>
                                <label>ภารกิจหลัก / หน้าที่รับผิดชอบ</label>
                                <span>{selectedAgency.responsibility}</span>
                            </div>

                            <div className={styles.modalRow}>
                                <label>รายชื่อเจ้าหน้าที่ในหน่วยงาน</label>
                                {STAFF_BY_AGENCY[selectedAgency.id] ? (
                                    <ul className={styles.staffList}>
                                        {STAFF_BY_AGENCY[selectedAgency.id].map((st, idx) => (
                                            <li key={idx} className={styles.staffItem}>
                                                <strong>{st.name}</strong>
                                                <span>{st.position}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <span>ยังไม่มีข้อมูลรายชื่อเจ้าหน้าที่</span>
                                )}
                            </div>

                            {selectedAgency.note && (
                                <div className={styles.modalRow}>
                                    <label>หมายเหตุ</label>
                                    <span>{selectedAgency.note}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InternalAgencies_RSPM;
