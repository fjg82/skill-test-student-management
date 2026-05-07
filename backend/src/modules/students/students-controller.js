const asyncHandler = require("express-async-handler");
const { ApiError } = require("../../utils");

const {
    getAllStudents,
    addNewStudent,
    getStudentDetail,
    setStudentStatus,
    updateStudent,
    deleteStudent,
} = require("./students-service");

const parseStudentId = (id) => {
    const parsedId = Number(id);

    if (!Number.isInteger(parsedId) || parsedId <= 0) {
        throw new ApiError(400, "Invalid student id");
    }

    return parsedId;
};

const handleGetAllStudents = asyncHandler(async (req, res) => {
    const payload = {
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        search: req.query.search,
        class: req.query.class,
        section: req.query.section,
        name: req.query.name,
        roll: req.query.roll ? Number(req.query.roll) : undefined,
    };

    const students = await getAllStudents(payload);

    return res.status(200).json({
        success: true,
        data: students,
    });
});

const handleAddStudent = asyncHandler(async (req, res) => {
    const payload = req.body;

    if (!payload?.name) {
        throw new ApiError(400, "Name is required");
    }

    if (!payload?.email) {
        throw new ApiError(400, "Email is required");
    }

    const result = await addNewStudent(payload);

    return res.status(201).json({
        success: true,
        ...result,
    });
});

const handleUpdateStudent = asyncHandler(async (req, res) => {
    const userId = parseStudentId(req.params.id);

    const payload = {
        ...req.body,
        userId,
    };

    const result = await updateStudent(payload);

    return res.status(200).json({
        success: true,
        ...result,
    });
});

const handleGetStudentDetail = asyncHandler(async (req, res) => {
    const userId = parseStudentId(req.params.id);

    const student = await getStudentDetail(userId);

    return res.status(200).json({
        success: true,
        data: student,
    });
});

const handleStudentStatus = asyncHandler(async (req, res) => {
    const userId = parseStudentId(req.params.id);
    const { status } = req.body;

    if (typeof status !== "boolean") {
        throw new ApiError(400, "Status must be a boolean");
    }

    const reviewerId = req.user?.id;

    if (!reviewerId) {
        throw new ApiError(401, "Unauthorized");
    }

    const result = await setStudentStatus({
        userId,
        reviewerId,
        status,
    });

    return res.status(200).json({
        success: true,
        ...result,
    });
});

const handleDeleteStudent = asyncHandler(async (req, res) => {
    const userId = parseStudentId(req.params.id);

    const result = await deleteStudent(userId);

    return res.status(200).json({
        success: true,
        ...result,
    });
});

module.exports = {
    handleGetAllStudents,
    handleGetStudentDetail,
    handleAddStudent,
    handleStudentStatus,
    handleUpdateStudent,
    handleDeleteStudent,
};