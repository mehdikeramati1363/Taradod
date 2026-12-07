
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
// HELPERS
// =====================================================

function createError(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function parseJson(value, defaultValue, message) {
    if (value === undefined || value === null || value === '') {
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

function getOptionalText(value) {
    if (value === undefined || value === null || value === '') {
        return null;
    }

    return typeof value === 'string'
        ? value.trim() || null
        : value;
}

function getOptionalId(value, fieldName) {
    if (value === undefined || value === null || value === '') {
        return null;
    }

    const id = Number(value);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError(`شناسه ${fieldName} معتبر نیست.`);
    }

    return id;
}

// =====================================================
// AUTHENTICATED USER
// =====================================================
function getAuthenticatedUserId(req) {
    console.log("========== USER ID DEBUG ==========");
    console.log("REQ USER:", req.user);
    console.log("ID:", req.user?.id);
    console.log("USER ID:", req.user?.userId);
    console.log("USER_ID:", req.user?.user_id);
    console.log("===================================");

    const rawUserId =
        req.user?.id ??
        req.user?.userId ??
        req.user?.user_id;

    const userId = Number(rawUserId);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
        throw createError("کاربر واردشده معتبر نیست.", 401);
    }

    return userId;
}
function getUserGroupUuid(req) {
    return req.user?.group_uuid || null;
}

// =====================================================
// FILE HELPERS
// =====================================================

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
        if (!file?.path) continue;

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

// =====================================================
// DOCUMENTS & EQUIPMENTS
// =====================================================

async function getPersonDocuments(personId, transaction = null) {
    return Document.findAll({
        where: { person_id: personId },
        ...(transaction ? { transaction } : {})
    });
}

async function getGroupEquipments(groupUuid, transaction = null) {
    if (!groupUuid) return [];

    return Equipment.findAll({
        where: { group_uuid: groupUuid },
        ...(transaction ? { transaction } : {})
    });
}

// =====================================================
// ERROR HANDLING
// =====================================================

function getErrorStatus(error) {
    if (error.statusCode) return error.statusCode;

    if (error.name === 'SequelizeUniqueConstraintError') {
        return 409;
    }

    if (
        error.name === 'SequelizeValidationError' ||
        error.name === 'SequelizeDatabaseError' ||
        error.name === 'SequelizeForeignKeyConstraintError'
    ) {
        return 400;
    }

    return 500;
}

// =====================================================
// PERSON PAYLOAD
// =====================================================

function getPersonPayload(data, groupUuid = null, isLeader = false) {
    return {
        ...(groupUuid ? { group_uuid: groupUuid } : {}),
        ...(groupUuid ? { is_leader: isLeader } : {}),

        firstname: getOptionalText(data.firstname),
        lastname: getOptionalText(data.lastname),
        fathername: getOptionalText(data.fathername),

        national_code: getOptionalText(data.national_code),
        mobile: getOptionalText(data.mobile),

        gender: getOptionalText(data.gender),
        nationality: getOptionalText(data.nationality),
        religion: getOptionalText(data.religion),
        education: getOptionalText(data.education),

        birth_date: getOptionalText(data.birth_date),
        birth_place: getOptionalText(data.birth_place),

        residence: getOptionalText(data.residence),
        workplace: getOptionalText(data.workplace),

        work_location_id: getOptionalId(
            data.work_location_id,
            'محل کار'
        ),

        related_department_id: getOptionalId(
            data.related_department_id,
            'اداره مرتبط'
        ),

        postal_code: getOptionalText(data.postal_code),
        home_address: getOptionalText(data.home_address),
        photo: getOptionalText(data.photo)
    };
}

// =====================================================
// MODEL INFORMATION
// =====================================================

function logPersonModel() {
    console.log('\n========== PERSON MODEL ==========');
    console.log('MODEL:', Person.name);
    console.log('TABLE:', Person.getTableName());

    const fields = [
        'request_id',
        'group_uuid',
        'user_id',
        'national_code',
        'workplace',
        'work_location_id',
        'related_department_id'
    ];

    for (const field of fields) {
        console.log(field.toUpperCase(), {
            exists: !!Person.rawAttributes[field],
            allowNull: Person.rawAttributes[field]?.allowNull
        });
    }

    console.log('==================================\n');
}

logPersonModel();

// =====================================================
// SEARCH PERSONS
// GET /api/persons/search
// =====================================================


exports.search = async (req, res) => {
    try {
        const userId = Number(req.user?.id);

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(401).json({
                success: false,
                message: 'کاربر احراز هویت نشده است.'
            });
        }

        const type = String(req.query.type || '').trim();
        const value = String(req.query.value || '').trim();

        if (!type || !value) {
            return res.status(400).json({
                success: false,
                message: 'نوع و مقدار جست‌وجو الزامی است.'
            });
        }

        const where = {
            user_id: userId
        };

        if (type === 'national_code') {

            if (!/^\d{10}$/.test(value)) {
                return res.status(400).json({
                    success: false,
                    message: 'کد ملی باید دقیقاً ۱۰ رقم باشد.'
                });
            }

            where.national_code = value;

        } else if (type === 'group_uuid') {

            where.group_uuid = value;

        } else {
            return res.status(400).json({
                success: false,
                message: 'نوع جست‌وجو معتبر نیست.'
            });
        }

        const persons = await Person.findAll({
            where,
            order: [['id', 'DESC']],
            limit: 50
        });

        return res.status(200).json({
            success: true,
            count: persons.length,
            data: persons
        });

    } catch (error) {
        console.error('PERSON SEARCH ERROR:', error);

        return res.status(500).json({
            success: false,
            message: 'خطا در جست‌وجوی اشخاص.',
            error: error.message
        });
    }
};


