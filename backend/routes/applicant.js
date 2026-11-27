const express = require("express");
const router = express.Router();

/* const { Applicant } = require("../models"); */
const {
    Applicant,
    Person,
    Vehicle,
    Equipment,
    Document
} = require("../models");

// GET ALL
router.get("/", async (req, res) => {

    try {

        const applicants = await Applicant.findAll();

        res.json(applicants);

    }

    catch (err) {

        console.log(err);

        res.status(500).json({

            success:false,

            message:err.message

        });

    }

});

const multer = require("multer");

const upload = multer({
    storage: multer.memoryStorage()
});

// INSERT
router.post("/", upload.any(), async (req, res) => {

    try{
/**ابتدا */
        console.log("Content-Type:", req.headers["content-type"]);
console.log("Body:", req.body);

if (!req.body) {
    return res.status(400).json({
        success: false,
        message: "Request body is undefined"
    });
}
/**پایان توضیحات */
        const applicant = await Applicant.create({

            firstname:req.body.firstname,

            lastname:req.body.lastname,

            fathername:req.body.fathername,

            national_code:req.body.national_code,

            nationality:req.body.nationality,

            religion:req.body.religion,

            education:req.body.education,

            birth_date:req.body.birth_date,

            residence:req.body.residence

        });


        res.status(201).json({

            success:true,

            message:"ثبت با موفقیت انجام شد",

            data:applicant

        });

    }

    catch(err){

        console.log(err);

        res.status(500).json({

            success:false,

            message:err.message

        });

    }

});

module.exports = router;