import { useState, useEffect } from "react";

import PersonalInfo from "./components/PersonalInfo";
// import VehicleInfo from "./components/VehicleInfo";
import DocumentsUpload from "./components/DocumentsUpload";
import EquipmentList from "./components/EquipmentList";
import VehicleInfo from "./components/VehicleInfo";

import api from "./services/api";


function App() {


  const [files, setFiles] = useState([]);

  const [items, setItems] = useState([]);

  const [birthDate, setBirthDate] = useState(null);

  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState([]);
   const [persons,setPersons] = useState([]);
  const [form, setForm] = useState({

    firstname:"",
    lastname:"",
    fathername:"",
    national_code:"",
    nationality:"",
    religion:"",
    education:"",
    birth_date:"",

    address:"",
    postal_code:"",
    workplace:""

  });





  const handleChange = (e)=>{


    setForm(prev=>({

      ...prev,

      [e.target.name]:e.target.value

    }));

  };





  // تاریخ تولد شمسی

  useEffect(()=>{


    if(birthDate){


      setForm(prev=>({

        ...prev,

        birth_date:
        birthDate.format("YYYY/MM/DD")

      }));


    }


  },[birthDate]);

  //افرودن شخص

const addPerson=()=>{

setPersons(prev=>[
...prev,
{
 firstname:"",
 lastname:"",
 fathername:"",
 national_code:"",
 nationality:"",
 religion:"",
 education:"",
 postal_code:"",
 workplace:"",
 birth_date:"",
 photo: null   // عکس

}
]);

};

const updatePerson = (index, field, value) => {
  setPersons(prev =>
    prev.map((p, i) =>
      i === index
        ? { ...p, [field]: value }
        : p
    )
  );
};

 const removePerson = (index)=>{

    setPersons(prev =>
        prev.filter((_,i)=>i !== index)
    );

}; 


//افزودن ماشن
const addVehicle = ()=>{

    setVehicles(prev=>[

        ...prev,

        {
            car_type:"",
            plate:"",
            chassis:"",
            color:"",
            model:""
        }

    ]);

};

const removeVehicle = (index)=>{

    setVehicles(prev=>

        prev.filter((_,i)=>i !== index)

    );

};
//اضفه نمئدن شخص 



//حذف نمودن شخص 





  // افزودن تجهیزات

  const addItem=()=>{


    setItems(prev=>[

      ...prev,

      {

        title:"",
        quantity:"",
        description:""

      }

    ]);


  };



//پایان تجهیزات

//حذف تجهیزات
const removeItem = (index) => {

    setItems(prev =>
        prev.filter((_, i) => i !== index)
    );

}; 
//اپدیت پرسنل 



  const saveRequest = async(e)=>{


    e.preventDefault();


    try{


      setLoading(true);



      const data = new FormData();

//ارسال دیتا به صورت 

persons.forEach((person,index)=>{

    data.append(`persons[${index}][firstname]`,person.firstname);
    data.append(`persons[${index}][lastname]`,person.lastname);
    data.append(`persons[${index}][fathername]`,person.fathername);
    data.append(`persons[${index}][national_code]`,person.national_code);
    data.append(`persons[${index}][nationality]`,person.nationality);
    data.append(`persons[${index}][religion]`,person.religion);
    data.append(`persons[${index}][education]`,person.education);
    data.append(`persons[${index}][postal_code]`,person.postal_code);
    data.append(`persons[${index}][workplace]`,person.workplace);
    data.append(`persons[${index}][birth_date]`,person.birth_date || "");

    if(person.photo){
        data.append(
            `persons[${index}][photo]`,
            person.photo
        );
    }

});
  // ثبت درخواست


  Object.entries(form).forEach(([key,value])=>{
    data.append(key,value ?? "");
});

data.append(
    "vehicles",
    JSON.stringify(vehicles)
);

/* 
data.append(
    "persons",
    JSON.stringify(persons)
); */


      // فایل مدارک

      files.forEach(file=>{


        data.append(
          "documents",
          file
        );


      });






      // تجهیزات

      data.append(

        "equipment",

        JSON.stringify(items)

      );







      const response = await api.post(

        "/applicants",

        data,

        {

          headers:{

            "Content-Type":
            "multipart/form-data"

          }

        }

      );




      console.log(response.data);



      alert(
        "✅ درخواست تردد با موفقیت ثبت شد"
      );





      // پاک کردن فرم در صورت موفقیت

      setFiles([]);

      setItems([]);




    }

    catch(error){


   console.log(error);

    if (error.response) {

        console.log("STATUS:", error.response.status);
        console.log("DATA:", error.response.data);



      alert(

        "❌ خطا در ثبت درخواست"

      );


    }

    finally{


      setLoading(false);


    }


  };
  return (



    <div

      dir="rtl"

      className="
 min-h-screen
relative
overflow-hidden
bg-[linear-gradient(180deg,#dff6ff_0%,#bfe8ff_20%,#8ed9ff_45%,#4fb7e8_70%,#1d84c6_100%)]
before:content-['']
before:absolute
before:inset-0
before:bg-[radial-gradient(circle_at_20%_30%,rgba(255,255,255,.30),transparent_18%),radial-gradient(circle_at_75%_20%,rgba(255,255,255,.18),transparent_22%),repeating-radial-gradient(ellipse_at_center,rgba(255,255,255,.06)_0px,rgba(255,255,255,.06)_2px,transparent_2px,transparent_28px)]
before:opacity-80
      "
    >
      <form

        onSubmit={saveRequest}

        className="
        
relative
z-10
max-w-7xl
mx-auto
mt-6
bg-white/90
backdrop-blur-xl
rounded-3xl
shadow-2xl
overflow-hidden
        "
      >
        {/* Header */}


        <div

          className="
         relative
overflow-hidden
bg-linear-to-r
from-[#031B4E]
via-[#0B3D91]
to-[#0EA5E9]
text-white

rounded-t-3xl
shadow-2xl
">

    {/* افکت نور */}
    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_20%_20%,white,transparent_25%),radial-gradient(circle_at_80%_10%,#38bdf8,transparent_20%)]"></div>

    <div className="relative flex items-center justify-between px-10 py-6">

        {/* لوگو */}

        <div className="flex items-center gap-5">

            <img
                src="/images/kish-airport-logo.png"
 className="w-20 h-20 object-contain"
 alt="Kish Airport"
            />

            <div>

                <h1 className="text-3xl font-bold tracking-wide">

ترمینال جدید فرودگاه کیش
                </h1>

                <p className="text-cyan-200   items-center">

 فرودگاه کیش
                </p>

            </div>

        </div>


        {/* ساعت */}

        <div className="text-center">

            <div className="text-4xl font-bold">

                14:35

            </div>

            <div className="text-cyan-200">

                1405/04/30

            </div>

        </div>


        {/* مهدی کرامتی اشک.ری */}

        <div className="flex items-center gap-4">

            <button className="text-3xl">

                🔔

            </button>

            <img

                src="/images/avatar.png"

                className="w-14 h-14 rounded-full border-2 border-cyan-300"

            />

        </div>

    </div>
        
          <h1

          className="
          text-3xl
          font-bold
          "

          >

          🛫 فرم ثبت درخواست تردد

          </h1>
     <p
  className="
  mt-3
  text-blue-100
  text-center
  "
>
  ثبت اطلاعات فردی، خودرو، مدارک و تجهیزات همراه
</p>
        </div>

        <div

        className="
        p-5
        space-y-10
        "

        >

<PersonalInfo

persons={persons}

updatePerson={updatePerson}

addPerson={addPerson}

removePerson={removePerson}

/>


        <VehicleInfo

vehicles={vehicles}

addVehicle={addVehicle}

removeVehicle={removeVehicle}

/>



          <DocumentsUpload


            files={files}

            setFiles={setFiles}


          />

          <EquipmentList


            items={items}

            setItems={setItems}

            addItem={addItem}
            removeItem={removeItem}

          />









          <button


          type="submit"


          disabled={loading}


          className={`
          
          w-full
          py-4
          rounded-2xl
          text-white
          text-lg
          font-bold
          shadow-lg
          transition
          bg-green-600

          ${
            loading

            ?

            "bg-gray-400 cursor-not-allowed"

            :

            "bg-liner-to-r from-blue-700 to-blue-500 hover:from-blue-800 hover:to-blue-600"

          }

          `}


          >


          {

          loading

          ?

          "⏳ در حال ثبت اطلاعات..."

          :

          "ثبت درخواست تردد"

          }


          </button>







        </div>







      </form>





    </div>


  );


}



export default App;