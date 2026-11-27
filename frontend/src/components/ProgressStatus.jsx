export default function ProgressStatus({value}){


return (

<div className="mt-8">


<div className="
flex
justify-between
mb-2
font-bold
">

<span>
وضعیت آماده سازی
</span>

<span>
{value}%
</span>


</div>



<div
className="
h-5
bg-gray-200
rounded-full
overflow-hidden
"
>


<div

className="
h-full
bg-gradient-to-l
from-blue-900
to-cyan-500
transition-all
"

style={{
width:`${value}%`
}}

>

</div>


</div>


</div>

)

}