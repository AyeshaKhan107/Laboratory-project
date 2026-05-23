"use client";

import { useState, useRef, useEffect } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { useReactToPrint } from "react-to-print";
import { toJpeg } from "html-to-image";
import jsPDF from "jspdf";
import { reportData } from "@/data/reportData";

const getCurrentDate = () => {
  const date = new Date();

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).toUpperCase();
};

const getCurrentTime = () => {
  const date = new Date();

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

const getAMPM = () => {
  const date = new Date();
  return date.getHours() >= 12 ? "PM" : "AM";
};

export default function DynamicTemplate({
  title: initialTitle,
  slug,
}: {
  title: string;
  slug: string;
}) {
  const tests = reportData[slug] || [];

  const [title, setTitle] = useState(initialTitle);
  const [isSaved, setIsSaved] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);


  const [patient, setPatient] = useState({
    patientName: "",
    labNo: "",
    age: "Adult",
    gender: "Male",
    specimenDate: getCurrentDate(),
    time: getCurrentTime(),
    ampm: getAMPM(),
    referredBy: "",
    indoorOutdoor: "Nil",
    address: "Nil",
    ward: "",
  });

  const [testName, setTestName] = useState(initialTitle);

  const [rows, setRows] = useState(
    tests.map((item: any) => ({
      col1: item.test || "",
      col2: item.result || "",
      col3: item.unit || "",
      col4: item.normal || "",
      subtitle: item.subtitle || "",
      subheading: item.subheading || "",
      styles: item.styles || {},
    }))
  );

  const [columns, setColumns] = useState<string[]>([
    "TEST / PARAMETER",
    "RESULT",
    "UNIT",
    // "PATIENT VALUE",
    "REFERENCE RANGE",
  ]);

  const [isLocked, setIsLocked] = useState(false);
  const [showLockedPopup, setShowLockedPopup] = useState(false);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [savedFieldHeights, setSavedFieldHeights] = useState<Record<string, number> | null>(null);

  const patientNameRef = useRef<HTMLDivElement>(null);
  const labNoRef = useRef<HTMLDivElement>(null);
  const ageRef = useRef<HTMLDivElement>(null);
  const genderRef = useRef<HTMLDivElement>(null);
  const referredByRef = useRef<HTMLDivElement>(null);
  const addressRef = useRef<HTMLDivElement>(null);
  const wardRef = useRef<HTMLDivElement>(null);

  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: "Printed Report",
  });
  useEffect(() => {
    const savedTemplate = localStorage.getItem(`template-${title}`);

    if (savedTemplate) {
      const parsed = JSON.parse(savedTemplate);

      setColumns(parsed.columns || []);
      setRows(parsed.rows || []);
      setIsLocked(parsed.isLocked || false);
      setSavedFieldHeights(parsed.fieldHeights || null);
    }
  }, [title]);

  useEffect(() => {
    if (patientNameRef.current && document.activeElement !== patientNameRef.current) {
      patientNameRef.current.innerText = patient.patientName;
      patientNameRef.current.style.height = 'auto';
      patientNameRef.current.style.height = patientNameRef.current.scrollHeight + 'px';
    }
  }, [patient.patientName]);

  useEffect(() => {
    if (labNoRef.current && document.activeElement !== labNoRef.current) {
      labNoRef.current.innerText = patient.labNo;
      labNoRef.current.style.height = 'auto';
      labNoRef.current.style.height = labNoRef.current.scrollHeight + 'px';
    }
  }, [patient.labNo]);

  useEffect(() => {
    if (ageRef.current && document.activeElement !== ageRef.current) {
      ageRef.current.innerText = patient.age;
      ageRef.current.style.height = 'auto';
      ageRef.current.style.height = ageRef.current.scrollHeight + 'px';
    }
  }, [patient.age]);

  useEffect(() => {
    if (genderRef.current && document.activeElement !== genderRef.current) {
      genderRef.current.innerText = patient.gender;
      genderRef.current.style.height = 'auto';
      genderRef.current.style.height = genderRef.current.scrollHeight + 'px';
    }
  }, [patient.gender]);

  useEffect(() => {
    if (referredByRef.current && document.activeElement !== referredByRef.current) {
      referredByRef.current.innerText = patient.referredBy;
      referredByRef.current.style.height = 'auto';
      referredByRef.current.style.height = referredByRef.current.scrollHeight + 'px';
    }
  }, [patient.referredBy]);

  useEffect(() => {
    if (addressRef.current && document.activeElement !== addressRef.current) {
      addressRef.current.innerText = patient.address;
      addressRef.current.style.height = 'auto';
      addressRef.current.style.height = addressRef.current.scrollHeight + 'px';
    }
  }, [patient.address]);

  useEffect(() => {
    if (wardRef.current && document.activeElement !== wardRef.current) {
      wardRef.current.innerText = patient.ward;
      wardRef.current.style.height = 'auto';
      wardRef.current.style.height = wardRef.current.scrollHeight + 'px';
    }
  }, [patient.ward]);

  useEffect(() => {
    if (!savedFieldHeights) return;

    if (patientNameRef.current && savedFieldHeights.patientName) {
      patientNameRef.current.style.height = `${savedFieldHeights.patientName}px`;
    }
    if (labNoRef.current && savedFieldHeights.labNo) {
      labNoRef.current.style.height = `${savedFieldHeights.labNo}px`;
    }
    if (ageRef.current && savedFieldHeights.age) {
      ageRef.current.style.height = `${savedFieldHeights.age}px`;
    }
    if (genderRef.current && savedFieldHeights.gender) {
      genderRef.current.style.height = `${savedFieldHeights.gender}px`;
    }
    if (referredByRef.current && savedFieldHeights.referredBy) {
      referredByRef.current.style.height = `${savedFieldHeights.referredBy}px`;
    }
    if (addressRef.current && savedFieldHeights.address) {
      addressRef.current.style.height = `${savedFieldHeights.address}px`;
    }
    if (wardRef.current && savedFieldHeights.ward) {
      wardRef.current.style.height = `${savedFieldHeights.ward}px`;
    }
  }, [savedFieldHeights]);

  const updatePatient = (field, value) => {
    setPatient((prev) => ({
      ...prev,
      [field]: value.trim(),
    }));
  };

  const handleCellChange = (
    rowIndex: number,
    colKey: string,
    value: string
  ) => {
    const updated = [...rows];

    updated[rowIndex][colKey as keyof typeof updated[0]] = value;

    setRows(updated);
  };

  const handleKeyDown = (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addRow();
    }
  };

  const addRow = () => {
    setRows([
      ...rows,
      {
        col1: "",
        col2: "",
        col3: "",
        col4: "",
        subtitle: "",
        subheading: "",
        styles: {},
      },
    ]);
  };
  const removeRow = () => {
    if (rows.length > 1) {
      setRows(rows.slice(0, -1));
    }
  };

  const addColumn = () => {
    const newColNumber = columns.length + 1;

    setColumns([...columns, `Column ${newColNumber}`]);

    const updatedRows = rows.map((row) => ({
      ...row,
      [`col${newColNumber}`]: "",
    }));

    setRows(updatedRows);
  };

  const removeColumn = () => {
    if (columns.length <= 1) return;

    const lastCol = `col${columns.length}`;

    setColumns(columns.slice(0, -1));

    const updatedRows = rows.map((row) => {
      const newRow = { ...row };

      delete newRow[lastCol as keyof typeof newRow];

      return newRow;
    });

    setRows(updatedRows);
  };

  const clearAll = () => {
    setRows([]);
  };
  const lockTemplate = () => {
    const templateData = {
      columns,
      rows,
      isLocked: true,
      fieldHeights: {
        patientName: patientNameRef.current?.scrollHeight || 0,
        labNo: labNoRef.current?.scrollHeight || 0,
        age: ageRef.current?.scrollHeight || 0,
        gender: genderRef.current?.scrollHeight || 0,
        referredBy: referredByRef.current?.scrollHeight || 0,
        address: addressRef.current?.scrollHeight || 0,
        ward: wardRef.current?.scrollHeight || 0,
      },
    };

    localStorage.setItem(
      `template-${title}`,
      JSON.stringify(templateData)
    );

    setIsLocked(true);
    setShowSuccessOverlay(true);
  };

  const unlockTemplate = () => {
    setIsLocked(false);

    const savedTemplate = localStorage.getItem(`template-${title}`);

    if (savedTemplate) {
      const parsed = JSON.parse(savedTemplate);

      localStorage.setItem(
        `template-${title}`,
        JSON.stringify({
          ...parsed,
          isLocked: false,
        })
      );
    }
  };

  const generatePdfBlob = async (): Promise<Blob> => {
    if (!printRef.current) {
      throw new Error("Printable report area not found");
    }

    const dataUrl = await toJpeg(printRef.current, {
      cacheBust: true,
      backgroundColor: "#ffffff",
      quality: 0.72,
      pixelRatio: 1.25,
    });

    const img = new Image();
    img.src = dataUrl;

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to load generated image"));
    });

    const pdf = new jsPDF({
      orientation: "p",
      unit: "mm",
      format: "a4",
      compress: true,
    });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pageWidth;
    const imgHeight = (img.height * imgWidth) / img.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(dataUrl, "JPEG", 0, position, imgWidth, imgHeight, undefined, "FAST");
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(dataUrl, "JPEG", 0, position, imgWidth, imgHeight, undefined, "FAST");
      heightLeft -= pageHeight;
    }

    return pdf.output("blob");
  };

  const uploadPdfToR2 = async (pdfBlob: Blob): Promise<string> => {
    const formData = new FormData();
    const fileName = `${slug}-${Date.now()}.pdf`;

    formData.append(
      "file",
      new File([pdfBlob], fileName, { type: "application/pdf" })
    );

    const uploadRes = await fetch("/api/reports/upload-pdf", {
      method: "POST",
      body: formData,
    });

    const uploadResult = await uploadRes.json();

    if (!uploadRes.ok || !uploadResult?.success || !uploadResult?.url) {
      throw new Error(uploadResult?.message || "Failed to upload PDF");
    }

    return uploadResult.url as string;
  };
  
  const saveReport = async () => {
    try {
      setIsSaving(true);
      setIsSaved(false);

      if (!patient.patientName.trim()) {
        alert("Patient name is required");
        return;
      }

      const pdfBlob = await generatePdfBlob();
      const uploadedPdfUrl = await uploadPdfToR2(pdfBlob);

      const reportData = {
        reportId: `REP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title,
        testName,
        patient,
        rows,
        columns,
        pdfUrl: uploadedPdfUrl,
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };

      const res = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reportData),
      });

      const result = await res.json();

      if (!result.success) {
        alert("Failed to save report");
        return;
      }

      setIsSaved(true);
      setPdfUrl(uploadedPdfUrl);
      setShowSuccessOverlay(true);

      setTimeout(() => {
        setShowSuccessOverlay(false);
      }, 3000);

    } catch (error) {
      console.error("Save Report Error:", error);
      alert("Server Error");
    } finally {
      setIsSaving(false);
    }
  };

 const qrValue = pdfUrl ? encodeURI(pdfUrl) : "";
  // const qrValue = `https://citylab.pk/dashboard/tests/${title
  //   .toLowerCase()
  //   .replace(/\s+/g, "-")}?labNo=${"demo"}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-slate-200 p-6 text-black">

      {/* BUTTONS */}
      <div className="flex flex-wrap gap-3 mb-6 print:hidden">

        <button
          onClick={addRow}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl shadow-lg font-semibold"
        >
          + Add Row
        </button>

        <button
          onClick={removeRow}
          className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-xl shadow-lg font-semibold"
        >
          - Remove Row
        </button>

        <button
          onClick={addColumn}
          className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-xl shadow-lg font-semibold"
        >
          + Add Column
        </button>

        <button
          onClick={removeColumn}
          className="bg-orange-600 hover:bg-orange-700 text-white px-5 py-2 rounded-xl shadow-lg font-semibold"
        >
          - Remove Column
        </button>

        <button
          onClick={clearAll}
          className="bg-gray-700 hover:bg-gray-800 text-white px-5 py-2 rounded-xl shadow-lg font-semibold"
        >
          Clear All
        </button>


        <button
          onClick={async () => {
            await saveReport();
            //await downloadPDF();
          }}
          disabled={isSaving}
          className="bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 disabled:cursor-not-allowed text-white px-5 py-2 rounded-xl shadow-lg font-semibold"
        >
          {isSaving ? "Saving..." : "Save Report"}
        </button>

          {isSaved && (
            <button
          onClick={() => handlePrint()}
          className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-2 rounded-xl shadow-lg font-semibold"
        >
          Print
        </button>
          )}
        
        <button
          onClick={lockTemplate}
          className="bg-black hover:bg-gray-900 text-white px-5 py-2 rounded-xl shadow-lg font-semibold"
        >
          Lock Template
        </button>

        <button
          onClick={unlockTemplate}
          className="bg-yellow-600 hover:bg-yellow-700 text-white px-5 py-2 rounded-xl shadow-lg font-semibold"
        >
          Edit
        </button>
      </div>

      <div
        className="max-w-6xl mx-auto bg-white border-3 border-blue-700 shadow-2xl rounded-3xl overflow-hidden relative print:shadow-none print:overflow-visible print:max-w-full print:mx-0 print-area"
        ref={printRef}
      >
        {pdfUrl ? (
           <div className="absolute right-6 top-0 bg-white my-2 shadow-lg z-10 print:shadow-none print:right-6 print:top-1">
          <QRCodeCanvas  value={qrValue}
        size={60} />
        </div>
          ) : isSaving ? (
            <strong className="absolute right-6 top-0 py-2 z-10 text-blue-600"></strong>
          ) : (
            <strong className="absolute right-6 top-0 py-2 z-10 text-red-500">QR code will be generated after the PDF is uploaded.</strong>
          )}
        
        

        <div className="text-center py-5"></div>
        <div className="px-6 pt-4 ">
          <table className="w-full border-2 border-blue-700 border-collapse text-sm mb-3 overflow-hidden rounded-xl">

            <tbody>

              <tr>
                <td className="border border-blue-700 p-1 font-bold bg-blue-50 w-[18%]">
                  Patient Name
                </td>

                <td className="border border-blue-700 p-1">
                  <div
                    ref={patientNameRef}
                    contentEditable={!isLocked}
                    suppressContentEditableWarning
                    dir="ltr"
                    onInput={e => updatePatient("patientName", e.currentTarget.innerText || "")}
                    className="outline-none min-h-[24px]"
                  ></div>
                </td>

                <td className="border border-blue-700 p-1 font-bold bg-blue-50">
                  Age
                </td>

                <td className="border border-blue-700 p-1">
                  <div
                    ref={ageRef}
                    contentEditable={!isLocked}
                    suppressContentEditableWarning
                    dir="ltr"
                    onInput={e => updatePatient("age", e.currentTarget.innerText || "")}
                    className="outline-none min-h-[24px]"
                  ></div>
                </td>
              </tr>

              <tr>
                <td className="border border-blue-700 p-1 font-bold bg-blue-50">
                  Lab No
                </td>

                <td className="border border-blue-700 p-1">
                  <div
                    ref={labNoRef}
                    contentEditable={!isLocked}
                    suppressContentEditableWarning
                    dir="ltr"
                    onInput={e => updatePatient("labNo", e.currentTarget.innerText || "")}
                    className="outline-none min-h-[24px]"
                  ></div>
                </td>

                <td className="border border-blue-700 p-1 font-bold bg-blue-50">
                  Gender
                </td>

                <td className="border border-blue-700 p-1">
                  <div
                    ref={genderRef}
                    contentEditable={!isLocked}
                    suppressContentEditableWarning
                    dir="ltr"
                    onInput={e => updatePatient("gender", e.currentTarget.innerText || "")}
                    className="outline-none min-h-[24px]"
                  ></div>
                </td>
              </tr>

              <tr>
                <td className="border border-blue-700 p-1 font-bold bg-blue-50">
                  Specimen Date
                </td>

                <td className="border border-blue-700 p-1">
                  <div
                    contentEditable={!isLocked}
                    suppressContentEditableWarning
                    className="outline-none"
                  >
                    {patient.specimenDate}
                  </div>
                </td>

                <td className="border border-blue-700 p-1 font-bold bg-blue-50">
                  Time
                </td>

                <td className="border border-blue-700 p-1 flex gap-1">
                  <div
                    contentEditable={!isLocked}
                    suppressContentEditableWarning
                    className="outline-none"
                  >
                    {patient.time}
                  </div>

                  <div
                    contentEditable={!isLocked}
                    suppressContentEditableWarning
                    className="outline-none"
                  >
                    {patient.ampm}
                  </div>
                </td>
              </tr>

              <tr>
                <td className="border border-blue-700 p-1 font-bold bg-blue-50">
                  Referred By
                </td>

                <td className="border border-blue-700 p-1">
                  <div
                    ref={referredByRef}
                    contentEditable={!isLocked}
                    suppressContentEditableWarning
                    dir="ltr"
                    onInput={e => updatePatient("referredBy", e.currentTarget.innerText || "")}
                    className="outline-none min-h-[24px]"
                  ></div>
                </td>

                <td className="border border-blue-700 p-1 font-bold bg-blue-50">
                  Indoor/Outdoor
                </td>

                <td className="border border-blue-700 p-1">
                  <div
                    contentEditable={!isLocked}
                    suppressContentEditableWarning
                    className="outline-none min-h-[24px]"
                  >
                    {patient.indoorOutdoor}
                  </div>
                </td>
              </tr>

              <tr>
                <td className="border border-blue-700 p-1 font-bold bg-blue-50">
                  Address / Cell #
                </td>

                <td className="border border-blue-700 p-1">
                  <div
                    ref={addressRef}
                    contentEditable={!isLocked}
                    suppressContentEditableWarning
                    dir="ltr"
                    onInput={e => updatePatient("address", e.currentTarget.innerText || "")}
                    className="outline-none min-h-[24px]"
                  ></div>
                </td>

                <td className="border border-blue-700 p-1 font-bold bg-blue-50">
                  Ward #
                </td>

                <td className="border border-blue-700 p-1">
                  <div
                    ref={wardRef}
                    contentEditable={!isLocked}
                    suppressContentEditableWarning
                    dir="ltr"
                    onInput={e => updatePatient("ward", e.currentTarget.innerText || "")}
                    className="outline-none min-h-[24px]"
                  ></div>
                </td>
              </tr>

            </tbody>

          </table>

          {/* TEST TITLE */}
          <div className="mb-3">

            <input
              type="text"

              disabled={isLocked}

              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              className="w-full text-2xl font-extrabold text-slate-800 outline-none border-b-2 border-blue-700 pb-2 bg-transparent uppercase tracking-wide"
            />

          </div>

          {/* TABLE */}
          <div className="overflow-hidden rounded-xl border-1 border-blue-600">

            <table className="w-full border-collapse text-sm">

              <thead>

                <tr className="bg-blue-700 text-white">

                  {columns.map((col, index) => (
                    <th
                      key={index}
                      className="border border-blue-600 p-1"
                    >
                      <input
                        disabled={isLocked}
                        value={col}
                        onChange={(e) => {
                          const updated = [...columns];
                          updated[index] = e.target.value;
                          setColumns(updated);
                        }}
                        className="w-full text-center font-bold text-sm outline-none bg-transparent"
                      />
                    </th>
                  ))}

                </tr>

              </thead>

              <tbody>

                {rows.map((row, rowIndex) => (
                  <tr
                    key={rowIndex}
                    className="hover:bg-slate-50 transition"
                  >
                    <td className="px-2 py-1 align-top">
                      <textarea
                        value={row.col1}
                        onChange={(e) => {
                          handleCellChange(
                            rowIndex,
                            "col1",
                            e.target.value
                          );
                          e.target.style.height = "auto";
                          e.target.style.height = e.target.scrollHeight + "px";
                        }}
                        disabled={isLocked}
                        rows={1}
                        className="w-full outline-none resize-none overflow-hidden bg-transparent font-bold text-base text-slate-800 min-h-[12px]"
                      />

                      {row.subtitle && (
                        <div className="text-gray-500 text-sm mt-1">
                          {row.subtitle}
                        </div>
                      )}
                    </td>

                    <td className="px-2 py-1 text-center align-middle">
                      <textarea
                        value={row.col2}
                        onChange={(e) => {
                          handleCellChange(
                            rowIndex,
                            "col2",
                            e.target.value
                          );
                          e.target.style.height = "auto";
                          e.target.style.height = e.target.scrollHeight + "px";
                        }}
                        disabled={isLocked}
                        rows={1}
                        className={`w-full text-center outline-none resize-none overflow-hidden bg-transparent text-xl font-bold min-h-[12px] ${row.styles?.resultColor || "text-green-600"
                          }`}
                      />
                    </td>

                    <td className="px-2 py-1 text-center text-slate-700">
                      <textarea
                        value={row.col3}
                        onChange={(e) => {
                          handleCellChange(
                            rowIndex,
                            "col3",
                            e.target.value
                          );
                          e.target.style.height = "auto";
                          e.target.style.height = e.target.scrollHeight + "px";
                        }}
                        disabled={isLocked}
                        rows={1}
                        className="w-full text-center outline-none resize-none overflow-hidden bg-transparent text-sm min-h-[12px]"
                      />
                    </td>

                    <td className="px-2 py-1 text-center text-slate-500">
                      <textarea
                        value={row.col4}
                        onChange={(e) => {
                          handleCellChange(
                            rowIndex,
                            "col4",
                            e.target.value
                          );
                          e.target.style.height = "auto";
                          e.target.style.height = e.target.scrollHeight + "px";
                        }}
                        disabled={isLocked}
                        rows={1}
                        className="w-full text-center outline-none resize-none overflow-hidden bg-transparent text-sm min-h-[12px]"
                      />
                    </td>
                  </tr>
                ))}

              </tbody>

            </table>

          </div>

          {/* FOOTER */}
          {/* <div className="mt-10 border-t-2 border-blue-700 pt-5 flex justify-between items-center text-sm text-slate-600">
           */}
          <div className="mt-10 relative pt-5 flex justify-between items-center text-sm text-slate-600">
            <div className="absolute top-0 left-0 w-full border-t-2 border-blue-700"></div>

            <div
              contentEditable
              suppressContentEditableWarning
              className="absolute -top-3 left-10 bg-white px-2 outline-none text-blue-700 font-semibold z-10"
            ></div>

            <div>
              <p className="font-semibold">
                Computer Generated Report
              </p>
              <p>No Signature Required</p>
            </div>
          </div>
        </div>
      </div>

      {/* SUCCESS OVERLAY */}
      {showSuccessOverlay && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-2xl p-8 shadow-2xl max-w-sm w-full mx-4 text-center">
            <div className="text-green-600 text-6xl mb-4">✓</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Template Saved Successfully</h2>
            <p className="text-gray-600 mb-6">Your report has been saved and download.</p>
            <button
              onClick={() => {
                setShowSuccessOverlay(false);
              
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
            >
              Continue
            </button>
          </div>
        </div>
      )}

    </div>
  );
}