import { useState } from "react";
import Input from "../components/Input";

export default function EquipmentForm({ onFinish }) {

    const [equipments, setEquipments] = useState([
        {
            name: "",
            serial: "",
            quantity: "",
            owner: "",
            description: ""
        }
    ]);

    const addEquipment = () => {

        setEquipments(prev => [
            ...prev,
            {
                name: "",
                serial: "",
                quantity: "",
                owner: "",
                description: ""
            }
        ]);

    };

    const removeEquipment = (index) => {

        setEquipments(prev =>
            prev.filter((_, i) => i !== index)
        );

    };

    const handleChange = (index, field, value) => {

        const list = [...equipments];

        list[index][field] = value;

        setEquipments(list);

    };

    const submit = (e) => {

        e.preventDefault();

        onFinish(equipments);

    };

    return (

        <form
            onSubmit={submit}
            className="space-y-6"
        >

            <div
                className="
                flex
                justify-between
                items-center
                "
            >

                <h2 className="text-xl font-bold">

                    🧰 تجهیزات همراه

                </h2>

                <button
                    type="button"
                    onClick={addEquipment}
                    className="
                    bg-blue-700
                    hover:bg-blue-800
                    text-white
                    px-5
                    py-2
                    rounded-xl
                    "
                >

                    + افزودن تجهیز

                </button>

            </div>

            {

                equipments.map((equipment, index) => (

                    <div
                        key={index}
                        className="
                        border
                        rounded-2xl
                        p-5
                        bg-slate-50
                        shadow
                        space-y-4
                        "
                    >

                        <div
                            className="
                            grid
                            grid-cols-1
                            md:grid-cols-2
                            gap-4
                            "
                        >

                            <Input
                                title="نام تجهیز"
                                value={equipment.name}
                                onChange={(e) =>
                                    handleChange(index, "name", e.target.value)
                                }
                            />

                            <Input
                                title="شماره سریال"
                                value={equipment.serial}
                                onChange={(e) =>
                                    handleChange(index, "serial", e.target.value)
                                }
                            />

                            <Input
                                title="تعداد"
                                value={equipment.quantity}
                                onChange={(e) =>
                                    handleChange(index, "quantity", e.target.value)
                                }
                            />

                            <Input
                                title="مالک تجهیز"
                                value={equipment.owner}
                                onChange={(e) =>
                                    handleChange(index, "owner", e.target.value)
                                }
                            />

                        </div>

                        <div>

                            <label className="font-bold block mb-2">

                                توضیحات

                            </label>

                            <textarea

                                rows="3"

                                value={equipment.description}

                                onChange={(e) =>
                                    handleChange(index, "description", e.target.value)
                                }

                                className="
                                w-full
                                border
                                rounded-xl
                                p-3
                                "

                            />

                        </div>

                        <div
                            className="
                            grid
                            md:grid-cols-2
                            gap-4
                            "
                        >

                            <div>

                                <label className="font-bold block mb-2">

                                    تصویر تجهیز

                                </label>

                                <input
                                    type="file"
                                    accept="image/*"
                                    className="
                                    w-full
                                    border
                                    rounded-xl
                                    p-2
                                    "
                                />

                            </div>

                            <div>

                                <label className="font-bold block mb-2">

                                    فایل مجوز

                                </label>

                                <input
                                    type="file"
                                    className="
                                    w-full
                                    border
                                    rounded-xl
                                    p-2
                                    "
                                />

                            </div>

                        </div>

                        {

                            equipments.length > 1 && (

                                <div className="text-left">

                                    <button

                                        type="button"

                                        onClick={() => removeEquipment(index)}

                                        className="
                                        bg-red-600
                                        hover:bg-red-700
                                        text-white
                                        px-5
                                        py-2
                                        rounded-xl
                                        "

                                    >

                                        حذف تجهیز

                                    </button>

                                </div>

                            )

                        }

                    </div>

                ))

            }

            <div className="flex justify-end">

                <button

                    type="submit"

                    className="
                    bg-green-700
                    hover:bg-green-800
                    text-white
                    px-8
                    py-3
                    rounded-xl
                    "

                >

                    ثبت تجهیزات

                </button>

            </div>

        </form>

    );

}