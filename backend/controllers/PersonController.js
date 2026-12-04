
'use strict';

console.log('>>> PERSON CONTROLLER LOADED <<<');

const { randomUUID } = require('crypto');
const fs = require('fs');
const path = require('path');

const {
    Person,
    Equipment,
    Document,
    sequelize
} = require('../models');


// =====================================================
// HELPER FUNCTIONS
// =====================================================

function createError(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}


function parseJson(value, defaultValue, message) {
    if (
        value === undefined ||
        value === null ||
        value === ''
    ) {
        return defaultValue;
    }

    if (typeof value !== 'string') {
        return value;
    }

    try {
        return JSON.parse(value);
    } catch {
        throw createError(message);
    }
}


function getUploadedFiles(req) {
    if (Array.isArray(req.files)) {
        return req.files;
    }

    if (req.files && typeof req.files === 'object') {
        return Object.values(req.files).flat().filter(Boolean);
    }

    if (req.file) {
        return [req.file];
    }

    return [];
}


async function removeUploadedFiles(files) {
    for (const file of files) {
        if (!file || !file.path) continue;

        try {
            await fs.promises.unlink(file.path);
        } catch (error) {
            if (error.code !== 'ENOENT') {
                console.error(
                    'FILE DELETE ERROR:',
                    file.path,
                    error.message
                );
            }
        }
    }
}


function getStoredFilePath(file) {
    return path
        .relative(process.cwd(), file.path)
        .split(path.sep)
        .join('/');
}


function getPersonIndexFromFile(file) {
    const fieldName = file.fieldname || '';

    const match = fieldName.match(
        /^persons\[(\d+)\]\[([^\]]+)\]$/
    );

    if (!match) return null;

    return {
        index: Number(match[1]),
        field: match[2]
    };
}


async function getPersonDocuments(personId, transaction = null) {
    return Document.findAll({
        where: {
            person_id: personId
        },
        ...(transaction ? { transaction } : {})
    });
}


async function getGroupEquipments(groupUuid, transaction = null) {
    if (!groupUuid) return [];

    return Equipment.findAll({
        where: {
            group_uuid: groupUuid
        },
        ...(transaction ? { transaction } : {})
    });
}


function getErrorStatus(error) {
    if (error.statusCode) {
        return error.statusCode;
    }

    if (
        error.name === 'SequelizeUniqueConstraintError'
    ) {
        return 409;
    }

    if (
        error.name === 'SequelizeValidationError' ||
        error.name === 'SequelizeDatabaseError'
    ) {
        return 400;
    }

    return 500;
}


// =====================================================
// MODEL INFORMATION
// =====================================================

function logPersonModel() {
    console.log('\n========== PERSON MODEL ==========');

    console.log('MODEL:', Person.name);
    console.log('TABLE:', Person.getTableName());

    console.log('REQUEST_ID:', {
        exists: !!Person.rawAttributes.request_id,
        allowNull: Person.rawAttributes.request_id?.allowNull
    });

    console.log('GROUP_UUID:', {
        exists: !!Person.rawAttributes.group_uuid,
        allowNull: Person.rawAttributes.group_uuid?.allowNull,
        unique: Person.rawAttributes.group_uuid?.unique
    });

    console.log('NATIONAL_CODE:', {
        exists: !!Person.rawAttributes.national_code,
        unique: Person.rawAttributes.national_code?.unique
    });

    console.log('==================================\n');
}

logPersonModel();


// =====================================================
// SHOW PERSON
// GET /api/persons/:id
// =====================================================

exports.show = async (req, res) => {
    try {
        const person = await Person.findByPk(req.params.id);

        if (!person) {
            return res.status(404).json({
                success: false,
                message: 'شخص یافت نشد.'
            });
        }

        const item = person.toJSON();

        item.photo = item.photo || null;

        item.documents = await getPersonDocuments(person.id);

        item.equipments = await getGroupEquipments(
            person.group_uuid
        );

        const photo = item.documents.find(doc =>
            (doc.file_type || doc.mimetype || '')
                .startsWith('image/')
        );

        item.personal_image = photo
            ? `/${photo.file_path.replace(/^\/+/, '')}`
            : item.photo
                ? `/${item.photo.replace(/^\/+/, '')}`
                : null;

        return res.status(200).json({
            success: true,
            data: item
        });

    } catch (error) {
        console.error('PERSON SHOW ERROR:', error);

        return res.status(500).json({
            success: false,
            message: 'خطا در دریافت اطلاعات شخص.',
            error: error.message
        });
    }
};


