const { Applicant } = require("../models");

class ApplicantController {

    // دریافت لیست متقاضیان
    static async index(req, res) {

        try {

            const applicants = await Applicant.findAll({

                order: [["id", "DESC"]]

            });

            return res.status(200).json({

                success: true,

                data: applicants

            });

        } catch (error) {

            console.error(error);

            return res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }


    // ثبت متقاضی جدید
    static async save(req, res) {

        try {

            const applicant = await Applicant.create({

                firstname: req.body.firstname,
                lastname: req.body.lastname,
                fathername: req.body.fathername,
                national_code: req.body.national_code,
                nationality: req.body.nationality,
                religion: req.body.religion,
                education: req.body.education,
                birth_date: req.body.birth_date,
                residence: req.body.residence

            });

            return res.status(201).json({

                success: true,

                message: "متقاضی با موفقیت ثبت شد.",

                data: applicant

            });

        } catch (error) {

            console.error(error);

            return res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }


    // نمایش یک متقاضی
    static async show(req, res) {

        try {

            const applicant = await Applicant.findByPk(req.params.id);

            if (!applicant) {

                return res.status(404).json({

                    success: false,

                    message: "متقاضی یافت نشد."

                });

            }

            return res.json(applicant);

        } catch (error) {

            return res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }


    // ویرایش
    static async update(req, res) {

        try {

            const applicant = await Applicant.findByPk(req.params.id);

            if (!applicant) {

                return res.status(404).json({

                    success: false,

                    message: "متقاضی یافت نشد."

                });

            }

            await applicant.update(req.body);

            return res.json({

                success: true,

                message: "ویرایش انجام شد.",

                data: applicant

            });

        } catch (error) {

            return res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }


    // حذف
    static async destroy(req, res) {

        try {

            const applicant = await Applicant.findByPk(req.params.id);

            if (!applicant) {

                return res.status(404).json({

                    success: false,

                    message: "متقاضی یافت نشد."

                });

            }

            await applicant.destroy();

            return res.json({

                success: true,

                message: "حذف با موفقیت انجام شد."

            });

        } catch (error) {

            return res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }

}

module.exports = ApplicantController;