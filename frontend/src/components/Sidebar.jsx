import {
    User,
    Car,
    FileText,
    Settings,
    LogOut
} from "lucide-react";


export default function Sidebar(){


const menu = [

{
    title:"اشخاص",
    icon:<User size={22}/>
},

{
    title:"خودروها",
    icon:<Car size={22}/>
},

{
    title:"مدارک",
    icon:<FileText size={22}/>
},

{
    title:"تجهیزات",
    icon:<Settings size={22}/>
}

];



return (

<aside

dir="rtl"

className="
fixed
right-0
top-0

w-72
h-screen

bg-gradient-to-b
from-blue-950
to-cyan-700

text-white

p-6

shadow-2xl

text-right
"

>


<h2

className="
text-2xl
font-bold
text-center
mb-10
"

>

پنل مدیریت

</h2>



<nav className="space-y-3">


{

menu.map((item,index)=>(


<div

key={index}

className="
flex
items-center
justify-start
gap-3

p-4

rounded-xl

cursor-pointer

hover:bg-white/20

transition
"

>

{item.icon}


<span>

{item.title}

</span>


</div>


))

}



<div

className="
flex
items-center
gap-3

p-4

rounded-xl

cursor-pointer

hover:bg-red-500/30

mt-10
"

>

<LogOut size={22}/>

<span>

خروج

</span>


</div>


</nav>


</aside>


);


}