// =====================================================
// INDEX PERSONS
// GET /api/persons
// =====================================================

exports.index = async (req, res) => {
    try {
        const persons = await Person.findAll({
            include: [
                {
                    model: Document,
                    as: 'documents',
                    required: false
                }
            ],
            order: [['id', 'DESC']]
        });

        const data = persons.map(person => {
            const item = person.toJSON();

            const photo = item.documents?.find(doc =>
                (doc.file_type || doc.mimetype || '')
                    .startsWith('image/')
            );

            item.personal_image = photo
                ? `/${photo.file_path.replace(/^\/+/, '')}`
                : item.photo
                    ? `/${item.photo.replace(/^\/+/, '')}`
                    : null;

            return item;
        });

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error('PERSON INDEX ERROR:', error);

        return res.status(500).json({
            success: false,
            message: 'خطا در دریافت فهرست اشخاص.',
            error: error.message
        });
    }
};


// =====================================================
// STORE PERSON GROUP
// POST /api/persons
//
// First person = Leader
// One group_uuid for all persons
// No request_id required
// =====================================================

exports.store = async (req, res) => {

    let transaction = null;
    let uploadedFiles = [];
    let committed = false;

    let currentOperation = 'INITIALIZATION';

    try {

        console.log('\n========== STORE PERSON REQUEST ==========');

        console.log(
            'CONTENT TYPE:',
            req.headers['content-type']
        );

        // ---------------------------------------------
        // 1. GET UPLOADED FILES
        // ---------------------------------------------

        currentOperation = 'READ UPLOADED FILES';

        uploadedFiles = getUploadedFiles(req);

        console.log(
            'UPLOADED FILES:',
            uploadedFiles.map(file => ({
                fieldname: file.fieldname,
                originalname: file.originalname,
                path: file.path,
                mimetype: file.mimetype,
                size: file.size
            }))
        );

        console.log('BODY:', req.body);
        console.log('FILES COUNT:', uploadedFiles.length);

        // ---------------------------------------------
        // 2. PARSE PERSON DATA
        // ---------------------------------------------

        currentOperation = 'PARSE PERSON DATA';

        const personsData = parseJson(
            req.body.persons,
            [],
            'ساختار اطلاعات اشخاص معتبر نیست.'
        );

        if (
            !Array.isArray(personsData) ||
            personsData.length === 0
        ) {
            throw createError(
                'حداقل یک شخص باید ثبت شود.'
            );
        }

        // ---------------------------------------------
        // 3. PARSE EQUIPMENT DATA
        // ---------------------------------------------

        currentOperation = 'PARSE EQUIPMENT DATA';

        const equipments = parseJson(
            req.body.equipment,
            [],
            'ساختار اطلاعات تجهیزات معتبر نیست.'
        );

        if (!Array.isArray(equipments)) {
            throw createError(
                'ساختار اطلاعات تجهیزات معتبر نیست.'
            );
        }

        // ---------------------------------------------
        // 4. VALIDATE PERSONS
        // ---------------------------------------------

        currentOperation = 'VALIDATE PERSON DATA';

        for (let i = 0; i < personsData.length; i++) {

            const person = personsData[i];

            if (
                !person ||
                typeof person !== 'object' ||
                Array.isArray(person)
            ) {
                throw createError(
                    `اطلاعات شخص شماره ${i + 1} معتبر نیست.`
                );
            }

            if (
                typeof person.firstname !== 'string' ||
                !person.firstname.trim()
            ) {
                throw createError(
                    `نام شخص شماره ${i + 1} الزامی است.`
                );
            }

            if (
                typeof person.lastname !== 'string' ||
                !person.lastname.trim()
            ) {
                throw createError(
                    `نام خانوادگی شخص شماره ${i + 1} الزامی است.`
                );
            }
        }

        // ---------------------------------------------
        // 5. VALIDATE EQUIPMENTS
        // ---------------------------------------------

        currentOperation = 'VALIDATE EQUIPMENT DATA';

        for (let i = 0; i < equipments.length; i++) {

            const item = equipments[i];

            if (
                !item ||
                typeof item !== 'object' ||
                Array.isArray(item) ||
                typeof item.title !== 'string' ||
                !item.title.trim()
            ) {
                throw createError(
                    `عنوان تجهیزات شماره ${i + 1} الزامی است.`
                );
            }

            const quantity = Number(item.quantity ?? 1);

            if (
                !Number.isSafeInteger(quantity) ||
                quantity < 1
            ) {
                throw createError(
                    `تعداد تجهیزات شماره ${i + 1} معتبر نیست.`
                );
            }
        }

        // ---------------------------------------------
        // 6. VALIDATE FILES
        // ---------------------------------------------

        currentOperation = 'VALIDATE UPLOADED FILES';

        const allowedFields = new Set([
            'personal_photo',
            'national_front',
            'national_back',
            'birth_page1',
            'birth_page2',
            'birth_description',
            'passport',
            'driving_license'
        ]);

        for (const file of uploadedFiles) {

            if (!file.path) {
                throw createError(
                    `مسیر فایل ${file.originalname || ''} مشخص نیست.`
                );
            }

            const fileInfo = getPersonIndexFromFile(file);

            if (!fileInfo) {
                throw createError(
                    `نام فیلد فایل معتبر نیست: ${file.fieldname}`
                );
            }

            if (!allowedFields.has(fileInfo.field)) {
                throw createError(
                    `نوع مدرک مجاز نیست: ${fileInfo.field}`
                );
            }

            if (
                !Number.isSafeInteger(fileInfo.index) ||
                fileInfo.index < 0 ||
                !personsData[fileInfo.index]
            ) {
                throw createError(
                    `فایل ${file.originalname} به شخص معتبری متصل نیست.`
                );
            }
        }

        // ---------------------------------------------
        // 7. GENERATE GROUP UUID
        // ---------------------------------------------

        currentOperation = 'GENERATE GROUP UUID';

        const groupUuid = randomUUID();

        console.log('GROUP UUID:', groupUuid);
        console.log('PERSON COUNT:', personsData.length);
        console.log('EQUIPMENT COUNT:', equipments.length);

        // ---------------------------------------------
        // 8. START TRANSACTION
        // ---------------------------------------------

        currentOperation = 'START TRANSACTION';

        transaction = await sequelize.transaction();

        // ---------------------------------------------
        // 9. CREATE PERSONS
        // ---------------------------------------------

        currentOperation = 'CREATE PERSONS';

        const savedPersons = [];

        for (let i = 0; i < personsData.length; i++) {

            const data = personsData[i];

            const personPayload = {

                group_uuid: groupUuid,

                is_leader: i === 0,

                firstname: data.firstname.trim(),
                lastname: data.lastname.trim(),

                fathername: data.fathername || null,

                national_code: data.national_code || null,
                mobile: data.mobile || null,

                gender: data.gender || null,

                nationality: data.nationality || null,
                religion: data.religion || null,
                education: data.education || null,

                birth_date: data.birth_date || null,
                birth_place: data.birth_place || null,

                residence: data.residence || null,
                workplace: data.workplace || null,
                postal_code: data.postal_code || null,

                home_address: data.home_address || null,

                photo: data.photo || null
            };

            console.log(
                `CREATING PERSON ${i + 1}/${personsData.length}:`,
                {
                    firstname: personPayload.firstname,
                    lastname: personPayload.lastname,
                    group_uuid: groupUuid,
                    is_leader: personPayload.is_leader
                }
            );

            const person = await Person.create(
                personPayload,
                { transaction }
            );

            savedPersons.push(person);

            console.log(
                'PERSON SAVED:',
                person.id,
                person.firstname,
                person.lastname
            );
        }

        const leader = savedPersons[0];

        // ---------------------------------------------
        // 10. CREATE GROUP EQUIPMENTS
        // ---------------------------------------------

        currentOperation = 'CREATE EQUIPMENTS';

        let savedEquipments = [];

        if (equipments.length > 0) {

            const equipmentRecords = equipments.map(item => ({
                group_uuid: groupUuid,
                title: item.title.trim(),
                quantity: Number(item.quantity ?? 1),
                description: item.description || null
            }));

            savedEquipments = await Equipment.bulkCreate(
                equipmentRecords,
                {
                    transaction,
                    validate: true
                }
            );
        }

        console.log(
            'EQUIPMENTS SAVED:',
            savedEquipments.length
        );

        // ---------------------------------------------
        // 11. CREATE PERSON DOCUMENTS
        // ---------------------------------------------

        currentOperation = 'CREATE DOCUMENTS';

        const savedDocuments = [];

        for (const file of uploadedFiles) {

            const fileInfo = getPersonIndexFromFile(file);

            const person = savedPersons[fileInfo.index];

            const storedPath = getStoredFilePath(file);

            const documentPayload = {
                person_id: person.id,
                file_name: file.originalname,
                file_path: storedPath,
                file_type: file.mimetype,
                file_size: file.size
            };

            const document = await Document.create(
                documentPayload,
                { transaction }
            );

            savedDocuments.push(document);

            // -----------------------------------------
            // SAVE PERSONAL PHOTO
            // -----------------------------------------

            if (fileInfo.field === 'personal_photo') {

                await person.update(
                    {
                        photo: storedPath
                    },
                    { transaction }
                );

                console.log(
                    'PERSON PHOTO SAVED:',
                    person.id,
                    storedPath
                );
            }

            console.log(
                'DOCUMENT SAVED:',
                document.id,
                'PERSON:',
                person.id,
                'FIELD:',
                fileInfo.field
            );
        }

        // ---------------------------------------------
        // 12. COMMIT TRANSACTION
        // ---------------------------------------------

        currentOperation = 'COMMIT TRANSACTION';

        await transaction.commit();

        transaction = null;
        committed = true;

        console.log(
            'GROUP SAVED SUCCESSFULLY:',
            groupUuid
        );

        // ---------------------------------------------
        // 13. RESPONSE
        // ---------------------------------------------

        return res.status(201).json({

            success: true,

            message: 'گروه پرسنلی با موفقیت ثبت شد.',

            group_uuid: groupUuid,

            leader_id: leader.id,

            leader: {
                id: leader.id,
                firstname: leader.firstname,
                lastname: leader.lastname
            },

            persons: savedPersons.map(person => ({
                id: person.id,
                firstname: person.firstname,
                lastname: person.lastname,
                group_uuid: person.group_uuid,
                is_leader: person.is_leader,
                photo: person.photo
            })),

            persons_count: savedPersons.length,

            equipments_count: savedEquipments.length,

            documents_count: savedDocuments.length
        });

    } catch (error) {

        console.error('\n========== PERSON STORE ERROR ==========');

        console.error('FAILED OPERATION:', currentOperation);
        console.error('ERROR NAME:', error.name);
        console.error('ERROR MESSAGE:', error.message);
        console.error('ERROR FIELDS:', error.fields || null);

        console.error(
            'VALIDATION ERRORS:',
            error.errors?.map(item => ({
                message: item.message,
                path: item.path,
                value: item.value,
                type: item.type,
                validatorKey: item.validatorKey
            })) || []
        );

        console.error(
            'MYSQL ERROR:',
            error.original?.sqlMessage || null
        );

        console.error(
            'MYSQL CODE:',
            error.original?.code || null
        );

        console.error(
            'MYSQL ERRNO:',
            error.original?.errno || null
        );

        console.error('SQL:', error.sql || null);
        console.error('STACK:', error.stack);

        console.error('=========================================');

        // ---------------------------------------------
        // ROLLBACK
        // ---------------------------------------------

        if (transaction && !transaction.finished) {

            try {
                await transaction.rollback();

                console.log('TRANSACTION ROLLED BACK');

            } catch (rollbackError) {

                console.error(
                    'ROLLBACK ERROR:',
                    rollbackError.message
                );
            }

            transaction = null;
        }

        // ---------------------------------------------
        // DELETE UPLOADED FILES IF NOT COMMITTED
        // ---------------------------------------------

        if (!committed) {
            await removeUploadedFiles(uploadedFiles);
        }

        // ---------------------------------------------
        // ERROR RESPONSE
        // ---------------------------------------------

        const statusCode = getErrorStatus(error);

        return res.status(statusCode).json({

            success: false,

            message: statusCode === 400
                ? error.message
                : statusCode === 409
                    ? 'اطلاعات با یک رکورد موجود تداخل دارد.'
                    : 'ثبت اطلاعات گروه ناموفق بود.',

            error: error.message,

            name: error.name,

            failedOperation: currentOperation,

            fields: error.fields || null,

            details: error.errors?.map(item => ({
                field: item.path,
                value: item.value,
                message: item.message
            })) || [],

            mysqlError:
                error.original?.sqlMessage || null,

            ...(process.env.NODE_ENV === 'development'
                ? { stack: error.stack }
                : {})
        });

    } finally {

        console.log(
            '========== END PERSON STORE ==========\n'
        );
    }
};


