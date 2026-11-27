

import Input from "./Input";
import SectionTitle from "./SectionTitle";
import PersianDatePicker from "./PersianDatePicker";


export default function PersonalInfo({

    persons,
    updatePerson,
    addPerson,
    removePerson

}) {


return (

<section
className="
bg-white/80
backdrop-blur
rounded-3xl
shadow-lg
border
border-slate-200
p-6
"
>


<div className="
flex
justify-between
items-center
mb-5
">

<SectionTitle>
👤 اطلاعات پرسنل
</SectionTitle>


<button

type="button"

onClick={addPerson}

className="
bg-blue-600
text-white
px-5
py-2
rounded-xl
hover:bg-blue-700
"

>

+ افزودن پرسنل

</button>


</div>



{
persons.map((person,index)=>(


<div

key={index}

className="
grid
grid-cols-1
sm:grid-cols-2
lg:grid-cols-4
gap-5
bg-slate-50
rounded-2xl
p-5
mb-5
"

>


<Input

title="نام"

value={person.firstname}

onChange={(e)=>
updatePerson(
index,
"firstname",
e.target.value
)
}

/>


<Input

title="نام خانوادگی"

value={person.lastname}

onChange={(e)=>
updatePerson(
index,
"lastname",
e.target.value
)
}

/>



<Input

title="نام پدر"

value={person.fathername}

onChange={(e)=>
updatePerson(
index,
"fathername",
e.target.value
)
}

/>



<Input

title="کد ملی"

value={person.national_code}

onChange={(e)=>
updatePerson(
index,
"national_code",
e.target.value
)
}

/>



<Input

title="ملیت"

value={person.nationality}

onChange={(e)=>
updatePerson(
index,
"nationality",
e.target.value
)
}

/>



<Input

title="مذهب"

value={person.religion}

onChange={(e)=>
updatePerson(
index,
"religion",
e.target.value
)
}

/>



<Input

title="تحصیلات"

value={person.education}

onChange={(e)=>
updatePerson(
index,
"education",
e.target.value
)
}

/>


<PersianDatePicker
    title="تاریخ تولد"
    value={person.birth_date}
    setValue={(date) => {
        updatePerson(
            index,
            "birth_date",
            date ? date.format("YYYY/MM/DD") : ""
        );
    }}
/>

<Input

title="کد پستی"

value={person.postal_code}

onChange={(e)=>
updatePerson(
index,
"postal_code",
e.target.value
)
}

/>



<Input

title="محل کار"

value={person.workplace}

onChange={(e)=>
updatePerson(
index,
"workplace",
e.target.value
)
}

/>


<div className="flex flex-col gap-2">

<label className="font-bold text-sm ">
عکس
</label>

<input
    type="file"
    accept="image/*"
    onChange={(e)=>
        updatePerson(
            index,
            "photo",
            e.target.files[0]
        )
    }
    className="
    border
    rounded-4xl
    border-amber-700
    p-2
    "
/>

{
person.photo &&
(
<img
    src={URL.createObjectURL(person.photo)}
    alt=""
    className="
    w-32
    h-32
    object-cover
    rounded-4xl
    border
    mt-2
    "
/>
)
}

</div>

<button

type="button"

onClick={()=>removePerson(index)}

className="
bg-red-500
text-white
rounded-xl
px-4
py-2
h-12
"

>

🗑 حذف پرسنل

</button>


</div>


))


}



</section>

)

}