const express = require("express");

const router = express.Router();


router.get("/", (req,res)=>{

    res.json({

        success:true,
        data:[]

    });

});



router.post("/", (req,res)=>{


    console.log(req.body);


    res.status(201).json({

        success:true,

        message:"Applicant saved"

    });


});


module.exports = router;