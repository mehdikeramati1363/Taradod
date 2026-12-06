import { useState } from "react";

import {
  LayoutDashboard,
  Users,
  UserRound,
  CarFront,
  Settings,
  FileText,
  Eye,
  ChevronDown,
  LogOut,
  Plane,
  ShieldCheck,
  Search,
  X,
  LoaderCircle,
  UserSearch,
} from "lucide-react";

export default function Sidebar({
  activeSection = "persons",
  onNavigate,
  onLogout,

  // جست‌وجوی اشخاص
  personSearchType = "national_code",
  setPersonSearchType,
  personSearchValue = "",
  setPersonSearchValue,
  onPersonSearch,
  personSearchLoading = false,
  personSearchError = "",
  personSearchResults = [],
  onOpenSearchPerson,
  onClearPersonSearch,
}) {
  const [showViewMenu, setShowViewMenu] = useState(true);
  const [showSearchMenu, setShowSearchMenu] = useState(true);
// const [personSearchValue, setPersonSearchValue] = useState(""); 
  const viewItems = [
    {
      id: "persons",
      title: "مدیریت پرسنل",
      subtitle: "مشاهده اطلاعات اشخاص",
      icon: UserRound,
    },
    {
      id: "vehicles",
      title: "مدیریت خودروها",
      subtitle: "مشاهده خودروهای ثبت‌شده",
      icon: CarFront,
    },
    {
      id: "equipments",
      title: "مدیریت تجهیزات",
      subtitle: "مشاهده تجهیزات ثبت‌شده",
      icon: Settings,
    },
    {
      id: "documents",
      title: "مدیریت مدارک",
      subtitle: "مشاهده اسناد و مدارک",
      icon: FileText,
    },
  ];

  const isActive = (id) => activeSection === id;

  const getPersonName = (person) => {
    return (
      [
        person.firstname || person.first_name,
        person.lastname || person.last_name,
      ]
        .filter(Boolean)
        .join(" ") || "بدون نام"
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!personSearchLoading) {
      onPersonSearch?.();
    }
  };

  return (
    <aside
      dir="rtl"
      className="
                fixed right-0 top-0 z-40
                w-72 h-screen
                flex flex-col
                bg-gradient-to-b
                from-slate-950 via-blue-950 to-slate-900
                text-white
                shadow-2xl
                border-l border-white/10
            "
    >
      {/* سربرگ */}

      <div className="px-5 pt-7 pb-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div
            className="
                        w-12 h-12 rounded-2xl
                        bg-gradient-to-br from-cyan-400 to-blue-600
                        flex items-center justify-center
                        shadow-lg shadow-cyan-500/20
                    "
          >
            <Plane size={27} className="text-white" />
          </div>

          <div>
            <h1 className="font-black text-lg">سامانه ثبت و مدیریت تردد</h1>

            <p className="text-xs text-blue-200 mt-1">فرودگاه بین‌المللی کیش</p>
          </div>
        </div>

        <div
          className="
                    mt-5 flex items-center gap-2
                    rounded-xl bg-white/5
                    border border-white/10
                    px-3 py-2.5
                "
        >
          <ShieldCheck size={17} className="text-cyan-400" />

          <span className="text-xs text-blue-100">سامانه کنترل دسترسی</span>

          <span
            className="
                        mr-auto w-2 h-2 rounded-full
                        bg-emerald-400
                    "
          />
        </div>
      </div>

      {/* منو */}

      <nav className="flex-1 overflow-y-auto px-4 py-6">
        <p
          className="
                    text-[11px] font-bold
                    text-blue-300/70
                    px-3 mb-3
                "
        >
          منوی اصلی
        </p>

        {/* داشبورد */}

        <button
          type="button"
          onClick={() => onNavigate?.("dashboard")}
          className={`
                        w-full flex items-center gap-3
                        px-4 py-3.5 mb-2
                        rounded-xl transition-all duration-200
                        ${
                          isActive("dashboard")
                            ? "bg-cyan-500 text-white shadow-lg shadow-cyan-900/30"
                            : "text-blue-100 hover:bg-white/10"
                        }
                    `}
        >
          <LayoutDashboard size={21} />

          <span className="font-semibold text-sm">داشبورد</span>
        </button>

        {/* عنوان مشاهده */}

        <button
          type="button"
          onClick={() => setShowViewMenu(!showViewMenu)}
          className="
                        w-full flex items-center justify-between
                        px-4 py-3.5 mt-2
                        rounded-xl
                        text-blue-100
                        hover:bg-white/10
                        transition
                    "
        >
          <span className="flex items-center gap-3">
            <Eye size={21} />

            <span className="font-semibold text-sm">مشاهده اطلاعات</span>
          </span>

          <ChevronDown
            size={18}
            className={`
                            transition-transform duration-300
                            ${showViewMenu ? "rotate-180" : ""}
                        `}
          />
        </button>

        {/* زیرمنوی مشاهده */}

        <div
          className={`
                        grid transition-all duration-300
                        ${
                          showViewMenu
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        }
                    `}
        >
          <div className="overflow-hidden">
            <div
              className="
                            mr-5 mt-2 pr-3
                            border-r border-cyan-500/40
                            space-y-2
                        "
            >
              {viewItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate?.(item.id)}
                    className={`
                                            group w-full
                                            flex items-center gap-3
                                            p-3 rounded-xl
                                            text-right
                                            transition-all duration-200
                                            ${
                                              active
                                                ? "bg-gradient-to-l from-cyan-500/25 to-blue-500/20 border border-cyan-400/30 text-white"
                                                : "text-blue-200 hover:bg-white/10 hover:text-white border border-transparent"
                                            }
                                        `}
                  >
                    <div
                      className={`
                                            w-9 h-9 rounded-lg
                                            flex items-center justify-center
                                            transition
                                            ${
                                              active
                                                ? "bg-cyan-500 text-white"
                                                : "bg-white/5 text-cyan-300 group-hover:bg-white/15"
                                            }
                                        `}
                    >
                      <Icon size={19} />
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-bold">{item.title}</p>

                      <p
                        className={`
                                                text-[10px] mt-1
                                                ${active ? "text-cyan-200" : "text-blue-300/60"}
                                            `}
                      >
                        {item.subtitle}
                      </p>
                    </div>

                    {active && (
                      <span
                        className="
                                                w-1.5 h-7 rounded-full
                                                bg-cyan-400
                                            "
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* جست‌وجوی اشخاص */}

        <div className="mt-5">
          <button
            type="button"
            onClick={() => setShowSearchMenu(!showSearchMenu)}
            className="
                            w-full flex items-center justify-between
                            px-4 py-3.5
                            rounded-xl
                            text-blue-100
                            hover:bg-white/10
                            transition
                        "
          >
            <span className="flex items-center gap-3">
              <UserSearch size={21} />

              <span className="font-semibold text-sm">جست‌وجوی اشخاص</span>
            </span>

            <ChevronDown
              size={18}
              className={`
                                transition-transform duration-300
                                ${showSearchMenu ? "rotate-180" : ""}
                            `}
            />
          </button>

          <div
            className={`
                            grid transition-all duration-300
                            ${
                              showSearchMenu
                                ? "grid-rows-[1fr] opacity-100"
                                : "grid-rows-[0fr] opacity-0"
                            }
                        `}
          >
            <div className="overflow-hidden">
              <div
                className="
                                mt-2 mx-2 p-3
                                rounded-xl
                                bg-white/5
                                border border-white/10
                            "
              >
                <p className="text-[11px] text-blue-200 mb-3">
                  جست‌وجو در محدوده دسترسی شما
                </p>

                <form onSubmit={handleSubmit}>
                  <select
                    value={personSearchType}
                    onChange={(e) => setPersonSearchType?.(e.target.value)}
                    className="
                                            w-full rounded-lg
                                            bg-slate-900
                                            border border-white/10
                                            px-3 py-2.5
                                            text-xs text-white
                                            outline-none
                                            focus:border-cyan-400
                                        "
                  >
                    <option value="national_code">جست‌وجو با کد ملی</option>

                    <option value="group_uuid">جست‌وجو با شناسه گروه</option>
                  </select>

                  <div
                    className="
                                        flex items-center gap-2
                                        mt-3 rounded-lg
                                        bg-slate-900
                                        border border-white/10
                                        px-3
                                    "
                  >
                    <Search size={16} className="text-blue-300 shrink-0" />

                    <input
                      type="text"
                      value={personSearchValue ?? ""}
                      onChange={(e) => {
                        console.log("Typed:", e.target.value);
                        setPersonSearchValue(e.target.value);
                      }}
                      placeholder={
                        personSearchType === "national_code"
                          ? "کد ملی ۱۰ رقمی"
                          : "شناسه گروه"
                      }
                      className="w-full min-w-0 py-3 bg-transparent text-xs text-white placeholder:text-blue-300/50 outline-none"
                      dir="rtl"
                    />

                    {personSearchValue && (
                      <button
                        type="button"
                        onClick={() => onClearPersonSearch?.()}
                        className="text-blue-300 hover:text-white"
                        title="پاک کردن"
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={personSearchLoading}
                    className="
                                            mt-3 w-full
                                            flex items-center justify-center gap-2
                                            rounded-lg
                                            bg-cyan-600
                                            hover:bg-cyan-500
                                            disabled:opacity-50
                                            px-3 py-2.5
                                            text-xs font-bold
                                            transition
                                        "
                  >
                    {personSearchLoading ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Search size={16} />
                    )}

                    {personSearchLoading ? "در حال جست‌وجو..." : "جست‌وجو"}
                  </button>
                </form>

                {/* خطای جست‌وجو */}

                {personSearchError && (
                  <div
                    className="
                                        mt-3 p-2.5
                                        rounded-lg
                                        bg-red-500/10
                                        border border-red-400/20
                                        text-red-200
                                        text-[11px]
                                        leading-6
                                    "
                  >
                    {personSearchError}
                  </div>
                )}

                {/* نتایج */}

                {personSearchResults.length > 0 && (
                  <div className="mt-4">
                    <div
                      className="
                                            flex items-center justify-between
                                            mb-2 text-[11px]
                                        "
                    >
                      <span className="text-blue-200">نتایج مجاز</span>

                      <span
                        className="
                                                bg-cyan-500/20
                                                text-cyan-200
                                                px-2 py-1
                                                rounded-md
                                            "
                      >
                        {personSearchResults.length}
                      </span>
                    </div>

                    <div
                      className="
                                            space-y-2
                                            max-h-64
                                            overflow-y-auto
                                        "
                    >
                      {personSearchResults.map((person, index) => (
                        <button
                          key={person.id ?? index}
                          type="button"
                          onClick={() => onOpenSearchPerson?.(person)}
                          className="
                                                        w-full text-right
                                                        p-3 rounded-lg
                                                        bg-white/5
                                                        border border-white/10
                                                        hover:bg-cyan-500/15
                                                        hover:border-cyan-400/30
                                                        transition
                                                    "
                        >
                          <div
                            className="
                                                        flex items-center gap-2
                                                    "
                          >
                            <div
                              className="
                                                            w-8 h-8 rounded-full
                                                            bg-cyan-500/20
                                                            flex items-center justify-center
                                                            text-cyan-300
                                                        "
                            >
                              <UserRound size={16} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p
                                className="
                                                                text-xs font-bold
                                                                text-white truncate
                                                            "
                              >
                                {getPersonName(person)}
                              </p>

                              <p
                                className="
                                                                text-[10px]
                                                                text-blue-300 mt-1
                                                            "
                              >
                                کد ملی: {person.national_code || "-"}
                              </p>
                            </div>
                          </div>

                          {person.group_uuid && (
                            <p
                              className="
                                                            mt-2 text-[9px]
                                                            text-blue-300/70
                                                            truncate
                                                        "
                            >
                              گروه: {person.group_uuid}
                            </p>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* پایین سایدبار */}

      <div className="p-4 border-t border-white/10">
        <div
          className="
                    rounded-xl p-3 mb-3
                    bg-white/5 border border-white/10
                "
        >
          <div className="flex items-center gap-2">
            <div
              className="
                            w-9 h-9 rounded-full
                            bg-blue-500/20
                            flex items-center justify-center
                        "
            >
              <Users size={18} className="text-cyan-300" />
            </div>

            <div>
              <p className="text-sm font-bold">پنل عمومی</p>

              <p className="text-[10px] text-blue-300">نسخه ۱.۰ سامانه</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="
                        w-full flex items-center gap-3
                        px-4 py-3 rounded-xl
                        text-red-300
                        hover:bg-red-500/15
                        hover:text-red-200
                        transition
                    "
        >
          <LogOut size={20} />

          <span className="text-sm font-bold">خروج از سامانه</span>
        </button>
      </div>
    </aside>
  );
}
