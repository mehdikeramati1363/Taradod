/* import { useState } from "react";
import { User,LogOut,Lock, Phone, CreditCard, UserPlus, LogIn } from "lucide-react";

export default function Enrollment() {

    const [mode, setMode] = useState("login");

    const [form, setForm] = useState({
        firstname: "",
        lastname: "",
        national_code: "",
        mobile: "",
        username: "",
        password: "",
        confirm_password: ""
    });

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });

    };

    const register = (e) => {

        e.preventDefault();

        console.log("REGISTER", form);

    };

    const login = (e) => {

        e.preventDefault();

        console.log("LOGIN", form);

    };

    return (

<div
dir="rtl"
className="
min-h-screen
flex
items-center
justify-center
bg-gradient-to-br
from-slate-950
via-blue-950
to-cyan-800
relative
overflow-hidden
"
>

<div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,.15),transparent_35%)]"></div>

<div className="
relative
w-full
max-w-lg
bg-white/95
backdrop-blur-xl
rounded-3xl
shadow-2xl
overflow-hidden
">

<div className="
bg-gradient-to-l
from-blue-900
to-cyan-600
text-white
text-center
py-8
">

<h1 className="text-3xl font-bold">

✈ سامانه مدیریت تردد فرودگاه

</h1>

<p className="mt-2 text-blue-100">

Kish International Airport

</p>

</div>

<div className="flex">

<button

onClick={()=>setMode("register")}

className="
flex-1
py-4
font-bold
text-white
transition
bg-gradient-to-l
from-blue-900
to-cyan-500
hover:from-blue-800
hover:to-cyan-400
rounded-xl
m-1.5
"

>

<UserPlus className="inline ml-2"/>

ثبت نام

</button>


{mode==="register" && (

<button

onClick={()=>setMode("login")}

className="
flex-1
py-4
font-bold
text-white
rounded-xl
transition
bg-slate-600
hover:bg-slate-700
shadow-lg
m-1.5
"

>
<LogOut
className="inline ml-2"
size={20}
/>
لغو

</button>

)}

</div>

<div className="p-8">

<form

onSubmit={mode==="login" ? login : register}

className="space-y-4"

>

{mode==="register" && (

<>

<div className="relative">

<User className="absolute right-3 top-3 text-gray-400"/>

<input

name="firstname"

placeholder="نام"

value={form.firstname}

onChange={handleChange}

className="w-full border rounded-xl py-3 pr-12"

/>

</div>

<div className="relative">

<User className="absolute right-3 top-3 text-gray-400"/>

<input

name="lastname"

placeholder="نام خانوادگی"

value={form.lastname}

onChange={handleChange}

className="w-full border rounded-xl py-3 pr-12"

/>

</div>

<div className="relative">

<CreditCard className="absolute right-3 top-3 text-gray-400"/>

<input

name="national_code"

placeholder="کد ملی"

value={form.national_code}

onChange={handleChange}

className="w-full border rounded-xl py-3 pr-12"

/>

</div>

<div className="relative">

<Phone className="absolute right-3 top-3 text-gray-400"/>

<input

name="mobile"

placeholder="شماره موبایل"

value={form.mobile}

onChange={handleChange}

className="w-full border rounded-xl py-3 pr-12"

/>

</div>

</>

)}

<div className="relative">

<User className="absolute right-3 top-3 text-gray-400"/>

<input

name="username"

placeholder="نام کاربری"

value={form.username}

onChange={handleChange}

className="w-full border rounded-xl py-3 pr-12"

/>

</div>

<div className="relative">

<Lock className="absolute right-3 top-3 text-gray-400"/>

<input

type="password"

name="password"

placeholder="رمز عبور"

value={form.password}

onChange={handleChange}

className="w-full border rounded-xl py-3 pr-12"

/>

</div>

{mode==="register" && (

<div className="relative">

<Lock className="absolute right-3 top-3 text-gray-400"/>

<input

type="password"

name="confirm_password"

placeholder="تکرار رمز عبور"

value={form.confirm_password}

onChange={handleChange}

className="w-full border rounded-xl py-3 pr-12"

/>

</div>

)}

<button

type="submit"

className={`

w-full

py-4

rounded-xl

font-bold

text-white

transition

${mode==="login"

?

"bg-blue-700 hover:bg-blue-800"

:

"bg-green-700 hover:bg-green-800"

}

`}

>

{mode==="login"

?

<LogOut
className="inline ml-2 backdrop-blur-2xl"
size={20}
/>


:

"ثبت نام"}

</button>

</form>

</div>

</div>

</div>

    );

} */



    import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
    User,
    Lock,
    Phone,
    CreditCard,
    UserPlus,
    LogIn,
    LogOut
} from "lucide-react";


