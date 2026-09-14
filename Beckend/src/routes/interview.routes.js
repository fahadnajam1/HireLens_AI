const express = require('express');
const interviewRouter = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const interviewController = require("../controllers/interview.Controller");
const upload = require("../middlewares/file.middleware");

/**
 * @route POST /api/interview/generate-report
 * @description Generate an interview report based on the provided resume, self-description, and job description.
 * @access Private
 */
interviewRouter.post("/", authMiddleware.authUser, upload.single("resume"), interviewController.generateInterviewReportController);
interviewRouter.get("/", authMiddleware.authUser, interviewController.getInterviewReportsController);
interviewRouter.get("/shared/:token", interviewController.getSharedInterviewReportController);
interviewRouter.post("/:id/share", authMiddleware.authUser, interviewController.shareInterviewReportController);
interviewRouter.patch("/:id/status", authMiddleware.authUser, interviewController.updateInterviewReportStatusController);
interviewRouter.patch("/:id/progress", authMiddleware.authUser, interviewController.updateInterviewReportProgressController);
interviewRouter.post("/:id/practice-feedback", authMiddleware.authUser, interviewController.getPracticeFeedbackController);
interviewRouter.delete("/:id/data", authMiddleware.authUser, interviewController.deleteUploadedDataController);
interviewRouter.delete("/:id", authMiddleware.authUser, interviewController.deleteInterviewReportController);
interviewRouter.get("/:id", authMiddleware.authUser, interviewController.getInterviewReportController);

module.exports = interviewRouter;
