export const hrPresets = {
  recruiter: [
    { key: "screen", title: "Screen new applicants", text: "Review every new applicant for the assigned job. Call each one, check skills and availability, then move them to Screening, Interview or Not suitable with a short note." },
    { key: "interview", title: "Schedule interviews", text: "Contact shortlisted candidates, agree an interview time with the client, and record the date and outcome in the candidate's notes." },
    { key: "source", title: "Source candidates", text: "Find at least 10 suitable candidates for the assigned job (referrals, social media, job boards). Add each to the pipeline with their source." },
    { key: "post", title: "Post job advert", text: "Share the job's application form link on WhatsApp groups and social media pages. Submit the links of where it was posted." },
    { key: "client", title: "Follow up client", text: "Call the client, confirm their staffing needs and feedback on candidates sent, and record any new job orders." },
  ],
  employee: [
    { key: "report", title: "Daily work report", text: "Write a short report of what you did today, any issues, and what you'll do next." },
    { key: "timesheet", title: "Weekly timesheet", text: "Submit the days and hours you worked this week, signed off by your supervisor if required." },
    { key: "docs", title: "Submit documents", text: "Upload or link your ID, certificates and any documents the agency needs for your file." },
    { key: "training", title: "Complete training", text: "Complete the assigned training and submit proof of completion." },
  ],
} as const;
export type HrRole = "owner" | "recruiter" | "employee";
export const hrStatus: Record<string, string> = { todo: "To do", submitted: "Waiting review", approved: "Approved", returned: "Needs changes" };