// =====================================================
// UPDATE PERSON
// PUT /api/persons/:id
// =====================================================

exports.update = async (req, res) => {

    try {

        const person = await Person.findByPk(req.params.id);

        if (!person) {
            return res.status(404).json({
                success: false,
                message: 'شخص یافت نشد.'
            });
        }

        const fields = [
            'firstname',
            'lastname',
            'fathername',
            'national_code',
            'mobile',
            'gender',
            'nationality',
            'religion',
            'education',
            'birth_date',
            'birth_place',
            'residence',
            'workplace',
            'postal_code',
            'home_address'
        ];

        const updates = {};

        for (const field of fields) {

            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (
            updates.firstname !== undefined &&
            (
                typeof updates.firstname !== 'string' ||
                !updates.firstname.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'نام معتبر نیست.'
            });
        }

        if (
            updates.lastname !== undefined &&
            (
                typeof updates.lastname !== 'string' ||
                !updates.lastname.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'نام خانوادگی معتبر نیست.'
            });
        }

        if (updates.firstname !== undefined) {
            updates.firstname = updates.firstname.trim();
        }

        if (updates.lastname !== undefined) {
            updates.lastname = updates.lastname.trim();
        }

        await person.update(updates);

        return res.status(200).json({
            success: true,
            message: 'اطلاعات شخص با موفقیت ویرایش شد.',
            data: person
        });

    } catch (error) {

        console.error('PERSON UPDATE ERROR:', error);

        return res.status(
            getErrorStatus(error)
        ).json({
            success: false,
            message: 'ویرایش اطلاعات شخص ناموفق بود.',
            error: error.message,
            name: error.name,
            fields: error.fields || null
        });
    }
};


