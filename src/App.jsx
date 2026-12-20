import React, { useState, useEffect } from "react";
import {
  Home,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Printer,
  Moon,
  Sun,
  FileText,
  HelpCircle,
  AlertTriangle,
  Play,
  Image as ImageIcon,
  Award,
  Activity,
  Check,
  X,
  Menu,
  LogOut,
  Library,
  User,
  Briefcase,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  FileSpreadsheet,
  Download,
  Maximize2,
  Headphones,
  Video,
  Layers,
  Search,
  Globe,
  ExternalLink
} from "lucide-react";
import content from "./content.json";
import labBg from "./assets/lab_bg.png";

export default function App() {
  const [currentSection, setCurrentSection] = useState("login");
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "light";
  });
  const [completedStages, setCompletedStages] = useState(() => {
    try {
      const saved = localStorage.getItem("completedStages_v1");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });
  const [activeTooltip, setActiveTooltip] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState(() => {
    try {
      const saved = localStorage.getItem("quizAnswers_v1");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  }); // questionIndex -> optionIndex
  const [score, setScore] = useState(() => {
    try {
      const saved = localStorage.getItem("quizScore_v1");
      return saved ? Number(saved) : 0;
    } catch {
      return 0;
    }
  });
  const [stagesDrawerOpen, setStagesDrawerOpen] = useState(false);
  const [refSearch, setRefSearch] = useState("");
  const [refFilter, setRefFilter] = useState("all");
  const [lightboxItem, setLightboxItem] = useState(null);
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("technician");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isAdminDevice, setIsAdminDevice] = useState(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const isDev = 
      window.location.hostname === "localhost" || 
      window.location.hostname === "127.0.0.1" || 
      urlParams.get("admin") === "true" ||
      localStorage.getItem("isAdminDevice") === "true";
    if (isDev) {
      localStorage.setItem("isAdminDevice", "true");
    }
    return isDev;
  });
  const [isLaunched, setIsLaunched] = useState(() => {
    return localStorage.getItem("isOfficialLaunch") === "true";
  });
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [splashVisible, setSplashVisible] = useState(() => {
    return localStorage.getItem("isOfficialLaunch") === "true";
  });
  const [splashFade, setSplashFade] = useState(false);
  const [launchOption, setLaunchOption] = useState(null); // 'designer', 'official'
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isBypassingGlobalCheck, setIsBypassingGlobalCheck] = useState(() => {
    return sessionStorage.getItem("bypassGlobalCheck") === "true";
  });
  const [designerTapCount, setDesignerTapCount] = useState(0);
  const [showDesignerLink, setShowDesignerLink] = useState(false);

  const triggerSplash = () => {
    setSplashFade(false);
    setSplashVisible(true);
  };

  useEffect(() => {
    if (isLaunched) {
      const fadeTimer = setTimeout(() => {
        setSplashFade(true);
      }, 2500);

      const removeTimer = setTimeout(() => {
        setSplashVisible(false);
      }, 3000);

      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(removeTimer);
      };
    }
  }, [isLaunched]);

  // Poll the global launch status every 5 seconds (with bypass for admin preview)
  useEffect(() => {
    if (isBypassingGlobalCheck) return;

    let active = true;

    const checkGlobalLaunchStatus = async () => {
      try {
        const response = await fetch(
          "https://countapi.mileshilliard.com/api/v1/get/radiological_lab_official_launch_status_2026"
        );
        if (response.ok) {
          const data = await response.json();
          if (active) {
            if (data && data.value > 0) {
              if (!isLaunched) {
                localStorage.setItem("isOfficialLaunch", "true");
                triggerSplash();
                setIsLaunched(true);
              }
            } else {
              if (isLaunched && !isPreviewMode) {
                localStorage.removeItem("isOfficialLaunch");
                setIsLaunched(false);
                setIsPreviewMode(false);
                setCurrentSection("login");
              }
            }
          }
        }
      } catch (err) {
        console.error("Error checking launch status:", err);
      }
    };

    checkGlobalLaunchStatus();
    const interval = setInterval(checkGlobalLaunchStatus, 5000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [isLaunched, isBypassingGlobalCheck, isPreviewMode]);

  const handleLaunch = () => {
    if (launchOption === "designer") {
      if (passwordInput === "1222004") {
        setIsPreviewMode(true);
        sessionStorage.setItem("bypassGlobalCheck", "true");
        setIsBypassingGlobalCheck(true);
        triggerSplash();
        setIsLaunched(true);
        setPasswordError("");
        setPasswordInput("");
        setLaunchOption(null);
      } else {
        setPasswordError("كلمة المرور غير صحيحة!");
      }
    } else if (launchOption === "official") {
      if (passwordInput === "471976") {
        setIsPreviewMode(false);
        localStorage.setItem("isOfficialLaunch", "true");
        // Clear the bypass flag if they do official launch
        sessionStorage.removeItem("bypassGlobalCheck");
        setIsBypassingGlobalCheck(false);
        // Update the global status to 1 on countAPI to launch for all devices
        fetch("https://countapi.mileshilliard.com/api/v1/set/radiological_lab_official_launch_status_2026?value=1")
          .catch(err => console.error("Error setting launch status:", err));
        triggerSplash();
        setIsLaunched(true);
        setPasswordError("");
        setPasswordInput("");
        setLaunchOption(null);
      } else {
        setPasswordError("كلمة المرور غير صحيحة!");
      }
    }
  };

  const handleLogin = () => {
    if (!username.trim()) {
      setUsername("متدرب");
    }
    setCurrentSection("intro");
  };

  const handleLogout = () => {
    setUsername("");
    setCurrentSection("login");
    if (isPreviewMode) {
      setIsLaunched(false);
      setIsPreviewMode(false);
    } else {
      setSplashFade(false);
      setSplashVisible(true);

      setTimeout(() => {
        setSplashFade(true);
      }, 2500);

      setTimeout(() => {
        setSplashVisible(false);
      }, 3000);
    }
  };

  // Sync theme to body
  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Persist learner progress, quiz answers, and score
  useEffect(() => {
    try {
      localStorage.setItem("completedStages_v1", JSON.stringify([...completedStages]));
    } catch {
      /* ignore storage errors */
    }
  }, [completedStages]);

  useEffect(() => {
    try {
      localStorage.setItem("quizAnswers_v1", JSON.stringify(quizAnswers));
      localStorage.setItem("quizScore_v1", String(score));
    } catch {
      /* ignore storage errors */
    }
  }, [quizAnswers, score]);

  const totalQuizQuestions = content.stages.reduce(
    (sum, s) => sum + (s.quiz ? s.quiz.length : 0),
    0
  );

  // Navigate to section
  const goTo = (id) => {
    if (id === currentSection) return;

    // Mark previous stage completed if it was a stage
    const stageIds = content.stages.map((s) => s.id);
    if (stageIds.includes(currentSection)) {
      setCompletedStages((prev) => {
        const next = new Set(prev);
        next.add(currentSection);
        return next;
      });
    }

    setCurrentSection(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Toggle Theme
  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  // Calculate Progress
  const getProgress = () => {
    const total = content.stages.length;
    const completedCount = content.stages.filter((s) => completedStages.has(s.id)).length;
    if (currentSection === "done") return 100;
    return Math.round((completedCount / total) * 100);
  };

  // Toggle Glossary Tooltip
  const handleGlossaryHover = (term, visible) => {
    if (visible) {
      setActiveTooltip(term);
    } else {
      setActiveTooltip(null);
    }
  };

  // Render glossary term with interactive tooltip
  const renderTextWithGlossary = (text) => {
    if (!text) return "";

    let result = [text];

    // Replace terms in text
    Object.keys(content.tooltips).forEach((term) => {
      const definition = content.tooltips[term];

      const newResult = [];
      result.forEach((part) => {
        if (typeof part !== "string") {
          newResult.push(part);
          return;
        }

        const index = part.indexOf(term);
        if (index === -1) {
          newResult.push(part);
          return;
        }

        let remaining = part;
        while (remaining.indexOf(term) !== -1) {
          const idx = remaining.indexOf(term);
          const before = remaining.substring(0, idx);
          const matchedTerm = remaining.substring(idx, idx + term.length);
          remaining = remaining.substring(idx + term.length);

          if (before) newResult.push(before);

          newResult.push(
            <span
              key={term + idx}
              tabIndex={0}
              role="button"
              className="interactive-glossary-term"
              onMouseEnter={() => handleGlossaryHover(term + idx, true)}
              onMouseLeave={() => handleGlossaryHover(term + idx, false)}
              onFocus={() => handleGlossaryHover(term + idx, true)}
              onBlur={() => handleGlossaryHover(term + idx, false)}
              onClick={() => handleGlossaryHover(term + idx, activeTooltip !== term + idx)}
            >
              {matchedTerm}
              {activeTooltip === term + idx && (
                <span className="tooltip-popup">
                  {definition}
                </span>
              )}
            </span>
          );
        }
        if (remaining) {
          newResult.push(remaining);
        }
      });
      result = newResult;
    });

    return result;
  };

  // Handle Option Click
  const handleOptionClick = (questionKey, optionIndex, isCorrect) => {
    if (quizAnswers[questionKey] !== undefined) return; // already answered

    setQuizAnswers((prev) => ({
      ...prev,
      [questionKey]: optionIndex
    }));

    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  // Handle Printing
  const handlePrint = () => {
    const choice = window.confirm(
      "اختر نوع الطباعة:\n\nموافق = طباعة جميع المراحل المكتوبة\nإلغاء = طباعة المرحلة الحالية فقط"
    );
    if (choice) {
      document.body.classList.remove("print-current-only");
    } else {
      document.body.classList.add("print-current-only");
    }
    window.print();
    document.body.classList.remove("print-current-only");
  };

  // Download PDF / print mock record
  const downloadRecordPDF = (stage) => {
    const win = window.open("", "_blank");
    const form = stage.form;

    let htmlContent = "";
    if (stage.id === "s1") {
      htmlContent = `
        <div class="sheet-form-header">
          <div style="width:140px"></div>
          <div class="sheet-header-titles">
            <div class="main-title">مؤسسة الطاقة الذرية</div>
            <div class="sub-title">مركز القياسات الاشعاعية و التدريب</div>
            <div class="sub-title">مختبر بنغازي للتحاليل و القياسات الاشعاعية</div>
            <div class="doc-title">نموذج استلام و متابعة إحالة</div>
          </div>
          <div class="sheet-certificate-box">
            رقم الشهاده
            <div style="height:25px"></div>
          </div>
        </div>

        <div class="sheet-grid-container">
          <table class="sheet-metadata-table">
            <colgroup>
              <col style="width: 38%">
              <col style="width: 31%">
              <col style="width: 31%">
            </colgroup>
            <tbody>
              <tr>
                <td class="col-right">
                  <span class="label">جهة الإحالة :</span>
                  <span class="dots">..................................................</span>
                </td>
                <td class="col-middle thick-left">
                  <span class="label">رقم الإقرار :</span>
                  <span class="dots">.....................................</span>
                </td>
                <td class="col-left">
                  <span class="label">رقم الإيصال المالي :</span>
                  <span class="dots">..................................................</span>
                </td>
              </tr>
              <tr>
                <td class="col-right">
                  <span class="label">اسم المورد :</span>
                  <span class="dots">..................................................</span>
                </td>
                <td class="col-middle thick-left">
                  <span class="label">رقم البوليصة :</span>
                  <span class="dots">.....................................</span>
                </td>
                <td class="col-left"></td>
              </tr>
              <tr>
                <td class="col-right">
                  <span class="label">رقم الاخطار :</span>
                  <span class="dots">..................................................</span>
                </td>
                <td class="col-middle thick-left">
                  <span class="label">اسم الباخره :</span>
                  <span class="dots">.....................................</span>
                </td>
                <td class="col-left">
                  <span class="label">تاريخ دفع الرسوم :</span>
                  <span>اليوم</span>
                  <span class="dots">...........</span>
                  <span>الموافق :</span>
                  <span class="dots">...../...../.....</span>
                </td>
              </tr>
            </tbody>
          </table>

          <table class="sheet-split-table">
            <colgroup>
              <col style="width: 38%">
              <col style="width: 62%">
            </colgroup>
            <tbody>
              <tr>
                <td class="col-right thick-left">
                  <div class="split-field">
                    <span class="label">اسم مندوب الجهة :</span>
                    <span class="dots">................................</span>
                    <span class="label">رقم البطاقة الشخصية :</span>
                    <span class="dots">....................</span>
                  </div>
                  <div class="split-field" style="margin-top: 8px;">
                    <span class="label">توقيع مندوب الجهة :</span>
                    <span class="dots">..................................................</span>
                  </div>
                  <div class="split-statement" style="margin-top: 8px; font-weight: bold;">
                    أنا الموقع أدناه قد استلمت نتيجة قياس التحليل الإشعاعي للعينات المذكورة بالجدول المبين
                  </div>
                  <div class="split-field" style="margin-top: 10px;">
                    <span class="label">اليوم :</span>
                    <span class="dots">................</span>
                    <span class="label">الموافق :</span>
                    <span class="dots">..../..../....</span>
                    <span class="label">التوقيع :</span>
                    <span class="dots">............................</span>
                  </div>
                </td>
                <td class="col-left">
                  <div class="split-statement" style="font-weight: bold;">
                    يتم تحضير العينات و اجراء القياسات وفق الإجراءات المتبعة بامر تحليل ..........................................-IM
                  </div>
                  <div class="split-field" style="margin-top: 12px;">
                    <span class="label">ملاحظات :</span>
                  </div>
                  <div class="split-field" style="margin-top: 16px; display: flex; justify-content: space-between;">
                    <div>
                      <span class="label">التاريخ :</span>
                      <span class="dots" style="width: 100px; display: inline-block;">...../...../.....</span>
                    </div>
                    <div>
                      <span class="label">رئيس وحدة القياسات :</span>
                      <span class="dots" style="width: 150px; display: inline-block;">............................</span>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <table class="sheet-table">
            <colgroup>
              <col style="width: 4%">
              <col style="width: 10%">
              <col style="width: 19%">
              <col style="width: 5%">
              <col style="width: 8%">
              <col style="width: 8%">
              <col style="width: 7%">
              <col style="width: 8%">
              <col style="width: 8%">
              <col style="width: 8%">
              <col style="width: 8%">
              <col style="width: 7%">
            </colgroup>
            <thead>
              <tr>
                ${form.tableColumns.map((col, idx) => `
                  <th class="${idx === 3 || idx === 7 ? 'thick-left' : ''}">${col}</th>
                `).join('')}
              </tr>
            </thead>
            <tbody>
              ${form.tableRows.map((row) => `
                <tr>
                  ${row.map((cell, idx) => `
                    <td class="${idx === 3 || idx === 7 ? 'thick-left' : ''}">${cell === '—' ? '' : cell}</td>
                  `).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>

          <table class="sheet-footer-table">
            <colgroup>
              <col style="width: 38%">
              <col style="width: 31%">
              <col style="width: 31%">
            </colgroup>
            <tbody>
              <tr>
                <td class="col-right thick-left">
                  <div class="footer-field">
                    <span class="label">تاريخ الاستلام :</span>
                    <span class="dots">.....................</span>
                    <span class="label">الموافق :</span>
                    <span class="dots">..../..../....</span>
                  </div>
                  <div class="footer-field" style="margin-top: 8px;">
                    <span class="label">المستلم :</span>
                    <span class="dots">.........................</span>
                    <span class="label">التوقيع :</span>
                    <span class="dots">.........................</span>
                  </div>
                </td>
                <td class="col-middle thick-left">
                  <div class="footer-field">
                    <span class="label">اسم الاختصاصي :</span>
                    <span class="dots">....................................</span>
                  </div>
                  <div class="footer-field" style="margin-top: 8px;">
                    <span class="label">التوقيع :</span>
                    <span class="dots">....................................</span>
                  </div>
                </td>
                <td class="col-left">
                  <div class="footer-field">
                    <span class="label">اسم الاختصاصي :</span>
                    <span class="dots">....................................</span>
                  </div>
                  <div class="footer-field" style="margin-top: 8px;">
                    <span class="label">التوقيع :</span>
                    <span class="dots">....................................</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      `;
    } else {
      let fieldsHtml = "";
      if (form.fields && form.fields.length > 0) {
        fieldsHtml = `<div class="field-row">`;
        form.fields.forEach((field, i) => {
          fieldsHtml += `
            <div class="field">
              <label>${field}</label>
              <div class="line"></div>
            </div>
          `;
          if ((i + 1) % 2 === 0 && i !== form.fields.length - 1) {
            fieldsHtml += `</div><div class="field-row">`;
          }
        });
        fieldsHtml += `</div>`;
      }

      let tableHtml = "";
      if (form.tableColumns && form.tableColumns.length > 0) {
        tableHtml = `<table><thead><tr>`;
        form.tableColumns.forEach((col) => {
          tableHtml += `<th>${col}</th>`;
        });
        tableHtml += `</tr></thead><tbody>`;

        form.tableRows.forEach((row) => {
          tableHtml += `<tr>`;
          row.forEach((cell) => {
            tableHtml += `<td>${cell === "—" ? "" : cell}</td>`;
          });
          tableHtml += `</tr>`;
        });

        tableHtml += `</tbody></table>`;
      }

      htmlContent = `
        <div class="header">
          <h1>مؤسسة الطاقة الذرية</h1>
          <p>مركز القياسات الإشعاعية والتدريب — مختبر بنغازي للتحاليل والقياسات الإشعاعية</p>
          <span class="title-tag">${form.title}</span>
        </div>
        ${fieldsHtml}
        ${tableHtml}
        ${form.footer ? `<div class="footer">${form.footer}</div>` : ""}
      `;
    }

    win.document.write(`
      <!DOCTYPE html>
      <html lang="ar" dir="rtl">
      <head>
        <meta charset="UTF-8">
        <title>${form.title}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap');
          ${stage.id === "s1" ? `
            @page {
              size: landscape;
              margin: 5mm;
            }
            body {
              zoom: 0.94;
            }
          ` : `
            @page {
              size: portrait;
              margin: 15mm;
            }
          `}
          body {
            font-family: 'Cairo', Arial, sans-serif;
            padding: ${stage.id === "s1" ? "10px" : "20px"};
            direction: rtl;
            color: #000;
            background: #fff;
          }
          .sheet-form-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: ${stage.id === "s1" ? "8px" : "12px"};
            margin-bottom: ${stage.id === "s1" ? "3px" : "5px"};
          }
          .sheet-certificate-box {
            border: 2px solid #000;
            padding: 8px;
            width: 130px;
            text-align: center;
            font-size: 11px;
            font-weight: bold;
          }
          .sheet-header-titles {
            text-align: center;
            flex: 1;
          }
          .sheet-header-titles .main-title {
            font-size: 16px;
            font-weight: bold;
            margin-bottom: 2px;
          }
          .sheet-header-titles .sub-title {
            font-size: 12px;
            font-weight: bold;
            color: #222;
            margin-bottom: 2px;
          }
          .sheet-header-titles .doc-title {
            font-size: 14px;
            font-weight: 800;
            margin-top: 6px;
            text-decoration: underline;
          }
          .sheet-grid-container {
            border: 3px solid #000;
            background: #fff;
            margin-top: ${stage.id === "s1" ? "8px" : "15px"};
          }
          .sheet-grid-container table {
            width: 100%;
            border-collapse: collapse;
            margin: 0;
            table-layout: fixed;
          }
          .sheet-grid-container td,
          .sheet-grid-container th {
            border: 1px solid #000;
            padding: ${stage.id === "s1" ? "6px 8px" : "8px 10px"};
            font-size: 11px;
            color: #000;
            vertical-align: middle;
          }
          .sheet-metadata-table {
            border-bottom: 3px solid #000;
          }
          .sheet-metadata-table td {
            text-align: center;
            border-top: none !important;
            border-bottom: none !important;
          }
          .sheet-metadata-table .col-right {
            border-left: none !important;
          }
          .sheet-metadata-table .col-middle {
            border-right: none !important;
          }
          .sheet-split-table {
            border-bottom: 3px solid #000;
          }
          .sheet-split-table .col-left {
            width: 62%;
            padding: ${stage.id === "s1" ? "8px" : "16px"};
          }
          .sheet-split-table .col-right {
            padding: ${stage.id === "s1" ? "8px" : "16px"};
          }
          .sheet-footer-table td {
            padding: ${stage.id === "s1" ? "8px 12px" : "16px 12px"};
          }
          .sheet-table {
            border-bottom: 3px solid #000;
          }
          .sheet-table th {
            background: #f2f2f2;
            font-weight: bold;
            text-align: center;
            font-size: 10px;
          }
          .sheet-table td {
            text-align: center;
            height: 32px;
            font-size: 10px;
          }
          .thick-left {
            border-left: 3px solid #000 !important;
          }
          .split-field, .footer-field {
            display: flex;
            align-items: baseline;
            margin-bottom: ${stage.id === "s1" ? "5px" : "8px"};
          }
          .split-field .label, .footer-field .label {
            font-weight: bold;
            white-space: nowrap;
            margin-left: 4px;
          }
          .split-field .dots, .footer-field .dots {
            flex: 1;
            overflow: hidden;
            display: inline-block;
          }
          .split-statement {
            font-size: 11px;
            line-height: 1.5;
            color: #000;
          }
          table:not(.sheet-table) th {
            background: #1e4d8c;
            color: white;
            padding: 8px;
            font-size: 11px;
            border: 1px solid #1e4d8c;
          }
          table:not(.sheet-table) td {
            border: 1px solid #cbd5e1;
            padding: 8px;
            font-size: 11px;
            text-align: center;
            height: 28px;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px double #1e4d8c;
            padding-bottom: 15px;
          }
          .header h1 { font-size: 18px; margin: 0; color: #1e4d8c; }
          .header p { font-size: 12px; margin: 4px 0; color: #64748b; }
          .title-tag {
            display: inline-block;
            background: #e0f2fe;
            color: #0369a1;
            padding: 4px 10px;
            border-radius: 4px;
            font-weight: bold;
            font-size: 11px;
          }
          .field-row { display: flex; gap: 20px; margin-bottom: 12px; }
          .field { flex: 1; display: flex; flex-direction: column; gap: 2px; }
          .field label { font-size: 10px; font-weight: bold; color: #475569; }
          .field .line { height: 1px; border-bottom: 1px dashed #94a3b8; }
          .footer {
            margin-top: 30px;
            font-size: 11px;
            color: #475569;
            text-align: center;
            border-top: 1px solid #e2e8f0;
            padding-top: 15px;
          }
          .actions {
            margin-top: 30px;
            text-align: center;
          }
          .print-btn {
            background: #1e4d8c;
            color: white;
            border: none;
            padding: 10px 24px;
            font-family: 'Cairo', sans-serif;
            font-size: 14px;
            font-weight: bold;
            border-radius: 6px;
            cursor: pointer;
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
          }
          @media print {
            .actions { display: none; }
            body { padding: 0; margin: 0; }
            .sheet-grid-container { border: 3px solid #000 !important; }
            ${stage.id === "s1" ? `
              html, body {
                height: 100%;
                overflow: hidden;
                page-break-inside: avoid;
              }
              .sheet-grid-container {
                page-break-inside: avoid;
              }
            ` : ""}
          }
        </style>
      </head>
      <body>
        ${htmlContent}
        
        <div class="actions">
          <button class="print-btn" onclick="window.print()">طباعة النموذج / حفظ كملف PDF</button>
        </div>
      </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className={`app-container ${(currentSection === "login" || !isLaunched) ? "login-mode" : ""}`}>
      {splashVisible && (
        <div className={`splash-screen ${splashFade ? "fade-out" : ""}`}>
          <div className="splash-logo-container">
            <img src="/logo_designer.png" alt="Logo Designer" className="splash-logo" />
          </div>
        </div>
      )}
      {!isLaunched ? (
        <div
          className="login-screen coming-soon-screen"
          style={{ backgroundImage: `url(${labBg})` }}
        >
          <div className="login-overlay"></div>

          <div className="login-content-box glass-panel" style={{ maxWidth: "480px" }}>
            <h1 className="login-main-title" style={{ fontSize: "2rem" }}>قريباً...</h1>
            <h2 className="login-sub-title" style={{ fontSize: "1.4rem", margin: "10px 0" }}>
              {content.title}
            </h2>
            <div className="login-title-divider"></div>
            <p className="login-tagline" style={{ marginBottom: "25px" }}>من استلام العينة إلى إصدار الشهادة</p>

            {isAdminDevice ? (
              launchOption === null ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "100%" }}>
                  <button 
                    className="login-submit-btn" 
                    style={{ background: "linear-gradient(135deg, #0ea5e9, #2563eb)", margin: 0 }}
                    onClick={() => setLaunchOption("designer")}
                  >
                    دخول المصمم (معاينة)
                  </button>
                  <button 
                    className="login-submit-btn" 
                    style={{ background: "linear-gradient(135deg, #22c55e, #15803d)", margin: 0 }}
                    onClick={() => setLaunchOption("official")}
                  >
                    الاطلاق الرسمي للمنظومة
                  </button>
                </div>
              ) : (
                <div style={{ width: "100%", textAlign: "right" }}>
                  <h3 style={{ color: "#fff", marginBottom: "12px", fontSize: "1.05rem", fontWeight: "700" }}>
                    {launchOption === "designer" ? "مرحباً بالمصمم، يرجى إدخال كلمة المرور للمعاينة:" : "تأكيد الإطلاق الرسمي، يرجى إدخال كلمة المرور:"}
                  </h3>
                  <input 
                    type="password"
                    placeholder="كلمة المرور"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "12px 15px",
                      borderRadius: "8px",
                      border: "1px solid rgba(14, 165, 233, 0.3)",
                      background: "rgba(255,255,255,0.9)",
                      color: "#0f172a",
                      fontSize: "1rem",
                      marginBottom: "10px",
                      fontFamily: "inherit",
                      textAlign: "center"
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleLaunch();
                    }}
                    autoFocus
                  />
                  {passwordError && (
                    <p style={{ color: "#ef4444", fontSize: "0.88rem", fontWeight: "600", marginBottom: "10px", textAlign: "center" }}>
                      ⚠️ {passwordError}
                    </p>
                  )}
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button 
                      className="login-submit-btn" 
                      onClick={handleLaunch}
                      style={{ flex: 1, padding: "10px", margin: 0 }}
                    >
                      تأكيد الدخول
                    </button>
                    <button 
                      className="login-submit-btn" 
                      onClick={() => {
                        setLaunchOption(null);
                        setPasswordInput("");
                        setPasswordError("");
                      }}
                      style={{ flex: 1, padding: "10px", margin: 0, background: "rgba(255, 255, 255, 0.15)", border: "1px solid rgba(255, 255, 255, 0.3)" }}
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              )
            ) : (
              <p style={{ color: "#e2e8f0", fontSize: "1.1rem", textAlign: "center", direction: "rtl", fontWeight: "bold", padding: "15px 0" }}>
                يرجى الانتظار حتى يتم إطلاق المنظومة رسمياً من قبل الإدارة.
              </p>
            )}
          </div>

          <div className="login-footer">
            <div className="login-author">
              <span>👤 إعداد وتقديم:</span>
              <strong>م. إدريس فتح الله الهرى</strong>
            </div>
            <div className="login-year">2026</div>
          </div>
        </div>
      ) : currentSection === "login" ? (
        <div
          className="login-screen"
          style={{ backgroundImage: `url(${labBg})` }}
        >
          <div className="login-overlay"></div>


          <div className="login-content-box">
            <h1 className="login-main-title">الدورة المستندية</h1>
            <h2 className="login-sub-title">لمختبر التحاليل الإشعاعية</h2>
            <div className="login-title-divider"></div>
            <p className="login-tagline">من استلام العينة إلى إصدار الشهادة</p>

            <button className="login-submit-btn" onClick={handleLogin}>
              دخول إلى الدورة المستندية
            </button>

            {isLaunched && isAdminDevice && (
              <button
                onClick={async () => {
                  const pw = window.prompt("يرجى إدخال كلمة المرور لإيقاف الإطلاق والعودة لوضع المصمم:");
                  if (pw === "1222004" || pw === "471976") {
                    try {
                      await fetch("https://countapi.mileshilliard.com/api/v1/set/radiological_lab_official_launch_status_2026?value=0");
                      localStorage.removeItem("isOfficialLaunch");
                      sessionStorage.setItem("bypassGlobalCheck", "true");
                      setIsBypassingGlobalCheck(true);
                      setIsLaunched(false);
                      setIsPreviewMode(false);
                      setShowDesignerLink(false);
                      setDesignerTapCount(0);
                      setCurrentSection("login");
                      alert("تم إيقاف الإطلاق الرسمي والعودة لوضع المعاينة بنجاح!");
                    } catch (err) {
                      alert("حدث خطأ أثناء الاتصال بالخادم، ولكن تم تحويل مظهر جهازك لوضع المصمم.");
                      localStorage.removeItem("isOfficialLaunch");
                      sessionStorage.setItem("bypassGlobalCheck", "true");
                      setIsBypassingGlobalCheck(true);
                      setIsLaunched(false);
                      setIsPreviewMode(false);
                      setShowDesignerLink(false);
                      setDesignerTapCount(0);
                      setCurrentSection("login");
                    }
                  } else if (pw !== null) {
                    alert("كلمة المرور غير صحيحة!");
                  }
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "rgba(255, 255, 255, 0.6)",
                  fontSize: "0.85rem",
                  cursor: "pointer",
                  textDecoration: "underline",
                  marginTop: "16px",
                  display: "inline-block",
                  width: "100%",
                  textAlign: "center"
                }}
              >
                العودة لبوابة الانتظار وإلغاء الإطلاق (وضع المصمم)
              </button>
            )}
          </div>

          <div className="login-footer">
            <div className="login-author">
              <span>👤 إعداد وتقديم:</span>
              <strong>م. إدريس فتح الله الهرى</strong>
            </div>
            <div
              className="login-year"
              onClick={() => {
                const newCount = designerTapCount + 1;
                setDesignerTapCount(newCount);
                if (newCount >= 5) {
                  const pw = window.prompt("يرجى إدخال رمز التحقق لتنشيط وضع المسؤول (Admin Mode):");
                  if (pw === "1222004" || pw === "471976") {
                    setIsAdminDevice(true);
                    localStorage.setItem("isAdminDevice", "true");
                    alert("تم تنشيط وضع المسؤول بنجاح!");
                  } else {
                    alert("رمز التحقق غير صحيح!");
                  }
                  setDesignerTapCount(0);
                }
              }}
              style={{ cursor: "default", userSelect: "none" }}
            >2026</div>
            <div className="login-dept">
              مركز القياسات الإشعاعية والتدريب - مختبر التحاليل و القياسات الاشعاعية بنغازي
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Top Header */}
          <header className="top-header">
            <div className="brand-section">
              <button
                className="action-icon-btn toggle-sidebar-btn"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                title={sidebarOpen ? "إخفاء القائمة الجانبية" : "إظهار القائمة الجانبية"}
                style={{ marginLeft: "12px" }}
              >
                <Menu size={18} />
              </button>
              <div className="brand-details">
                <h1>نظام الدورة المستندية للعينات</h1>
              </div>
            </div>

            <div className="header-controls">

              {isAdminDevice && isLaunched && (
                <button
                  className="login-submit-btn"
                  style={{
                    background: "linear-gradient(135deg, #ef4444, #b91c1c)",
                    margin: 0,
                    padding: "6px 12px",
                    fontSize: "0.85rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    marginLeft: "8px",
                    height: "36px"
                  }}
                  onClick={async () => {
                    try {
                      await fetch("https://countapi.mileshilliard.com/api/v1/set/radiological_lab_official_launch_status_2026?value=0");
                      localStorage.removeItem("isOfficialLaunch");
                      sessionStorage.removeItem("bypassGlobalCheck");
                      setIsBypassingGlobalCheck(false);
                      setIsLaunched(false);
                      setIsPreviewMode(false);
                      setUsername("");
                      setCurrentSection("login");
                      alert("تمت إعادة تعيين حالة المنظومة إلى وضع 'قريباً...' بنجاح لجميع المستخدمين!");
                    } catch (err) {
                      alert("حدث خطأ أثناء إعادة التعيين!");
                    }
                  }}
                >
                  <AlertTriangle size={14} />
                  إلغاء الإطلاق الرسمي
                </button>
              )}

              <button
                className="logout-btn"
                onClick={handleLogout}
                title="تسجيل الخروج"
              >
                <LogOut size={16} />
              </button>

              <div className="progress-widget">
                <span>مستوى الإتمام: {getProgress()}%</span>
                <div className="progress-bar-container">
                  <div
                    className="progress-bar-fill"
                    style={{ width: `${getProgress()}%` }}
                  ></div>
                </div>
              </div>

              <button
                className="action-icon-btn"
                onClick={handlePrint}
                title="طباعة الدورة"
              >
                <Printer size={18} />
              </button>

              <button
                className="theme-toggle-btn"
                onClick={toggleTheme}
                title="تبديل المظهر"
              >
                {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
              </button>
            </div>
          </header>

          {/* Sidebar navigation */}
          <nav className={`app-sidebar ${sidebarOpen ? "" : "collapsed"}`}>
            <div className="sidebar-heading">مقدمة</div>
            <div className="sidebar-nav">
              <button
                type="button"
                aria-current={currentSection === "intro" ? "page" : undefined}
                className={`sidebar-link ${currentSection === "intro" ? "active" : ""}`}
                onClick={() => goTo("intro")}
              >
                <span className="sidebar-link-number"><Home size={14} /></span>
                <span>مقدمة الدورة</span>
              </button>
              <button
                type="button"
                aria-current={currentSection === "presenter" ? "page" : undefined}
                className={`sidebar-link ${currentSection === "presenter" ? "active" : ""}`}
                onClick={() => goTo("presenter")}
              >
                <span className="sidebar-link-number"><User size={14} /></span>
                <span>مقدم الدورة</span>
              </button>
            </div>

            <div className="sidebar-heading">المراحل الخمس للعينات</div>
            <div className="sidebar-nav">
              {content.stages.map((stage) => {
                const isCompleted = completedStages.has(stage.id);
                const isActive = currentSection === stage.id;
                return (
                  <button
                    type="button"
                    key={stage.id}
                    aria-current={isActive ? "page" : undefined}
                    className={`sidebar-link ${isActive ? "active" : ""} ${isCompleted ? "completed" : ""}`}
                    onClick={() => goTo(stage.id)}
                  >
                    <span className="sidebar-link-number">
                      {isCompleted ? <Check size={12} strokeWidth={3} /> : stage.num}
                    </span>
                    <span>{stage.title.split(": ")[1]}</span>
                  </button>
                );
              })}
            </div>

            <div className="sidebar-heading">الخاتمة والمراجع</div>
            <div className="sidebar-nav">
              <button
                type="button"
                aria-current={currentSection === "references" ? "page" : undefined}
                className={`sidebar-link ${currentSection === "references" ? "active" : ""}`}
                onClick={() => goTo("references")}
              >
                <span className="sidebar-link-number"><Library size={14} /></span>
                <span>المراجع والمصادر</span>
              </button>
              <button
                type="button"
                aria-current={currentSection === "done" ? "page" : undefined}
                className={`sidebar-link ${currentSection === "done" ? "active" : ""}`}
                onClick={() => goTo("done")}
              >
                <span className="sidebar-link-number"><Award size={14} /></span>
                <span>إتمام الدورة</span>
              </button>
              <a
                href="/poster.html"
                target="_blank"
                rel="noopener noreferrer"
                className="sidebar-link"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <span className="sidebar-link-number"><Printer size={14} /></span>
                <span>بوستر الدورة (A4)</span>
              </a>
            </div>
          </nav>

          {/* Main Content Area */}
          <main className={`main-content ${sidebarOpen ? "" : "expanded"}`}>
            <div className="content-width-limit">
              {/* ── INTRO SECTION ── */}
              {currentSection === "intro" && (
                <div className="fade-in-section">
                  <div className="hero-card">
                    <div className="hero-overlay-shapes"></div>
                    <span className="hero-card-badge">{content.intro.tag}</span>
                    <h2>{content.intro.title}</h2>
                    <p>{content.intro.description}</p>
                  </div>

                  <div className="feature-grid">
                    {content.intro.cards.map((card, idx) => (
                      <div key={idx} className="feature-card">
                        <div className="feature-card-icon">
                          <BookOpen size={20} />
                        </div>
                        <h3>{card.title}</h3>
                        <p>{card.text}</p>
                      </div>
                    ))}
                  </div>

                  <div className="overview-flow-widget">
                    <h3><Activity size={20} className="color-primary" /> نظرة عامة على المراحل الخمس</h3>

                    <div className="flow-step-list">
                      {content.stages.map((stage) => (
                        <div
                          key={stage.id}
                          role="button"
                          tabIndex={0}
                          className="flow-step-item"
                          onClick={() => goTo(stage.id)}
                          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goTo(stage.id); } }}
                        >
                          <div className="flow-step-item-number">{stage.num}</div>
                          <div className="flow-step-item-content">
                            <h4>{stage.title}</h4>
                            <p>{stage.subtitle}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ textAlign: "center", paddingBottom: "40px" }}>
                    <button
                      className="cta-button"
                      onClick={() => goTo("s1")}
                    >
                      ابدأ الدورة الآن <ArrowLeft size={18} />
                    </button>
                  </div>
                </div>
              )}

              {/* ── PRESENTER SECTION ── */}
              {currentSection === "presenter" && (
                <div className="fade-in-section">
                  <div className="hero-card" style={{ padding: "40px" }}>
                    <div className="hero-overlay-shapes"></div>
                    <span className="hero-card-badge">مقدم الدورة التدريبية</span>
                    <h2>{content.presenter.name}</h2>
                    <p style={{ fontSize: "1.15rem", opacity: 0.95 }}>{content.presenter.jobTitle}</p>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "25px", marginTop: "25px", marginBottom: "40px" }} className="presenter-single-layout">
                    {/* Full-width: Bio */}
                    <div className="info-card" style={{ margin: 0 }}>
                      <h3 style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--primary)" }}>
                        <User size={18} /> نبذة تعريفية
                      </h3>
                      <p style={{ lineHeight: "1.8", margin: 0, fontSize: "0.95rem" }}>
                        {content.presenter.bio}
                      </p>
                    </div>

                    {/* 2-Column Grid: Education & Contact */}
                    <div className="presenter-grid-layout">
                      <div className="info-card" style={{ margin: 0, height: "100%" }}>
                        <h3 style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--primary)" }}>
                          <GraduationCap size={18} /> المؤهل العلمي
                        </h3>
                        <p style={{ margin: 0, fontSize: "0.95rem", fontWeight: "bold" }}>
                          {content.presenter.education}
                        </p>
                      </div>

                      <div className="info-card" style={{ margin: 0, height: "100%" }}>
                        <h3 style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--primary)" }}>
                          <Mail size={18} /> معلومات الاتصال
                        </h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.88rem" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <Mail size={14} className="color-primary" />
                            <a href={`mailto:${content.presenter.contact.email}`} style={{ color: "var(--text-main)", textDecoration: "none" }}>
                              {content.presenter.contact.email}
                            </a>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <Phone size={14} className="color-primary" />
                            <span style={{ direction: "ltr" }}>{content.presenter.contact.phone}</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <MapPin size={14} className="color-primary" />
                            <span>{content.presenter.contact.location}</span>
                          </div>
                          {content.presenter.contact.website && (
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              <Globe size={14} className="color-primary" />
                              <a
                                href={content.presenter.contact.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: "var(--primary)", textDecoration: "none", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "5px" }}
                              >
                                <span>الصفحة الشخصية والسيرة الذاتية</span>
                                <ExternalLink size={12} />
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="stage-footer-nav" style={{ justifyContent: "center", flexWrap: "wrap", gap: "12px" }}>
                    {content.presenter.contact.website && (
                      <a
                        href={content.presenter.contact.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="nav-link-btn"
                        style={{ textDecoration: "none" }}
                      >
                        <Globe size={16} /> زيارة الصفحة الشخصية للمصمم <ExternalLink size={14} />
                      </a>
                    )}
                    <button className="nav-link-btn primary" onClick={() => goTo("s1")}>
                      ابدأ مراحل الدورة الآن <ArrowLeft size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* ── STAGES SECTION ── */}
              {content.stages.map((stage, sIdx) => {
                if (currentSection !== stage.id) return null;
                return (
                  <div key={stage.id} className="fade-in-section">

                    {/* Stage Header */}
                    <div className="stage-main-header">
                      <div className={`stage-badge-large ${stage.id}`}>
                        {stage.num}
                      </div>
                      <div className="stage-header-info">
                        <h2>{stage.title}</h2>
                        <p>{stage.subtitle}</p>
                      </div>
                    </div>

                    {/* Stage Objective */}
                    <div className="info-card">
                      <h3>الهدف من هذه المرحلة</h3>
                      <p>{renderTextWithGlossary(stage.objective)}</p>
                    </div>

                    {/* Stage Tasks */}
                    <div className="info-card">
                      <h3>المهام الرئيسية</h3>
                      <ul>
                        {stage.tasks.map((task, tIdx) => (
                          <li key={tIdx}>
                            {renderTextWithGlossary(task)}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Importance Caution Box */}
                    <div className="caution-alert-box">
                      <AlertTriangle size={24} className="alert-icon" />
                      <div>
                        <div className="alert-label">لماذا هذه المرحلة مهمة وجوهرية؟</div>
                        <p>{renderTextWithGlossary(stage.importance)}</p>
                      </div>
                    </div>



                    {/* Form preview and PDF generator */}
                    <div className="doc-section-wrapper">
                      <h3><FileText size={20} /> السند والنموذج المستندي المعتمد</h3>
                      <div className="document-preview-box">
                        <div className={`doc-preview-banner ${stage.id}`}>
                          <span>{stage.form.title}</span>
                          <span style={{ fontSize: "0.78rem", opacity: 0.9 }}>{stage.form.subTitle}</span>
                        </div>

                        <div className="doc-preview-body">
                          {stage.id === "s1" ? (
                            <div className="modern-stage1-container">
                              {/* Metadata Grid (3 columns, just like PDF but modern cards) */}
                              <div className="doc-fields-grid">
                                {(() => {
                                  const renderFields = [...stage.form.fields];
                                  renderFields.splice(5, 0, null); // insert null at index 5 to keep 3rd col of 2nd row empty
                                  return renderFields.map((f, fIdx) => {
                                    if (f === null) {
                                      return <div key={`empty-${fIdx}`} className="doc-field-item empty-slot" style={{ visibility: "hidden" }}></div>;
                                    }
                                    return (
                                      <div key={fIdx} className="doc-field-item">
                                        <label>{f}</label>
                                        <div className="doc-field-item-line"></div>
                                      </div>
                                    );
                                  });
                                })()}
                                {/* Certificate Number Box */}
                                <div className="doc-field-item primary-accent">
                                  <label style={{ color: "var(--primary)", fontWeight: "bold" }}>رقم الشهادة</label>
                                  <div className="doc-field-item-line" style={{ backgroundColor: "var(--primary)" }}></div>
                                </div>
                              </div>

                              {/* Split Details Section (2 modern columns) */}
                              <div className="modern-split-section">
                                {/* Right Column: Delegation details */}
                                <div className="modern-split-card">
                                  <h4>تفاصيل مندوب الجهة والاستلام</h4>
                                  <div className="modern-field-row">
                                    <span className="label">اسم مندوب الجهة:</span>
                                    <span className="dots">................................</span>
                                    <span className="label">رقم البطاقة الشخصية:</span>
                                    <span className="dots">....................</span>
                                  </div>
                                  <div className="modern-field-row">
                                    <span className="label">توقيع مندوب الجهة:</span>
                                    <span className="dots">..................................................</span>
                                  </div>
                                  <div className="split-statement-box">
                                    أنا الموقع أدناه قد استلمت نتيجة قياس التحليل الإشعاعي للعينات المذكورة بالجدول المبين
                                  </div>
                                  <div className="modern-field-row flex-row">
                                    <div>
                                      <span className="label">اليوم:</span>
                                      <span className="dots">................</span>
                                    </div>
                                    <div>
                                      <span className="label">الموافق:</span>
                                      <span className="dots">..../..../....</span>
                                    </div>
                                    <div>
                                      <span className="label">التوقيع:</span>
                                      <span className="dots">............................</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Left Column: Note details */}
                                <div className="modern-split-card notes-card">
                                  <h4>إجراءات القياس والملاحظات</h4>
                                  <div className="split-statement-box bold-text">
                                    يتم تحضير العينات و اجراء القياسات وفق الإجراءات المتبعة بامر تحليل ..........................................-IM
                                  </div>
                                  <div className="modern-field-row" style={{ marginTop: "8px" }}>
                                    <span className="label">ملاحظات:</span>
                                    <div className="notes-placeholder-lines"></div>
                                  </div>
                                  <div className="modern-field-row flex-row" style={{ marginTop: "12px" }}>
                                    <div>
                                      <span className="label">التاريخ:</span>
                                      <span className="dots">...../...../.....</span>
                                    </div>
                                    <div>
                                      <span className="label">رئيس وحدة القياسات:</span>
                                      <span className="dots">............................</span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Main 12-column Table */}
                              <div className="table-scroll-hint">← اسحب الجدول لليمين أو اليسار للمعاينة →</div>
                              <div className="table-responsive-wrapper" style={{ marginBottom: "20px" }}>
                                <table className="records-table-preview">
                                  <thead>
                                    <tr>
                                      {stage.form.tableColumns.map((col, cIdx) => (
                                        <th
                                          key={cIdx}
                                          className={cIdx === 3 || cIdx === 7 ? "thick-left" : ""}
                                        >
                                          {col}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {stage.form.tableRows.map((row, rIdx) => (
                                      <tr key={rIdx}>
                                        {row.map((cell, cIdx) => (
                                          <td
                                            key={cIdx}
                                            className={cIdx === 3 || cIdx === 7 ? "thick-left" : ""}
                                          >
                                            {cell === "—" ? "" : cell}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>

                              {/* Footer Section */}
                              <div className="modern-footer-section">
                                <div className="modern-split-card">
                                  <div className="modern-field-row">
                                    <span className="label">تاريخ الاستلام:</span>
                                    <span className="dots">.....................</span>
                                    <span className="label">الموافق:</span>
                                    <span className="dots">..../..../....</span>
                                  </div>
                                  <div className="modern-field-row">
                                    <span className="label">المستلم:</span>
                                    <span className="dots">.........................</span>
                                    <span className="label">التوقيع:</span>
                                    <span className="dots">.........................</span>
                                  </div>
                                </div>
                                <div className="modern-split-card">
                                  <div className="modern-field-row">
                                    <span className="label">اسم الاختصاصي:</span>
                                    <span className="dots">....................................</span>
                                  </div>
                                  <div className="modern-field-row">
                                    <span className="label">التوقيع:</span>
                                    <span className="dots">....................................</span>
                                  </div>
                                </div>
                                <div className="modern-split-card">
                                  <div className="modern-field-row">
                                    <span className="label">اسم الاختصاصي:</span>
                                    <span className="dots">....................................</span>
                                  </div>
                                  <div className="modern-field-row">
                                    <span className="label">التوقيع:</span>
                                    <span className="dots">....................................</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <>
                              {stage.form.fields && stage.form.fields.length > 0 && (
                                <div className="doc-fields-grid">
                                  {stage.form.fields.map((f, fIdx) => (
                                    <div key={fIdx} className="doc-field-item">
                                      <label>{f}</label>
                                      <div className="doc-field-item-line"></div>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {stage.form.tableColumns && stage.form.tableColumns.length > 0 && (
                                <>
                                  <div className="table-scroll-hint">← اسحب الجدول لليمين أو اليسار للمعاينة →</div>
                                  <div className="table-responsive-wrapper" style={{ marginBottom: "20px" }}>
                                    <table className="records-table-preview">
                                      <thead>
                                        <tr>
                                          {stage.form.tableColumns.map((col, cIdx) => (
                                            <th key={cIdx}>{col}</th>
                                          ))}
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {stage.form.tableRows.map((row, rIdx) => (
                                          <tr key={rIdx}>
                                            {row.map((cell, cIdx) => (
                                              <td key={cIdx}>{cell}</td>
                                            ))}
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </>
                              )}

                              {stage.form.footer && (
                                <div className="doc-preview-footer">
                                  {stage.form.footer}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                      <button
                        className="pdf-download-btn"
                        onClick={() => downloadRecordPDF(stage)}
                      >
                        <Printer size={16} /> تحميل النموذج كملف PDF للطباعة
                      </button>
                    </div>

                    {/* Stage learned summary */}
                    <div className="info-card" style={{ borderRight: "4px solid var(--secondary)", background: "var(--secondary-glow)" }}>
                      <h3 style={{ color: "var(--secondary)" }}>ما تعلمته في هذه المرحلة</h3>
                      <p>{stage.summary}</p>
                    </div>

                    {/* Self Check Questions */}
                    {stage.quiz && stage.quiz.length > 0 && (
                      <div className="self-check-box">
                        <h3><HelpCircle size={20} /> اختبر فهمك للمرحلة</h3>
                        {stage.quiz.map((q, qIdx) => {
                          const questionKey = `${stage.id}-q${qIdx}`;
                          const selectedOpt = quizAnswers[questionKey];
                          return (
                            <div key={qIdx} className="self-check-question">
                              <p className="question-text">{qIdx + 1}. {q.question}</p>
                              <div className="options-stack">
                                {q.options.map((opt, oIdx) => {
                                  const isSelected = selectedOpt === oIdx;
                                  const hasAnswered = selectedOpt !== undefined;

                                  let btnClass = "";
                                  if (hasAnswered) {
                                    if (opt.correct) {
                                      btnClass = "correct";
                                    } else if (isSelected) {
                                      btnClass = "wrong";
                                    }
                                  }

                                  return (
                                    <button
                                      key={oIdx}
                                      className={`option-click-btn ${btnClass}`}
                                      disabled={hasAnswered}
                                      onClick={() => handleOptionClick(questionKey, oIdx, opt.correct)}
                                    >
                                      {opt.text}
                                    </button>
                                  );
                                })}
                              </div>

                              {selectedOpt !== undefined && (
                                <div className={`quiz-feedback-banner ${q.options[selectedOpt].correct ? "correct-banner" : "wrong-banner"}`}>
                                  <div>
                                    <strong>{q.options[selectedOpt].correct ? "إجابة صحيحة!" : "إجابة خاطئة!"}</strong>
                                    <p style={{ marginTop: "4px" }}>
                                      {q.options[selectedOpt].explanation || q.options.find(o => o.correct).explanation}
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Footer Navigation — RTL-correct directional arrows */}
                    <div className="stage-footer-nav">
                      {sIdx === 0 ? (
                        <button className="nav-link-btn" onClick={() => goTo("intro")}>
                          <ArrowRight size={16} /> العودة للمقدمة
                        </button>
                      ) : (
                        <button className="nav-link-btn" onClick={() => goTo(content.stages[sIdx - 1].id)}>
                          <ArrowRight size={16} /> المرحلة السابقة
                        </button>
                      )}

                      {sIdx === content.stages.length - 1 ? (
                        <button className="nav-link-btn primary" onClick={() => goTo("done")}>
                          إتمام الدورة <ArrowLeft size={16} />
                        </button>
                      ) : (
                        <button className="nav-link-btn primary" onClick={() => goTo(content.stages[sIdx + 1].id)}>
                          المرحلة التالية <ArrowLeft size={16} />
                        </button>
                      )}
                    </div>

                  </div>
                );
              })}

              {/* ── REFERENCES SECTION ── */}
              {currentSection === "references" && (
                <div className="fade-in-section">
                  <div className="hero-card">
                    <div className="hero-overlay-shapes"></div>
                    <span className="hero-card-badge">المراجع المعتمدة</span>
                    <h2>{content.references.title}</h2>
                    <p>{content.references.description}</p>
                  </div>

                  {/* Search & Filter Toolbar */}
                  <div className="refs-toolbar">
                    <div style={{ position: "relative", flex: 1, maxWidth: "360px", display: "flex", alignItems: "center" }}>
                      <Search size={16} style={{ position: "absolute", right: "12px", color: "var(--text-muted)", pointerEvents: "none" }} />
                      <input
                        type="search"
                        className="refs-search-input"
                        style={{ paddingRight: "36px", maxWidth: "100%" }}
                        placeholder="ابحث في المراجع أو الرموز..."
                        value={refSearch}
                        onChange={(e) => setRefSearch(e.target.value)}
                      />
                    </div>
                    <div className="refs-filter-pills">
                      {[
                        { key: "all", label: "الكل" },
                        { key: "pdf", label: "PDF" },
                        { key: "excel", label: "Excel" },
                        { key: "audio", label: "بودكاست" },
                        { key: "video", label: "فيديو" },
                        { key: "image", label: "إنفوجرافيك" }
                      ].map((f) => (
                        <button
                          key={f.key}
                          type="button"
                          className={`filter-pill-btn ${refFilter === f.key ? "active" : ""}`}
                          onClick={() => setRefFilter(f.key)}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="references-grid" style={{ display: "flex", flexDirection: "column", gap: "25px", marginTop: "16px", marginBottom: "40px" }}>
                    {content.references.categories && content.references.categories.length > 0 ? (
                      content.references.categories.map((category, catIdx) => {
                        const IconComponent = {
                          Library: Library,
                          Award: Award,
                          Activity: Activity,
                          BookOpen: BookOpen,
                          FileText: FileText
                        }[category.icon] || BookOpen;

                        const query = refSearch.trim().toLowerCase();
                        const filteredItems = category.items.filter((item) => {
                          const matchesType =
                            refFilter === "all" ||
                            (refFilter === "pdf" && item.pdfUrl) ||
                            (refFilter === "excel" && item.excelUrl) ||
                            (refFilter === "audio" && item.audioUrl) ||
                            (refFilter === "video" && item.videoUrl) ||
                            (refFilter === "image" && item.imageUrl);
                          const matchesQuery =
                            !query ||
                            (item.title && item.title.toLowerCase().includes(query)) ||
                            (item.code && item.code.toLowerCase().includes(query)) ||
                            (item.description && item.description.toLowerCase().includes(query));
                          return matchesType && matchesQuery;
                        });

                        if (filteredItems.length === 0) return null;

                        return (
                          <div key={catIdx} className="info-card" style={{ padding: "24px" }}>
                            <h3 style={{ display: "flex", alignItems: "center", gap: "10px", borderBottom: "2px solid var(--border-subtle)", paddingBottom: "10px", marginBottom: "20px", color: "var(--primary)" }}>
                              <IconComponent size={22} />
                              {category.name}
                            </h3>

                            <div className="references-items-container">
                              {filteredItems.map((item, itemIdx) => (
                                <div key={itemIdx} className="reference-item-card">
                                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
                                    <h4 style={{ margin: 0, fontSize: "1.05rem", fontWeight: "bold", color: "var(--text-main)" }}>
                                      {item.title}
                                    </h4>
                                    <span className="hero-card-badge" style={{ margin: 0, background: "var(--primary-glow)", color: "var(--primary)", border: "1px solid var(--primary)", fontFamily: "var(--font-mono)" }}>
                                      {item.code}
                                    </span>
                                  </div>

                                  <p style={{ color: "var(--text-muted)", fontSize: "0.92rem", lineHeight: "1.6", marginBottom: "12px" }}>
                                    {item.description}
                                  </p>

                                  <div style={{ background: "var(--secondary-glow)", borderRight: "3px solid var(--secondary)", padding: "12px", borderRadius: "var(--radius-sm)", marginBottom: "15px" }}>
                                    <strong style={{ color: "var(--secondary)", fontSize: "0.86rem", display: "block", marginBottom: "4px" }}>
                                      الارتباط بالدورة المستندية للمختبر:
                                    </strong>
                                    <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-main)", lineHeight: "1.5" }}>
                                      {item.relevance}
                                    </p>
                                  </div>

                                  <div>
                                    <strong style={{ color: "var(--primary)", fontSize: "0.86rem", display: "block", marginBottom: "8px" }}>
                                      أهم محتويات المرجع المتضمنة بالدورة:
                                    </strong>
                                    <ul style={{ paddingRight: "20px", margin: 0, display: "flex", flexDirection: "column", gap: "6px" }}>
                                      {item.keyPoints.map((point, ptIdx) => (
                                        <li key={ptIdx} style={{ fontSize: "0.86rem", color: "var(--text-muted)", listStyleType: "square" }}>
                                          {point}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  {(item.pdfUrl || item.excelUrl || item.audioUrl || item.imageUrl || item.videoUrl) && (
                                    <div style={{ marginTop: "15px", paddingTop: "15px", borderTop: "1px dashed var(--border-subtle)", display: "flex", flexDirection: "column", gap: "15px" }}>
                                      {item.imageUrl && (
                                        <div className="infographic-preview-container" style={{ position: "relative", overflow: "hidden", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", background: "var(--bg-alt)", padding: "10px", width: "100%" }}>
                                          <img
                                            src={item.imageUrl}
                                            alt={item.title}
                                            onClick={() => setLightboxItem({ src: item.imageUrl, title: item.title })}
                                            style={{ width: "100%", height: "auto", borderRadius: "var(--radius-sm)", display: "block", cursor: "zoom-in" }}
                                          />
                                          <div style={{ marginTop: "10px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
                                            <a
                                              href={item.imageUrl}
                                              download={item.imageUrl.split("/").pop() || "infographic.png"}
                                              className="pdf-download-btn"
                                              style={{ margin: 0, padding: "8px 16px", fontSize: "0.85rem", display: "inline-flex", alignItems: "center", gap: "8px", textDecoration: "none", width: "auto" }}
                                            >
                                              <Download size={16} /> تحميل الصورة بدقة عالية
                                            </a>
                                            <button
                                              type="button"
                                              onClick={() => setLightboxItem({ src: item.imageUrl, title: item.title })}
                                              className="pdf-download-btn btn-ghost"
                                              style={{ margin: 0, padding: "8px 16px", fontSize: "0.85rem", display: "inline-flex", alignItems: "center", gap: "8px", width: "auto" }}
                                            >
                                              <Maximize2 size={16} /> عرض بحجمها الكامل
                                            </button>
                                          </div>
                                        </div>
                                      )}

                                      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "stretch", width: "100%" }}>
                                        {item.pdfUrl && (
                                          <a
                                            href={item.pdfUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="pdf-download-btn"
                                            style={{ margin: 0, padding: "9px 16px", fontSize: "0.85rem", display: "inline-flex", alignItems: "center", gap: "8px", textDecoration: "none", width: "auto" }}
                                          >
                                            <FileText size={16} />
                                            تحميل / عرض مرجع PDF
                                          </a>
                                        )}

                                        {item.excelUrl && (
                                          <a
                                            href={item.excelUrl}
                                            download
                                            className="pdf-download-btn btn-excel"
                                            style={{ margin: 0, padding: "9px 16px", fontSize: "0.85rem", display: "inline-flex", alignItems: "center", gap: "8px", textDecoration: "none", width: "auto" }}
                                          >
                                            <FileSpreadsheet size={16} />
                                            تحميل ملف Excel
                                          </a>
                                        )}

                                        {item.audioUrl && (
                                          <div className="media-player-card">
                                            <span className="media-player-label">
                                              <Headphones size={15} className="color-primary" /> ملخص صوتي للمرجع
                                            </span>
                                            <audio
                                              src={item.audioUrl}
                                              controls
                                              preload="metadata"
                                              style={{ width: "100%", height: "38px" }}
                                            />
                                          </div>
                                        )}

                                        {item.videoUrl && (
                                          <div className="media-player-card" style={{ maxWidth: "520px" }}>
                                            <span className="media-player-label">
                                              <Video size={15} className="color-primary" /> الشرح المرئي للمرجع
                                            </span>
                                            <video
                                              src={item.videoUrl}
                                              controls
                                              preload="metadata"
                                              style={{ width: "100%", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-subtle)" }}
                                            />
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="info-card" style={{ textAlign: "center", padding: "40px 20px", background: "var(--surface-card)", border: "1px dashed var(--border-subtle)", borderRadius: "var(--radius-md)" }}>
                        <Library size={48} style={{ color: "var(--primary)", opacity: 0.7, margin: "0 auto 15px" }} />
                        <h4 style={{ margin: "0 0 8px 0", fontSize: "1.15rem", fontWeight: "bold", color: "var(--text-main)" }}>قريباً...</h4>
                        <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--text-muted)", lineHeight: "1.5" }}>سيتم إضافة المراجع والمصادر التعليمية وربط ملفاتها قريباً.</p>
                      </div>
                    )}
                  </div>

                  <div className="stage-footer-nav" style={{ justifyContent: "center", gap: "20px" }}>
                    <button className="nav-link-btn" onClick={() => goTo("intro")}>
                      <Home size={16} /> العودة للمقدمة
                    </button>
                    <button className="nav-link-btn primary" onClick={() => goTo("s1")}>
                      بدء مراحل الدورة <ArrowLeft size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* ── DONE / COMPLETION SECTION ── */}
              {currentSection === "done" && (
                <div className="fade-in-section">
                  <div className="completion-hero-card">
                    <div>
                      <span className="hero-card-badge" style={{ background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.28)", color: "#fff" }}>
                        ملخص الإتمام والتقييم
                      </span>
                      <h2>تهانينا على إتمام الدورة المستندية</h2>
                      <p>
                        لقد استعرضت المراحل الخمس الكاملة لدورة العينات وفق متطلبات الجودة والتتبع المعتمدة. يمكنك طباعة البوستر المرجعي أو مراجعة أي مرحلة مباشرةً من الجدول أدناه.
                      </p>
                    </div>
                    <div className="completion-score-box">
                      <div className="completion-score-value">
                        {totalQuizQuestions > 0 ? `${Math.round((score / totalQuizQuestions) * 100)}%` : "100%"}
                      </div>
                      <div className="completion-score-label">
                        الاختبار: {score} / {totalQuizQuestions}
                      </div>
                    </div>
                  </div>

                  {/* Summary table of all 5 stages */}
                  <table className="completion-table-widget">
                    <thead>
                      <tr>
                        <th>المرحلة</th>
                        <th>الهدف الأساسي</th>
                        <th>المستند الرئيسي</th>
                      </tr>
                    </thead>
                    <tbody>
                      {content.stages.map((stage) => (
                        <tr key={stage.id}>
                          <td className="table-stage-name">{stage.title}</td>
                          <td>{stage.objective}</td>
                          <td style={{ fontWeight: 600 }}>{stage.form.title}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="stage-footer-nav" style={{ justifyContent: "center", gap: "16px", flexWrap: "wrap" }}>
                    <button className="nav-link-btn" onClick={() => goTo("intro")}>
                      <Home size={16} /> العودة إلى البداية
                    </button>
                    <a
                      href="/poster.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nav-link-btn"
                      style={{ textDecoration: "none" }}
                    >
                      <Printer size={16} /> فتح بوستر A4
                    </a>
                    <button className="nav-link-btn primary" onClick={() => goTo("s1")}>
                      مراجعة المرحلة الأولى <ArrowLeft size={16} />
                    </button>
                  </div>
                </div>
              )}

            </div>
          </main>
        </>
      )}

      {/* Mobile & Tablet 5-Tab Bottom Navigation */}
      {currentSection !== "login" && isLaunched && (
        <nav className="mobile-nav-bar" aria-label="التنقل السريع">
          <div className="mobile-nav-inner">
            <button
              type="button"
              className={`mobile-nav-btn ${currentSection === "intro" ? "active" : ""}`}
              onClick={() => goTo("intro")}
            >
              <div className="mobile-nav-icon-circle"><Home size={16} /></div>
              <span>المقدمة</span>
            </button>

            <button
              type="button"
              className={`mobile-nav-btn ${content.stages.some((s) => s.id === currentSection) ? "active" : ""}`}
              onClick={() => setStagesDrawerOpen(true)}
            >
              <div className="mobile-nav-icon-circle"><Layers size={16} /></div>
              <span>المراحل</span>
            </button>

            <button
              type="button"
              className={`mobile-nav-btn ${currentSection === "references" ? "active" : ""}`}
              onClick={() => goTo("references")}
            >
              <div className="mobile-nav-icon-circle"><Library size={16} /></div>
              <span>المراجع</span>
            </button>

            <button
              type="button"
              className={`mobile-nav-btn ${currentSection === "presenter" ? "active" : ""}`}
              onClick={() => goTo("presenter")}
            >
              <div className="mobile-nav-icon-circle"><User size={16} /></div>
              <span>المقدم</span>
            </button>

            <button
              type="button"
              className={`mobile-nav-btn ${currentSection === "done" ? "active" : ""}`}
              onClick={() => goTo("done")}
            >
              <div className="mobile-nav-icon-circle"><Award size={16} /></div>
              <span>الإتمام</span>
            </button>
          </div>
        </nav>
      )}

      {/* Stages Drawer Sheet (Mobile & Tablet) */}
      {stagesDrawerOpen && (
        <div
          className="stages-drawer-backdrop"
          onClick={() => setStagesDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="اختيار المرحلة"
        >
          <div className="stages-drawer-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="stages-drawer-header">
              <span>المراحل الخمس للدورة المستندية</span>
              <button
                type="button"
                className="action-icon-btn"
                onClick={() => setStagesDrawerOpen(false)}
                aria-label="إغلاق"
              >
                <X size={18} />
              </button>
            </div>
            {content.stages.map((stage) => {
              const isCompleted = completedStages.has(stage.id);
              const isActive = currentSection === stage.id;
              return (
                <button
                  type="button"
                  key={stage.id}
                  className={`drawer-stage-btn ${isActive ? "active" : ""}`}
                  onClick={() => {
                    goTo(stage.id);
                    setStagesDrawerOpen(false);
                  }}
                >
                  <span className="drawer-stage-num">
                    {isCompleted ? <Check size={14} strokeWidth={3} /> : stage.num}
                  </span>
                  <span>{stage.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* In-App Infographic Lightbox Modal */}
      {lightboxItem && (
        <div
          className="lightbox-backdrop"
          onClick={() => setLightboxItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
        >
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-header">
              <span>{lightboxItem.title}</span>
              <button
                type="button"
                className="action-icon-btn"
                onClick={() => setLightboxItem(null)}
                aria-label="إغلاق المعاينة"
              >
                <X size={18} />
              </button>
            </div>
            <img src={lightboxItem.src} alt={lightboxItem.title} />
          </div>
        </div>
      )}
    </div>
  );
}
