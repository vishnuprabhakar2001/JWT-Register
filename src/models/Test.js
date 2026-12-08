import mongoose from "mongoose";

const testSchema = new mongoose.Schema(
  {
    test_title: { type: String, required: true },
    source_type: { type: String, default: "data_source" },
    file_id: { type: String, required: true, index: true },
    file_name: { type: String, default: "" },
    grade_id: { type: String, required: true, index: true },
    grade: { type: String, default: "" },
    section: { type: String, default: "" },
    grade_name: { type: String, default: "" },
    subject_id: { type: String, required: true, index: true },
    subject_name: { type: String, default: "" },
    num_questions: { type: Number, required: true },
    num_choices: { type: Number },
    question_types: { type: [String], default: [] },
    difficulty_levels: { type: [String], default: [] },
    language: { type: String, default: "English" },
    duration: { type: Number, default: 30 },
    total_questions: { type: Number, default: 0 },
    total_marks: { type: Number, default: 0 },
    counts: { type: mongoose.Schema.Types.Mixed, default: {} },
    questions: { type: mongoose.Schema.Types.Mixed, default: {} },
    study_summary: { type: mongoose.Schema.Types.Mixed, default: null },
    questions_source: { type: String, default: "openai" },
    organisation_admin_id: { type: String, required: true, index: true },
    organisation_id: { type: String, required: true, index: true },
    organisation_name: { type: String, default: "" },
    created_by: { type: mongoose.Schema.Types.Mixed, required: true },
    created_by_name: { type: String, default: "" },
    created_by_role: { type: String, default: "organisation_admin" },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    collection: "tests",
  }
);

testSchema.index({ organisation_admin_id: 1, created_at: -1 });

export const Test = mongoose.model("Test", testSchema);
export default Test;
