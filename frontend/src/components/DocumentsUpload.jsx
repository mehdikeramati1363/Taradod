import SectionTitle from "./SectionTitle";


export default function DocumentsUpload({
    files,
    setFiles
}) {


return (

<section className="p-6 rounded-2xl bg-white shadow">


<SectionTitle>
📎 مدارک پیوست
</SectionTitle>


<label
className="
flex
flex-col
items-center
justify-center
h-44
border-2
border-dashed
border-blue-400
rounded-2xl
bg-blue-50
cursor-pointer
"
>


<div className="text-5xl">
📂
</div>


<div className="font-bold text-blue-700">
انتخاب فایل
</div>


<input

type="file"

multiple

className="hidden"

onChange={(e)=>
setFiles([...e.target.files])
}

/>


</label>


{
files.map((file,index)=>(

<div
key={index}
className="
mt-2
bg-slate-100
p-3
rounded-xl
"
>

📄 {file.name}

</div>

))
}


</section>

);

}