const { Permission } = require("../models");

exports.index = async (req,res)=>{

    const rows = await Permission.findAll();

    res.json(rows);

};

exports.store = async(req,res)=>{

    const permission = await Permission.create(req.body);

    res.json(permission);

};

exports.show = async(req,res)=>{

    const permission = await Permission.findByPk(req.params.id);

    res.json(permission);

};

exports.update = async(req,res)=>{

    const permission = await Permission.findByPk(req.params.id);

    await permission.update(req.body);

    res.json(permission);

};

exports.destroy = async(req,res)=>{

    const permission = await Permission.findByPk(req.params.id);

    await permission.destroy();

    res.json({
        success:true
    });

};