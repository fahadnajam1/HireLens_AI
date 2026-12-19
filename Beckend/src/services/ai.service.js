const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod")




const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY,
});

const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    summary: z.string().describe("A concise, evidence-based summary that names concrete resume evidence and concrete job requirements; never use generic career-advice language"),
    coreStrengths: z.array(z.object({
        title: z.string().describe("A concise strength title using a real technology, project, company, metric, or responsibility from the supplied materials"),
        evidence: z.string().describe("One specific sentence tying the strength to named evidence from the resume or self-description, without inventing facts")
    })).length(4).describe("Exactly 4 non-generic strengths grounded in the supplied candidate materials"),
    improvementAreas: z.array(z.object({
        title: z.string().describe("A specific role requirement that needs more preparation"),
        gap: z.string().describe("A precise statement of what is missing or under-evidenced in the supplied materials"),
        recommendation: z.string().describe("A concrete, role-specific practice action")
    })).length(3).describe("Exactly 3 evidence-based preparation areas grounded in the job description and candidate materials"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).length(3).describe("Exactly 3 technical interview questions that are specific to the target role, each with an intention and answer guidance"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).length(3).describe("Exactly 3 behavioral interview questions that are specific to the candidate and role, each with an intention and answer guidance"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances"),
        evidence: z.string().describe("What the supplied materials do or do not show for this exact skill"),
        recommendation: z.string().describe("A specific exercise, story, or review activity for this exact role requirement")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks: z.array(z.string()).min(2).describe("At least 2 specific tasks to be done on this day to follow the preparation plan")
    })).length(7).describe("Exactly 7 day-wise preparation entries, in order for days 1 through 7, tailored to the role and candidate"),
    title: z.string().describe("The title of the job for which the interview report is generated"),
})

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function isTransientNetworkError(error) {
    const code = error?.cause?.code || error?.code;
    return ["ECONNRESET", "ETIMEDOUT", "ECONNREFUSED", "EAI_AGAIN", "UND_ERR_CONNECT_TIMEOUT"].includes(code);
}

async function generateContentWithRetry(request, maxAttempts = 3) {
    let lastError;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
            return await ai.models.generateContent(request);
        } catch (error) {
            lastError = error;

            if (!isTransientNetworkError(error) || attempt === maxAttempts) {
                throw error;
            }

            // Short exponential backoff avoids retrying while a transient TLS connection reset is ongoing.
            await delay(500 * (2 ** (attempt - 1)));
        }
    }

    throw lastError;
}



async function generateInterviewReport({resume, selfDescription, jobDescription}) {


    const prompt = `Generate a deeply personalized interview report using ONLY the candidate material and job description below.

                        Keep the summary under 55 words. Use short titles, one concise sentence per evidence or guidance field, at most 3 priority skill gaps, and two short tasks per day.
                        Non-negotiable quality rules:
                        - Return exactly 4 core strengths, 3 improvement areas, 3 technical questions, 3 behavioral questions, and a 7-day plan numbered 1 through 7 with at least 2 concrete tasks per day.
                        - The summary must name actual candidate evidence and actual role requirements; it must not be reusable generic advice.
                        - Every strength, gap, question, answer, and task must reference a real named technology, project, company, responsibility, achievement, or job requirement found in the supplied inputs. Do not invent employers, projects, metrics, or experience.
                        - Questions must be role-specific, not generic templates. Behavioral questions must be anchored to an actual experience described by the candidate.
                        - Write answer guidance directly to the user in active coaching language, for example "Lead with..." or "Explain how you...". Never write "the candidate should", "the applicant should", "the resume shows", or other third-person boilerplate.
                        - Improvement recommendations must be practical and specific, such as a relevant system-design drill or a STAR story from the candidate's actual background. Never say "practice more" or "build a project".
                        - If evidence for an important requirement is missing, state that it is not evidenced in the supplied materials and give a focused preparation action.
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}
`

    const response = await generateContentWithRetry({
    model: process.env.REPORT_MODEL || "gemini-3.1-flash-lite",
    contents: prompt,
    config: {
        thinkingConfig: { thinkingLevel: "MINIMAL" },
        responseMimeType: "application/json",
       responseJsonSchema: z.toJSONSchema(interviewReportSchema),
        temperature: 0.2,
    }
});

   return interviewReportSchema.parse(JSON.parse(response.text))
    
}

const practiceFeedbackSchema = z.object({
    overall: z.string(),
    clarity: z.object({ score: z.number().min(1).max(5), feedback: z.string() }),
    structure: z.object({ score: z.number().min(1).max(5), feedback: z.string() }),
    evidence: z.object({ score: z.number().min(1).max(5), feedback: z.string() }),
    nextStep: z.string()
});

async function generatePracticeFeedback({ question, answer, reportTitle, resume }) {
    const response = await generateContentWithRetry({
        model: "gemini-3.5-flash",
        contents: `You are an interview coach. Review this candidate answer for the target role. Be concise, practical, and evidence-based. Address the candidate directly; never say "the candidate should". Do not invent resume details.\nTarget role: ${reportTitle}\nQuestion: ${question}\nCandidate answer: ${answer}\nResume context: ${resume || "Not available"}`,
        config: { responseMimeType: "application/json", responseJsonSchema: z.toJSONSchema(practiceFeedbackSchema), temperature: 0.25 }
    });
    return practiceFeedbackSchema.parse(JSON.parse(response.text));
}

module.exports = { generateInterviewReport, generatePracticeFeedback };