export default function Enrollment() {


    const navigate = useNavigate();


    const [mode, setMode] = useState("login");


    const [form, setForm] = useState({

        firstname:"",
        lastname:"",
        national_code:"",
        mobile:"",
        username:"",
        password:"",
        confirm_password:"",
         need_person_profile:false

    });



    const handleChange = (e)=>{


        setForm({

            ...form,

            [e.target.name]:e.target.value

        });


    };


const register = async (e) => {

    e.preventDefault();

    try {

        const res = await axios.post(
            "http://localhost:3000/api/auth/register",
            form
        );

        if (res.data.success) {

            if (form.need_person_profile) {

                localStorage.setItem(
                    "personDraft",
                    JSON.stringify({
                        firstname: form.firstname,
                        lastname: form.lastname,
                        national_code: form.national_code,
                        mobile: form.mobile
                    })
                );

                navigate("/person-form");

            } else {

                navigate("/home");

            }

        } else {

            alert(res.data.message);

        }

    } catch (err) {

        console.log(err);

        alert("خطا در ثبت نام");

    }

};




    const login = async(e)=>{


        e.preventDefault();


        try{


            const res = await axios.post(

                "http://localhost:3000/api/auth/login",

                {

                    username:form.username,

                    password:form.password

                }

            );



            console.log(res.data);



            if(res.data.success){


                localStorage.setItem(

                    "token",

                    res.data.token

                );



                navigate("/home");


            }
            else{


                alert("نام کاربری یا رمز عبور اشتباه است");


            }




        }
        catch(error){


            console.log(error);


            alert("خطا در ارتباط با سرور");


        }



    };





return (

<div
dir="rtl"
className="
min-h-screen
flex
items-center
justify-center
bg-gradient-to-br
from-slate-950
via-blue-950
to-cyan-800
relative
overflow-hidden
"
>


<div
className="
absolute
inset-0
bg-[radial-gradient(circle_at_top,rgba(255,255,255,.15),transparent_35%)]
">
</div>



<div
className="
relative
w-full
max-w-lg
bg-white/95
backdrop-blur-xl
rounded-3xl
shadow-2xl
overflow-hidden
"
>



<div
className="
bg-gradient-to-l
from-blue-900
to-cyan-600
text-white
text-center
py-8
"
>


<h1 className="text-3xl font-bold">

✈ سامانه مدیریت تردد فرودگاه

</h1>


<p className="mt-2 text-blue-100">

Kish International Airport

</p>


</div>




<div className="flex">



<button

onClick={()=>setMode("register")}

className="
flex-1
m-1
py-4
rounded-xl
font-bold
text-white
bg-gradient-to-l
from-blue-900
to-cyan-500
hover:from-blue-800
hover:to-cyan-400
"

>


<UserPlus
className="inline ml-2"
/>

ثبت نام


</button>





{mode==="register" && (


<button

onClick={()=>setMode("login")}

className="
flex-1
m-1
py-4
rounded-xl
font-bold
text-white
bg-slate-600
hover:bg-slate-700
"

>


<LogOut

className="inline ml-2"

/>


لغو


</button>


)}



</div>





<div className="p-8">


<form

onSubmit={mode==="login" ? login : register}

className="space-y-4"

>



{mode==="register" && (

<>


<div className="relative">

<User className="absolute right-3 top-3 text-gray-400"/>

<input

name="firstname"

placeholder="نام"

value={form.firstname}

onChange={handleChange}

className="
w-full
border
rounded-xl
py-3
pr-12
"

/>

</div>



<div className="relative">

<User className="absolute right-3 top-3 text-gray-400"/>

<input

name="lastname"

placeholder="نام خانوادگی"

value={form.lastname}

onChange={handleChange}

className="
w-full
border
rounded-xl
py-3
pr-12
"

/>

</div>




<div className="relative">

<CreditCard className="absolute right-3 top-3 text-gray-400"/>

<input

name="national_code"

placeholder="کد ملی"

value={form.national_code}

onChange={handleChange}

className="
w-full
border
rounded-xl
py-3
pr-12
"

/>

</div>




<div className="relative">

<Phone className="absolute right-3 top-3 text-gray-400"/>

<input

name="mobile"

placeholder="شماره موبایل"

value={form.mobile}

onChange={handleChange}

className="
w-full
border
rounded-xl
py-3
pr-12
"

/>

</div>


</>


)}




<div className="relative">

<User className="absolute right-3 top-3 text-gray-400"/>

<input

name="username"

placeholder="نام کاربری"

value={form.username}

onChange={handleChange}

className="
w-full
border
rounded-xl
py-3
pr-12
"

/>

</div>





<div className="relative">

<Lock className="absolute right-3 top-3 text-gray-400"/>

<input

type="password"

name="password"

placeholder="رمز عبور"

value={form.password}

onChange={handleChange}

className="
w-full
border
rounded-xl
py-3
pr-12
"

/>

</div>





{mode==="register" && (

<div className="relative">


<Lock className="absolute right-3 top-3 text-gray-400"/>


<input

type="password"

name="confirm_password"

placeholder="تکرار رمز عبور"

value={form.confirm_password}

onChange={handleChange}

className="
w-full
border
rounded-xl
py-3
pr-12
"

/>

{mode === "register" && (

<div className="space-y-4">

    <h3 className="text-lg font-bold text-gray-700">

        نوع حساب کاربری

    </h3>

    <div className="grid grid-cols-1 gap-4">

        {/* Data Entry */}

        <div

            onClick={() =>
                setForm({
                    ...form,
                    need_person_profile: false
                })
            }

            className={`
                cursor-pointer
                rounded-2xl
                border-2
                p-5
                transition

                ${
                    !form.need_person_profile
                        ? "border-blue-700 bg-blue-50"
                        : "border-gray-300 hover:border-blue-300"
                }
            `}

        >

            <div className="flex items-center gap-3">

                <span className="text-3xl">💻</span>

                <div>

                    <h4 className="font-bold text-blue-900">

                        فقط کاربر سامانه

                    </h4>

                    <p className="text-sm text-gray-600 mt-1">

                        فقط ثبت اطلاعات انجام می‌دهد و
                        نیازی به کارت تردد ندارد.

                    </p>

                </div>

            </div>

        </div>





        {/* Person */}

        <div

            onClick={() =>
                setForm({
                    ...form,
                    need_person_profile: true
                })
            }

            className={`
                cursor-pointer
                rounded-2xl
                border-2
                p-5
                transition

                ${
                    form.need_person_profile
                        ? "border-green-700 bg-green-50"
                        : "border-gray-300 hover:border-green-300"
                }
            `}

        >

            <div className="flex items-center gap-3">

                <span className="text-3xl">🛂</span>

                <div>

                    <h4 className="font-bold text-green-800">

                        نیاز به کارت تردد دارم

                    </h4>

                    <p className="text-sm text-gray-600 mt-1">

                        پس از ثبت نام، پروفایل پرسنلی ایجاد شده و
                        اطلاعات هویتی، مدارک، خودرو و تجهیزات تکمیل خواهد شد.

                    </p>

                </div>

            </div>

        </div>

    </div>

</div>

)}
</div>

)}





<button

type="submit"

className={`

w-full

py-4

rounded-xl

font-bold

text-white

flex
items-center
justify-center

transition


${mode==="login"

?

"bg-blue-700 hover:bg-blue-800"

:

"bg-green-700 hover:bg-green-800"

}

`}


>


{

mode==="login"

?

<>

<LogIn

size={22}

className="ml-2"

/>

ورود به سامانه

</>


:


<>

<UserPlus

size={22}

className="ml-2"

/>

ثبت نام

</>


}



</button>



</form>


</div>



</div>


</div>


);

}