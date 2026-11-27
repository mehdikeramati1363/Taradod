
'use strict';

const { Op } = require("sequelize");
const { Person } = require("../models");

// ======================================
// Group Controller
// ======================================

const GroupController = {

    // ======================================
    // جست‌وجوی گروه‌ها
    // GET /api/groups/search?q=...
    // ======================================

    async search(req, res) {

        try {

            const q = String(req.query.q || "").trim();

            // اعتبارسنجی عبارت جست‌وجو
            if (!q) {

                return res.status(400).json({
                    success: false,
                    message: "عبارت جست‌وجو را وارد کنید."
                });

            }

            // جست‌وجوی اشخاص بر اساس شناسه گروه
            const persons = await Person.findAll({

                where: {
                    group_uuid: {
                        [Op.like]: `%${q}%`
                    }
                },

                // فیلدهای مورد نیاز از جدول اشخاص
                attributes: [
                    "id",
                    "group_uuid",
                    "request_id",
                    "firstname",
                    "lastname"
                ],

                order: [
                    ["id", "ASC"]
                ],

                limit: 200

            });


            // اگر شخصی پیدا نشد
            if (persons.length === 0) {

                return res.status(200).json({
                    success: true,
                    count: 0,
                    data: [],
                    message: "گروهی با این مشخصات پیدا نشد."
                });

            }


            // ======================================
            // گروه‌بندی اشخاص بر اساس group_uuid
            // ======================================

            const groupsMap = new Map();

            for (const person of persons) {

                const groupUuid = person.group_uuid;

                if (!groupUuid) {
                    continue;
                }

                const requestId = person.request_id;

                console.log("GROUP PERSON DATA:", {
    id: person.id,
    group_uuid: person.group_uuid,
    request_id: person.request_id
});

                // ایجاد گروه در صورت عدم وجود
                if (!groupsMap.has(groupUuid)) {

                    groupsMap.set(groupUuid, {

                        group_uuid: groupUuid,

                        request_id: requestId || null,

                        persons: []

                    });

                }

                const group = groupsMap.get(groupUuid);


                // ======================================
                // بررسی یکسان بودن request_id اعضای گروه
                // ======================================

                if (
                    group.request_id !== null &&
                    requestId !== null &&
                    requestId !== undefined &&
                    String(group.request_id) !== String(requestId)
                ) {

                    console.error(
                        "GROUP REQUEST ID MISMATCH:",
                        groupUuid,
                        group.request_id,
                        requestId
                    );

                    return res.status(409).json({

                        success: false,

                        message:
                            "اشکال در اطلاعات گروه: اعضای یک گروه دارای شناسه درخواست متفاوت هستند.",

                        group_uuid: groupUuid

                    });

                }


                // اگر request_id عضو اول خالی بود،
                // از مقدار موجود در عضو بعدی استفاده می‌کنیم.
                if (
                    !group.request_id &&
                    requestId
                ) {

                    group.request_id = requestId;

                }


                // افزودن مشخصات شخص به گروه
                group.persons.push({

                    id: person.id,

                    firstname: person.firstname,

                    lastname: person.lastname

                });

            }


            // ======================================
            // آماده‌سازی خروجی گروه‌ها
            // ======================================

            const groups = Array.from(
                groupsMap.values()
            ).map(group => ({

                group_uuid: group.group_uuid,

                request_id: group.request_id,

                persons: group.persons,

                member_count: group.persons.length

            }));


            // ======================================
            // پاسخ نهایی API
            // ======================================

            return res.status(200).json({

                success: true,

                count: groups.length,

                data: groups

            });

        } catch (error) {

            console.error(
                "GROUP SEARCH ERROR:",
                error
            );

            return res.status(500).json({

                success: false,

                message: "خطا در جست‌وجوی گروه‌ها.",

                error: error.message

            });

        }

    }

};

module.exports = GroupController;