// =====================================================
// SHOW PERSON
// GET /api/persons/:id
// =====================================================


exports.show = async (req, res) => {
    try {
        const userId = Number(req.user?.id);
        const personId = Number(req.params.id);

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(401).json({
                success: false,
                message: 'کاربر احراز هویت نشده است.'
            });
        }

        if (!Number.isSafeInteger(personId) || personId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'شناسه شخص معتبر نیست.'
            });
        }

        const person = await Person.findOne({
            where: {
                id: personId,
                user_id: userId
            }
        });

        if (!person) {
            return res.status(404).json({
                success: false,
                message: 'شخص یافت نشد یا متعلق به شما نیست.'
            });
        }

        const item = person.toJSON();

        item.photo = item.photo || null;
        item.documents = await getPersonDocuments(person.id);
        item.equipments = await getGroupEquipments(person.group_uuid);

        const photo = item.documents.find(doc =>
            (doc.file_type || doc.mimetype || '').startsWith('image/')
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
        const userId = Number(req.user?.id);

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(401).json({
                success: false,
                message: 'کاربر احراز هویت نشده است.'
            });
        }

        const persons = await Person.findAll({
            where: {
                user_id: userId
            },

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
// =====================================================

exports.store = async (req, res) => {
    let transaction = null;
    let uploadedFiles = [];
    let committed = false;
    let currentOperation = 'INITIALIZATION';

    try {

        // =============================================
        // GET AUTHENTICATED USER ID
        // =============================================

        currentOperation = 'GET AUTHENTICATED USER';

        const userId = getAuthenticatedUserId(req);

        console.log('AUTHENTICATED USER ID:', userId);

        console.log('\n========== STORE PERSON REQUEST ==========');
        console.log('CONTENT TYPE:', req.headers['content-type']);

        // =============================================
        // READ UPLOADED FILES
        // =============================================

        currentOperation = 'READ UPLOADED FILES';

        uploadedFiles = getUploadedFiles(req);

        console.log('UPLOADED FILES:', uploadedFiles.map(file => ({
            fieldname: file.fieldname,
            originalname: file.originalname,
            path: file.path,
            mimetype: file.mimetype,
            size: file.size
        })));

        console.log('BODY:', req.body);

        // =============================================
        // PARSE PERSON DATA
        // =============================================

        currentOperation = 'PARSE PERSON DATA';

        const personsData = parseJson(
            req.body.persons,
            [],
            'ساختار اطلاعات اشخاص معتبر نیست.'
        );

        if (!Array.isArray(personsData) || personsData.length === 0) {
            throw createError('حداقل یک شخص باید ثبت شود.');
        }

        // =============================================
        // PARSE EQUIPMENT DATA
        // =============================================

        currentOperation = 'PARSE EQUIPMENT DATA';

        const equipments = parseJson(
            req.body.equipment,
            [],
            'ساختار اطلاعات تجهیزات معتبر نیست.'
        );

        if (!Array.isArray(equipments)) {
            throw createError('ساختار اطلاعات تجهیزات معتبر نیست.');
        }

        // =============================================
        // VALIDATE PERSON DATA
        // =============================================

        currentOperation = 'VALIDATE PERSON DATA';

        for (let i = 0; i < personsData.length; i++) {
            const person = personsData[i];

            if (
                !person ||
                typeof person !== 'object' ||
                Array.isArray(person)
            ) {
                throw createError(`اطلاعات شخص شماره ${i + 1} معتبر نیست.`);
            }

            if (
                typeof person.firstname !== 'string' ||
                !person.firstname.trim()
            ) {
                throw createError(`نام شخص شماره ${i + 1} الزامی است.`);
            }

            if (
                typeof person.lastname !== 'string' ||
                !person.lastname.trim()
            ) {
                throw createError(
                    `نام خانوادگی شخص شماره ${i + 1} الزامی است.`
                );
            }

            getOptionalId(person.work_location_id, 'محل کار');
            getOptionalId(person.related_department_id, 'اداره مرتبط');
        }

        // =============================================
        // VALIDATE EQUIPMENT DATA
        // =============================================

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

            if (!Number.isSafeInteger(quantity) || quantity < 1) {
                throw createError(
                    `تعداد تجهیزات شماره ${i + 1} معتبر نیست.`
                );
            }
        }

        // =============================================
        // VALIDATE UPLOADED FILES
        // =============================================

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

        // =============================================
        // GENERATE GROUP UUID
        // =============================================

        currentOperation = 'GENERATE GROUP UUID';

        const groupUuid = randomUUID();

        console.log('GROUP UUID:', groupUuid);
        console.log('USER ID:', userId);
        console.log('PERSON COUNT:', personsData.length);
        console.log('EQUIPMENT COUNT:', equipments.length);

        // =============================================
        // START TRANSACTION
        // =============================================

        currentOperation = 'START TRANSACTION';

        transaction = await sequelize.transaction();

        // =============================================
        // CREATE PERSONS
        // =============================================

        currentOperation = 'CREATE PERSONS';

        const savedPersons = [];

        for (let i = 0; i < personsData.length; i++) {
            const data = personsData[i];

            // اطلاعات اصلی شخص
            const personPayload = {
                ...getPersonPayload(
                    data,
                    groupUuid,
                    i === 0
                ),

                // کاربر ثبت کننده شخص
                user_id: userId
            };

            console.log(`CREATING PERSON ${i + 1}:`, {
                firstname: personPayload.firstname,
                lastname: personPayload.lastname,
                user_id: personPayload.user_id,
                group_uuid: groupUuid,
                is_leader: personPayload.is_leader
            });

            const person = await Person.create(
                personPayload,
                { transaction }
            );

            savedPersons.push(person);

            console.log('PERSON SAVED:', {
                person_id: person.id,
                user_id: person.user_id
            });
        }

        // =============================================
        // CREATE EQUIPMENTS
        // =============================================

        currentOperation = 'CREATE EQUIPMENTS';

        let savedEquipments = [];

        if (equipments.length > 0) {
            const equipmentRecords = equipments.map(item => ({
                group_uuid: groupUuid,
                title: item.title.trim(),
                quantity: Number(item.quantity ?? 1),
                description: getOptionalText(item.description)
            }));

            savedEquipments = await Equipment.bulkCreate(
                equipmentRecords,
                {
                    transaction,
                    validate: true
                }
            );
        }

        // =============================================
        // CREATE DOCUMENTS
        // =============================================

        currentOperation = 'CREATE DOCUMENTS';

        const savedDocuments = [];

        for (const file of uploadedFiles) {
            const fileInfo = getPersonIndexFromFile(file);
            const person = savedPersons[fileInfo.index];
            const storedPath = getStoredFilePath(file);

            const document = await Document.create(
                {
                    person_id: person.id,
                    file_name: file.originalname,
                    file_path: storedPath,
                    file_type: file.mimetype,
                    file_size: file.size
                },
                { transaction }
            );

            savedDocuments.push(document);

            if (fileInfo.field === 'personal_photo') {
                await person.update(
                    { photo: storedPath },
                    { transaction }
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

        // =============================================
        // COMMIT TRANSACTION
        // =============================================

        currentOperation = 'COMMIT TRANSACTION';

        await transaction.commit();

        transaction = null;
        committed = true;

        console.log('GROUP SAVED SUCCESSFULLY:', groupUuid);
        console.log('REGISTERED BY USER:', userId);

        // =============================================
        // SUCCESS RESPONSE
        // =============================================

        return res.status(201).json({
            success: true,
            message: 'گروه پرسنلی با موفقیت ثبت شد.',

            group_uuid: groupUuid,

            // کاربر ثبت کننده
            user_id: userId,

            leader_id: savedPersons[0].id,

            leader: {
                id: savedPersons[0].id,
                firstname: savedPersons[0].firstname,
                lastname: savedPersons[0].lastname,
                user_id: savedPersons[0].user_id
            },

            persons: savedPersons.map(person => ({
                id: person.id,
                firstname: person.firstname,
                lastname: person.lastname,

                // کاربر ثبت کننده هر شخص
                user_id: person.user_id,

                group_uuid: person.group_uuid,
                is_leader: person.is_leader,
                workplace: person.workplace,
                work_location_id: person.work_location_id,
                related_department_id: person.related_department_id,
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
        console.error('MYSQL ERROR:', error.original?.sqlMessage || null);
        console.error('MYSQL CODE:', error.original?.code || null);
        console.error('SQL:', error.sql || null);
        console.error('STACK:', error.stack);

        // =============================================
        // ROLLBACK
        // =============================================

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

        // =============================================
        // REMOVE UPLOADED FILES
        // =============================================

        if (!committed) {
            await removeUploadedFiles(uploadedFiles);
        }

        const statusCode = getErrorStatus(error);

        return res.status(statusCode).json({
            success: false,

            message: statusCode === 400
                ? error.message
                : statusCode === 401
                    ? 'ابتدا وارد حساب کاربری شوید.'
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

            mysqlError: error.original?.sqlMessage || null,

            ...(process.env.NODE_ENV === 'development'
                ? { stack: error.stack }
                : {})
        });

    } finally {
        console.log('========== END PERSON STORE ==========\n');
    }
};

// =====================================================
// UPDATE PERSON
// PUT /api/persons/:id
// =====================================================

exports.update = async (req, res) => {
    try {
        const groupUuid = getUserGroupUuid(req);

        if (!groupUuid) {
            return res.status(403).json({
                success: false,
                message: 'گروه کاربری شما مشخص نیست.'
            });
        }

        const person = await Person.findOne({
            where: {
                id: req.params.id,
                group_uuid: groupUuid
            }
        });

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
                updates[field] = getOptionalText(req.body[field]);
            }
        }

        if (req.body.work_location_id !== undefined) {
            updates.work_location_id = getOptionalId(
                req.body.work_location_id,
                'محل کار'
            );
        }

        if (req.body.related_department_id !== undefined) {
            updates.related_department_id = getOptionalId(
                req.body.related_department_id,
                'اداره مرتبط'
            );
        }

        if (
            updates.firstname !== undefined &&
            !updates.firstname
        ) {
            throw createError('نام معتبر نیست.');
        }

        if (
            updates.lastname !== undefined &&
            !updates.lastname
        ) {
            throw createError('نام خانوادگی معتبر نیست.');
        }

        // user_id در ویرایش از درخواست دریافت نمی‌شود
        await person.update(updates);

        return res.status(200).json({
            success: true,
            message: 'اطلاعات شخص با موفقیت ویرایش شد.',
            data: person
        });

    } catch (error) {
        console.error('PERSON UPDATE ERROR:', error);

        return res.status(getErrorStatus(error)).json({
            success: false,
            message: error.message || 'ویرایش اطلاعات شخص ناموفق بود.',
            error: error.message,
            name: error.name,
            fields: error.fields || null
        });
    }
};

// =====================================================
// DESTROY PERSON
// DELETE /api/persons/:id
// =====================================================

exports.destroy = async (req, res) => {
    let transaction = null;
    let personFiles = [];

    try {
        const groupUuid = getUserGroupUuid(req);

        if (!groupUuid) {
            return res.status(403).json({
                success: false,
                message: 'گروه کاربری شما مشخص نیست.'
            });
        }

        transaction = await sequelize.transaction();

        const person = await Person.findOne({
            where: {
                id: req.params.id,
                group_uuid: groupUuid
            },
            transaction
        });

        if (!person) {
            await transaction.rollback();
            transaction = null;

            return res.status(404).json({
                success: false,
                message: 'شخص یافت نشد.'
            });
        }

        const documents = await getPersonDocuments(
            person.id,
            transaction
        );

        personFiles = documents
            .map(document => document.file_path)
            .filter(Boolean);

        await Document.destroy({
            where: { person_id: person.id },
            transaction
        });

        await person.destroy({ transaction });

        await transaction.commit();
        transaction = null;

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
                console.error('INVALID FILE PATH:', storedPath);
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
            message: 'شخص و مدارک اختصاصی او حذف شدند. تجهیزات گروه حفظ شدند.'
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

        return res.status(getErrorStatus(error)).json({
            success: false,
            message: 'حذف شخص ناموفق بود.',
            error: error.message
        });
    }
};
