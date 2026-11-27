import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRef } from "react";
import api from "../services/api";

import Sidebar from "../components/Sidebar";
import {
    Eye,
    Pencil,
    Trash2,
    Printer,
    FileText
} from "lucide-react";
export default function Home() {
   const navigate = useNavigate();

const [persons, setPersons] = useState([]);

const [pagination, setPagination] = useState({
    page: 1,
    limit: 1,
    total: 0,
    totalPages: 1
});

  


//======================= جل.گیری از ورود بدون لاگین

// const navigate = useNavigate();


useEffect(() => {

    const token = localStorage.getItem("token");

    if (!token) {
        navigate("/");
        return;
    }

    loadPersons();

}, []);

//==========================
  
const loadPersons = async () => {

  console.log(persons);
    try {

        const res = await api.get("/persons");

        console.log("Response =", res.data);
console.log("Persons =", res.data.data);
console.log("IsArray =", Array.isArray(res.data.data));

        setPersons(res.data.data);

    } catch (error) {

        console.log(error);

    }

};
  const handleView = (person) => {
    console.log("VIEW", person);
  };

  const handleEdit = (person) => {
    console.log("EDIT", person);
  };

  const handleDelete = async (id) => {
    if (!confirm("حذف شود؟")) return;

    try {
     await api.delete(`/persons/${id}`);

setPersons(prev =>
    prev.filter(person => person.id !== id)
);
    } 
    catch (error) {
      console.log(error);
    }
  };

  
  //========================خروج یا logout
const logout = () => {

    localStorage.clear();
alert('sign out');
    navigate("/");
    

};

  //=======================

  return (
    <div
      className="
         min-h-screen
        bg-cover
        bg-center
        bg-fixed
        p-6
        "
      dir="rtl"

      
    >
      {/* Sidebar */}

      <Sidebar />

      {/* Main Content */}

      <main
        className=" justify-center
            md:mr-64
           w-[calc(100%-18rem)]
            p-4
            "
      >
        {/* Header */}

        <div
          className="
               bg-gradient-to-l
from-blue-900
to-blue-600
text-white
rounded-2xl
p-4
sm:p-6
mb-6
shadow-xl
text-center
w-full
sm:max-w-md
md:max-w-lg
mx-auto

                "
        >
          <h1 className="text-3xl font-bold">داشبورد مدیریت پرسنل</h1>

          <p className="mt-2 text-blue-100 items-center">
            سامانه مدیریت تردد فرودگاه
          </p>
        </div>

        {/* Statistics */}

        <div
          className="
                grid
                grid-cols-1
                md:grid-cols-4
                gap-5
                mb-6
                "
        >
          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-gray-500">تعداد پرسنل</p>

            <h2 className="text-3xl font-bold text-blue-700">
              {persons.length}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-gray-500">مدارک</p>

            <h2 className="text-3xl font-bold text-green-600">
              {persons.reduce((sum, p) => sum + (p.documents?.length || 0), 0)}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-gray-500">خودرو</p>

            <h2 className="text-3xl font-bold text-orange-600">0</h2>
          </div>
{/* دکمه خروج */}
<button
    onClick={logout}
    className="bg-red-600 text-white px-4 py-2 rounded-lg"
>
    خروج
</button>


          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-gray-500">وضعیت</p>

            <h2 className="text-xl font-bold text-green-600">فعال</h2>
          </div>
        </div>

        {/* Table */}

        <div
          className="
                bg-white
                rounded-2xl
                shadow-xl
                overflow-hidden
                "
        >
          <div
            className="
                    p-5
                    border-b
                    flex
                    justify-between
                    items-center
                    justify-center
                    "
          >
            <h2 className="text-xl font-bold justify-center ">لیست پرسنل</h2>
            <p>   </p>

            <button
              className="
              w-full
                        bg-blue-600
                        text-white
                        px-5
                        py-2
                        rounded-lg
                        mr-4
                        "
            >
              + ثبت پرسنل
            </button>
          </div>

<div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
   
  <table className="w-full text-right">
   <thead
  className="
    bg-gradient-to-l
    from-slate-900
    to-blue-900
    text-white
    uppercase
    text-sm
    tracking-wide
  "
>
  <tr>
      <th className="w-16 text-center">ردیف</th>
    <th className="px-4 py-4 text-center font-semibold">عکس</th>
    <th className="px-4 py-4 text-center font-semibold">نام</th>
    <th className="px-4 py-4 text-center font-semibold">نام خانوادگی</th>
    <th className="px-4 py-4 text-center font-semibold">کد ملی</th>
    <th className="px-4 py-4 text-center font-semibold">محل کار</th>
    <th className="px-4 py-4 text-center font-semibold">محل سکونت</th>
    <th className="px-4 py-4 text-center font-semibold">مدارک</th>
    <th className="px-4 py-4 text-center font-semibold w-56">عملیات</th>
  </tr>
</thead>

    <tbody className="divide-y divide-slate-100">
      {persons.map((person, index) => (
        <tr
          key={person.id}
          className={`
          ${index % 2 === 0 ? "bg-white" : "bg-slate-50"}
          hover:bg-blue-50
          transition
          `}
        >
            <td className="font-[Vazirmatn]  text-center font-semibold text-slate-600 ">
    {index + 1+'-'}
</td>
          <td className="p-3 text-center">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold mx-auto text-sm">
              {person.firstname?.charAt(0)}
            </div>
          </td>
          <td className="p-3 font-medium text-slate-800">{person.firstname}</td>
          <td className="p-3 text-slate-600">{person.lastname}</td>
          <td className="p-3 text-slate-600">{person.national_code}</td>
          <td className="p-3 text-slate-600">{person.workplace || "-"}</td>
          <td className="p-3 text-slate-600">{person.residence}</td>
          <td className="p-3 text-center">
            <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-medium">
              {person.documents?.length || 0}
            </span>
          </td>
          <td className="p-3">
            <div className="flex justify-center items-center gap-1.5">
              <button
                onClick={() => handleView(person)}
                className="w-8 h-8 flex items-center justify-center bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition"
              >
                  <Eye size={22} />
              </button>
              <button
                onClick={() => handleEdit(person)}
                className="w-8 h-8 flex items-center justify-center bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition"
              >
                   <Pencil size={22} />
              </button>
              <button
                onClick={() => handleDelete(person.id)}
                className="w-8 h-8 flex items-center justify-center bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
              >
               <Trash2 size={22} />
              </button>
              <button
              onClick={() => handleView(person)}
                className="w-8 h-8 flex items-center justify-center bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition"
              >
                
 <FileText size={22} />

              </button>
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
 
</div>




        </div>
      </main>
    </div>
  );
}
