const mongoose = require('mongoose');


const technicalQuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [ true, "Technical question is required" ]
    },
    intention: {
        type: String,
        required: [ true, "Intention is required" ]
    },
    answer: {
        type: String,
        required: [ true, "Answer is required" ]
    }
}, {
    _id: false
})

const behavioralQuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [ true, "Technical question is required" ]
    },
    intention: {
        type: String,
        required: [ true, "Intention is required" ]
    },
    answer: {
        type: String,
        required: [ true, "Answer is required" ]
    }
}, {
    _id: false
})

const skillGapSchema = new mongoose.Schema({
    skill: {
        type: String,
        required: [ true, "Skill is required" ]
    },
    severity: {
        type: String,
        enum: [ "low", "medium", "high" ],
        required: [ true, "Severity is required" ]
    },
    evidence: {
        type: String,
        required: [ true, "Evidence is required" ]
    },
    recommendation: {
        type: String,
        required: [ true, "Recommendation is required" ]
    }
}, {
    _id: false
})

const coreStrengthSchema = new mongoose.Schema({
    title: { type: String, required: [ true, "Strength title is required" ] },
    evidence: { type: String, required: [ true, "Strength evidence is required" ] }
}, { _id: false })

const improvementAreaSchema = new mongoose.Schema({
    title: { type: String, required: [ true, "Improvement title is required" ] },
    gap: { type: String, required: [ true, "Improvement gap is required" ] },
    recommendation: { type: String, required: [ true, "Improvement recommendation is required" ] }
}, { _id: false })

const preparationPlanSchema = new mongoose.Schema({
    day: {
        type: Number,
        required: [ true, "Day is required" ]
    },
    focus: {
        type: String,
        required: [ true, "Focus is required" ]
    },
    tasks: [ {
        type: String,
        required: [ true, "Task is required" ]
    } ]
})

const interviewReportSchema = new mongoose.Schema({
    jobDescription: {
        type: String,
        required: [ true, "Job description is required" ]
    },
    resume: {
        type: String,
    },
    selfDescription: {
        type: String,
    },
    matchScore: {
        type: Number,
        min: 0,
        max: 100,
    },
    summary: {
        type: String,
        required: [ true, "Personalized report summary is required" ]
    },
    coreStrengths: [ coreStrengthSchema ],
    improvementAreas: [ improvementAreaSchema ],
    technicalQuestions: [ technicalQuestionSchema ],
    behavioralQuestions: [ behavioralQuestionSchema ],
    skillGaps: [ skillGapSchema ],
    preparationPlan: [ preparationPlanSchema ],
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users"
    },
    title: {
        type: String,
        required: [ true, "Job title is required" ]
    },
    archived: {
        type: Boolean,
        default: false
    },
    completedTasks: {
        type: [String],
        default: []
    },
    sharedToken: {
        type: String,
        sparse: true,
        unique: true
    }
}, {
    timestamps: true
})


const interviewReportModel = mongoose.model("InterviewReport", interviewReportSchema);

module.exports = interviewReportModel;  