// =====================================================
// DESTROY PERSON
// DELETE /api/persons/:id
//
// Delete person and personal documents.
// Keep group equipments.
// =====================================================

exports.destroy = async (req, res) => {

    let transaction = null;
    let personFiles = [];

    try {

        transaction = await sequelize.transaction();

        const person = await Person.findByPk(
            req.params.id,
            { transaction }
        );

        if (!person) {

            await transaction.rollback();
            transaction = null;

            return res.status(404).json({
                success: false,
                message: 'شخص یافت نشد.'
            });
        }

        // ---------------------------------------------
        // GET DOCUMENTS
        // ---------------------------------------------

        const documents = await getPersonDocuments(
            person.id,
            transaction
        );

        personFiles = documents
            .map(document => document.file_path)
            .filter(Boolean);

        // ---------------------------------------------
        // DELETE DOCUMENT RECORDS
        // ---------------------------------------------

        await Document.destroy({
            where: {
                person_id: person.id
            },
            transaction
        });

        // ---------------------------------------------
        // DELETE PERSON
        // ---------------------------------------------

        await person.destroy({
            transaction
        });

        // ---------------------------------------------
        // COMMIT
        // ---------------------------------------------

        await transaction.commit();
        transaction = null;

        // ---------------------------------------------
        // DELETE PHYSICAL FILES
        // Only files inside uploads/personnel
        // ---------------------------------------------

        const uploadRoot = path.resolve(
            process.cwd(),
            'uploads',
            'personnel'
        );

        for (const storedPath of personFiles) {

            const absolutePath = path.resolve(
                process.cwd(),
                storedPath
            );

            const relativePath = path.relative(
                uploadRoot,
                absolutePath
            );

            const isInsideUploadDirectory =
                relativePath !== '' &&
                relativePath !== '..' &&
                !relativePath.startsWith('..' + path.sep) &&
                !path.isAbsolute(relativePath);

            if (!isInsideUploadDirectory) {

                console.error(
                    'INVALID FILE PATH:',
                    storedPath
                );

                continue;
            }

            try {

                await fs.promises.unlink(absolutePath);

            } catch (fileError) {

                if (fileError.code !== 'ENOENT') {

                    console.error(
                        'FILE DELETE ERROR:',
                        absolutePath,
                        fileError.message
                    );
                }
            }
        }

        return res.status(200).json({

            success: true,

            message:
                'شخص و مدارک اختصاصی او حذف شدند. تجهیزات گروه حفظ شدند.'
        });

    } catch (error) {

        if (transaction && !transaction.finished) {

            try {
                await transaction.rollback();

            } catch (rollbackError) {

                console.error(
                    'ROLLBACK ERROR:',
                    rollbackError.message
                );
            }

            transaction = null;
        }

        console.error('PERSON DELETE ERROR:', error);

        return res.status(
            getErrorStatus(error)
        ).json({
            success: false,
            message: 'حذف شخص ناموفق بود.',
            error: error.message
        });
    }
};
