import mongoose from "mongoose";

const questionSummarySchema = new mongoose.Schema(
  {
    organisation_admin_id: { type: String, required: true, index: true },
    organisation_id: { type: String, index: true },
    file_id: { type: String, required: true, index: true },
    language: { type: String, default: "English" },
    total_topics: { type: Number, default: 0 },
    total_points: { type: Number, default: 0 },
    summary: { type: mongoose.Schema.Types.Mixed, default: [] },
    key_points: { type: [String], default: [] },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    collection: "question_summaries",
  }
);

questionSummarySchema.index({
  organisation_admin_id: 1,
  file_id: 1,
});

export const QuestionSummary = mongoose.model(
  "QuestionSummary",
  questionSummarySchema
);
export default QuestionSummary;
