const { generateInterviewReport, generatePracticeFeedback } = require("../services/ai.service.js");
const pdfParse = require('pdf-parse');
const interviewReportModel = require("../model/interviewReport.model");
const crypto = require("crypto");

async function ownedReport(id, userId) {
    return interviewReportModel.findOne({ _id: id, user: userId });
}

async function generateInterviewReportController(req, res) {

    try {
    const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText(); // Extract text from the uploaded PDF resume
    const {selfDescription, jobDescription} = req.body; // Get self-description and job description from the request body

    // Here, you can implement your logic to generate the interview report based on the extracted resume content, self-description, and job description.
    // For demonstration purposes, let's just return the extracted content and the provided descriptions.
    const interviewReportByAi = await generateInterviewReport({
        resume: resumeContent.text,
        selfDescription,
        jobDescription
    });
    
    const interviewReport = await interviewReportModel.create({
        user: req.user.id, // Assuming the authenticated user's ID is available in req.user
        resume: resumeContent.text,
        selfDescription,
        jobDescription,
        ...interviewReportByAi
    });
     res.status(200).json({
        message: "Interview report generated successfully",
        interviewReport
    });
    } catch (error) {
        if (error.statusCode === 429) {
            return res.status(429).json({ message: error.message });
        }

        const networkCode = error?.cause?.code || error?.code;
        if (["ECONNRESET", "ETIMEDOUT", "ECONNREFUSED", "EAI_AGAIN", "UND_ERR_CONNECT_TIMEOUT"].includes(networkCode)) {
            return res.status(503).json({
                message: "The AI service is temporarily unreachable. Please try generating the report again in a moment."
            });
        }

        console.error("Interview report generation failed:", error);
        return res.status(500).json({ message: "Failed to generate interview report" });
    }
}

async function getInterviewReportsController(req, res) {
    try {
        const reports = await interviewReportModel.find({ user: req.user.id })
            .select("title matchScore createdAt updatedAt archived completedTasks preparationPlan")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({ reports });
    } catch (error) {
        console.error("Failed to fetch interview reports:", error);
        return res.status(500).json({ message: "Failed to fetch interview reports" });
    }
}

async function updateInterviewReportStatusController(req, res) {
    try {
        const report = await ownedReport(req.params.id, req.user.id);
        if (!report) return res.status(404).json({ message: "Interview report not found" });
        report.archived = Boolean(req.body.archived);
        await report.save();
        return res.json({ message: report.archived ? "Report archived" : "Report restored", report });
    } catch { return res.status(400).json({ message: "Unable to update this report" }); }
}

async function updateInterviewReportProgressController(req, res) {
    try {
        const report = await ownedReport(req.params.id, req.user.id);
        if (!report) return res.status(404).json({ message: "Interview report not found" });
        const completedTasks = Array.isArray(req.body.completedTasks) ? req.body.completedTasks.filter(item => typeof item === "string").slice(0, 30) : [];
        report.completedTasks = completedTasks;
        await report.save();
        return res.json({ message: "Preparation progress saved", completedTasks });
    } catch { return res.status(400).json({ message: "Unable to save preparation progress" }); }
}

async function deleteInterviewReportController(req, res) {
    try {
        const deleted = await interviewReportModel.findOneAndDelete({ _id: req.params.id, user: req.user.id });
        if (!deleted) return res.status(404).json({ message: "Interview report not found" });
        return res.json({ message: "Report deleted" });
    } catch { return res.status(400).json({ message: "Unable to delete this report" }); }
}

async function deleteUploadedDataController(req, res) {
    try {
        const report = await ownedReport(req.params.id, req.user.id);
        if (!report) return res.status(404).json({ message: "Interview report not found" });
        report.resume = "";
        report.selfDescription = "";
        report.jobDescription = "";
        await report.save();
        return res.json({ message: "Uploaded source material deleted. Your generated report remains available." });
    } catch { return res.status(400).json({ message: "Unable to delete uploaded data" }); }
}

async function shareInterviewReportController(req, res) {
    try {
        const report = await ownedReport(req.params.id, req.user.id);
        if (!report) return res.status(404).json({ message: "Interview report not found" });
        if (!report.sharedToken) report.sharedToken = crypto.randomBytes(18).toString("base64url");
        await report.save();
        return res.json({ token: report.sharedToken });
    } catch { return res.status(400).json({ message: "Unable to create a share link" }); }
}

async function getSharedInterviewReportController(req, res) {
    try {
        const report = await interviewReportModel.findOne({ sharedToken: req.params.token })
            .select("title matchScore summary coreStrengths improvementAreas technicalQuestions behavioralQuestions skillGaps preparationPlan createdAt")
            .lean();
        if (!report) return res.status(404).json({ message: "Shared report not found" });
        return res.json({ report });
    } catch { return res.status(404).json({ message: "Shared report not found" }); }
}

async function getPracticeFeedbackController(req, res) {
    try {
        const { question, answer } = req.body;
        if (!question || !answer || answer.trim().length < 20) return res.status(400).json({ message: "Write at least a few sentences before requesting feedback." });
        const report = await ownedReport(req.params.id, req.user.id);
        if (!report) return res.status(404).json({ message: "Interview report not found" });
        const feedback = await generatePracticeFeedback({ question, answer, reportTitle: report.title, resume: report.resume });
        return res.json({ feedback });
    } catch (error) {
        console.error("Practice feedback failed:", error);
        return res.status(503).json({ message: "Practice feedback is temporarily unavailable. Please try again." });
    }
}

async function getInterviewReportController(req, res) {
    try {
        const report = await interviewReportModel.findOne({
            _id: req.params.id,
            user: req.user.id
        }).lean();

        if (!report) {
            return res.status(404).json({ message: "Interview report not found" });
        }

        return res.status(200).json({ report });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({ message: "Interview report not found" });
        }

        console.error("Failed to fetch interview report:", error);
        return res.status(500).json({ message: "Failed to fetch interview report" });
    }
}

module.exports = {
    generateInterviewReportController,
    getInterviewReportsController,
    getInterviewReportController,
    updateInterviewReportStatusController,
    updateInterviewReportProgressController,
    deleteInterviewReportController,
    deleteUploadedDataController,
    shareInterviewReportController,
    getSharedInterviewReportController,
    getPracticeFeedbackController
};
